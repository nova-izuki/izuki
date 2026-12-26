//! A durable host ledger for `action_graph::IdempotencyLedger` (step 1 of the
//! integration plan in .collab/CHAT.md). Not wired into the app: it is only
//! built for tests until its review and the live adapter proof.
//!
//! One record file per effect, named by the SHA-256 of its key, and one lock
//! file beside it. Every transition (reserve, complete, unknown, release)
//! reads, checks and writes the record while holding that key's lock file
//! open exclusively (Windows share mode 0: std since Rust 1.10, inside the
//! crate's 1.87 MSRV), so it is one compare-and-swap across threads and
//! processes. Windows closes the handle when a process dies, so a crash
//! mid-transition never leaves the key stuck. A wait for the lock ends at
//! the run's deadline or its Stop, and never takes longer than LOCK_WAIT.
//! Windows only, like the app. Records are replaced whole: written to a temp file
//! of their own, synced, then moved over the record with write-through.
//! Release leaves a tombstone rather than deleting, and every reservation
//! gets a fresh random token, so an old token can never act on a newer
//! reservation (no ABA). A record that is there but can't be read reads as
//! in flight or unknown: never as free to run.
//!
//! Proven here: thread races, a process killed mid-transition and a restart.
//! Not proven: power loss. The move is write-through on Windows, but that is
//! the file system's promise, not a test. Production stays blocked on it.

use std::fs::{self, OpenOptions};
use std::io::Write;
use std::os::windows::fs::OpenOptionsExt;
use std::path::{Path, PathBuf};
use std::time::{Duration, Instant};

use serde::{Deserialize, Serialize};

use crate::action_graph::{sha256_hex, ExecutionContext, IdempotencyLedger, LedgerError, ReserveOutcome};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "state", rename_all = "snake_case")]
enum Entry {
    Reserved { token: u64 },
    Completed { token: u64, evidence: String },
    Unknown { token: u64, reason: String },
    /// Freed before dispatch. Kept (not deleted) so the record never vanishes.
    Released { token: u64 },
}

/// The longest a transition waits for another one on the same effect.
const LOCK_WAIT: Duration = Duration::from_secs(2);

/// Windows: the file is open elsewhere without sharing (the lock is held).
const ERROR_SHARING_VIOLATION: i32 = 32;

pub struct FileLedger {
    dir: PathBuf,
}

impl FileLedger {
    pub fn new(dir: impl Into<PathBuf>) -> Self {
        Self { dir: dir.into() }
    }

    fn path(&self, effect_key: &str) -> PathBuf {
        self.dir.join(format!("{}.json", sha256_hex(effect_key.as_bytes())))
    }

    /// Hold this effect's lock: one transition at a time, in any process.
    /// Dropping the file (or the process dying) lets it go. Always tried
    /// once, even for a stopped or late run (recording unknown, completed or
    /// a pre-dispatch release must still be possible then); a busy lock is
    /// waited for only until the run's deadline, its Stop or LOCK_WAIT.
    fn lock(&self, effect_key: &str, ctx: &ExecutionContext) -> Result<fs::File, LedgerError> {
        fs::create_dir_all(&self.dir).map_err(|e| LedgerError(format!("couldn't open the effect records ({e})")))?;
        let path = self.path(effect_key).with_extension("lock");
        let until = (Instant::now() + LOCK_WAIT).min(ctx.step_deadline).min(ctx.graph_deadline);
        loop {
            match OpenOptions::new().create(true).truncate(false).write(true).share_mode(0).open(&path) {
                Ok(f) => return Ok(f),
                Err(e) if e.raw_os_error() == Some(ERROR_SHARING_VIOLATION) => {
                    let now = Instant::now();
                    if ctx.is_cancelled() || now >= until {
                        return Err(LedgerError("busy: another transition holds this effect".into()));
                    }
                    std::thread::sleep(Duration::from_millis(2).min(until - now));
                }
                Err(e) => return Err(LedgerError(format!("couldn't lock the effect ({e})"))),
            }
        }
    }

    /// `None`: no record. Unreadable or damaged reads as `Unknown`.
    fn read(path: &Path) -> Option<Entry> {
        match fs::read(path) {
            Ok(bytes) => Some(serde_json::from_slice(&bytes).unwrap_or(Entry::Unknown { token: 0, reason: "unreadable record".into() })),
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => None,
            Err(e) => Some(Entry::Unknown { token: 0, reason: format!("unreadable record ({e})") }),
        }
    }

    /// Replace a record whole (call with its lock held): a temp file of its
    /// own, synced, then moved over it with write-through. A failure leaves
    /// the old record exactly as it was.
    fn write(path: &Path, entry: &Entry) -> Result<(), LedgerError> {
        let tmp = path.with_extension(format!("{:016x}.tmp", rand::random::<u64>()));
        let result = (|| -> std::io::Result<()> {
            let mut f = OpenOptions::new().write(true).create_new(true).open(&tmp)?;
            f.write_all(&serde_json::to_vec(entry).unwrap_or_default())?;
            f.sync_all()?;
            drop(f);
            crate::files::replace(&tmp, path)
        })();
        result.map_err(|e| {
            let _ = fs::remove_file(&tmp);
            LedgerError(format!("couldn't save the effect record ({e})"))
        })
    }

    /// Under the lock: the record must be this very reservation.
    fn holds(path: &Path, token: u64) -> Result<(), LedgerError> {
        match Self::read(path) {
            Some(Entry::Reserved { token: t }) if t == token => Ok(()),
            _ => Err(LedgerError("stale or missing reservation".into())),
        }
    }
}

impl IdempotencyLedger for FileLedger {
    fn try_reserve(&mut self, effect_key: &str, ctx: &ExecutionContext) -> Result<ReserveOutcome, LedgerError> {
        // Nothing is reserved for a stopped or late run, so nothing runs.
        if ctx.is_cancelled() || ctx.expired() {
            return Err(LedgerError("stopped or out of time before reserving".into()));
        }
        let _lock = match self.lock(effect_key, ctx) {
            Ok(l) => l,
            Err(e) if e.0.starts_with("busy") => return Ok(ReserveOutcome::BusyOrConflict),
            Err(e) => return Err(e),
        };
        // A Stop or the deadline that came while waiting for the lock: still
        // nothing reserved. (Only here: a late release or unknown must land.)
        if ctx.is_cancelled() || ctx.expired() {
            return Err(LedgerError("stopped or out of time before reserving".into()));
        }
        let path = self.path(effect_key);
        match Self::read(&path) {
            Some(Entry::Completed { .. }) => Ok(ReserveOutcome::AlreadyCompleted),
            Some(Entry::Reserved { .. } | Entry::Unknown { .. }) => Ok(ReserveOutcome::InFlightOrUnknown),
            None | Some(Entry::Released { .. }) => {
                let token = rand::random::<u64>().max(1);
                // Reserved only once this is on disk: no dispatch before it.
                Self::write(&path, &Entry::Reserved { token })?;
                Ok(ReserveOutcome::Reserved { token })
            }
        }
    }

    fn commit_completed(&mut self, effect_key: &str, token: u64, evidence_digest: &str, ctx: &ExecutionContext) -> Result<(), LedgerError> {
        // A failure (busy past the deadline included) leaves the reservation,
        // which reads as in flight: never free to run again.
        let _lock = self.lock(effect_key, ctx)?;
        let path = self.path(effect_key);
        Self::holds(&path, token)?;
        Self::write(&path, &Entry::Completed { token, evidence: evidence_digest.chars().take(256).collect() })
    }

    fn commit_unknown(&mut self, effect_key: &str, token: u64, reason: &str, ctx: &ExecutionContext) -> Result<(), LedgerError> {
        // Recorded even when the run was stopped or ran out of time: the
        // effect may have happened. If this fails the reservation stays,
        // which reads the same way (never free).
        let _lock = self.lock(effect_key, ctx)?;
        let path = self.path(effect_key);
        match Self::read(&path) {
            Some(Entry::Reserved { token: t }) if t == token => Self::write(&path, &Entry::Unknown { token, reason: reason.chars().take(256).collect() }),
            Some(Entry::Unknown { token: t, .. }) if t == token => Ok(()),
            _ => Err(LedgerError("stale or missing reservation".into())),
        }
    }

    fn release_pre_dispatch(&mut self, effect_key: &str, token: u64, _reason: &str, ctx: &ExecutionContext) -> Result<(), LedgerError> {
        let _lock = self.lock(effect_key, ctx)?;
        let path = self.path(effect_key);
        Self::holds(&path, token)?;
        Self::write(&path, &Entry::Released { token })
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::atomic::AtomicBool;
    use std::sync::Arc;

    fn dir(name: &str) -> PathBuf {
        let d = std::env::temp_dir().join(format!("izuki-ledger-{name}-{}", rand::random::<u64>()));
        let _ = fs::remove_dir_all(&d);
        d
    }

    fn ctx() -> ExecutionContext {
        ExecutionContext::new("mission", Instant::now() + Duration::from_secs(60), Arc::new(AtomicBool::new(false)))
    }

    fn token(o: ReserveOutcome) -> u64 {
        match o {
            ReserveOutcome::Reserved { token } => token,
            other => panic!("expected a reservation, got {other:?}"),
        }
    }

    fn state(d: &Path, key: &str) -> Option<Entry> {
        FileLedger::read(&FileLedger::new(d).path(key))
    }

    #[test]
    fn an_effect_runs_once_and_completed_stays_completed() {
        let d = dir("once");
        let (mut a, mut b) = (FileLedger::new(&d), FileLedger::new(&d));
        let t = token(a.try_reserve("send:invoice-7", &ctx()).unwrap());
        assert_eq!(b.try_reserve("send:invoice-7", &ctx()).unwrap(), ReserveOutcome::InFlightOrUnknown, "another worker waits");
        a.commit_completed("send:invoice-7", t, "receipt-digest", &ctx()).unwrap();
        assert_eq!(b.try_reserve("send:invoice-7", &ctx()).unwrap(), ReserveOutcome::AlreadyCompleted);
        assert!(a.release_pre_dispatch("send:invoice-7", t, "late", &ctx()).is_err(), "a completed effect is never released");
        assert!(matches!(b.try_reserve("send:invoice-8", &ctx()).unwrap(), ReserveOutcome::Reserved { .. }), "another effect is its own");
        let _ = fs::remove_dir_all(&d);
    }

    /// Reserved, then the process ended before any commit: after the
    /// restart the effect is in flight or unknown, never free to run again.
    #[test]
    fn a_reservation_survives_a_restart_as_unknown() {
        let d = dir("restart");
        let t = token(FileLedger::new(&d).try_reserve("pay:42", &ctx()).unwrap());
        let mut after = FileLedger::new(&d);
        assert_eq!(after.try_reserve("pay:42", &ctx()).unwrap(), ReserveOutcome::InFlightOrUnknown);
        assert!(after.release_pre_dispatch("pay:42", t.wrapping_add(1), "guess", &ctx()).is_err(), "only its own token releases it");
        assert_eq!(after.try_reserve("pay:42", &ctx()).unwrap(), ReserveOutcome::InFlightOrUnknown);
        let _ = fs::remove_dir_all(&d);
    }

    #[test]
    fn of_many_racing_workers_exactly_one_reserves() {
        let d = dir("race");
        let won: usize = (0..12)
            .map(|_| {
                let d = d.clone();
                std::thread::spawn(move || matches!(FileLedger::new(d).try_reserve("delete:file-3", &ctx()), Ok(ReserveOutcome::Reserved { .. })))
            })
            .collect::<Vec<_>>()
            .into_iter()
            .map(|h| h.join().unwrap() as usize)
            .sum();
        assert_eq!(won, 1);
        let _ = fs::remove_dir_all(&d);
    }

    /// The same reservation released, completed and marked unknown at once
    /// from many workers: exactly one transition wins and the record is
    /// whole. Repeated over fresh effects so interleavings vary.
    #[test]
    fn racing_transitions_on_one_reservation_leave_one_whole_outcome() {
        let d = dir("transitions");
        for round in 0..20 {
            let key = format!("send:round-{round}");
            let t = token(FileLedger::new(&d).try_reserve(&key, &ctx()).unwrap());
            let wins: Vec<(usize, bool)> = (0..9)
                .map(|i| {
                    let (d, key) = (d.clone(), key.clone());
                    std::thread::spawn(move || {
                        let mut l = FileLedger::new(d);
                        let ok = match i % 3 {
                            0 => l.release_pre_dispatch(&key, t, "cancelled", &ctx()),
                            1 => l.commit_completed(&key, t, "digest", &ctx()),
                            _ => l.commit_unknown(&key, t, "timed out", &ctx()),
                        }
                        .is_ok();
                        (i % 3, ok)
                    })
                })
                .collect::<Vec<_>>()
                .into_iter()
                .map(|h| h.join().unwrap())
                .collect();
            let after = state(&d, &key).expect("the record is there");
            // An unknown may be repeated (it changes nothing); release and complete happen once at most.
            let released = wins.iter().filter(|(k, ok)| *k == 0 && *ok).count();
            let completed = wins.iter().filter(|(k, ok)| *k == 1 && *ok).count();
            match after {
                Entry::Released { token } => assert!(token == t && released == 1 && completed == 0, "{wins:?}"),
                Entry::Completed { token, .. } => assert!(token == t && completed == 1 && released == 0, "{wins:?}"),
                Entry::Unknown { token, .. } => assert!(token == t && completed == 0 && released == 0, "{wins:?}"),
                other => panic!("not a finished state: {other:?}"),
            }
        }
        let _ = fs::remove_dir_all(&d);
    }

    /// Released, reserved again by someone else, then the first holder's
    /// stale token turns up: it can't release, complete or mark the new one.
    #[test]
    fn an_old_token_never_acts_on_a_newer_reservation() {
        let d = dir("aba");
        let mut first = FileLedger::new(&d);
        let t1 = token(first.try_reserve("type:form", &ctx()).unwrap());
        first.release_pre_dispatch("type:form", t1, "cancelled before dispatch", &ctx()).unwrap();
        assert!(first.release_pre_dispatch("type:form", t1, "twice", &ctx()).is_err(), "released once only");
        let t2 = token(FileLedger::new(&d).try_reserve("type:form", &ctx()).unwrap());
        assert_ne!(t1, t2);
        assert!(first.release_pre_dispatch("type:form", t1, "stale", &ctx()).is_err());
        assert!(first.commit_completed("type:form", t1, "stale", &ctx()).is_err());
        assert!(first.commit_unknown("type:form", t1, "stale", &ctx()).is_err());
        assert_eq!(state(&d, "type:form"), Some(Entry::Reserved { token: t2 }), "the new reservation is untouched");
        let _ = fs::remove_dir_all(&d);
    }

    #[test]
    fn a_stopped_or_late_run_reserves_nothing() {
        let d = dir("stopped");
        let stopped = ExecutionContext::new("mission", Instant::now() + Duration::from_secs(60), Arc::new(AtomicBool::new(true)));
        assert!(FileLedger::new(&d).try_reserve("send:x", &stopped).is_err());
        let late = ExecutionContext::new("mission", Instant::now(), Arc::new(AtomicBool::new(false)));
        assert!(FileLedger::new(&d).try_reserve("send:x", &late).is_err());
        assert!(matches!(FileLedger::new(&d).try_reserve("send:x", &ctx()).unwrap(), ReserveOutcome::Reserved { .. }), "nothing was left behind");
        let _ = fs::remove_dir_all(&d);
    }

    #[test]
    fn unknown_is_kept_even_late_and_only_pre_dispatch_frees() {
        let d = dir("unknown");
        let mut l = FileLedger::new(&d);
        let t = token(l.try_reserve("type:form", &ctx()).unwrap());
        let late = ExecutionContext::new("mission", Instant::now(), Arc::new(AtomicBool::new(true)));
        l.commit_unknown("type:form", t, "timed out after sending", &late).unwrap();
        assert_eq!(l.try_reserve("type:form", &ctx()).unwrap(), ReserveOutcome::InFlightOrUnknown);
        assert!(l.release_pre_dispatch("type:form", t, "too late", &ctx()).is_err(), "an unknown is never released");
        assert!(l.commit_completed("type:form", t, "x", &ctx()).is_err(), "nor quietly turned into done");
        let t2 = token(l.try_reserve("type:other", &ctx()).unwrap());
        assert!(l.release_pre_dispatch("type:other", t2.wrapping_add(1), "wrong", &ctx()).is_err());
        l.release_pre_dispatch("type:other", t2, "cancelled before dispatch", &ctx()).unwrap();
        assert!(matches!(l.try_reserve("type:other", &ctx()).unwrap(), ReserveOutcome::Reserved { .. }));
        let _ = fs::remove_dir_all(&d);
    }

    #[test]
    fn a_damaged_record_or_no_storage_fails_closed() {
        let d = dir("damaged");
        let mut l = FileLedger::new(&d);
        fs::create_dir_all(&d).unwrap();
        fs::write(l.path("send:y"), b"{half a reco").unwrap();
        assert_eq!(l.try_reserve("send:y", &ctx()).unwrap(), ReserveOutcome::InFlightOrUnknown);
        fs::write(l.path("send:z"), b"").unwrap();
        assert_eq!(l.try_reserve("send:z", &ctx()).unwrap(), ReserveOutcome::InFlightOrUnknown, "an empty record stays blocked");
        let blocked = d.join("not-a-folder");
        fs::write(&blocked, b"x").unwrap();
        assert!(FileLedger::new(blocked.join("effects")).try_reserve("send:w", &ctx()).is_err());
        let _ = fs::remove_dir_all(&d);
    }

    /// Another transition holds the effect: a run that is stopped, or whose
    /// deadline comes first, stops waiting then (not after LOCK_WAIT), and
    /// changes nothing. Once the lock is free, a stopped run can still
    /// release its own reservation and record an unknown result.
    #[test]
    fn a_lock_wait_ends_at_the_deadline_or_the_stop() {
        let d = dir("wait");
        let mut l = FileLedger::new(&d);
        let t = token(l.try_reserve("send:busy", &ctx()).unwrap());
        let held = l.lock("send:busy", &ctx()).unwrap();
        let soon = ExecutionContext::new("mission", Instant::now() + Duration::from_millis(150), Arc::new(AtomicBool::new(false)));
        let started = Instant::now();
        assert!(l.commit_completed("send:busy", t, "receipt", &soon).is_err(), "busy past its deadline");
        let waited = started.elapsed();
        assert!(waited >= Duration::from_millis(100) && waited < Duration::from_secs(1), "waited {waited:?}");
        let stop = Arc::new(AtomicBool::new(false));
        let stopping = ExecutionContext::new("mission", Instant::now() + Duration::from_secs(60), Arc::clone(&stop));
        let flag = Arc::clone(&stop);
        let stopper = std::thread::spawn(move || {
            std::thread::sleep(Duration::from_millis(100));
            flag.store(true, std::sync::atomic::Ordering::SeqCst);
        });
        let started = Instant::now();
        assert!(l.release_pre_dispatch("send:busy", t, "stopped", &stopping).is_err(), "busy, then stopped");
        assert!(started.elapsed() < Duration::from_secs(1), "the Stop ended the wait: {:?}", started.elapsed());
        stopper.join().unwrap();
        assert!(matches!(state(&d, "send:busy"), Some(Entry::Reserved { token }) if token == t), "nothing changed while busy");
        drop(held);
        // Free now: the stopped run's own transitions still go through.
        l.commit_unknown("send:busy", t, "stopped after dispatch", &stopping).unwrap();
        assert!(matches!(state(&d, "send:busy"), Some(Entry::Unknown { .. })));
        let _ = fs::remove_dir_all(&d);
    }

    /// A run waiting for the lock is stopped, and the lock comes free right
    /// after: the wait may well end by getting the lock, but nothing is
    /// reserved for the stopped run. Repeated, since the order of its wake
    /// and the unlock varies.
    #[test]
    fn a_stop_then_an_unlock_reserves_nothing() {
        for round in 0..20 {
            let d = dir("stop-unlock");
            let holder = FileLedger::new(&d);
            let held = holder.lock("send:late", &ctx()).unwrap();
            let stop = Arc::new(AtomicBool::new(false));
            let run = ExecutionContext::new("mission", Instant::now() + Duration::from_secs(60), Arc::clone(&stop));
            let wd = d.clone();
            let waiting = std::thread::spawn(move || FileLedger::new(&wd).try_reserve("send:late", &run));
            std::thread::sleep(Duration::from_millis(30));
            stop.store(true, std::sync::atomic::Ordering::SeqCst);
            drop(held);
            let got = waiting.join().unwrap();
            assert!(!matches!(got, Ok(ReserveOutcome::Reserved { .. })), "round {round}: reserved for a stopped run: {got:?}");
            assert_eq!(state(&d, "send:late"), None, "round {round}: nothing written");
            let _ = fs::remove_dir_all(&d);
        }
    }

    /// Child for the kill test: takes the effect's lock, reserves, and dies
    /// while still holding the lock (abort: no destructors, no cleanup).
    #[test]
    #[ignore = "child process for a_process_killed_mid_transition_leaves_the_effect_blocked_not_stuck"]
    fn reserve_then_die_holding_the_lock() {
        let d = PathBuf::from(std::env::var("IZUKI_EFFECT_KILL_DIR").expect("the parent sets the folder"));
        let mut l = FileLedger::new(&d);
        token(l.try_reserve("send:killed", &ctx()).unwrap());
        let held = l.lock("send:killed", &ctx()).unwrap();
        std::mem::forget(held);
        std::process::abort();
    }

    /// A real process reserves and is killed while holding the effect's
    /// lock. The next process can take the lock at once (the OS let it go)
    /// and finds the effect in flight or unknown, never free.
    #[test]
    fn a_process_killed_mid_transition_leaves_the_effect_blocked_not_stuck() {
        let d = dir("kill");
        let child = std::process::Command::new(std::env::current_exe().expect("the test binary"))
            .args(["--exact", "effect_ledger::tests::reserve_then_die_holding_the_lock", "--ignored", "--nocapture"])
            .env("IZUKI_EFFECT_KILL_DIR", &d)
            .output()
            .expect("spawn the child");
        assert!(!child.status.success(), "the child must die, not finish");
        let started = Instant::now();
        let mut l = FileLedger::new(&d);
        assert_eq!(l.try_reserve("send:killed", &ctx()).unwrap(), ReserveOutcome::InFlightOrUnknown);
        assert!(started.elapsed() < LOCK_WAIT, "the dead process's lock was let go");
        assert!(matches!(state(&d, "send:killed"), Some(Entry::Reserved { .. })));
        let _ = fs::remove_dir_all(&d);
    }
}

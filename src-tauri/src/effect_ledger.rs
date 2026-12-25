//! A durable host ledger for `action_graph::IdempotencyLedger` (step 1 of the
//! integration plan in .collab/CHAT.md). Not wired into the app: it is only
//! built for tests until its review and the live adapter proof.
//!
//! One small file per effect, named by the SHA-256 of its key. Reserving
//! creates that file with `create_new`, which the file system does
//! atomically: of any number of threads, processes or restarts racing for
//! the same effect, exactly one gets `Reserved`, and nothing is dispatched
//! until that file is written and synced. A file that is there but can't be
//! read (a crash mid-write, damage) reads as in flight or unknown: never as
//! free to run. Only `release_pre_dispatch`, with the reservation's own
//! token, ever frees an effect again.

use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};

use crate::action_graph::{sha256_hex, ExecutionContext, IdempotencyLedger, LedgerError, ReserveOutcome};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "state", rename_all = "snake_case")]
enum Entry {
    Reserved { token: u64 },
    Completed { token: u64, evidence: String },
    Unknown { token: u64, reason: String },
}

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

    /// `None`: no entry. Unreadable or damaged reads as `Unknown`.
    fn read(path: &Path) -> Option<Entry> {
        match fs::read(path) {
            Ok(bytes) => Some(serde_json::from_slice(&bytes).unwrap_or(Entry::Unknown { token: 0, reason: "unreadable entry".into() })),
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => None,
            Err(e) => Some(Entry::Unknown { token: 0, reason: format!("unreadable entry ({e})") }),
        }
    }

    /// Replace an entry whole: written beside it, synced, then renamed over it.
    /// A failure leaves the old entry exactly as it was.
    fn replace(path: &Path, entry: &Entry) -> Result<(), LedgerError> {
        let tmp = path.with_extension("json.tmp");
        let write = || -> std::io::Result<()> {
            let mut f = fs::File::create(&tmp)?;
            f.write_all(&serde_json::to_vec(entry).unwrap_or_default())?;
            f.sync_all()?;
            fs::rename(&tmp, path)
        };
        write().map_err(|e| {
            let _ = fs::remove_file(&tmp);
            LedgerError(format!("couldn't save the effect record ({e})"))
        })
    }

    fn reserved_with(path: &Path, token: u64) -> Result<(), LedgerError> {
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
        fs::create_dir_all(&self.dir).map_err(|e| LedgerError(format!("couldn't open the effect records ({e})")))?;
        let path = self.path(effect_key);
        match OpenOptions::new().write(true).create_new(true).open(&path) {
            Ok(mut f) => {
                let token = rand::random::<u64>().max(1);
                let body = serde_json::to_vec(&Entry::Reserved { token }).unwrap_or_default();
                // If this fails the file stays, empty or partial: it reads as
                // unknown, so the effect stays blocked rather than free.
                f.write_all(&body).and_then(|_| f.sync_all()).map_err(|e| LedgerError(format!("couldn't save the reservation ({e})")))?;
                Ok(ReserveOutcome::Reserved { token })
            }
            Err(e) if e.kind() == std::io::ErrorKind::AlreadyExists => Ok(match Self::read(&path) {
                Some(Entry::Completed { .. }) => ReserveOutcome::AlreadyCompleted,
                // Gone between the two calls: someone released it just now.
                None => ReserveOutcome::BusyOrConflict,
                Some(_) => ReserveOutcome::InFlightOrUnknown,
            }),
            Err(e) => Err(LedgerError(format!("couldn't reserve the effect ({e})"))),
        }
    }

    fn commit_completed(&mut self, effect_key: &str, token: u64, evidence_digest: &str, _ctx: &ExecutionContext) -> Result<(), LedgerError> {
        let path = self.path(effect_key);
        Self::reserved_with(&path, token)?;
        Self::replace(&path, &Entry::Completed { token, evidence: evidence_digest.chars().take(256).collect() })
    }

    fn commit_unknown(&mut self, effect_key: &str, token: u64, reason: &str, _ctx: &ExecutionContext) -> Result<(), LedgerError> {
        // Recorded even when the run was stopped or ran out of time: the
        // effect may have happened. If the write fails the reservation stays,
        // which reads the same way (never free).
        let path = self.path(effect_key);
        match Self::read(&path) {
            Some(Entry::Reserved { token: t }) if t == token => {
                Self::replace(&path, &Entry::Unknown { token, reason: reason.chars().take(256).collect() })
            }
            Some(Entry::Unknown { token: t, .. }) if t == token => Ok(()),
            _ => Err(LedgerError("stale or missing reservation".into())),
        }
    }

    fn release_pre_dispatch(&mut self, effect_key: &str, token: u64, _reason: &str, _ctx: &ExecutionContext) -> Result<(), LedgerError> {
        let path = self.path(effect_key);
        Self::reserved_with(&path, token)?;
        fs::remove_file(&path).map_err(|e| LedgerError(format!("couldn't release the reservation ({e})")))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::atomic::AtomicBool;
    use std::sync::Arc;
    use std::time::{Duration, Instant};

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

    #[test]
    fn an_effect_runs_once_and_completed_stays_completed() {
        let d = dir("once");
        let (mut a, mut b) = (FileLedger::new(&d), FileLedger::new(&d));
        let t = token(a.try_reserve("send:invoice-7", &ctx()).unwrap());
        assert_eq!(b.try_reserve("send:invoice-7", &ctx()).unwrap(), ReserveOutcome::InFlightOrUnknown, "another worker waits");
        a.commit_completed("send:invoice-7", t, "receipt-digest", &ctx()).unwrap();
        assert_eq!(b.try_reserve("send:invoice-7", &ctx()).unwrap(), ReserveOutcome::AlreadyCompleted);
        assert!(matches!(b.try_reserve("send:invoice-8", &ctx()).unwrap(), ReserveOutcome::Reserved { .. }), "another effect is its own");
        let _ = fs::remove_dir_all(&d);
    }

    /// Reserved, then the process died before any commit: after the restart
    /// the effect is in flight or unknown, never free to run again.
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

    #[test]
    fn a_stopped_or_late_run_reserves_nothing() {
        let d = dir("stopped");
        let stop = Arc::new(AtomicBool::new(true));
        let stopped = ExecutionContext::new("mission", Instant::now() + Duration::from_secs(60), stop);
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
        // Freed only before dispatch, with its own token.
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
        assert_eq!(l.try_reserve("send:z", &ctx()).unwrap(), ReserveOutcome::InFlightOrUnknown, "a crash mid-reserve leaves it blocked");
        // The records' folder can't be made (a file is in the way): no reservation.
        let blocked = d.join("not-a-folder");
        fs::write(&blocked, b"x").unwrap();
        assert!(FileLedger::new(blocked.join("effects")).try_reserve("send:w", &ctx()).is_err());
        let _ = fs::remove_dir_all(&d);
    }
}

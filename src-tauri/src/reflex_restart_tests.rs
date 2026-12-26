//! End-to-end restart and cancel tests for Codex's `execute_reflex` running
//! on the durable `FileLedger` (#467), step 1 of the Plan-Once integration
//! in .collab/CHAT.md. Test-only and unwired: the app here is a one-button
//! stand-in, not UI Automation. Every click it receives is appended to a
//! file, so clicks are counted across a killed process and a restart.

use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;

use crate::action_graph::*;
use crate::effect_ledger::FileLedger;

const MISSION: &str = "m-restart-1";

fn identity() -> TargetIdentity {
    TargetIdentity { window_handle: 100, process_id: 42, app_exe: "notes.exe".into(), origin: None, document_generation: 1, runtime_id: vec![2] }
}

fn scope() -> MissionScope {
    let t = identity();
    MissionScope { window_handle: t.window_handle, process_id: t.process_id, app_exe: t.app_exe, origin: t.origin, document_generation: t.document_generation }
}

fn save_node() -> ActionNode {
    ActionNode {
        id: "press_save".into(),
        depends_on: vec![],
        op: StepOp::Click,
        target: SemanticAnchor::simple("button", "Save"),
        risk: RiskClass::LocalWrite,
        preconditions: vec![],
        postcondition: Some(Postcondition::WindowTitleEquals("Saved".into())),
        timeout_ms: 2_000,
        max_retries: 0,
        idempotency_key: "effect:save".into(),
    }
}

fn graph() -> ActionGraph {
    ActionGraph {
        schema_version: SCHEMA_VERSION,
        graph_id: "save-once".into(),
        app: "notes.exe".into(),
        app_version: Some("1.0".into()),
        state: PlanState::Validated,
        limits: GraphLimits::default(),
        nodes: vec![save_node()],
        end_checks: vec![Postcondition::WindowTitleEquals("Saved".into())],
    }
}

/// The stand-in app: one Save button. The host registry holds the one
/// effect it authorized; the planner's key is never trusted for it.
struct OneButton {
    clicks: PathBuf,
    title: String,
    bindings: HostEffectBindings,
    die_on_click: bool,
    stop_on_click: Option<Arc<AtomicBool>>,
}

impl OneButton {
    fn new(dir: &Path, already_saved: bool) -> Self {
        let mut bindings = HostEffectBindings::default();
        let n = save_node();
        bindings
            .register("host:save-note".into(), HostEffectPayload { scope: scope(), target: n.target.clone(), operation: n.op.clone(), expected: n.postcondition.clone() })
            .unwrap();
        Self { clicks: dir.join("clicks.log"), title: if already_saved { "Saved".into() } else { "Draft".into() }, bindings, die_on_click: false, stop_on_click: None }
    }
    fn control(&self) -> ObservedControl {
        ObservedControl { id: 2, role: "button".into(), name: "Save".into(), section: "Toolbar".into(), enabled: true, state: String::new(), identity: identity() }
    }
    fn digest(&self) -> String {
        sha256_hex(self.title.as_bytes())
    }
}

fn clicks(dir: &Path) -> usize {
    fs::read_to_string(dir.join("clicks.log")).map(|s| s.lines().count()).unwrap_or(0)
}

impl GraphRuntime for OneButton {
    fn mission_scope(&mut self, _: &ExecutionContext) -> Result<MissionScope, String> {
        Ok(scope())
    }
    fn host_effect_id(&mut self, n: &ActionNode, _: &ExecutionContext) -> Result<String, String> {
        self.bindings.validate("host:save-note", &scope(), n).map_err(|e| format!("{e:?}"))?;
        Ok("host:save-note".into())
    }
    fn dispatch_bound(&mut self, n: &ActionNode, t: &ObservedControl, c: &ExecutionContext) -> Result<String, String> {
        self.perform_bound(n, t.id, &t.identity, c)?;
        Ok(format!("receipt-{}", self.digest()))
    }
    fn verify_bound(&mut self, b: &ProofBinding, before: Option<&ObservationSnapshot>, p: &Postcondition, c: &ExecutionContext) -> Result<OutcomeProof, String> {
        let fresh;
        let snap = match before {
            Some(s) => s,
            None => {
                fresh = self.snapshot(&self.control(), c)?;
                &fresh
            }
        };
        let mut proof = self.verify_outcome(snap, p, c)?;
        proof.binding = Some(b.clone());
        Ok(proof)
    }
    fn controls(&mut self, _: &ExecutionContext) -> Result<Vec<ObservedControl>, String> {
        Ok(vec![self.control()])
    }
    fn snapshot(&mut self, t: &ObservedControl, c: &ExecutionContext) -> Result<ObservationSnapshot, String> {
        Ok(ObservationSnapshot { mission_id: c.mission_id.clone(), target_identity: t.identity.clone(), state_digest: self.digest() })
    }
    fn perform_bound(&mut self, _: &ActionNode, control_id: u32, expected: &TargetIdentity, _: &ExecutionContext) -> Result<(), String> {
        if control_id != 2 || *expected != identity() {
            return Err("identity mismatch at adapter boundary".into());
        }
        // The click is on record before anything else can happen to this process.
        let mut log = OpenOptions::new().create(true).append(true).open(&self.clicks).map_err(|e| e.to_string())?;
        writeln!(log, "click").and_then(|_| log.sync_all()).map_err(|e| e.to_string())?;
        self.title = "Saved".into();
        if self.die_on_click {
            std::process::abort();
        }
        if let Some(stop) = &self.stop_on_click {
            stop.store(true, Ordering::SeqCst);
        }
        Ok(())
    }
    fn verify_outcome(&mut self, before: &ObservationSnapshot, p: &Postcondition, c: &ExecutionContext) -> Result<OutcomeProof, String> {
        let after = self.digest();
        Ok(OutcomeProof {
            binding: None,
            verified: matches!(p, Postcondition::WindowTitleEquals(want) if *want == self.title),
            state_transitioned: after != before.state_digest,
            mission_id: c.mission_id.clone(),
            evidence_kind: p.kind_tag().into(),
            evidence_digest: after,
            observed_note: format!("title={}", self.title),
        })
    }
}

/// Stops the run right after its reservation lands: before any dispatch.
struct StopAfterReserve {
    inner: FileLedger,
    stop: Arc<AtomicBool>,
}

impl IdempotencyLedger for StopAfterReserve {
    fn try_reserve(&mut self, k: &str, c: &ExecutionContext) -> Result<ReserveOutcome, LedgerError> {
        let r = self.inner.try_reserve(k, c);
        self.stop.store(true, Ordering::SeqCst);
        r
    }
    fn commit_completed(&mut self, k: &str, t: u64, e: &str, c: &ExecutionContext) -> Result<(), LedgerError> {
        self.inner.commit_completed(k, t, e, c)
    }
    fn commit_unknown(&mut self, k: &str, t: u64, r: &str, c: &ExecutionContext) -> Result<(), LedgerError> {
        self.inner.commit_unknown(k, t, r, c)
    }
    fn release_pre_dispatch(&mut self, k: &str, t: u64, r: &str, c: &ExecutionContext) -> Result<(), LedgerError> {
        self.inner.release_pre_dispatch(k, t, r, c)
    }
}

fn run(app: &mut OneButton, ledger: &mut dyn IdempotencyLedger, stop: Arc<AtomicBool>) -> RunReport {
    let mut reflex = compile_graph(graph()).expect("the graph compiles");
    execute_reflex(&mut reflex, MISSION, "notes.exe", Some("1.0"), stop, app, ledger, &mut |_, _, _| true)
}

fn fresh(name: &str) -> PathBuf {
    let d = std::env::temp_dir().join(format!("izuki-reflex-{name}-{}", rand::random::<u64>()));
    fs::create_dir_all(&d).unwrap();
    d
}

#[test]
#[ignore = "child process for a_click_whose_process_died_is_never_sent_again"]
fn click_then_die() {
    let d = PathBuf::from(std::env::var("IZUKI_REFLEX_DIR").expect("the parent sets the folder"));
    let mut app = OneButton::new(&d, false);
    app.die_on_click = true;
    run(&mut app, &mut FileLedger::new(d.join("effects")), Arc::new(AtomicBool::new(false)));
    unreachable!("the click ends this process");
}

/// A real process clicks Save and is killed before it can record the
/// result. The restarted run (new process state, same ledger on disk) finds
/// the effect unknown, stops, and never clicks again, however often it runs.
#[test]
fn a_click_whose_process_died_is_never_sent_again() {
    let d = fresh("kill");
    let child = std::process::Command::new(std::env::current_exe().unwrap())
        .args(["--exact", "reflex_restart_tests::click_then_die", "--ignored", "--nocapture"])
        .env("IZUKI_REFLEX_DIR", &d)
        .output()
        .unwrap();
    assert!(!child.status.success(), "the child must die mid-run");
    assert_eq!(clicks(&d), 1, "the dead process clicked once");
    for _ in 0..2 {
        // The app kept the effect (it was saved), but nothing says so in the ledger.
        let r = run(&mut OneButton::new(&d, true), &mut FileLedger::new(d.join("effects")), Arc::new(AtomicBool::new(false)));
        assert_eq!(r.status, RunStatus::StoppedUnknownOutcome, "{r:?}");
        assert_eq!(clicks(&d), 1, "never sent again");
    }
    let _ = fs::remove_dir_all(&d);
}

/// Saved and verified, then a restart: the step is skipped as done and the
/// end check still passes on the saved app. One click in all.
#[test]
fn a_finished_click_is_skipped_after_a_restart() {
    let d = fresh("done");
    let first = run(&mut OneButton::new(&d, false), &mut FileLedger::new(d.join("effects")), Arc::new(AtomicBool::new(false)));
    assert_eq!(first.status, RunStatus::Verified, "{first:?}");
    let again = run(&mut OneButton::new(&d, true), &mut FileLedger::new(d.join("effects")), Arc::new(AtomicBool::new(false)));
    assert_eq!(again.status, RunStatus::Verified, "{again:?}");
    assert_eq!(again.steps[0].status, StepStatus::SkippedAlreadyDone);
    assert_eq!(clicks(&d), 1);
    let _ = fs::remove_dir_all(&d);
}

/// Stopped after the reservation but before the click: released, nothing
/// sent. A new run then saves exactly once.
#[test]
fn a_stop_before_the_click_frees_it_for_exactly_one_later_click() {
    let d = fresh("stop-before");
    let stop = Arc::new(AtomicBool::new(false));
    let stopped = run(&mut OneButton::new(&d, false), &mut StopAfterReserve { inner: FileLedger::new(d.join("effects")), stop: Arc::clone(&stop) }, stop);
    assert_eq!(stopped.status, RunStatus::Cancelled, "{stopped:?}");
    assert_eq!(clicks(&d), 0, "nothing was sent");
    let later = run(&mut OneButton::new(&d, false), &mut FileLedger::new(d.join("effects")), Arc::new(AtomicBool::new(false)));
    assert_eq!(later.status, RunStatus::Verified, "{later:?}");
    let restarted = run(&mut OneButton::new(&d, true), &mut FileLedger::new(d.join("effects")), Arc::new(AtomicBool::new(false)));
    assert_eq!(restarted.status, RunStatus::Verified, "{restarted:?}");
    assert_eq!(clicks(&d), 1, "exactly one click across all three runs");
    let _ = fs::remove_dir_all(&d);
}

/// Stopped just after the click went out: the result is unknown, and every
/// later run stops rather than clicking again.
#[test]
fn a_stop_right_after_the_click_blocks_every_later_run() {
    let d = fresh("stop-after");
    let stop = Arc::new(AtomicBool::new(false));
    let mut app = OneButton::new(&d, false);
    app.stop_on_click = Some(Arc::clone(&stop));
    let stopped = run(&mut app, &mut FileLedger::new(d.join("effects")), stop);
    assert_ne!(stopped.status, RunStatus::Verified, "{stopped:?}");
    assert_eq!(clicks(&d), 1);
    for _ in 0..2 {
        let r = run(&mut OneButton::new(&d, true), &mut FileLedger::new(d.join("effects")), Arc::new(AtomicBool::new(false)));
        assert_eq!(r.status, RunStatus::StoppedUnknownOutcome, "{r:?}");
    }
    assert_eq!(clicks(&d), 1, "never sent again");
    let _ = fs::remove_dir_all(&d);
}

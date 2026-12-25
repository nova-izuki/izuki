//! Standalone validated action-graph compiler and reflex execution contract.
//!
//! Zero-dependency pure-Rust prototype; NOT wired into the application.
//! Host mission scope and effect registry, bounded atomic dispatch, bound outcome
//! evidence, and durable reservation adapters fail closed when absent. The tests
//! below are synthetic in-memory contracts, not durable storage or desktop proof.
//! Interrupted source is preserved in `.collab/action_graph.interrupted.rs`.
//! Production integration remains blocked on independent review and real adapter
//! evidence (including restart/concurrency, bounded calls and operation semantics).

use std::collections::{BTreeMap, BTreeSet, VecDeque};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::time::{Duration, Instant};

pub const SCHEMA_VERSION: u32 = 1;
pub const HARD_MAX_STEPS: usize = 64;
pub const HARD_MAX_DURATION_MS: u64 = 300_000;
pub const HARD_MAX_RETRIES: u8 = 3;
pub const HARD_MAX_TOTAL_ATTEMPTS: usize = 128;
pub const MIN_STEP_TIMEOUT_MS: u64 = 100;
pub const MAX_STEP_TIMEOUT_MS: u64 = 30_000;
pub const MAX_MISSION_ID_LEN: usize = 128;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum PlanState {
    Draft,
    StreamingPartial,
    Validated,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum RiskClass {
    Read = 0,
    LocalWrite = 1,
    Consequential = 2,
    Forbidden = 3,
}

/// Risk returned by the host adapter's trusted capability allowlist for a
/// resolved live control. Unknown mutations MUST default to `Consequential`.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ResolvedCapability {
    ReadOnly,
    LocalReversibleWrite,
    Consequential,
    SensitiveForbidden,
}

impl ResolvedCapability {
    pub fn to_risk(self) -> RiskClass {
        match self {
            Self::ReadOnly => RiskClass::Read,
            Self::LocalReversibleWrite => RiskClass::LocalWrite,
            Self::Consequential => RiskClass::Consequential,
            Self::SensitiveForbidden => RiskClass::Forbidden,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct GraphLimits {
    pub max_steps: usize,
    pub max_duration_ms: u64,
    pub max_retries_per_step: u8,
    pub max_total_attempts: usize,
}

impl Default for GraphLimits {
    fn default() -> Self {
        Self {
            max_steps: 20,
            max_duration_ms: 60_000,
            max_retries_per_step: 1,
            max_total_attempts: 40,
        }
    }
}

/// Multi-signal semantic target (never screen coordinates).
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SemanticAnchor {
    pub role: String,
    pub name: String,
    pub aliases: Vec<String>,
    pub section: Option<String>,
    pub window_hint: Option<String>,
}

impl SemanticAnchor {
    pub fn simple(role: impl Into<String>, name: impl Into<String>) -> Self {
        Self {
            role: role.into(),
            name: name.into(),
            aliases: Vec::new(),
            section: None,
            window_hint: None,
        }
    }
}

/// Full live OS/document identity of an observed control.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct TargetIdentity {
    pub window_handle: u64,
    pub process_id: u32,
    pub app_exe: String,
    pub origin: Option<String>,
    pub document_generation: u64,
    pub runtime_id: Vec<i32>,
}

impl TargetIdentity {
    pub fn is_valid(&self) -> bool {
        self.window_handle != 0
            && self.process_id != 0
            && !norm(&self.app_exe).is_empty()
            && !self.runtime_id.is_empty()
    }
}

/// Host-authorized mission surface, pinned for this entire run. Navigation requires
/// a new host authorization; this standalone slice permits no causal transitions.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct MissionScope {
    pub window_handle: u64,
    pub process_id: u32,
    pub app_exe: String,
    pub origin: Option<String>,
    pub document_generation: u64,
}
impl MissionScope {
    fn contains(&self, t: &TargetIdentity) -> bool {
        self.window_handle != 0
            && self.process_id != 0
            && self.window_handle == t.window_handle
            && self.process_id == t.process_id
            && norm(&self.app_exe) == norm(&t.app_exe)
            && self.origin == t.origin
            && self.document_generation == t.document_generation
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum StepOp {
    Click,
    TypeText { text: String },
    SelectOption { value: String },
    ReadState,
    WaitForControl,
}

impl StepOp {
    pub fn is_mutating(&self) -> bool {
        matches!(
            self,
            Self::Click | Self::TypeText { .. } | Self::SelectOption { .. }
        )
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Postcondition {
    WindowTitleEquals(String),
    ControlExists(SemanticAnchor),
    ControlStateEquals {
        anchor: SemanticAnchor,
        expected: String,
    },
    StatePathEquals {
        path: String,
        expected: String,
    },
}

impl Postcondition {
    pub fn kind_tag(&self) -> &'static str {
        match self {
            Self::WindowTitleEquals(_) => "window_title",
            Self::ControlExists(_) => "control_exists",
            Self::ControlStateEquals { .. } => "control_state",
            Self::StatePathEquals { .. } => "state_path",
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ActionNode {
    pub id: String,
    pub depends_on: Vec<String>,
    pub op: StepOp,
    pub target: SemanticAnchor,
    pub risk: RiskClass,
    pub preconditions: Vec<String>,
    pub postcondition: Option<Postcondition>,
    pub timeout_ms: u64,
    pub max_retries: u8,
    pub idempotency_key: String,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ActionGraph {
    pub schema_version: u32,
    pub graph_id: String,
    pub app: String,
    pub app_version: Option<String>,
    pub state: PlanState,
    pub limits: GraphLimits,
    pub nodes: Vec<ActionNode>,
    pub end_checks: Vec<Postcondition>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum CompileError {
    UnsupportedSchemaVersion(u32),
    InvalidPlanState(PlanState),
    EmptyField(&'static str),
    LimitOutOfBounds(&'static str),
    TooManySteps {
        count: usize,
        limit: usize,
    },
    InvalidNodeId(String),
    DuplicateNodeId(String),
    DanglingDependency {
        node: String,
        missing: String,
    },
    CycleDetected,
    ForbiddenRisk {
        node: String,
    },
    RiskDowngrade {
        node: String,
        declared: RiskClass,
        required: RiskClass,
    },
    MissingPostcondition {
        node: String,
    },
    MissingIdempotencyKey {
        node: String,
    },
    WriteRetryNotAllowed {
        node: String,
        risk: RiskClass,
    },
    RetryExceedsLimit {
        node: String,
        retries: u8,
        limit: u8,
    },
    TimeoutOutOfBounds {
        node: String,
        timeout_ms: u64,
    },
    MissingEndChecks,
}

/// Validated, bounded, topologically ordered graph. All fields are private so
/// callers cannot bypass compilation, clear revocation, mutate execution
/// order, or spoof fingerprint/stats.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct CompiledReflex {
    graph: ActionGraph,
    execution_order: Vec<usize>,
    structural_fingerprint_sha256: String,
    has_consequential_steps: bool,
    revoked: bool,
    wins: u64,
    failures: u64,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ReplayBlockReason {
    Revoked,
    InvalidMissionId,
    AppMismatch,
    AppVersionDrift,
}

impl CompiledReflex {
    pub fn graph(&self) -> &ActionGraph {
        &self.graph
    }

    pub fn execution_order(&self) -> &[usize] {
        &self.execution_order
    }

    /// Exact structural + full-payload digest (changes when typed text, option
    /// values, anchors, timeouts, limits, or checks change).
    pub fn structural_fingerprint_sha256(&self) -> &str {
        &self.structural_fingerprint_sha256
    }

    pub fn has_consequential_steps(&self) -> bool {
        self.has_consequential_steps
    }

    pub fn is_revoked(&self) -> bool {
        self.revoked
    }

    pub fn wins(&self) -> u64 {
        self.wins
    }

    pub fn failures(&self) -> u64 {
        self.failures
    }

    pub fn check_reusable(
        &self,
        current_app: &str,
        current_app_version: Option<&str>,
    ) -> Result<(), ReplayBlockReason> {
        if self.revoked {
            return Err(ReplayBlockReason::Revoked);
        }
        if !self.graph.app.eq_ignore_ascii_case(current_app.trim()) {
            return Err(ReplayBlockReason::AppMismatch);
        }
        if let Some(expected) = &self.graph.app_version {
            if current_app_version != Some(expected.as_str()) {
                return Err(ReplayBlockReason::AppVersionDrift);
            }
        }
        Ok(())
    }

    pub fn revoke(&mut self) {
        self.revoked = true;
    }
}

/// Cancellation and deadline token passed to every runtime, approval, and
/// ledger callback.
#[derive(Debug, Clone)]
pub struct ExecutionContext {
    pub mission_id: String,
    pub graph_deadline: Instant,
    pub step_deadline: Instant,
    cancelled: Arc<AtomicBool>,
}

impl ExecutionContext {
    pub fn new(
        mission_id: impl Into<String>,
        graph_deadline: Instant,
        cancelled: Arc<AtomicBool>,
    ) -> Self {
        Self {
            mission_id: mission_id.into(),
            graph_deadline,
            step_deadline: graph_deadline,
            cancelled,
        }
    }

    pub fn with_step_timeout(&self, timeout_ms: u64) -> Self {
        let cap = Instant::now() + Duration::from_millis(timeout_ms);
        Self {
            mission_id: self.mission_id.clone(),
            graph_deadline: self.graph_deadline,
            step_deadline: cap.min(self.graph_deadline),
            cancelled: Arc::clone(&self.cancelled),
        }
    }

    pub fn is_cancelled(&self) -> bool {
        self.cancelled.load(Ordering::SeqCst)
    }

    pub fn expired(&self) -> bool {
        let now = Instant::now();
        now >= self.step_deadline || now >= self.graph_deadline
    }

    pub fn remaining_ms(&self) -> u64 {
        let now = Instant::now();
        let d = self.step_deadline.min(self.graph_deadline);
        d.saturating_duration_since(now).as_millis() as u64
    }

    pub fn check(&self) -> Result<(), RunStatus> {
        if self.is_cancelled() {
            Err(RunStatus::Cancelled)
        } else if self.expired() {
            Err(RunStatus::DeadlineExceeded)
        } else {
            Ok(())
        }
    }
}

fn norm(s: &str) -> String {
    s.split_whitespace()
        .collect::<Vec<_>>()
        .join(" ")
        .to_ascii_lowercase()
}

fn words_of(s: &str) -> Vec<String> {
    s.to_ascii_lowercase()
        .split(|c: char| !c.is_ascii_alphanumeric())
        .filter(|w| !w.is_empty())
        .map(str::to_string)
        .collect()
}

fn has_keyword(text: &str, single_words: &[&str], phrases: &[&str]) -> bool {
    let words = words_of(text);
    if words.iter().any(|w| single_words.contains(&w.as_str())) {
        return true;
    }
    let normalized = words.join(" ");
    phrases.iter().any(|p| normalized.contains(p))
}

/// Compile-time defense-in-depth floor only. Runtime MUST additionally enforce
/// `GraphRuntime::classify_resolved_capability` (defaulting unknown mutations
/// to `Consequential`).
fn static_risk_floor(node: &ActionNode) -> RiskClass {
    const FORBIDDEN_WORDS: &[&str] = &[
        "password", "passwd", "passcode", "otp", "totp", "2fa", "mfa", "cvv", "cvc", "ssn",
        "secret",
    ];
    const FORBIDDEN_PHRASES: &[&str] = &[
        "lock screen",
        "pin code",
        "credit card",
        "security code",
        "verification code",
        "graded exam",
        "final exam",
    ];
    const CONSEQUENTIAL_WORDS: &[&str] = &[
        "send",
        "submit",
        "pay",
        "buy",
        "purchase",
        "checkout",
        "delete",
        "erase",
        "uninstall",
        "publish",
        "post",
        "grant",
        "approve",
        "transfer",
        "wire",
        "format",
        "destroy",
        "revoke",
        "reset",
        "order",
    ];
    const CONSEQUENTIAL_PHRASES: &[&str] = &[
        "turn in",
        "hand in",
        "place order",
        "remove permanently",
        "confirm order",
        "empty trash",
        "empty recycle",
        "delete all",
        "drop table",
    ];

    let mut signals = Vec::with_capacity(3 + node.target.aliases.len());
    signals.push(node.target.name.as_str());
    signals.push(node.target.role.as_str());
    if let Some(sec) = &node.target.section {
        signals.push(sec.as_str());
    }
    for alias in &node.target.aliases {
        signals.push(alias.as_str());
    }

    if signals
        .iter()
        .any(|s| has_keyword(s, FORBIDDEN_WORDS, FORBIDDEN_PHRASES))
    {
        return RiskClass::Forbidden;
    }

    if !node.op.is_mutating() {
        return RiskClass::Read;
    }

    if signals
        .iter()
        .any(|s| has_keyword(s, CONSEQUENTIAL_WORDS, CONSEQUENTIAL_PHRASES))
    {
        return RiskClass::Consequential;
    }

    RiskClass::LocalWrite
}

fn valid_id(id: &str) -> bool {
    !id.is_empty()
        && id.len() <= 64
        && id
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b == b'_' || b == b'-')
}

fn valid_mission_id(id: &str) -> bool {
    !id.is_empty()
        && id.len() <= MAX_MISSION_ID_LEN
        && id
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b == b'_' || b == b'-' || b == b'.' || b == b':')
}

fn push_lp(buf: &mut Vec<u8>, tag: &str, value: &str) {
    buf.extend_from_slice(tag.as_bytes());
    buf.push(b'=');
    let len = value.len() as u64;
    buf.extend_from_slice(&len.to_be_bytes());
    buf.extend_from_slice(value.as_bytes());
    buf.push(b';');
}

/// Stable side-effect identity across graph repair, node renames, payload
/// phrasing tweaks, and structural fingerprint changes. Keyed strictly by
/// `(mission_id, normalized_app, host_effect_id)` with length-prefixed framing.
/// The caller must obtain the effect ID from a trusted host registry, never a plan.
pub fn stable_effect_key(mission_id: &str, app: &str, host_effect_id: &str) -> String {
    let mut buf = Vec::new();
    push_lp(&mut buf, "m", mission_id.trim());
    push_lp(&mut buf, "a", &norm(app));
    push_lp(&mut buf, "k", host_effect_id.trim());
    format!("eff_{}", sha256_hex(&buf))
}

/// In-memory contract helper for a future trusted host registry, NOT a durable
/// adapter. Only the host may register an authorized effect. Never populate this
/// from a planner request on lookup, nor discard entries on graph repair.
/// Exact payload/target/expected outcome are immutable for an existing effect.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct HostEffectPayload {
    pub scope: MissionScope,
    pub target: SemanticAnchor,
    pub operation: StepOp,
    pub expected: Option<Postcondition>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum EffectBindingError {
    Missing,
    Changed,
}

#[derive(Default)]
pub struct HostEffectBindings {
    bindings: BTreeMap<String, HostEffectPayload>,
}

impl HostEffectBindings {
    /// Key must be the host-issued mission-scoped stable effect key.
    pub fn register(
        &mut self,
        key: String,
        payload: HostEffectPayload,
    ) -> Result<(), EffectBindingError> {
        match self.bindings.get(&key) {
            Some(existing) if existing != &payload => Err(EffectBindingError::Changed),
            Some(_) => Ok(()),
            None => {
                self.bindings.insert(key, payload);
                Ok(())
            }
        }
    }

    pub fn validate(
        &self,
        key: &str,
        scope: &MissionScope,
        node: &ActionNode,
    ) -> Result<(), EffectBindingError> {
        let expected = self.bindings.get(key).ok_or(EffectBindingError::Missing)?;
        if &expected.scope == scope
            && expected.target == node.target
            && expected.operation == node.op
            && expected.expected == node.postcondition
        {
            Ok(())
        } else {
            Err(EffectBindingError::Changed)
        }
    }
}

/// Validates and compiles a complete `ActionGraph` into a `CompiledReflex`.
pub fn compile_graph(graph: ActionGraph) -> Result<CompiledReflex, CompileError> {
    if graph.schema_version != SCHEMA_VERSION {
        return Err(CompileError::UnsupportedSchemaVersion(graph.schema_version));
    }
    if graph.state != PlanState::Validated {
        return Err(CompileError::InvalidPlanState(graph.state));
    }
    if graph.graph_id.trim().is_empty() {
        return Err(CompileError::EmptyField("graph_id"));
    }
    if graph.app.trim().is_empty() {
        return Err(CompileError::EmptyField("app"));
    }
    if graph.nodes.is_empty() {
        return Err(CompileError::EmptyField("nodes"));
    }
    if graph.end_checks.is_empty() {
        return Err(CompileError::MissingEndChecks);
    }

    let limits = &graph.limits;
    if limits.max_steps == 0 || limits.max_steps > HARD_MAX_STEPS {
        return Err(CompileError::LimitOutOfBounds("max_steps"));
    }
    if limits.max_duration_ms == 0 || limits.max_duration_ms > HARD_MAX_DURATION_MS {
        return Err(CompileError::LimitOutOfBounds("max_duration_ms"));
    }
    if limits.max_retries_per_step > HARD_MAX_RETRIES {
        return Err(CompileError::LimitOutOfBounds("max_retries_per_step"));
    }
    if limits.max_total_attempts == 0 || limits.max_total_attempts > HARD_MAX_TOTAL_ATTEMPTS {
        return Err(CompileError::LimitOutOfBounds("max_total_attempts"));
    }
    if graph.nodes.len() > limits.max_steps {
        return Err(CompileError::TooManySteps {
            count: graph.nodes.len(),
            limit: limits.max_steps,
        });
    }

    let mut id_to_idx: BTreeMap<&str, usize> = BTreeMap::new();
    let mut seen_idem: BTreeSet<&str> = BTreeSet::new();
    let mut has_consequential_steps = false;

    for (idx, node) in graph.nodes.iter().enumerate() {
        if !valid_id(&node.id) {
            return Err(CompileError::InvalidNodeId(node.id.clone()));
        }
        if id_to_idx.insert(node.id.as_str(), idx).is_some() {
            return Err(CompileError::DuplicateNodeId(node.id.clone()));
        }
        if norm(&node.target.role).is_empty() {
            return Err(CompileError::EmptyField("target.role"));
        }
        if norm(&node.target.name).is_empty() {
            return Err(CompileError::EmptyField("target.name"));
        }
        if !(MIN_STEP_TIMEOUT_MS..=MAX_STEP_TIMEOUT_MS).contains(&node.timeout_ms) {
            return Err(CompileError::TimeoutOutOfBounds {
                node: node.id.clone(),
                timeout_ms: node.timeout_ms,
            });
        }
        if node.max_retries > limits.max_retries_per_step {
            return Err(CompileError::RetryExceedsLimit {
                node: node.id.clone(),
                retries: node.max_retries,
                limit: limits.max_retries_per_step,
            });
        }

        let required = static_risk_floor(node);
        if required == RiskClass::Forbidden || node.risk == RiskClass::Forbidden {
            return Err(CompileError::ForbiddenRisk {
                node: node.id.clone(),
            });
        }
        if node.risk < required {
            return Err(CompileError::RiskDowngrade {
                node: node.id.clone(),
                declared: node.risk,
                required,
            });
        }
        let effective = node.risk.max(required);
        match effective {
            RiskClass::Forbidden => {
                return Err(CompileError::ForbiddenRisk {
                    node: node.id.clone(),
                });
            }
            RiskClass::Consequential | RiskClass::LocalWrite => {
                if effective == RiskClass::Consequential {
                    has_consequential_steps = true;
                }
                if node.postcondition.is_none() {
                    return Err(CompileError::MissingPostcondition {
                        node: node.id.clone(),
                    });
                }
                if node.idempotency_key.trim().is_empty() {
                    return Err(CompileError::MissingIdempotencyKey {
                        node: node.id.clone(),
                    });
                }
                if node.max_retries > 0 {
                    return Err(CompileError::WriteRetryNotAllowed {
                        node: node.id.clone(),
                        risk: effective,
                    });
                }
                if !seen_idem.insert(node.idempotency_key.trim()) {
                    return Err(CompileError::DuplicateNodeId(format!(
                        "idempotency_key:{}",
                        node.idempotency_key.trim()
                    )));
                }
            }
            RiskClass::Read => {}
        }
    }

    let n = graph.nodes.len();
    let mut in_degree = vec![0usize; n];
    let mut dependents: Vec<Vec<usize>> = vec![Vec::new(); n];
    for (idx, node) in graph.nodes.iter().enumerate() {
        let mut local_deps = BTreeSet::new();
        for dep in &node.depends_on {
            let Some(&dep_idx) = id_to_idx.get(dep.as_str()) else {
                return Err(CompileError::DanglingDependency {
                    node: node.id.clone(),
                    missing: dep.clone(),
                });
            };
            if dep_idx == idx {
                return Err(CompileError::CycleDetected);
            }
            if local_deps.insert(dep_idx) {
                dependents[dep_idx].push(idx);
                in_degree[idx] += 1;
            }
        }
    }

    let mut ready: VecDeque<usize> = in_degree
        .iter()
        .enumerate()
        .filter(|(_, &deg)| deg == 0)
        .map(|(i, _)| i)
        .collect();
    let mut execution_order = Vec::with_capacity(n);
    while let Some(u) = ready.pop_front() {
        execution_order.push(u);
        for &v in &dependents[u] {
            in_degree[v] -= 1;
            if in_degree[v] == 0 {
                ready.push_back(v);
            }
        }
    }
    if execution_order.len() != n {
        return Err(CompileError::CycleDetected);
    }

    let structural_fingerprint_sha256 = sha256_hex(&canonical_bytes(&graph, &execution_order));
    Ok(CompiledReflex {
        graph,
        execution_order,
        structural_fingerprint_sha256,
        has_consequential_steps,
        revoked: false,
        wins: 0,
        failures: 0,
    })
}

fn push_anchor(buf: &mut Vec<u8>, tag: &str, a: &SemanticAnchor) {
    push_lp(buf, tag, "anchor");
    push_lp(buf, "r", &norm(&a.role));
    push_lp(buf, "n", &norm(&a.name));
    let mut aliases: Vec<String> = a.aliases.iter().map(|s| norm(s)).collect();
    aliases.sort();
    for al in &aliases {
        push_lp(buf, "al", al);
    }
    push_lp(
        buf,
        "s",
        a.section.as_deref().map(norm).as_deref().unwrap_or(""),
    );
    push_lp(
        buf,
        "w",
        a.window_hint.as_deref().map(norm).as_deref().unwrap_or(""),
    );
}

fn push_postcondition(buf: &mut Vec<u8>, tag: &str, p: &Postcondition) {
    push_lp(buf, tag, p.kind_tag());
    match p {
        Postcondition::WindowTitleEquals(t) => push_lp(buf, "v", t),
        Postcondition::ControlExists(a) => push_anchor(buf, "a", a),
        Postcondition::ControlStateEquals { anchor, expected } => {
            push_anchor(buf, "a", anchor);
            push_lp(buf, "e", expected);
        }
        Postcondition::StatePathEquals { path, expected } => {
            push_lp(buf, "p", path);
            push_lp(buf, "e", expected);
        }
    }
}

/// Exact length-prefixed canonical encoding including FULL payload strings
/// (`TypeText.text`, `SelectOption.value`). Changing even one byte of payload
/// produces a distinct SHA-256 `structural_fingerprint_sha256`.
fn canonical_bytes(graph: &ActionGraph, order: &[usize]) -> Vec<u8> {
    let mut buf = Vec::with_capacity(256);
    push_lp(&mut buf, "v", &graph.schema_version.to_string());
    push_lp(&mut buf, "id", graph.graph_id.trim());
    push_lp(&mut buf, "app", &norm(&graph.app));
    push_lp(&mut buf, "appv", graph.app_version.as_deref().unwrap_or(""));
    push_lp(&mut buf, "maxs", &graph.limits.max_steps.to_string());
    push_lp(&mut buf, "maxd", &graph.limits.max_duration_ms.to_string());
    push_lp(
        &mut buf,
        "maxr",
        &graph.limits.max_retries_per_step.to_string(),
    );
    push_lp(
        &mut buf,
        "maxa",
        &graph.limits.max_total_attempts.to_string(),
    );
    for &idx in order {
        let node = &graph.nodes[idx];
        push_lp(&mut buf, "node", &node.id);
        let mut deps = node.depends_on.clone();
        deps.sort();
        for d in &deps {
            push_lp(&mut buf, "dep", d);
        }
        match &node.op {
            StepOp::Click => push_lp(&mut buf, "op", "click"),
            StepOp::TypeText { text } => {
                push_lp(&mut buf, "op", "type");
                push_lp(&mut buf, "txt", text);
            }
            StepOp::SelectOption { value } => {
                push_lp(&mut buf, "op", "select");
                push_lp(&mut buf, "val", value);
            }
            StepOp::ReadState => push_lp(&mut buf, "op", "read"),
            StepOp::WaitForControl => push_lp(&mut buf, "op", "wait"),
        }
        push_anchor(&mut buf, "tgt", &node.target);
        push_lp(&mut buf, "risk", &format!("{:?}", node.risk));
        let mut pre = node.preconditions.clone();
        pre.sort();
        for p in &pre {
            push_lp(&mut buf, "pre", p);
        }
        push_lp(&mut buf, "to", &node.timeout_ms.to_string());
        push_lp(&mut buf, "mr", &node.max_retries.to_string());
        push_lp(&mut buf, "ik", node.idempotency_key.trim());
        if let Some(pc) = &node.postcondition {
            push_postcondition(&mut buf, "pc", pc);
        }
    }
    for check in &graph.end_checks {
        push_postcondition(&mut buf, "end", check);
    }
    buf
}

/// One control observed on the target surface, bound to its full live identity.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ObservedControl {
    pub id: u32,
    pub role: String,
    pub name: String,
    pub section: String,
    pub enabled: bool,
    pub state: String,
    pub identity: TargetIdentity,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum MatchVia {
    Exact,
    ExactInSection,
    Alias,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum ResolveResult {
    Unique {
        id: u32,
        via: MatchVia,
    },
    Missing,
    InvalidIdentity {
        id: u32,
    },
    Disabled {
        id: u32,
    },
    Ambiguous {
        count: usize,
        candidate_ids: Vec<u32>,
    },
}

fn identity_matches_scope(
    control: &ObservedControl,
    current_app: &str,
    window_hint: Option<&str>,
) -> bool {
    let app_ok = norm(&control.identity.app_exe) == norm(current_app);
    if !app_ok {
        return false;
    }
    if let Some(hint) = window_hint.map(norm).filter(|h| !h.is_empty()) {
        let exe_ok = norm(&control.identity.app_exe) == hint;
        let origin_ok = control
            .identity
            .origin
            .as_deref()
            .map(norm)
            .is_some_and(|o| o == hint);
        if !exe_ok && !origin_ok {
            return false;
        }
    }
    true
}

/// Resolves a semantic anchor strictly within `current_app` and optional
/// `window_hint` without guessing.
pub fn resolve_anchor(
    controls: &[ObservedControl],
    anchor: &SemanticAnchor,
    current_app: &str,
) -> ResolveResult {
    let mut ids = BTreeSet::new();
    if controls.iter().any(|c| !ids.insert(c.id)) {
        return ResolveResult::Ambiguous {
            count: controls.len(),
            candidate_ids: controls.iter().map(|c| c.id).collect(),
        };
    }
    let want_role = norm(&anchor.role);
    let want_name = norm(&anchor.name);
    let want_section = anchor
        .section
        .as_deref()
        .map(norm)
        .filter(|s| !s.is_empty());
    let hint = anchor.window_hint.as_deref();

    let pick = |matches: Vec<&ObservedControl>, via: MatchVia| -> ResolveResult {
        match matches.as_slice() {
            [] => ResolveResult::Missing,
            [c] if !c.identity.is_valid() => ResolveResult::InvalidIdentity { id: c.id },
            [c] if c.enabled => ResolveResult::Unique { id: c.id, via },
            [c] => ResolveResult::Disabled { id: c.id },
            many => ResolveResult::Ambiguous {
                count: many.len(),
                candidate_ids: many.iter().map(|c| c.id).collect(),
            },
        }
    };

    let exact: Vec<&ObservedControl> = controls
        .iter()
        .filter(|c| {
            norm(&c.role) == want_role
                && norm(&c.name) == want_name
                && identity_matches_scope(c, current_app, hint)
        })
        .collect();

    if !exact.is_empty() {
        if let Some(sec) = &want_section {
            let scoped: Vec<&ObservedControl> = exact
                .iter()
                .copied()
                .filter(|c| norm(&c.section) == *sec)
                .collect();
            if !scoped.is_empty() {
                return pick(scoped, MatchVia::ExactInSection);
            }
            return ResolveResult::Missing;
        }
        return pick(exact, MatchVia::Exact);
    }

    if !anchor.aliases.is_empty() {
        let alias_set: BTreeSet<String> = anchor.aliases.iter().map(|a| norm(a)).collect();
        let aliased: Vec<&ObservedControl> = controls
            .iter()
            .filter(|c| {
                norm(&c.role) == want_role
                    && alias_set.contains(&norm(&c.name))
                    && want_section
                        .as_ref()
                        .is_none_or(|sec| norm(&c.section) == *sec)
                    && identity_matches_scope(c, current_app, hint)
            })
            .collect();
        if !aliased.is_empty() {
            return pick(aliased, MatchVia::Alias);
        }
    }

    ResolveResult::Missing
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct LedgerError(pub String);

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum ReserveOutcome {
    Reserved { token: u64 },
    AlreadyCompleted,
    InFlightOrUnknown,
    BusyOrConflict,
}

/// Atomic, fallible, durable side-effect reservation contract.
/// Concurrent workers and persistence failures MUST fail closed (never dispatch
/// until `try_reserve` durably commits `ReserveOutcome::Reserved`).
pub trait IdempotencyLedger {
    fn try_reserve(
        &mut self,
        effect_key: &str,
        ctx: &ExecutionContext,
    ) -> Result<ReserveOutcome, LedgerError>;

    /// On persistence failure retain the durable reservation. Never roll back to
    /// absent/released: dispatch may already have happened. Recovery reconciles it.
    fn commit_completed(
        &mut self,
        effect_key: &str,
        token: u64,
        evidence_digest: &str,
        ctx: &ExecutionContext,
    ) -> Result<(), LedgerError>;

    /// Failure MUST retain the prior durable reservation as in-flight/unknown,
    /// including when the supplied context has expired or been cancelled.
    /// No cleanup path may release it or treat it as safe to retry.
    fn commit_unknown(
        &mut self,
        effect_key: &str,
        token: u64,
        reason: &str,
        ctx: &ExecutionContext,
    ) -> Result<(), LedgerError>;

    /// Releases a reservation ONLY when dispatch definitely never occurred
    /// (e.g. cancelled before `perform_bound` was called).
    fn release_pre_dispatch(
        &mut self,
        effect_key: &str,
        token: u64,
        reason: &str,
        ctx: &ExecutionContext,
    ) -> Result<(), LedgerError>;
}

/// Pre-dispatch state snapshot bound to a mission and target identity.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ObservationSnapshot {
    pub mission_id: String,
    pub target_identity: TargetIdentity,
    pub state_digest: String,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum ProofBinding {
    Step {
        target: TargetIdentity,
        operation: StepOp,
        effect: Option<String>,
        receipt: String,
        before: ObservationSnapshot,
        expected: Postcondition,
    },
    End {
        scope: MissionScope,
        expected: Postcondition,
    },
}

/// Trusted operation-specific outcome proof emitted after dispatch.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct OutcomeProof {
    pub binding: Option<ProofBinding>,
    pub verified: bool,
    /// Must be true: proves state actually changed from the pre-dispatch snapshot.
    pub state_transitioned: bool,
    pub mission_id: String,
    pub evidence_kind: String,
    pub evidence_digest: String,
    pub observed_note: String,
}

fn proof_is_valid(
    proof: &OutcomeProof,
    expected_mission_id: &str,
    expected_kind: &str,
    require_transition: bool,
) -> bool {
    proof.verified
        && (!require_transition || proof.state_transitioned)
        && proof.mission_id == expected_mission_id
        && proof.evidence_kind == expected_kind
        && !proof.evidence_digest.trim().is_empty()
}

pub trait GraphRuntime {
    /// Must use host mission authorization, never the graph or first observed window.
    fn mission_scope(&mut self, _ctx: &ExecutionContext) -> Result<MissionScope, String> {
        Err("host mission scope not implemented".into())
    }
    /// Host registry maps logical effects across all graph revisions. Unknown or
    /// remapped effects fail closed. MUST NOT derive this from planner keys/IDs.
    /// Validate immutable scope, target, full operation payload and expected
    /// outcome before returning an existing ID (see HostEffectBindings). Never
    /// register a new payload on lookup or mint a new ID to bypass a mismatch.
    fn host_effect_id(
        &mut self,
        _node: &ActionNode,
        _ctx: &ExecutionContext,
    ) -> Result<String, String> {
        Err("host effect registry not implemented".into())
    }
    /// Bounded adapter, atomic identity + precondition validation at dispatch.
    /// Returns an opaque unique receipt for this exact invocation.
    fn dispatch_bound(
        &mut self,
        _node: &ActionNode,
        _target: &ObservedControl,
        _ctx: &ExecutionContext,
    ) -> Result<String, String> {
        Err("bounded atomic dispatch adapter not implemented".into())
    }
    /// Verify the operation's specific effect, not merely an arbitrary matching
    /// postcondition. End requests must freshly observe the pinned scope.
    fn verify_bound(
        &mut self,
        _binding: &ProofBinding,
        _before: Option<&ObservationSnapshot>,
        _check: &Postcondition,
        _ctx: &ExecutionContext,
    ) -> Result<OutcomeProof, String> {
        Err("bound outcome adapter not implemented".into())
    }

    fn controls(&mut self, ctx: &ExecutionContext) -> Result<Vec<ObservedControl>, String>;

    /// Trusted adapter risk classification for a live resolved control.
    /// Fail-closed default: every mutating op defaults to `Consequential`.
    fn classify_resolved_capability(
        &mut self,
        node: &ActionNode,
        _target: &ObservedControl,
        _ctx: &ExecutionContext,
    ) -> ResolvedCapability {
        if node.op.is_mutating() {
            ResolvedCapability::Consequential
        } else {
            ResolvedCapability::ReadOnly
        }
    }

    fn snapshot(
        &mut self,
        target: &ObservedControl,
        ctx: &ExecutionContext,
    ) -> Result<ObservationSnapshot, String>;

    /// Dispatches the action only if the live target still matches
    /// `expected_identity` atomically at the adapter boundary.
    fn perform_bound(
        &mut self,
        node: &ActionNode,
        control_id: u32,
        expected_identity: &TargetIdentity,
        ctx: &ExecutionContext,
    ) -> Result<(), String>;

    fn verify_outcome(
        &mut self,
        before: &ObservationSnapshot,
        postcondition: &Postcondition,
        ctx: &ExecutionContext,
    ) -> Result<OutcomeProof, String>;

    /// Fail-closed by default: declared preconditions must be verified explicitly.
    fn precondition_met(&mut self, _precondition: &str, _ctx: &ExecutionContext) -> bool {
        false
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum StepStatus {
    Passed,
    SkippedAlreadyDone,
    NeedsRepair,
    BlockedApproval,
    BlockedForbidden,
    BlockedUnknownPrior,
    LedgerFailure,
    Cancelled,
    Failed,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct StepReport {
    pub node_id: String,
    pub status: StepStatus,
    pub match_via: Option<MatchVia>,
    pub attempts: u8,
    pub duration_us: u64,
    pub note: String,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RunStatus {
    Verified,
    PartialVerification,
    FailedVerification,
    NeedsRepair,
    BlockedApproval,
    BlockedReplayPolicy,
    StoppedUnknownOutcome,
    LedgerFailure,
    AttemptBudgetExceeded,
    DeadlineExceeded,
    Cancelled,
    Failed,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RunReport {
    pub status: RunStatus,
    pub structural_fingerprint_sha256: String,
    pub model_calls: u32,
    pub total_attempts: usize,
    pub total_us: u64,
    pub steps: Vec<StepReport>,
    pub checks_passed: usize,
    pub checks_total: usize,
    pub note: String,
}

#[derive(Debug, Clone, PartialEq, Eq)]
struct ControlFingerprint {
    id: u32,
    role: String,
    name: String,
    section: String,
    identity: TargetIdentity,
}

fn control_fingerprint(c: &ObservedControl) -> ControlFingerprint {
    ControlFingerprint {
        id: c.id,
        role: norm(&c.role),
        name: norm(&c.name),
        section: norm(&c.section),
        identity: c.identity.clone(),
    }
}

fn find_control(controls: &[ObservedControl], id: u32) -> Option<&ObservedControl> {
    controls.iter().find(|c| c.id == id)
}

/// Executes a compiled reflex locally with zero model calls, trusted live
/// capability risk checks, full target identity revalidation before EVERY
/// write, atomic fallible reservation CAS with stable side-effect keys,
/// mission-bound transition outcome proof, and enforced deadlines/cancellation.
#[allow(clippy::too_many_arguments)]
pub fn execute_reflex(
    reflex: &mut CompiledReflex,
    mission_id: &str,
    current_app: &str,
    current_app_version: Option<&str>,
    cancelled: Arc<AtomicBool>,
    runtime: &mut dyn GraphRuntime,
    ledger: &mut dyn IdempotencyLedger,
    approve: &mut dyn FnMut(&ActionNode, &ObservedControl, &ExecutionContext) -> bool,
) -> RunReport {
    let started = Instant::now();
    let graph_deadline = started + Duration::from_millis(reflex.graph.limits.max_duration_ms);
    let graph_ctx = ExecutionContext::new(mission_id, graph_deadline, cancelled);

    if !valid_mission_id(mission_id) {
        return RunReport {
            status: RunStatus::BlockedReplayPolicy,
            structural_fingerprint_sha256: reflex.structural_fingerprint_sha256.clone(),
            model_calls: 0,
            total_attempts: 0,
            total_us: started.elapsed().as_micros() as u64,
            steps: Vec::new(),
            checks_passed: 0,
            checks_total: reflex.graph.end_checks.len(),
            note: "reflex blocked: InvalidMissionId".into(),
        };
    }
    if let Err(reason) = reflex.check_reusable(current_app, current_app_version) {
        return RunReport {
            status: RunStatus::BlockedReplayPolicy,
            structural_fingerprint_sha256: reflex.structural_fingerprint_sha256.clone(),
            model_calls: 0,
            total_attempts: 0,
            total_us: started.elapsed().as_micros() as u64,
            steps: Vec::new(),
            checks_passed: 0,
            checks_total: reflex.graph.end_checks.len(),
            note: format!("reflex blocked: {reason:?}"),
        };
    }

    let mut reports = Vec::with_capacity(reflex.execution_order.len());
    let scope_result = runtime.mission_scope(&graph_ctx);
    if let Err(stop) = graph_ctx.check() {
        return finish_failed(
            reflex,
            started,
            0,
            reports,
            stop,
            "stopped obtaining mission scope",
        );
    }
    let scope = match scope_result {
        Ok(s)
            if norm(&s.app_exe) == norm(current_app)
                && s.window_handle != 0
                && s.process_id != 0 =>
        {
            s
        }
        _ => {
            return finish_failed(
                reflex,
                started,
                0,
                reports,
                RunStatus::BlockedReplayPolicy,
                "missing valid host mission scope",
            )
        }
    };

    let mut total_attempts: usize = 0;
    let mut any_write_transitioned = false;
    let mut any_write_node = false;

    for &idx in &reflex.execution_order {
        let node = reflex.graph.nodes[idx].clone();
        let step_start = Instant::now();
        let step_ctx = graph_ctx.with_step_timeout(node.timeout_ms);
        if let Err(stop) = step_ctx.check() {
            return finish_failed(
                reflex,
                started,
                total_attempts,
                reports,
                stop,
                "stopped before step",
            );
        }

        // Check after EVERY callback, including a successful precondition.
        for pre in &node.preconditions {
            let met = runtime.precondition_met(pre, &step_ctx);
            if let Err(stop) = step_ctx.check() {
                return finish_failed(
                    reflex,
                    started,
                    total_attempts,
                    reports,
                    stop,
                    "stopped checking precondition",
                );
            }
            if !met {
                return finish_failed(
                    reflex,
                    started,
                    total_attempts,
                    reports,
                    RunStatus::Failed,
                    "precondition not met",
                );
            }
        }

        let is_write = node.op.is_mutating();
        if is_write {
            any_write_node = true;
        }
        let effect_key = if is_write {
            let host_id = runtime.host_effect_id(&node, &step_ctx);
            if let Err(stop) = step_ctx.check() {
                return finish_failed(
                    reflex,
                    started,
                    total_attempts,
                    reports,
                    stop,
                    "stopped obtaining host effect",
                );
            }
            match host_id {
                Ok(id) if !id.trim().is_empty() => {
                    Some(stable_effect_key(mission_id, &reflex.graph.app, &id))
                }
                _ => {
                    return finish_failed(
                        reflex,
                        started,
                        total_attempts,
                        reports,
                        RunStatus::BlockedReplayPolicy,
                        "host effect unavailable",
                    )
                }
            }
        } else {
            None
        };

        // Atomic fallible target resolution.
        let controls = match runtime.controls(&step_ctx) {
            Ok(c) => c,
            Err(e) => {
                let status = step_ctx.check().err().unwrap_or(RunStatus::Failed);
                reports.push(StepReport {
                    node_id: node.id,
                    status: StepStatus::Failed,
                    match_via: None,
                    attempts: 0,
                    duration_us: step_start.elapsed().as_micros() as u64,
                    note: e.clone(),
                });
                return finish_failed(reflex, started, total_attempts, reports, status, &e);
            }
        };
        if let Err(stop) = step_ctx.check() {
            return finish_failed(
                reflex,
                started,
                total_attempts,
                reports,
                stop,
                "stopped after control read",
            );
        }

        let scoped_controls: Vec<_> = controls
            .iter()
            .filter(|c| scope.contains(&c.identity))
            .cloned()
            .collect();
        let duplicate_ids = {
            let mut seen = BTreeSet::new();
            controls.iter().any(|c| !seen.insert(c.id))
        };
        let resolved = if duplicate_ids {
            ResolveResult::Ambiguous {
                count: controls.len(),
                candidate_ids: vec![],
            }
        } else {
            resolve_anchor(&scoped_controls, &node.target, current_app)
        };
        let (initial_id, via) = match resolved {
            ResolveResult::Unique { id, via } => (id, via),
            ResolveResult::Missing => {
                reports.push(StepReport {
                    node_id: node.id,
                    status: StepStatus::NeedsRepair,
                    match_via: None,
                    attempts: 0,
                    duration_us: step_start.elapsed().as_micros() as u64,
                    note: "target missing or outside app/window_hint scope".into(),
                });
                return finish_failed(
                    reflex,
                    started,
                    total_attempts,
                    reports,
                    RunStatus::NeedsRepair,
                    "target missing",
                );
            }
            ResolveResult::InvalidIdentity { .. } => {
                reports.push(StepReport {
                    node_id: node.id,
                    status: StepStatus::NeedsRepair,
                    match_via: None,
                    attempts: 0,
                    duration_us: step_start.elapsed().as_micros() as u64,
                    note: "target lacks complete live window/process/runtime identity".into(),
                });
                return finish_failed(
                    reflex,
                    started,
                    total_attempts,
                    reports,
                    RunStatus::NeedsRepair,
                    "invalid target identity",
                );
            }
            ResolveResult::Disabled { .. } => {
                reports.push(StepReport {
                    node_id: node.id,
                    status: StepStatus::Failed,
                    match_via: None,
                    attempts: 0,
                    duration_us: step_start.elapsed().as_micros() as u64,
                    note: "target is disabled".into(),
                });
                return finish_failed(
                    reflex,
                    started,
                    total_attempts,
                    reports,
                    RunStatus::Failed,
                    "target disabled",
                );
            }
            ResolveResult::Ambiguous { count, .. } => {
                reports.push(StepReport {
                    node_id: node.id,
                    status: StepStatus::NeedsRepair,
                    match_via: None,
                    attempts: 0,
                    duration_us: step_start.elapsed().as_micros() as u64,
                    note: format!("ambiguous target: {count} controls match"),
                });
                return finish_failed(
                    reflex,
                    started,
                    total_attempts,
                    reports,
                    RunStatus::NeedsRepair,
                    "ambiguous target",
                );
            }
        };

        let initial_control = find_control(&controls, initial_id)
            .cloned()
            .expect("just resolved");
        let initial_fp = control_fingerprint(&initial_control);

        // Trusted resolved capability risk check (unknown mutations default Consequential!).
        let live_cap = runtime.classify_resolved_capability(&node, &initial_control, &step_ctx);
        if let Err(stop) = step_ctx.check() {
            return finish_failed(
                reflex,
                started,
                total_attempts,
                reports,
                stop,
                "stopped during capability check",
            );
        }
        let effective_risk = node.risk.max(live_cap.to_risk());
        if effective_risk == RiskClass::Forbidden {
            reports.push(StepReport {
                node_id: node.id,
                status: StepStatus::BlockedForbidden,
                match_via: Some(via),
                attempts: 0,
                duration_us: step_start.elapsed().as_micros() as u64,
                note: "trusted capability policy forbids this target".into(),
            });
            return finish_failed(
                reflex,
                started,
                total_attempts,
                reports,
                RunStatus::BlockedReplayPolicy,
                "forbidden resolved capability",
            );
        }

        // Check existing reservation/completion ONLY after knowing it's not forbidden,
        // and reserve durably ONLY right before dispatch (after approval!).
        if effective_risk == RiskClass::Consequential {
            // Check whether already completed/unknown BEFORE prompting the user again.
            // (Wait: reservation is acquired atomically right before dispatch.)
            if !approve(&node, &initial_control, &step_ctx) {
                let status = if step_ctx.is_cancelled() {
                    RunStatus::Cancelled
                } else if step_ctx.expired() {
                    RunStatus::DeadlineExceeded
                } else {
                    RunStatus::BlockedApproval
                };
                reports.push(StepReport {
                    node_id: node.id,
                    status: if status == RunStatus::Cancelled {
                        StepStatus::Cancelled
                    } else {
                        StepStatus::BlockedApproval
                    },
                    match_via: Some(via),
                    attempts: 0,
                    duration_us: step_start.elapsed().as_micros() as u64,
                    note: "approval denied or timed out".into(),
                });
                return finish_failed(
                    reflex,
                    started,
                    total_attempts,
                    reports,
                    status,
                    "consequential step not approved",
                );
            }
            if let Err(stop) = step_ctx.check() {
                return finish_failed(
                    reflex,
                    started,
                    total_attempts,
                    reports,
                    stop,
                    "stopped after approval",
                );
            }
        }

        // Revalidate FULL live identity + capability immediately before EVERY write
        // (and after approval for consequential steps).
        let (final_control, final_via) = if is_write {
            let fresh = match runtime.controls(&step_ctx) {
                Ok(c) => c,
                Err(e) => {
                    let status = step_ctx.check().err().unwrap_or(RunStatus::Failed);
                    reports.push(StepReport {
                        node_id: node.id,
                        status: StepStatus::Failed,
                        match_via: Some(via),
                        attempts: 0,
                        duration_us: step_start.elapsed().as_micros() as u64,
                        note: format!("pre-dispatch identity re-read failed: {e}"),
                    });
                    return finish_failed(
                        reflex,
                        started,
                        total_attempts,
                        reports,
                        status,
                        "pre-dispatch re-read failed",
                    );
                }
            };
            if let Err(stop) = step_ctx.check() {
                return finish_failed(
                    reflex,
                    started,
                    total_attempts,
                    reports,
                    stop,
                    "stopped during revalidation",
                );
            }
            let mut seen = BTreeSet::new();
            if fresh.iter().any(|c| !seen.insert(c.id)) {
                return finish_failed(
                    reflex,
                    started,
                    total_attempts,
                    reports,
                    RunStatus::NeedsRepair,
                    "duplicate control IDs",
                );
            }
            let fresh: Vec<_> = fresh
                .into_iter()
                .filter(|c| scope.contains(&c.identity))
                .collect();
            match resolve_anchor(&fresh, &node.target, current_app) {
                ResolveResult::Unique { id, via: re_via } => {
                    let re_ctrl = find_control(&fresh, id).cloned().expect("just resolved");
                    if control_fingerprint(&re_ctrl) != initial_fp {
                        reports.push(StepReport {
                            node_id: node.id,
                            status: StepStatus::NeedsRepair,
                            match_via: Some(re_via),
                            attempts: 0,
                            duration_us: step_start.elapsed().as_micros() as u64,
                            note: "target identity or document generation changed before dispatch"
                                .into(),
                        });
                        return finish_failed(
                            reflex,
                            started,
                            total_attempts,
                            reports,
                            RunStatus::NeedsRepair,
                            "target identity changed",
                        );
                    }
                    let re_cap = runtime.classify_resolved_capability(&node, &re_ctrl, &step_ctx);
                    if let Err(stop) = step_ctx.check() {
                        return finish_failed(
                            reflex,
                            started,
                            total_attempts,
                            reports,
                            stop,
                            "stopped after capability revalidation",
                        );
                    }
                    if re_cap.to_risk() == RiskClass::Forbidden {
                        return finish_failed(
                            reflex,
                            started,
                            total_attempts,
                            reports,
                            RunStatus::BlockedReplayPolicy,
                            "capability escalated to forbidden",
                        );
                    }
                    if re_cap.to_risk() == RiskClass::Consequential
                        && effective_risk != RiskClass::Consequential
                    {
                        return finish_failed(
                            reflex,
                            started,
                            total_attempts,
                            reports,
                            RunStatus::BlockedApproval,
                            "capability escalated to consequential before dispatch",
                        );
                    }
                    (re_ctrl, re_via)
                }
                ResolveResult::Disabled { .. } => {
                    return finish_failed(
                        reflex,
                        started,
                        total_attempts,
                        reports,
                        RunStatus::Failed,
                        "target disabled before dispatch",
                    );
                }
                _ => {
                    return finish_failed(
                        reflex,
                        started,
                        total_attempts,
                        reports,
                        RunStatus::NeedsRepair,
                        "target vanished, invalid, or ambiguous before dispatch",
                    );
                }
            }
        } else {
            (initial_control, via)
        };

        for pre in &node.preconditions {
            let met = runtime.precondition_met(pre, &step_ctx);
            if let Err(stop) = step_ctx.check() {
                return finish_failed(
                    reflex,
                    started,
                    total_attempts,
                    reports,
                    stop,
                    "stopped rechecking preconditions",
                );
            }
            if !met {
                return finish_failed(
                    reflex,
                    started,
                    total_attempts,
                    reports,
                    RunStatus::NeedsRepair,
                    "precondition changed after approval",
                );
            }
        }

        // Pre-dispatch observation snapshot bound to mission + target identity.
        let before_snap = match runtime.snapshot(&final_control, &step_ctx) {
            Ok(s) => s,
            Err(e) => {
                let status = step_ctx.check().err().unwrap_or(RunStatus::Failed);
                return finish_failed(
                    reflex,
                    started,
                    total_attempts,
                    reports,
                    status,
                    &format!("snapshot failed: {e}"),
                );
            }
        };
        if before_snap.mission_id != mission_id
            || before_snap.target_identity != final_control.identity
        {
            return finish_failed(
                reflex,
                started,
                total_attempts,
                reports,
                RunStatus::Failed,
                "pre-dispatch snapshot identity/mission mismatch",
            );
        }
        if let Err(stop) = step_ctx.check() {
            return finish_failed(
                reflex,
                started,
                total_attempts,
                reports,
                stop,
                "stopped after snapshot",
            );
        }

        // Atomic durable reservation CAS BEFORE any write dispatch.
        let reservation: Option<(String, u64)> = if let Some(key) = &effect_key {
            match ledger.try_reserve(key, &step_ctx) {
                Ok(ReserveOutcome::Reserved { token }) => Some((key.clone(), token)),
                Ok(ReserveOutcome::AlreadyCompleted) => {
                    reports.push(StepReport {
                        node_id: node.id,
                        status: StepStatus::SkippedAlreadyDone,
                        match_via: Some(final_via),
                        attempts: 0,
                        duration_us: step_start.elapsed().as_micros() as u64,
                        note: "stable side effect already completed; skipped duplicate".into(),
                    });
                    if let Err(stop) = step_ctx.check() {
                        return finish_failed(
                            reflex,
                            started,
                            total_attempts,
                            reports,
                            stop,
                            "stopped after completed reservation lookup",
                        );
                    }
                    continue;
                }
                Ok(ReserveOutcome::InFlightOrUnknown) | Ok(ReserveOutcome::BusyOrConflict) => {
                    reports.push(StepReport {
                        node_id: node.id,
                        status: StepStatus::BlockedUnknownPrior,
                        match_via: Some(final_via),
                        attempts: 0,
                        duration_us: step_start.elapsed().as_micros() as u64,
                        note: "effect already in flight, unknown, or conflicted".into(),
                    });
                    return finish_failed(
                        reflex,
                        started,
                        total_attempts,
                        reports,
                        RunStatus::StoppedUnknownOutcome,
                        "effect already reserved or unknown",
                    );
                }
                Err(e) => {
                    reports.push(StepReport {
                        node_id: node.id,
                        status: StepStatus::LedgerFailure,
                        match_via: Some(final_via),
                        attempts: 0,
                        duration_us: step_start.elapsed().as_micros() as u64,
                        note: format!("durable reservation failed: {}", e.0),
                    });
                    return finish_failed(
                        reflex,
                        started,
                        total_attempts,
                        reports,
                        RunStatus::LedgerFailure,
                        "durable reservation failed before dispatch",
                    );
                }
            }
        } else {
            None
        };

        // Final cancel/deadline check before dispatch: definitely NOT dispatched yet,
        // so reservation can be cleanly released.
        if let Err(stop) = step_ctx.check() {
            if let Some((key, token)) = &reservation {
                let _ = ledger.release_pre_dispatch(
                    key,
                    *token,
                    "cancelled_or_expired_pre_dispatch",
                    &step_ctx,
                );
            }
            return finish_failed(
                reflex,
                started,
                total_attempts,
                reports,
                stop,
                "stopped right before dispatch",
            );
        }

        let max_attempts: u8 = if is_write {
            1
        } else {
            1u8.saturating_add(node.max_retries)
        };
        let mut attempts = 0u8;
        let mut succeeded = false;
        let mut unknown_write = false;
        let mut ledger_err = false;
        let mut last_note = String::new();

        while attempts < max_attempts {
            if let Err(stop) = step_ctx.check() {
                if is_write {
                    // Never dispatched on first write attempt? Wait: attempts == 0 here.
                    if let Some((key, token)) = &reservation {
                        let _ = ledger.release_pre_dispatch(
                            key,
                            *token,
                            "stopped_pre_dispatch",
                            &step_ctx,
                        );
                    }
                }
                return finish_failed(
                    reflex,
                    started,
                    total_attempts,
                    reports,
                    stop,
                    "stopped in attempt loop",
                );
            }
            if total_attempts >= reflex.graph.limits.max_total_attempts {
                if let Some((key, token)) = &reservation {
                    let _ = ledger.release_pre_dispatch(
                        key,
                        *token,
                        "attempt_budget_exceeded",
                        &step_ctx,
                    );
                }
                return finish_failed(
                    reflex,
                    started,
                    total_attempts,
                    reports,
                    RunStatus::AttemptBudgetExceeded,
                    "attempt budget exceeded",
                );
            }

            attempts += 1;
            total_attempts += 1;
            let dispatch_res = runtime.dispatch_bound(&node, &final_control, &step_ctx);

            // Any cancel or timeout AFTER dispatch of a write is UNKNOWN — never safe to retry!
            if is_write && step_ctx.check().is_err() {
                if let Some((key, token)) = &reservation {
                    let _ = ledger.commit_unknown(
                        key,
                        *token,
                        "cancelled_or_timed_out_after_dispatch",
                        &step_ctx,
                    );
                }
                unknown_write = true;
                last_note = "cancelled or timed out after write dispatch; outcome unknown".into();
                break;
            }

            if !is_write {
                if let Err(stop) = step_ctx.check() {
                    return finish_failed(
                        reflex,
                        started,
                        total_attempts,
                        reports,
                        stop,
                        "stopped after read dispatch",
                    );
                }
            }
            match dispatch_res {
                Ok(receipt) => match &node.postcondition {
                    Some(pc) => {
                        let binding = ProofBinding::Step {
                            target: final_control.identity.clone(),
                            operation: node.op.clone(),
                            effect: effect_key.clone(),
                            receipt: receipt.clone(),
                            before: before_snap.clone(),
                            expected: pc.clone(),
                        };
                        let result =
                            runtime.verify_bound(&binding, Some(&before_snap), pc, &step_ctx);
                        if !is_write {
                            if let Err(stop) = step_ctx.check() {
                                return finish_failed(
                                    reflex,
                                    started,
                                    total_attempts,
                                    reports,
                                    stop,
                                    "stopped verifying read",
                                );
                            }
                        }
                        match result {
                            Ok(proof) => {
                                if is_write && step_ctx.check().is_err() {
                                    if let Some((key, token)) = &reservation {
                                        let _ = ledger.commit_unknown(
                                            key,
                                            *token,
                                            "timeout_after_verify",
                                            &step_ctx,
                                        );
                                    }
                                    unknown_write = true;
                                    last_note = "timed out verifying write outcome".into();
                                    break;
                                }
                                if !receipt.is_empty()
                                    && proof.binding.as_ref() == Some(&binding)
                                    && proof_is_valid(&proof, mission_id, pc.kind_tag(), is_write)
                                {
                                    if let Some((key, token)) = &reservation {
                                        if let Err(e) = ledger.commit_completed(
                                            key,
                                            *token,
                                            &proof.evidence_digest,
                                            &step_ctx,
                                        ) {
                                            ledger_err = true;
                                            last_note = format!("commit_completed failed: {}", e.0);
                                            break;
                                        }
                                    }
                                    if is_write && proof.state_transitioned {
                                        any_write_transitioned = true;
                                    }
                                    if let Err(stop) = step_ctx.check() {
                                        return finish_failed(
                                            reflex,
                                            started,
                                            total_attempts,
                                            reports,
                                            stop,
                                            "stopped after completion commit",
                                        );
                                    }
                                    succeeded = true;
                                    last_note = proof.observed_note;
                                    break;
                                }
                                if is_write {
                                    if let Some((key, token)) = &reservation {
                                        let _ = ledger.commit_unknown(
                                            key,
                                            *token,
                                            "invalid_or_untransitioned_outcome_proof",
                                            &step_ctx,
                                        );
                                    }
                                    unknown_write = true;
                                }
                                last_note = format!(
                                "outcome proof rejected (verified={}, transitioned={}, mission_match={}, kind={})",
                                proof.verified,
                                proof.state_transitioned,
                                proof.mission_id == mission_id,
                                proof.evidence_kind
                            );
                            }
                            Err(e) => {
                                if is_write {
                                    if let Some((key, token)) = &reservation {
                                        let _ = ledger.commit_unknown(key, *token, &e, &step_ctx);
                                    }
                                    unknown_write = true;
                                }
                                last_note = format!("verify_outcome error: {e}");
                            }
                        }
                    }
                    None => {
                        // Compile-time guarantees writes always have a postcondition.
                        if let Some((key, token)) = &reservation {
                            if let Err(e) =
                                ledger.commit_completed(key, *token, "read_only_ok", &step_ctx)
                            {
                                ledger_err = true;
                                last_note = format!("commit_completed failed: {}", e.0);
                                break;
                            }
                        }
                        succeeded = true;
                        break;
                    }
                },
                Err(e) => {
                    if is_write {
                        if let Some((key, token)) = &reservation {
                            let _ = ledger.commit_unknown(key, *token, &e, &step_ctx);
                        }
                        unknown_write = true;
                    }
                    last_note = e;
                }
            }

            if unknown_write {
                break;
            }
        }

        if ledger_err {
            reports.push(StepReport {
                node_id: node.id,
                status: StepStatus::LedgerFailure,
                match_via: Some(final_via),
                attempts,
                duration_us: step_start.elapsed().as_micros() as u64,
                note: last_note.clone(),
            });
            return finish_failed(
                reflex,
                started,
                total_attempts,
                reports,
                RunStatus::LedgerFailure,
                &last_note,
            );
        }
        if unknown_write {
            reports.push(StepReport {
                node_id: node.id,
                status: StepStatus::BlockedUnknownPrior,
                match_via: Some(final_via),
                attempts,
                duration_us: step_start.elapsed().as_micros() as u64,
                note: last_note.clone(),
            });
            return finish_failed(
                reflex,
                started,
                total_attempts,
                reports,
                RunStatus::StoppedUnknownOutcome,
                &last_note,
            );
        }
        if !succeeded {
            reports.push(StepReport {
                node_id: node.id,
                status: StepStatus::Failed,
                match_via: Some(final_via),
                attempts,
                duration_us: step_start.elapsed().as_micros() as u64,
                note: last_note.clone(),
            });
            return finish_failed(
                reflex,
                started,
                total_attempts,
                reports,
                RunStatus::Failed,
                &last_note,
            );
        }

        reports.push(StepReport {
            node_id: node.id,
            status: StepStatus::Passed,
            match_via: Some(final_via),
            attempts,
            duration_us: step_start.elapsed().as_micros() as u64,
            note: last_note,
        });
    }

    // Final end-check verification within graph deadline/cancel token.
    if let Err(stop) = graph_ctx.check() {
        return finish_failed(
            reflex,
            started,
            total_attempts,
            reports,
            stop,
            "stopped before end checks",
        );
    }

    let mut passed = 0usize;
    let total = reflex.graph.end_checks.len();
    let mut notes = Vec::new();
    for check in &reflex.graph.end_checks {
        if let Err(stop) = graph_ctx.check() {
            return finish_failed(
                reflex,
                started,
                total_attempts,
                reports,
                stop,
                "stopped during end checks",
            );
        }

        let binding = ProofBinding::End {
            scope: scope.clone(),
            expected: check.clone(),
        };
        let result = runtime.verify_bound(&binding, None, check, &graph_ctx);
        if let Err(stop) = graph_ctx.check() {
            return finish_failed(
                reflex,
                started,
                total_attempts,
                reports,
                stop,
                "stopped after end check",
            );
        }
        match result {
            Ok(proof)
                if proof.binding.as_ref() == Some(&binding)
                    && proof_is_valid(&proof, mission_id, check.kind_tag(), false) =>
            {
                passed += 1;
                notes.push(proof.observed_note);
            }
            Ok(proof) => notes.push(format!("rejected:{}", proof.observed_note)),
            Err(e) => notes.push(format!("error:{e}")),
        }
    }

    let status = if passed == total
        && (!any_write_node
            || any_write_transitioned
            || reports
                .iter()
                .all(|s| s.status == StepStatus::SkippedAlreadyDone))
    {
        reflex.wins += 1;
        RunStatus::Verified
    } else if passed > 0 {
        reflex.failures += 1;
        RunStatus::PartialVerification
    } else {
        reflex.failures += 1;
        RunStatus::FailedVerification
    };

    RunReport {
        status,
        structural_fingerprint_sha256: reflex.structural_fingerprint_sha256.clone(),
        model_calls: 0,
        total_attempts,
        total_us: started.elapsed().as_micros() as u64,
        steps: reports,
        checks_passed: passed,
        checks_total: total,
        note: notes.join("; "),
    }
}

fn finish_failed(
    reflex: &mut CompiledReflex,
    started: Instant,
    total_attempts: usize,
    steps: Vec<StepReport>,
    status: RunStatus,
    note: &str,
) -> RunReport {
    reflex.failures += 1;
    RunReport {
        status,
        structural_fingerprint_sha256: reflex.structural_fingerprint_sha256.clone(),
        model_calls: 0,
        total_attempts,
        total_us: started.elapsed().as_micros() as u64,
        steps,
        checks_passed: 0,
        checks_total: reflex.graph.end_checks.len(),
        note: note.to_string(),
    }
}

/// Minimal FIPS 180-4 SHA-256 (lowercase hex) for zero-dependency digests.
pub fn sha256_hex(data: &[u8]) -> String {
    const K: [u32; 64] = [
        0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4,
        0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe,
        0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f,
        0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7,
        0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc,
        0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
        0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116,
        0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
        0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7,
        0xc67178f2,
    ];
    let mut h: [u32; 8] = [
        0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab,
        0x5be0cd19,
    ];
    let bit_len = (data.len() as u64) * 8;
    let mut msg = data.to_vec();
    msg.push(0x80);
    while (msg.len() % 64) != 56 {
        msg.push(0);
    }
    msg.extend_from_slice(&bit_len.to_be_bytes());
    for chunk in msg.chunks_exact(64) {
        let mut w = [0u32; 64];
        for i in 0..16 {
            w[i] = u32::from_be_bytes([
                chunk[i * 4],
                chunk[i * 4 + 1],
                chunk[i * 4 + 2],
                chunk[i * 4 + 3],
            ]);
        }
        for i in 16..64 {
            let s0 = w[i - 15].rotate_right(7) ^ w[i - 15].rotate_right(18) ^ (w[i - 15] >> 3);
            let s1 = w[i - 2].rotate_right(17) ^ w[i - 2].rotate_right(19) ^ (w[i - 2] >> 10);
            w[i] = w[i - 16]
                .wrapping_add(s0)
                .wrapping_add(w[i - 7])
                .wrapping_add(s1);
        }
        let [mut a, mut b, mut c, mut d, mut e, mut f, mut g, mut hh] = h;
        for i in 0..64 {
            let s1 = e.rotate_right(6) ^ e.rotate_right(11) ^ e.rotate_right(25);
            let ch = (e & f) ^ ((!e) & g);
            let temp1 = hh
                .wrapping_add(s1)
                .wrapping_add(ch)
                .wrapping_add(K[i])
                .wrapping_add(w[i]);
            let s0 = a.rotate_right(2) ^ a.rotate_right(13) ^ a.rotate_right(22);
            let maj = (a & b) ^ (a & c) ^ (b & c);
            let temp2 = s0.wrapping_add(maj);
            hh = g;
            g = f;
            f = e;
            e = d.wrapping_add(temp1);
            d = c;
            c = b;
            b = a;
            a = temp1.wrapping_add(temp2);
        }
        for (slot, delta) in h.iter_mut().zip([a, b, c, d, e, f, g, hh]) {
            *slot = slot.wrapping_add(delta);
        }
    }
    let mut hex = String::with_capacity(64);
    for word in h {
        hex.push_str(&format!("{word:08x}"));
    }
    hex
}

#[cfg(test)]
mod tests {
    use super::*;

    #[derive(Debug, Clone, PartialEq, Eq)]
    enum EntryState {
        Reserved(u64),
        Completed,
        Unknown,
        Released,
    }

    #[derive(Default)]
    struct CasLedger {
        next_token: u64,
        entries: BTreeMap<String, EntryState>,
        fail_reserve: bool,
        fail_commit: bool,
        fail_unknown: bool,
        simulate_conflict: bool,
    }

    impl IdempotencyLedger for CasLedger {
        fn try_reserve(
            &mut self,
            effect_key: &str,
            ctx: &ExecutionContext,
        ) -> Result<ReserveOutcome, LedgerError> {
            if ctx.is_cancelled() {
                return Err(LedgerError("cancelled".into()));
            }
            if self.fail_reserve {
                return Err(LedgerError("disk full".into()));
            }
            if self.simulate_conflict {
                return Ok(ReserveOutcome::BusyOrConflict);
            }
            match self.entries.get(effect_key) {
                Some(EntryState::Completed) => Ok(ReserveOutcome::AlreadyCompleted),
                Some(EntryState::Reserved(_)) | Some(EntryState::Unknown) => {
                    Ok(ReserveOutcome::InFlightOrUnknown)
                }
                None | Some(EntryState::Released) => {
                    self.next_token += 1;
                    let tok = self.next_token;
                    self.entries
                        .insert(effect_key.into(), EntryState::Reserved(tok));
                    Ok(ReserveOutcome::Reserved { token: tok })
                }
            }
        }

        fn commit_completed(
            &mut self,
            effect_key: &str,
            token: u64,
            _evidence_digest: &str,
            _ctx: &ExecutionContext,
        ) -> Result<(), LedgerError> {
            if self.fail_commit {
                return Err(LedgerError("fsync failed".into()));
            }
            if self.entries.get(effect_key) == Some(&EntryState::Reserved(token)) {
                self.entries
                    .insert(effect_key.into(), EntryState::Completed);
                Ok(())
            } else {
                Err(LedgerError("stale reservation token".into()))
            }
        }

        fn commit_unknown(
            &mut self,
            effect_key: &str,
            token: u64,
            _reason: &str,
            _ctx: &ExecutionContext,
        ) -> Result<(), LedgerError> {
            if self.fail_unknown {
                return Err(LedgerError("synthetic unknown fsync failure".into()));
            }
            if self.entries.get(effect_key) == Some(&EntryState::Reserved(token)) {
                self.entries.insert(effect_key.into(), EntryState::Unknown);
            }
            Ok(())
        }

        fn release_pre_dispatch(
            &mut self,
            effect_key: &str,
            token: u64,
            _reason: &str,
            _ctx: &ExecutionContext,
        ) -> Result<(), LedgerError> {
            if self.entries.get(effect_key) == Some(&EntryState::Reserved(token)) {
                self.entries.insert(effect_key.into(), EntryState::Released);
            }
            Ok(())
        }
    }

    fn id(
        hwnd: u64,
        pid: u32,
        app: &str,
        origin: Option<&str>,
        gen: u64,
        rid: i32,
    ) -> TargetIdentity {
        TargetIdentity {
            window_handle: hwnd,
            process_id: pid,
            app_exe: app.into(),
            origin: origin.map(String::from),
            document_generation: gen,
            runtime_id: vec![rid],
        }
    }

    struct FakeApp {
        controls: Vec<ObservedControl>,
        title: String,
        fields: BTreeMap<String, String>,
        saves: usize,
        continues: usize,
        reads: usize,
        no_effect_save: bool,
        wrong_mission_proof: bool,
        wrong_kind_proof: bool,
        stale_transition_proof: bool,
        cancel_on_perform: Option<Arc<AtomicBool>>,
        allowlist_save: bool,
        forbid_target: bool,
    }

    impl FakeApp {
        fn note_app() -> Self {
            Self {
                controls: vec![
                    ObservedControl {
                        id: 1,
                        role: "textbox".into(),
                        name: "Title".into(),
                        section: "Editor".into(),
                        enabled: true,
                        state: String::new(),
                        identity: id(100, 42, "notes.exe", None, 1, 1),
                    },
                    ObservedControl {
                        id: 2,
                        role: "button".into(),
                        name: "Save".into(),
                        section: "Toolbar".into(),
                        enabled: true,
                        state: String::new(),
                        identity: id(100, 42, "notes.exe", None, 1, 2),
                    },
                    ObservedControl {
                        id: 3,
                        role: "button".into(),
                        name: "Continue".into(),
                        section: "Dialog".into(),
                        enabled: true,
                        state: String::new(),
                        identity: id(100, 42, "notes.exe", None, 1, 3),
                    },
                ],
                title: "Draft".into(),
                fields: BTreeMap::new(),
                saves: 0,
                continues: 0,
                reads: 0,
                no_effect_save: false,
                wrong_mission_proof: false,
                wrong_kind_proof: false,
                stale_transition_proof: false,
                cancel_on_perform: None,
                allowlist_save: true,
                forbid_target: false,
            }
        }

        fn state_digest(&self) -> String {
            let s = format!(
                "t={}|f={:?}|s={}|c={}",
                self.title, self.fields, self.saves, self.continues
            );
            sha256_hex(s.as_bytes())
        }
    }

    impl GraphRuntime for FakeApp {
        fn mission_scope(&mut self, _: &ExecutionContext) -> Result<MissionScope, String> {
            Ok(test_scope())
        }
        fn host_effect_id(
            &mut self,
            n: &ActionNode,
            _: &ExecutionContext,
        ) -> Result<String, String> {
            match &n.op {
                StepOp::TypeText { .. } => Ok("effect:type-title".into()),
                StepOp::Click if n.target.name == "Continue" => Ok("effect:continue".into()),
                StepOp::Click => Ok("effect:save-note".into()),
                _ => Err("unregistered".into()),
            }
        }
        fn dispatch_bound(
            &mut self,
            n: &ActionNode,
            t: &ObservedControl,
            c: &ExecutionContext,
        ) -> Result<String, String> {
            self.perform_bound(n, t.id, &t.identity, c)?;
            Ok(format!(
                "synthetic-receipt-{}-{}-{}",
                self.saves,
                self.reads,
                self.state_digest()
            ))
        }
        fn verify_bound(
            &mut self,
            b: &ProofBinding,
            before: Option<&ObservationSnapshot>,
            p: &Postcondition,
            c: &ExecutionContext,
        ) -> Result<OutcomeProof, String> {
            let fresh;
            let snapshot = match before {
                Some(s) => s,
                None => {
                    let target = self
                        .controls
                        .iter()
                        .find(|t| test_scope().contains(&t.identity))
                        .cloned()
                        .ok_or("scope gone")?;
                    fresh = self.snapshot(&target, c)?;
                    &fresh
                }
            };
            let mut proof = self.verify_outcome(snapshot, p, c)?;
            proof.binding = Some(b.clone());
            Ok(proof)
        }

        fn controls(&mut self, _ctx: &ExecutionContext) -> Result<Vec<ObservedControl>, String> {
            Ok(self.controls.clone())
        }

        fn classify_resolved_capability(
            &mut self,
            node: &ActionNode,
            target: &ObservedControl,
            _ctx: &ExecutionContext,
        ) -> ResolvedCapability {
            if self.forbid_target {
                return ResolvedCapability::SensitiveForbidden;
            }
            if !node.op.is_mutating() {
                return ResolvedCapability::ReadOnly;
            }
            if self.allowlist_save
                && matches!(norm(&target.name).as_str(), "title" | "save" | "save note")
            {
                return ResolvedCapability::LocalReversibleWrite;
            }
            // Generic "Continue" or anything not explicitly allowlisted defaults Consequential!
            ResolvedCapability::Consequential
        }

        fn snapshot(
            &mut self,
            target: &ObservedControl,
            ctx: &ExecutionContext,
        ) -> Result<ObservationSnapshot, String> {
            Ok(ObservationSnapshot {
                mission_id: ctx.mission_id.clone(),
                target_identity: target.identity.clone(),
                state_digest: self.state_digest(),
            })
        }

        fn perform_bound(
            &mut self,
            node: &ActionNode,
            control_id: u32,
            expected_identity: &TargetIdentity,
            _ctx: &ExecutionContext,
        ) -> Result<(), String> {
            let ctrl = self
                .controls
                .iter()
                .find(|c| c.id == control_id)
                .ok_or_else(|| "control gone".to_string())?;
            if &ctrl.identity != expected_identity {
                return Err("identity mismatch at adapter boundary".into());
            }
            if let Some(flag) = &self.cancel_on_perform {
                flag.store(true, Ordering::SeqCst);
            }
            match (control_id, &node.op) {
                (_, StepOp::ReadState) => {
                    self.reads += 1;
                    Ok(())
                }
                (1, StepOp::TypeText { text }) => {
                    self.fields.insert("Title".into(), text.clone());
                    if let Some(c) = self.controls.iter_mut().find(|c| c.id == 1) {
                        c.state = text.clone();
                    }
                    Ok(())
                }
                (2, StepOp::Click) => {
                    self.saves += 1;
                    if !self.no_effect_save {
                        self.title = format!(
                            "Saved: {}",
                            self.fields.get("Title").cloned().unwrap_or_default()
                        );
                    }
                    Ok(())
                }
                (3, StepOp::Click) => {
                    self.continues += 1;
                    self.title = "Confirmed".into();
                    Ok(())
                }
                _ => Err("unsupported".into()),
            }
        }

        fn verify_outcome(
            &mut self,
            before: &ObservationSnapshot,
            p: &Postcondition,
            ctx: &ExecutionContext,
        ) -> Result<OutcomeProof, String> {
            let after_digest = self.state_digest();
            let transitioned = if self.stale_transition_proof {
                false
            } else {
                after_digest != before.state_digest
            };
            let matched = match p {
                Postcondition::WindowTitleEquals(want) => self.title == *want,
                Postcondition::StatePathEquals { path, expected } => {
                    self.fields.get(path).map(String::as_str) == Some(expected.as_str())
                }
                Postcondition::ControlStateEquals { anchor, expected } => self
                    .controls
                    .iter()
                    .find(|c| norm(&c.name) == norm(&anchor.name))
                    .is_some_and(|c| c.state == *expected),
                Postcondition::ControlExists(anchor) => matches!(
                    resolve_anchor(&self.controls, anchor, "notes.exe"),
                    ResolveResult::Unique { .. }
                ),
            };
            Ok(OutcomeProof {
                binding: None,
                verified: matched,
                state_transitioned: transitioned,
                mission_id: if self.wrong_mission_proof {
                    "other-mission".into()
                } else {
                    ctx.mission_id.clone()
                },
                evidence_kind: if self.wrong_kind_proof {
                    "unrelated_kind".into()
                } else {
                    p.kind_tag().into()
                },
                evidence_digest: after_digest,
                observed_note: format!("title={}", self.title),
            })
        }
    }

    fn test_scope() -> MissionScope {
        let t = FakeApp::note_app().controls[0].identity.clone();
        MissionScope {
            window_handle: t.window_handle,
            process_id: t.process_id,
            app_exe: t.app_exe,
            origin: t.origin,
            document_generation: t.document_generation,
        }
    }

    fn save_note_graph(title_text: &str) -> ActionGraph {
        ActionGraph {
            schema_version: SCHEMA_VERSION,
            graph_id: "save-note".into(),
            app: "notes.exe".into(),
            app_version: Some("2.0".into()),
            state: PlanState::Validated,
            limits: GraphLimits::default(),
            nodes: vec![
                ActionNode {
                    id: "click_save".into(),
                    depends_on: vec!["type_title".into()],
                    op: StepOp::Click,
                    target: SemanticAnchor {
                        role: "button".into(),
                        name: "Save".into(),
                        aliases: vec!["Save note".into()],
                        section: Some("Toolbar".into()),
                        window_hint: Some("notes.exe".into()),
                    },
                    risk: RiskClass::LocalWrite,
                    preconditions: vec![],
                    postcondition: Some(Postcondition::WindowTitleEquals(format!(
                        "Saved: {title_text}"
                    ))),
                    timeout_ms: 2_000,
                    max_retries: 0,
                    idempotency_key: "effect:save-note".into(),
                },
                ActionNode {
                    id: "type_title".into(),
                    depends_on: vec![],
                    op: StepOp::TypeText {
                        text: title_text.into(),
                    },
                    target: SemanticAnchor::simple("textbox", "Title"),
                    risk: RiskClass::LocalWrite,
                    preconditions: vec![],
                    postcondition: Some(Postcondition::StatePathEquals {
                        path: "Title".into(),
                        expected: title_text.into(),
                    }),
                    timeout_ms: 2_000,
                    max_retries: 0,
                    idempotency_key: "effect:type-title".into(),
                },
            ],
            end_checks: vec![Postcondition::WindowTitleEquals(format!(
                "Saved: {title_text}"
            ))],
        }
    }

    fn continue_graph() -> ActionGraph {
        ActionGraph {
            schema_version: SCHEMA_VERSION,
            graph_id: "generic-continue".into(),
            app: "notes.exe".into(),
            app_version: Some("2.0".into()),
            state: PlanState::Validated,
            limits: GraphLimits::default(),
            nodes: vec![ActionNode {
                id: "press_continue".into(),
                depends_on: vec![],
                op: StepOp::Click,
                target: SemanticAnchor::simple("button", "Continue"),
                // Graph claims LocalWrite — trusted adapter MUST still treat generic Continue as Consequential!
                risk: RiskClass::LocalWrite,
                preconditions: vec![],
                postcondition: Some(Postcondition::WindowTitleEquals("Confirmed".into())),
                timeout_ms: 2_000,
                max_retries: 0,
                idempotency_key: "effect:continue".into(),
            }],
            end_checks: vec![Postcondition::WindowTitleEquals("Confirmed".into())],
        }
    }

    #[test]
    fn sha256_matches_nist_vectors() {
        assert_eq!(
            sha256_hex(b""),
            "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
        );
        assert_eq!(
            sha256_hex(b"abc"),
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );
    }

    // Finding 1: Trusted resolved capability overrides innocuous names ("Continue").
    #[test]
    fn adversarial_generic_continue_defaults_consequential_and_sensitive_is_blocked() {
        let mut r = compile_graph(continue_graph()).unwrap();
        let mut app = FakeApp::note_app();
        let mut ledger = CasLedger::default();
        let denied = execute_reflex(
            &mut r,
            "m-continue",
            "notes.exe",
            Some("2.0"),
            Arc::new(AtomicBool::new(false)),
            &mut app,
            &mut ledger,
            &mut |_, _, _| false,
        );
        assert_eq!(denied.status, RunStatus::BlockedApproval);
        assert_eq!(app.continues, 0);

        // Same graph against a forbidden resolved capability must be blocked outright.
        let mut app2 = FakeApp::note_app();
        app2.forbid_target = true;
        let mut ledger2 = CasLedger::default();
        let forbidden = execute_reflex(
            &mut r,
            "m-forbid",
            "notes.exe",
            Some("2.0"),
            Arc::new(AtomicBool::new(false)),
            &mut app2,
            &mut ledger2,
            &mut |_, _, _| true,
        );
        assert_eq!(forbidden.status, RunStatus::BlockedReplayPolicy);
        assert_eq!(app2.continues, 0);
    }

    // Finding 2: Full live identity (HWND/PID/origin/doc_generation/window_hint) revalidated before EVERY write.
    #[test]
    fn adversarial_full_identity_generation_and_window_hint_enforced_for_every_write() {
        struct NavSwappingApp {
            inner: FakeApp,
            reads: usize,
            change: &'static str,
        }
        impl GraphRuntime for NavSwappingApp {
            fn mission_scope(&mut self, c: &ExecutionContext) -> Result<MissionScope, String> {
                self.inner.mission_scope(c)
            }
            fn host_effect_id(
                &mut self,
                n: &ActionNode,
                c: &ExecutionContext,
            ) -> Result<String, String> {
                self.inner.host_effect_id(n, c)
            }
            fn dispatch_bound(
                &mut self,
                n: &ActionNode,
                t: &ObservedControl,
                c: &ExecutionContext,
            ) -> Result<String, String> {
                self.inner.dispatch_bound(n, t, c)
            }
            fn verify_bound(
                &mut self,
                b: &ProofBinding,
                s: Option<&ObservationSnapshot>,
                p: &Postcondition,
                c: &ExecutionContext,
            ) -> Result<OutcomeProof, String> {
                self.inner.verify_bound(b, s, p, c)
            }

            fn controls(&mut self, ctx: &ExecutionContext) -> Result<Vec<ObservedControl>, String> {
                self.reads += 1;
                if self.reads >= 2 {
                    let mut c = self.inner.controls.clone();
                    match self.change {
                        "doc_gen" => c[0].identity.document_generation = 2,
                        "pid" => c[0].identity.process_id = 9999,
                        "hwnd" => c[0].identity.window_handle = 200,
                        "origin" => c[0].identity.origin = Some("evil.example".into()),
                        "runtime_id" => c[0].identity.runtime_id = vec![99],
                        _ => {}
                    }
                    return Ok(c);
                }
                self.inner.controls(ctx)
            }
            fn classify_resolved_capability(
                &mut self,
                n: &ActionNode,
                t: &ObservedControl,
                c: &ExecutionContext,
            ) -> ResolvedCapability {
                self.inner.classify_resolved_capability(n, t, c)
            }
            fn snapshot(
                &mut self,
                t: &ObservedControl,
                c: &ExecutionContext,
            ) -> Result<ObservationSnapshot, String> {
                self.inner.snapshot(t, c)
            }
            fn perform_bound(
                &mut self,
                n: &ActionNode,
                cid: u32,
                eid: &TargetIdentity,
                c: &ExecutionContext,
            ) -> Result<(), String> {
                self.inner.perform_bound(n, cid, eid, c)
            }
            fn verify_outcome(
                &mut self,
                b: &ObservationSnapshot,
                p: &Postcondition,
                c: &ExecutionContext,
            ) -> Result<OutcomeProof, String> {
                self.inner.verify_outcome(b, p, c)
            }
        }

        // LocalWrite (not just Consequential!) must refuse every identity swap.
        for change in ["doc_gen", "pid", "hwnd", "origin", "runtime_id"] {
            let mut r = compile_graph(save_note_graph("Plan")).unwrap();
            let mut app = NavSwappingApp {
                inner: FakeApp::note_app(),
                reads: 0,
                change,
            };
            let mut ledger = CasLedger::default();
            let out = execute_reflex(
                &mut r,
                &format!("nav-{change}"),
                "notes.exe",
                Some("2.0"),
                Arc::new(AtomicBool::new(false)),
                &mut app,
                &mut ledger,
                &mut |_, _, _| false,
            );
            assert_eq!(out.status, RunStatus::NeedsRepair, "change={change}");
            assert_eq!(app.inner.saves, 0, "change={change}");
        }

        // Mismatched window_hint blocks resolution outright.
        let mut wrong_hint = save_note_graph("Plan");
        wrong_hint.nodes[0].target.window_hint = Some("other.exe".into());
        let mut r = compile_graph(wrong_hint).unwrap();
        let mut app = FakeApp::note_app();
        let mut ledger = CasLedger::default();
        let out = execute_reflex(
            &mut r,
            "m-hint",
            "notes.exe",
            Some("2.0"),
            Arc::new(AtomicBool::new(false)),
            &mut app,
            &mut ledger,
            &mut |_, _, _| false,
        );
        assert_eq!(out.status, RunStatus::NeedsRepair);
        assert_eq!(app.saves, 0);
    }

    // Finding 3: Atomic fallible CAS ledger + stable effect key survives graph repair/version bump.
    #[test]
    fn adversarial_cas_ledger_failure_conflict_and_stable_effect_key_across_repair() {
        // Persist failure on try_reserve blocks dispatch.
        let mut r = compile_graph(save_note_graph("Plan A")).unwrap();
        let mut app = FakeApp::note_app();
        let mut ledger = CasLedger {
            fail_reserve: true,
            ..Default::default()
        };
        let out = execute_reflex(
            &mut r,
            "m-disk-err",
            "notes.exe",
            Some("2.0"),
            Arc::new(AtomicBool::new(false)),
            &mut app,
            &mut ledger,
            &mut |_, _, _| false,
        );
        assert_eq!(out.status, RunStatus::LedgerFailure);
        assert_eq!(app.saves, 0);

        // Concurrent worker conflict blocks dispatch.
        let mut ledger_busy = CasLedger {
            simulate_conflict: true,
            ..Default::default()
        };
        let busy = execute_reflex(
            &mut r,
            "m-busy",
            "notes.exe",
            Some("2.0"),
            Arc::new(AtomicBool::new(false)),
            &mut app,
            &mut ledger_busy,
            &mut |_, _, _| false,
        );
        assert_eq!(busy.status, RunStatus::StoppedUnknownOutcome);
        assert_eq!(app.saves, 0);

        // Run v1 to completion in mission "m-repair".
        let mut ledger_ok = CasLedger::default();
        let ok = execute_reflex(
            &mut r,
            "m-repair",
            "notes.exe",
            Some("2.0"),
            Arc::new(AtomicBool::new(false)),
            &mut app,
            &mut ledger_ok,
            &mut |_, _, _| false,
        );
        assert_eq!(ok.status, RunStatus::Verified);
        assert_eq!(app.saves, 1);

        // Repair the graph (rename node id, bump app_version, update renamed control label)
        // while keeping the same logical idempotency_key and end check.
        app.controls[1].name = "Save note".into();
        let mut repaired = save_note_graph("Plan A");
        repaired.app_version = Some("2.1".into());
        repaired.nodes[0].id = "click_save_renamed".into();
        repaired.nodes[0].target.name = "Save note".into();
        let mut r2 = compile_graph(repaired).unwrap();
        assert_ne!(
            r.structural_fingerprint_sha256(),
            r2.structural_fingerprint_sha256()
        );

        let replay = execute_reflex(
            &mut r2,
            "m-repair",
            "notes.exe",
            Some("2.1"),
            Arc::new(AtomicBool::new(false)),
            &mut app,
            &mut ledger_ok,
            &mut |_, _, _| false,
        );
        assert_eq!(replay.status, RunStatus::Verified);
        assert_eq!(replay.steps[1].status, StepStatus::SkippedAlreadyDone);
        assert_eq!(
            app.saves, 1,
            "repaired graph must NOT replay completed stable side effect"
        );
    }

    // Finding 4: Pre-existing matching title, wrong mission proof, or wrong kind proof MUST fail.
    #[test]
    fn adversarial_outcome_proof_rejects_preexisting_wrong_mission_and_wrong_kind() {
        for (tag, stale, wrong_mission, wrong_kind) in [
            ("preexisting", true, false, false),
            ("wrong_mission", false, true, false),
            ("wrong_kind", false, false, true),
        ] {
            let mut r = compile_graph(save_note_graph("Weekly")).unwrap();
            let mut app = FakeApp::note_app();
            app.stale_transition_proof = stale;
            app.wrong_mission_proof = wrong_mission;
            app.wrong_kind_proof = wrong_kind;
            let mut ledger = CasLedger::default();
            let out = execute_reflex(
                &mut r,
                &format!("m-proof-{tag}"),
                "notes.exe",
                Some("2.0"),
                Arc::new(AtomicBool::new(false)),
                &mut app,
                &mut ledger,
                &mut |_, _, _| false,
            );
            assert_eq!(out.status, RunStatus::StoppedUnknownOutcome, "case={tag}");
        }
    }

    // Finding 5: Cancellation during/after write dispatch commits StartedUnknown and halts.
    #[test]
    fn adversarial_cancel_after_write_dispatch_marks_unknown_and_blocks_replay() {
        let cancel = Arc::new(AtomicBool::new(false));
        let mut r = compile_graph(save_note_graph("CancelTest")).unwrap();
        let mut app = FakeApp::note_app();
        app.cancel_on_perform = Some(Arc::clone(&cancel));
        let mut ledger = CasLedger::default();

        let first = execute_reflex(
            &mut r,
            "m-cancel-after-write",
            "notes.exe",
            Some("2.0"),
            Arc::clone(&cancel),
            &mut app,
            &mut ledger,
            &mut |_, _, _| false,
        );
        assert_eq!(first.status, RunStatus::StoppedUnknownOutcome);
        let eff = stable_effect_key("m-cancel-after-write", "notes.exe", "effect:type-title");
        assert_eq!(ledger.entries.get(&eff), Some(&EntryState::Unknown));

        // Second run with cleared cancel flag still refuses blind replay.
        let second = execute_reflex(
            &mut r,
            "m-cancel-after-write",
            "notes.exe",
            Some("2.0"),
            Arc::new(AtomicBool::new(false)),
            &mut app,
            &mut ledger,
            &mut |_, _, _| false,
        );
        assert_eq!(second.status, RunStatus::StoppedUnknownOutcome);
    }

    // Finding 6: Full payload digest distinguishes same-length TypeText payloads!
    #[test]
    fn adversarial_canonical_digest_distinguishes_equal_length_payloads() {
        let r1 = compile_graph(save_note_graph("AAAA")).unwrap();
        let r2 = compile_graph(save_note_graph("BBBB")).unwrap();
        assert_ne!(
            r1.structural_fingerprint_sha256(),
            r2.structural_fingerprint_sha256(),
            "equal-length payloads with different contents MUST produce different digests"
        );
    }

    #[test]
    fn adversarial_commit_failure_and_compile_gates_and_effect_key_isolation() {
        // commit_completed IO failure surfaces as LedgerFailure (never silently Verified).
        let mut r = compile_graph(save_note_graph("CommitFail")).unwrap();
        let mut app = FakeApp::note_app();
        let mut ledger = CasLedger {
            fail_commit: true,
            ..Default::default()
        };
        let out = execute_reflex(
            &mut r,
            "m-commit-fail",
            "notes.exe",
            Some("2.0"),
            Arc::new(AtomicBool::new(false)),
            &mut app,
            &mut ledger,
            &mut |_, _, _| false,
        );
        assert_eq!(out.status, RunStatus::LedgerFailure);

        // Stable effect keys isolate missions and resist separator injection.
        assert_ne!(
            stable_effect_key("m-1", "notes.exe", "effect:save"),
            stable_effect_key("m-2", "notes.exe", "effect:save")
        );
        assert_ne!(
            stable_effect_key("a:b", "notes.exe", "c"),
            stable_effect_key("a", "notes.exe", "b:c")
        );

        // StreamingPartial, Cycle, WriteRetry, and RiskDowngrade still rejected at compile time.
        let mut partial = save_note_graph("P");
        partial.state = PlanState::StreamingPartial;
        assert_eq!(
            compile_graph(partial),
            Err(CompileError::InvalidPlanState(PlanState::StreamingPartial))
        );

        let mut cyclic = save_note_graph("C");
        cyclic.nodes[1].depends_on.push("click_save".into());
        assert_eq!(compile_graph(cyclic), Err(CompileError::CycleDetected));

        let mut retry_write = save_note_graph("R");
        retry_write.nodes[0].max_retries = 1;
        assert_eq!(
            compile_graph(retry_write),
            Err(CompileError::WriteRetryNotAllowed {
                node: "click_save".into(),
                risk: RiskClass::LocalWrite,
            })
        );

        let mut downgrade = save_note_graph("D");
        downgrade.nodes[1].risk = RiskClass::Read;
        assert_eq!(
            compile_graph(downgrade),
            Err(CompileError::RiskDowngrade {
                node: "type_title".into(),
                declared: RiskClass::Read,
                required: RiskClass::LocalWrite,
            })
        );

        // Already-expired step deadline blocks dispatch cleanly.
        let mut r_exp = compile_graph(save_note_graph("Exp")).unwrap();
        let mut app_exp = FakeApp::note_app();
        let mut ledger_exp = CasLedger::default();
        let expired_ctx = ExecutionContext::new(
            "m-exp",
            Instant::now().checked_sub(Duration::from_secs(1)).unwrap(),
            Arc::new(AtomicBool::new(false)),
        );
        assert_eq!(expired_ctx.check(), Err(RunStatus::DeadlineExceeded));
        let pre_cancel = Arc::new(AtomicBool::new(true));
        let out_c = execute_reflex(
            &mut r_exp,
            "m-pre-cancel",
            "notes.exe",
            Some("2.0"),
            pre_cancel,
            &mut app_exp,
            &mut ledger_exp,
            &mut |_, _, _| false,
        );
        assert_eq!(out_c.status, RunStatus::Cancelled);
        assert_eq!(app_exp.saves, 0);
    }

    struct Adversary {
        app: FakeApp,
        mode: &'static str,
        flag: Arc<AtomicBool>,
        control_reads: usize,
        pre_reads: usize,
    }
    impl Adversary {
        fn new(mode: &'static str) -> Self {
            Self {
                app: FakeApp::note_app(),
                mode,
                flag: Arc::new(AtomicBool::new(false)),
                control_reads: 0,
                pre_reads: 0,
            }
        }
    }
    impl GraphRuntime for Adversary {
        fn mission_scope(&mut self, c: &ExecutionContext) -> Result<MissionScope, String> {
            self.app.mission_scope(c)
        }
        fn host_effect_id(
            &mut self,
            n: &ActionNode,
            c: &ExecutionContext,
        ) -> Result<String, String> {
            self.app.host_effect_id(n, c)
        }
        fn controls(&mut self, c: &ExecutionContext) -> Result<Vec<ObservedControl>, String> {
            self.control_reads += 1;
            let mut controls = self.app.controls(c)?;
            if self.mode == "wrong_first_window"
                || (self.mode == "cross_node" && self.control_reads >= 3)
            {
                for t in &mut controls {
                    t.identity.window_handle += 1;
                }
            }
            if self.mode == "duplicate" {
                let mut decoy = controls[0].clone();
                decoy.name = "unrelated".into();
                decoy.identity.window_handle += 1;
                controls.insert(0, decoy);
            }
            Ok(controls)
        }
        fn classify_resolved_capability(
            &mut self,
            n: &ActionNode,
            t: &ObservedControl,
            c: &ExecutionContext,
        ) -> ResolvedCapability {
            self.app.classify_resolved_capability(n, t, c)
        }
        fn snapshot(
            &mut self,
            t: &ObservedControl,
            c: &ExecutionContext,
        ) -> Result<ObservationSnapshot, String> {
            self.app.snapshot(t, c)
        }
        fn perform_bound(
            &mut self,
            n: &ActionNode,
            id: u32,
            t: &TargetIdentity,
            c: &ExecutionContext,
        ) -> Result<(), String> {
            self.app.perform_bound(n, id, t, c)
        }
        fn dispatch_bound(
            &mut self,
            n: &ActionNode,
            t: &ObservedControl,
            c: &ExecutionContext,
        ) -> Result<String, String> {
            let r = self.app.dispatch_bound(n, t, c);
            if self.mode == "cancel_read" {
                self.flag.store(true, Ordering::SeqCst);
            }
            r
        }
        fn verify_outcome(
            &mut self,
            b: &ObservationSnapshot,
            p: &Postcondition,
            c: &ExecutionContext,
        ) -> Result<OutcomeProof, String> {
            self.app.verify_outcome(b, p, c)
        }
        fn precondition_met(&mut self, _: &str, _: &ExecutionContext) -> bool {
            self.pre_reads += 1;
            if self.mode == "cancel_pre" {
                self.flag.store(true, Ordering::SeqCst);
            }
            self.mode != "changed_pre" || self.pre_reads == 1
        }
        fn verify_bound(
            &mut self,
            b: &ProofBinding,
            before: Option<&ObservationSnapshot>,
            p: &Postcondition,
            c: &ExecutionContext,
        ) -> Result<OutcomeProof, String> {
            let mut proof = self.app.verify_bound(b, before, p, c)?;
            if let Some(ProofBinding::Step {
                target,
                operation,
                effect,
                receipt,
                before,
                expected,
            }) = &mut proof.binding
            {
                match self.mode {
                    "proof_target" => target.window_handle += 1,
                    "proof_op" => *operation = StepOp::ReadState,
                    "proof_effect" => *effect = Some("unrelated-effect".into()),
                    "proof_receipt" => *receipt = "another-dispatch".into(),
                    "proof_before" => before.state_digest = "stale".into(),
                    "proof_expected" => {
                        *expected = Postcondition::WindowTitleEquals("unrelated".into())
                    }
                    "cancel_verify_read" => self.flag.store(true, Ordering::SeqCst),
                    _ => {}
                }
            }
            if matches!(b, ProofBinding::End { .. }) {
                if self.mode == "cancel_end" {
                    self.flag.store(true, Ordering::SeqCst);
                }
                if self.mode == "expire_end" {
                    std::thread::sleep(c.graph_deadline.saturating_duration_since(Instant::now()));
                }
                if self.mode == "wrong_end_scope" {
                    if let Some(ProofBinding::End { scope, .. }) = &mut proof.binding {
                        scope.document_generation += 1;
                    }
                }
            }
            Ok(proof)
        }
    }
    fn run_adversary(g: ActionGraph, a: &mut Adversary, l: &mut CasLedger) -> RunReport {
        execute_reflex(
            &mut compile_graph(g).unwrap(),
            "adversary-mission",
            "notes.exe",
            Some("2.0"),
            Arc::clone(&a.flag),
            a,
            l,
            &mut |_, _, _| true,
        )
    }
    fn read_graph() -> ActionGraph {
        let mut g = save_note_graph("Read");
        g.nodes.truncate(1);
        g.nodes[0].depends_on.clear();
        g.nodes[0].op = StepOp::ReadState;
        g.nodes[0].risk = RiskClass::Read;
        g.nodes[0].idempotency_key.clear();
        g.nodes[0].postcondition = Some(Postcondition::WindowTitleEquals("Untitled".into()));
        g.end_checks = vec![Postcondition::WindowTitleEquals("Untitled".into())];
        g
    }
    #[test]
    fn rejects_wrong_initial_window_cross_node_navigation_and_duplicate_ids() {
        for mode in ["wrong_first_window", "cross_node", "duplicate"] {
            let mut a = Adversary::new(mode);
            let out = run_adversary(save_note_graph("Scope"), &mut a, &mut CasLedger::default());
            assert_eq!(out.status, RunStatus::NeedsRepair, "{mode}");
            assert_eq!(a.app.saves, 0, "{mode}");
            if mode != "cross_node" {
                assert!(a.app.fields.is_empty());
            }
        }
    }
    #[test]
    fn rejects_proofs_for_other_targets_operations_effects_receipts_values_and_snapshots() {
        for mode in [
            "proof_target",
            "proof_op",
            "proof_effect",
            "proof_receipt",
            "proof_expected",
            "proof_before",
        ] {
            let out = run_adversary(
                save_note_graph("Proof"),
                &mut Adversary::new(mode),
                &mut CasLedger::default(),
            );
            assert_eq!(out.status, RunStatus::StoppedUnknownOutcome, "{mode}");
        }
    }
    #[test]
    fn planner_key_repair_cannot_bypass_unknown_host_effect() {
        let mut a = Adversary::new("proof_receipt");
        let mut ledger = CasLedger::default();
        assert_eq!(
            run_adversary(save_note_graph("A"), &mut a, &mut ledger).status,
            RunStatus::StoppedUnknownOutcome
        );
        let mut g = save_note_graph("B");
        for n in &mut g.nodes {
            n.idempotency_key.push_str("-planner-repair");
        }
        a.mode = "normal";
        let reads = a.app.fields.clone();
        assert_eq!(
            run_adversary(g, &mut a, &mut ledger).status,
            RunStatus::StoppedUnknownOutcome
        );
        assert_eq!(a.app.fields, reads);
        assert_eq!(a.app.saves, 0);
    }
    #[test]
    fn preconditions_rechecked_after_approval_and_callbacks_stop_on_cancel() {
        for mode in ["changed_pre", "cancel_pre"] {
            let mut g = continue_graph();
            g.nodes[0].preconditions = vec!["host precondition".into()];
            let mut a = Adversary::new(mode);
            let out = run_adversary(g, &mut a, &mut CasLedger::default());
            assert_eq!(
                out.status,
                if mode == "changed_pre" {
                    RunStatus::NeedsRepair
                } else {
                    RunStatus::Cancelled
                }
            );
            assert_eq!(a.app.continues, 0);
        }
    }
    #[test]
    fn cancellation_during_read_dispatch_and_read_proof_never_verifies() {
        for mode in ["cancel_read", "cancel_verify_read"] {
            let out = run_adversary(
                read_graph(),
                &mut Adversary::new(mode),
                &mut CasLedger::default(),
            );
            assert_eq!(out.status, RunStatus::Cancelled, "{mode}");
        }
    }
    #[test]
    fn final_callback_cannot_return_success_after_cancel_expiry_or_wrong_scope() {
        for mode in ["cancel_end", "expire_end", "wrong_end_scope"] {
            let mut g = save_note_graph("Final");
            g.limits.max_duration_ms = 50;
            let out = run_adversary(g, &mut Adversary::new(mode), &mut CasLedger::default());
            assert_eq!(
                out.status,
                match mode {
                    "cancel_end" => RunStatus::Cancelled,
                    "expire_end" => RunStatus::DeadlineExceeded,
                    _ => RunStatus::FailedVerification,
                },
                "{mode}"
            );
        }
    }

    #[test]
    fn missing_host_contracts_fail_closed() {
        struct Legacy(FakeApp);
        impl GraphRuntime for Legacy {
            fn controls(&mut self, c: &ExecutionContext) -> Result<Vec<ObservedControl>, String> {
                self.0.controls(c)
            }
            fn snapshot(
                &mut self,
                t: &ObservedControl,
                c: &ExecutionContext,
            ) -> Result<ObservationSnapshot, String> {
                self.0.snapshot(t, c)
            }
            fn perform_bound(
                &mut self,
                n: &ActionNode,
                id: u32,
                t: &TargetIdentity,
                c: &ExecutionContext,
            ) -> Result<(), String> {
                self.0.perform_bound(n, id, t, c)
            }
            fn verify_outcome(
                &mut self,
                b: &ObservationSnapshot,
                p: &Postcondition,
                c: &ExecutionContext,
            ) -> Result<OutcomeProof, String> {
                self.0.verify_outcome(b, p, c)
            }
        }
        let mut legacy = Legacy(FakeApp::note_app());
        let ctx = ExecutionContext::new(
            "m",
            Instant::now() + Duration::from_secs(1),
            Arc::new(AtomicBool::new(false)),
        );
        let node = save_note_graph("x").nodes.remove(0);
        let target = legacy.0.controls[0].clone();
        assert!(legacy.host_effect_id(&node, &ctx).is_err());
        assert!(legacy.dispatch_bound(&node, &target, &ctx).is_err());
        let binding = ProofBinding::End {
            scope: test_scope(),
            expected: Postcondition::WindowTitleEquals("Untitled".into()),
        };
        assert!(legacy
            .verify_bound(
                &binding,
                None,
                &Postcondition::WindowTitleEquals("Untitled".into()),
                &ctx
            )
            .is_err());
        let out = execute_reflex(
            &mut compile_graph(save_note_graph("x")).unwrap(),
            "m",
            "notes.exe",
            Some("2.0"),
            Arc::new(AtomicBool::new(false)),
            &mut legacy,
            &mut CasLedger::default(),
            &mut |_, _, _| true,
        );
        assert_eq!(out.status, RunStatus::BlockedReplayPolicy);
        assert_eq!(legacy.0.saves, 0);
    }

    #[test]
    fn measures_cold_compile_and_warm_replay_latency() {
        let g = save_note_graph("Weekly Plan");
        let mut compile_us = Vec::with_capacity(100);
        let mut replay_us = Vec::with_capacity(100);
        for i in 0..100 {
            let t0 = Instant::now();
            let mut reflex = compile_graph(g.clone()).unwrap();
            compile_us.push(t0.elapsed().as_micros() as u64);

            let mut app = FakeApp::note_app();
            let mut ledger = CasLedger::default();
            let mission = format!("bench-{i}");
            let t1 = Instant::now();
            let out = execute_reflex(
                &mut reflex,
                &mission,
                "notes.exe",
                Some("2.0"),
                Arc::new(AtomicBool::new(false)),
                &mut app,
                &mut ledger,
                &mut |_, _, _| false,
            );
            replay_us.push(t1.elapsed().as_micros() as u64);
            assert_eq!(out.status, RunStatus::Verified);
        }
        compile_us.sort_unstable();
        replay_us.sort_unstable();
        eprintln!(
            "[action_graph v2 bench] n=100 cold_compile p50={}us p95={}us | warm_replay(in-memory) p50={}us p95={}us",
            compile_us[50], compile_us[95], replay_us[50], replay_us[95]
        );
    }
    #[test]
    fn failed_unknown_and_completed_persistence_keep_reservation_and_block_replay() {
        for unknown in [true, false] {
            let mut a = Adversary::new(if unknown { "proof_receipt" } else { "normal" });
            let mut ledger = CasLedger {
                fail_unknown: unknown,
                fail_commit: !unknown,
                ..Default::default()
            };
            let first = run_adversary(save_note_graph("Persist"), &mut a, &mut ledger);
            assert_eq!(
                first.status,
                if unknown {
                    RunStatus::StoppedUnknownOutcome
                } else {
                    RunStatus::LedgerFailure
                }
            );
            assert!(ledger
                .entries
                .values()
                .any(|s| matches!(s, EntryState::Reserved(_))));
            assert!(!ledger
                .entries
                .values()
                .any(|s| matches!(s, EntryState::Released)));
            // Simulate recovery by handing the last committed image to a new worker.
            // This is a synthetic image transfer, not restart/disk durability proof.
            let mut recovered = CasLedger {
                entries: ledger.entries.clone(),
                next_token: ledger.next_token,
                ..Default::default()
            };
            a.mode = "normal";
            let fields = a.app.fields.clone();
            let second = run_adversary(save_note_graph("Persist"), &mut a, &mut recovered);
            assert_eq!(second.status, RunStatus::StoppedUnknownOutcome);
            assert_eq!(second.total_attempts, 0, "recovery must never dispatch");
            assert_eq!(recovered.entries, ledger.entries);
            assert_eq!(a.app.fields, fields);
            assert_eq!(a.app.saves, 0);
        }
    }

    #[test]
    fn immutable_host_payload_rejects_rebinding_and_repaired_payloads() {
        let graph = save_note_graph("Original");
        let node = &graph.nodes[1];
        let key = stable_effect_key("mission", "notes.exe", "host-title");
        let payload = HostEffectPayload {
            scope: test_scope(),
            target: node.target.clone(),
            operation: node.op.clone(),
            expected: node.postcondition.clone(),
        };
        let mut registry = HostEffectBindings::default();
        assert_eq!(
            registry.validate(&key, &test_scope(), node),
            Err(EffectBindingError::Missing)
        );
        registry.register(key.clone(), payload.clone()).unwrap();
        registry.register(key.clone(), payload.clone()).unwrap();
        let mut renamed = node.clone();
        renamed.id = "repaired-node".into();
        renamed.idempotency_key = "planner-new-key".into();
        assert_eq!(registry.validate(&key, &test_scope(), &renamed), Ok(()));
        for field in 0..4 {
            let mut changed = renamed.clone();
            let mut scope = test_scope();
            match field {
                0 => {
                    changed.op = StepOp::TypeText {
                        text: "Other value".into(),
                    }
                }
                1 => changed.target.name = "Other target".into(),
                2 => changed.postcondition = None,
                _ => scope.document_generation += 1,
            }
            assert_eq!(
                registry.validate(&key, &scope, &changed),
                Err(EffectBindingError::Changed)
            );
        }
        let mut changed = payload;
        changed.operation = StepOp::Click;
        assert_eq!(
            registry.register(key.clone(), changed),
            Err(EffectBindingError::Changed)
        );
        assert_eq!(registry.validate(&key, &test_scope(), node), Ok(()));
    }
}

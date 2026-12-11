//! The one approval engine: every consequential action waits here for a yes.
//!
//! Spec: docs/APPROVALS.md. Every surface uses this module. That covers the
//! screen agent, app actions (composio.rs), the browser extension, chat and
//! voice, the phone, the terminal and background tasks. No other module keeps
//! its own approval list, timer or "remember" store.
//!
//! - **Tiers** (`Kind::tier`): routine steps never ask. Consequential ones ask,
//!   or run under a remembered permission or Auto-Approve scope. Payments,
//!   credentials, permanent deletes, security changes and handing in school
//!   work always ask. A graded quiz is never answered or submitted.
//! - **Modes**: Manual ignores remembered permissions; Smart uses "remember"
//!   ones (a kind + an app or site); Auto-Approve uses any scope the person set.
//! - **Requests** are bound to the task that made them (cancelling the task
//!   cancels them) and to the exact action (`fingerprint`). One request per
//!   fingerprint while it waits, one expiry for all (15 minutes), and each
//!   decision is written to the history.
//! - Kept in memory only: a restart forgets waiting requests rather than
//!   carrying an old yes into a new session. Permissions and history live in
//!   Izuki's data folder.

use std::hash::{Hash, Hasher};
use std::io::Write;
use std::sync::mpsc::{channel, RecvTimeoutError, Sender};
use std::time::{Duration, Instant};

use parking_lot::Mutex;
use serde::{Deserialize, Serialize};
use serde_json::Value;

/// How long any request waits for a yes. Silence is never a yes.
pub const EXPIRES: Duration = Duration::from_secs(15 * 60);
/// Decisions kept in the history file.
const HISTORY_KEEP: usize = 500;

// ---------------------------------------------------------------------------
// What an action is, and how much it matters

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Tier {
    Routine,
    Consequential,
    AlwaysAsk,
    Never,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Kind {
    /// Open, click a link, type into a field, save a draft, scroll…
    Routine,
    Send,
    Publish,
    Share,
    /// A form's Submit that isn't school work.
    Submit,
    Agreement,
    /// To the Recycle Bin, discarding unsaved changes: recoverable or minor.
    Delete,
    Command,
    Install,
    Unsubscribe,
    Purchase,
    Credential,
    DeleteForever,
    Security,
    /// Handing in an assignment.
    SchoolSubmit,
    /// Answering or submitting a graded quiz or test.
    GradedTest,
}

impl Kind {
    pub fn tier(self) -> Tier {
        use Kind::*;
        match self {
            Routine => Tier::Routine,
            Send | Publish | Share | Submit | Agreement | Delete | Command | Install | Unsubscribe => Tier::Consequential,
            Purchase | Credential | DeleteForever | Security | SchoolSubmit => Tier::AlwaysAsk,
            GradedTest => Tier::Never,
        }
    }

    /// The verb on the card's Yes button ("Yes, send it").
    pub fn verb(self) -> &'static str {
        use Kind::*;
        match self {
            Send => "send it",
            Publish => "post it",
            Share => "share it",
            Submit => "submit it",
            SchoolSubmit => "hand it in",
            Agreement => "accept",
            Delete | DeleteForever => "delete it",
            Command => "run it",
            Install => "go ahead",
            Unsubscribe => "unsubscribe",
            Purchase => "pay",
            Credential => "share it",
            Security => "change it",
            Routine | GradedTest => "continue",
        }
    }

    /// What usually follows, in plain words, when the requester gave none.
    pub fn consequence(self) -> &'static str {
        use Kind::*;
        match self {
            Send | Share => "The other person gets it straight away. It can't be unsent.",
            Publish => "It goes public. Others may see it before you can take it down.",
            Submit => "The form is sent. You may not be able to change it afterwards.",
            SchoolSubmit => "It's handed in for marking. Most courses don't let you take it back.",
            Agreement => "You agree to these terms.",
            Delete => "It goes to the Recycle Bin (or unsaved changes are lost).",
            DeleteForever => "It's gone for good. There's no undo.",
            Command => "The command runs on this PC.",
            Install => "Programs on this PC change.",
            Unsubscribe => "You stop getting these, or the subscription ends.",
            Purchase => "Money is spent.",
            Credential => "Someone else gets a password or code.",
            Security => "Who can get into your account or PC changes.",
            Routine | GradedTest => "",
        }
    }
}

/// On-screen words that name a consequential control, longest match wins.
/// (brain.rs decides a step presses a final control; this says which kind.)
const PHRASES: &[(&str, Kind)] = &[
    ("pay", Kind::Purchase), ("pay now", Kind::Purchase), ("buy", Kind::Purchase), ("buy now", Kind::Purchase),
    ("place order", Kind::Purchase), ("checkout", Kind::Purchase), ("check out", Kind::Purchase), ("purchase", Kind::Purchase),
    ("donate", Kind::Purchase), ("confirm payment", Kind::Purchase), ("confirm order", Kind::Purchase), ("place bid", Kind::Purchase),
    ("subscribe and pay", Kind::Purchase), ("start subscription", Kind::Purchase), ("transfer", Kind::Purchase),
    ("delete forever", Kind::DeleteForever), ("delete permanently", Kind::DeleteForever), ("permanently delete", Kind::DeleteForever),
    ("remove permanently", Kind::DeleteForever), ("empty bin", Kind::DeleteForever), ("empty trash", Kind::DeleteForever),
    ("erase", Kind::DeleteForever), ("wipe", Kind::DeleteForever), ("format", Kind::DeleteForever), ("factory reset", Kind::DeleteForever),
    ("reset device", Kind::DeleteForever), ("clear all data", Kind::DeleteForever), ("overwrite", Kind::DeleteForever),
    ("delete account", Kind::Security), ("close account", Kind::Security), ("remove account", Kind::Security), ("deactivate", Kind::Security),
    ("revoke", Kind::Security), ("grant access", Kind::Security), ("allow access", Kind::Security), ("trust this", Kind::Security),
    ("sign out of all", Kind::Security),
    ("delete", Kind::Delete), ("discard", Kind::Delete), ("don't save", Kind::Delete), ("dont save", Kind::Delete),
    ("do not save", Kind::Delete), ("close without saving", Kind::Delete),
    ("uninstall", Kind::Install),
    ("unsubscribe", Kind::Unsubscribe), ("cancel subscription", Kind::Unsubscribe),
    ("send", Kind::Send), ("send message", Kind::Send), ("send email", Kind::Send), ("reply all", Kind::Send),
    ("post", Kind::Publish), ("post now", Kind::Publish), ("publish", Kind::Publish), ("publish now", Kind::Publish), ("go live", Kind::Publish),
    ("share", Kind::Share), ("invite", Kind::Share), ("send invite", Kind::Share),
    ("i agree", Kind::Agreement), ("agree and continue", Kind::Agreement), ("accept and continue", Kind::Agreement), ("accept terms", Kind::Agreement),
    ("submit", Kind::Submit), ("turn in", Kind::Submit), ("hand in", Kind::Submit), ("finish attempt", Kind::Submit),
    ("finish test", Kind::Submit), ("end test", Kind::Submit), ("finish quiz", Kind::Submit), ("end quiz", Kind::Submit),
    ("finish exam", Kind::Submit), ("end exam", Kind::Submit),
];

/// " words like this " — lower-case, punctuation gone, padded for whole words.
pub(crate) fn words_of(s: &str) -> String {
    let w: String = s.to_lowercase().replace('\u{2019}', "'").chars().map(|c| if c.is_alphanumeric() || c == '\'' { c } else { ' ' }).collect();
    format!(" {} ", w.split_whitespace().collect::<Vec<_>>().join(" "))
}

/// Where a control is, for school rules (from assess.rs and the look).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Place {
    Ordinary,
    /// An assignment, upload or course page: not a quiz or test.
    SchoolWork,
    /// A graded (or unclear) quiz or test.
    GradedTest,
}

/// The kind of action pressing this control is (`None`: nothing to approve).
pub fn kind_of_control(name: &str, place: Place) -> Option<Kind> {
    let padded = words_of(name);
    let (_, kind) = PHRASES
        .iter()
        .filter(|(p, _)| padded.contains(&words_of(p)))
        .max_by_key(|(p, _)| p.len())?;
    Some(match (kind, place) {
        (Kind::Submit, Place::GradedTest) => Kind::GradedTest,
        // A discussion assignment's "Post" hands it in just like "Submit".
        (Kind::Submit | Kind::Publish, Place::SchoolWork) => Kind::SchoolSubmit,
        (Kind::Publish, Place::GradedTest) => Kind::GradedTest,
        (k, _) => *k,
    })
}

/// A plain "Yes", "OK" or "Continue" means what the question it answers asks:
/// under "Delete your account? This can't be undone." it deletes the account.
/// The kind, and the sentence that says so, from the confirming sentences in
/// `text` (a page or a dialog); None when the button isn't a plain yes or no
/// sentence asks for anything consequential. A sentence only counts when it
/// asks (a question, or "are you sure", "can't be undone"…), so a Continue on
/// a page that merely mentions "delete" stays an ordinary click.
pub fn kind_in_context(label: &str, text: &str, place: Place) -> Option<(Kind, String)> {
    const PLAIN: &[&str] = &["yes", "ok", "okay", "confirm", "continue", "proceed", "done", "apply", "i'm sure", "im sure", "i understand", "got it", "sure"];
    const ASKS: &[&str] = &["are you sure", "do you want to", "do you really", "confirm", "can't be undone", "cannot be undone", "can not be undone", "will be charged", "permanently", "this will"];
    let l = words_of(label);
    let l = l.trim();
    if !(PLAIN.contains(&l) || l.starts_with("yes ") || l.starts_with("ok ")) {
        return None;
    }
    let rank = |k: Kind| match k.tier() {
        Tier::Never => 3,
        Tier::AlwaysAsk => 2,
        Tier::Consequential => 1,
        Tier::Routine => 0,
    };
    // A question asks by itself ("Delete your account?"); a statement only with a cue ("This will…").
    text.split_inclusive(['.', '?', '!', '\n'])
        .map(str::trim)
        .filter(|s| {
            let w = words_of(s);
            s.ends_with('?') || ASKS.iter().any(|a| w.contains(&format!(" {a} ")))
        })
        // Every action a sentence names, strictest first: "pay $5 to send this?" is a payment.
        .flat_map(|s| {
            let w = words_of(s);
            // The whole question counts too: "Delete your account?" names no
            // single phrase ("delete account"), but deleting an account always asks.
            let whole = account_closed(&w).then(|| (Kind::Security, s.chars().take(160).collect::<String>()));
            PHRASES.iter().filter(move |(p, _)| w.contains(&words_of(p)))
                .filter_map(move |(p, _)| kind_of_control(p, place).map(|k| (k, s.chars().take(160).collect::<String>())))
                .chain(whole)
        })
        .max_by_key(|(k, _)| rank(*k))
}

/// A sentence (from `words_of`) that deletes or closes an account, its words
/// apart: "Delete your account?", "close my account permanently".
fn account_closed(w: &str) -> bool {
    let has = |list: &[&str]| list.iter().any(|x| w.contains(&format!(" {x} ")));
    has(&["delete", "close", "deactivate", "terminate"]) && has(&["account", "accounts"])
}

/// Whether the person's own words ask for pressing `name`: a phrase naming the
/// control ("send" for "Send message") said, and not "don't send". Give it only
/// what the person typed or said. Text Izuki read (a page, a file, an email, an
/// AI's reply) that asks for a press is information, not the person asking:
/// that press waits for their yes or a permission they gave, never refused.
pub fn asked_for(name: &str, said: &str) -> bool {
    const NOT: &[&str] = &[" don't ", " dont ", " do not ", " never ", " without ", " not "];
    let name = words_of(name);
    // Clause by clause; a "not" anywhere before it in its own part refuses it:
    // "do not click Send" never asks, "don't save it, send it" does.
    said.split(['.', ',', ';', '!', '?', '\n']).map(words_of).any(|clause| {
        PHRASES.iter().map(|(p, _)| words_of(p)).filter(|p| name.contains(p.as_str())).any(|p| {
            clause.find(p.as_str()).is_some_and(|at| {
                let before = &clause[..at + 1];
                let part = [" and ", " but ", " then "].iter().filter_map(|c| before.rfind(c).map(|i| i + c.len() - 1)).max().map_or(before, |i| &before[i..]);
                !NOT.iter().any(|n| part.contains(n))
            })
        })
    })
}

// ---------------------------------------------------------------------------
// Modes, permissions, decisions

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
#[serde(rename_all = "snake_case")]
pub enum Mode {
    Manual,
    #[default]
    Smart,
    Auto,
}

impl Mode {
    pub fn parse(s: &str) -> Mode {
        match s.trim() {
            "manual" => Mode::Manual,
            "auto" => Mode::Auto,
            _ => Mode::Smart,
        }
    }
    fn name(self) -> &'static str {
        match self {
            Mode::Manual => "manual",
            Mode::Smart => "smart",
            Mode::Auto => "auto",
        }
    }
}

/// The mode the person chose in Settings.
pub fn mode() -> Mode {
    crate::state::try_store().map(|s| Mode::parse(&s.settings().approval_mode)).unwrap_or_default()
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Scope {
    /// Until Izuki restarts or Stop is pressed. Never written to disk.
    Session,
    /// Until `until` (unix ms).
    Until,
    Always,
}

/// A remembered permission. At least one of kind, app or site is set.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Grant {
    pub id: String,
    #[serde(default)]
    pub kind: Option<Kind>,
    #[serde(default)]
    pub app: Option<String>,
    #[serde(default)]
    pub site: Option<String>,
    pub scope: Scope,
    #[serde(default)]
    pub until: Option<i64>,
    pub created: i64,
    #[serde(default)]
    pub uses: u32,
}

impl Grant {
    pub fn new(kind: Option<Kind>, app: Option<&str>, site: Option<&str>, scope: Scope, until: Option<i64>) -> anyhow::Result<Grant> {
        let tidy = |s: Option<&str>| s.map(|s| s.trim().to_lowercase()).filter(|s| !s.is_empty());
        let (app, site) = (tidy(app), tidy(site).map(|s| site_of(&s)));
        if kind.is_none() && app.is_none() && site.is_none() {
            anyhow::bail!("a permission needs a kind of action, an app or a website");
        }
        if kind.is_some_and(|k| k.tier() >= Tier::AlwaysAsk) {
            anyhow::bail!("that kind of action always asks: it can't be given a permission");
        }
        if scope == Scope::Until && until.is_none() {
            anyhow::bail!("a time-limited permission needs an end time");
        }
        Ok(Grant {
            id: uuid::Uuid::new_v4().simple().to_string()[..12].to_string(),
            kind,
            app,
            site,
            scope,
            until,
            created: now_ms(),
            uses: 0,
        })
    }

    fn live(&self, now: i64) -> bool {
        self.scope != Scope::Until || self.until.is_some_and(|u| now < u)
    }

    /// The narrow shape a card's "remember" box makes: a kind in one app or site.
    fn remembered_shape(&self) -> bool {
        self.kind.is_some() && (self.app.is_some() || self.site.is_some())
    }

    fn covers(&self, a: &Action) -> bool {
        self.kind.is_none_or(|k| k == a.kind)
            && self.app.as_deref().is_none_or(|g| a.app.trim().eq_ignore_ascii_case(g))
            && self.site.as_deref().is_none_or(|g| {
                let s = site_of(&a.site);
                s == g || s.ends_with(&format!(".{g}"))
            })
    }
}

/// "https://www.Example.com/path" → "example.com".
pub fn site_of(url: &str) -> String {
    let s = url.trim().to_lowercase();
    let s = s.split("://").last().unwrap_or("");
    let authority = s.split(['/', '?', '#']).next().unwrap_or("");
    let authority = authority.rsplit('@').next().unwrap_or("");
    // "[2001:db8::1]:443" keeps its brackets; "host:8080" loses the port.
    let host = match authority.strip_prefix('[') {
        Some(v6) => v6.split(']').next().map(|h| format!("[{h}]")).unwrap_or_default(),
        None => authority.split(':').next().unwrap_or("").to_string(),
    };
    host.trim_start_matches("www.").to_string()
}

/// One action waiting for (or given) approval.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Action {
    pub kind: Kind,
    /// "screen", "apps", "extension", "chat", "terminal", "background", "phone".
    pub surface: String,
    /// The program ("chrome", "outlook") or the connected app ("Gmail").
    pub app: String,
    /// The page's address, for website actions.
    pub site: String,
    /// The control or recipient ("Submit assignment", "sam@example.com").
    pub target: String,
    /// What Izuki prepared: the message, the file, the order.
    pub prepared: String,
    /// What happens next; `Kind::consequence` when empty.
    pub consequence: String,
    /// The task that asked (0: none). Cancelling the task cancels the request.
    pub task: u64,
}

impl Default for Kind {
    fn default() -> Self {
        Kind::Routine
    }
}

impl Action {
    /// The exact action: what, where, to whom and with what content.
    pub fn fingerprint(&self) -> u64 {
        let mut h = std::collections::hash_map::DefaultHasher::new();
        self.kind.hash(&mut h);
        self.app.trim().to_lowercase().hash(&mut h);
        // The exact page (not just its site): a yes on one page isn't a yes on another.
        self.site.trim().split('#').next().unwrap_or("").hash(&mut h);
        self.target.split_whitespace().collect::<Vec<_>>().join(" ").to_lowercase().hash(&mut h);
        self.prepared.split_whitespace().collect::<Vec<_>>().join(" ").hash(&mut h);
        h.finish()
    }
}

#[derive(Debug, Clone, PartialEq)]
pub enum Decision {
    /// Go ahead: why (a permission's id, or "auto").
    Allow(String),
    Ask,
    /// Never done, whatever is said: a plain reason.
    Refuse(&'static str),
}

/// Pure: whether this action runs, asks or is refused, under this mode and
/// these permissions (docs/APPROVALS.md section 3).
pub fn decide(a: &Action, mode: Mode, grants: &[Grant]) -> Decision {
    match a.kind.tier() {
        Tier::Routine => Decision::Allow("routine".into()),
        Tier::Never => Decision::Refuse(
            "I don't answer or hand in a graded quiz or test. I can work each answer out and tell you why, and you enter it.",
        ),
        Tier::AlwaysAsk => Decision::Ask,
        Tier::Consequential => {
            let now = now_ms();
            let usable = |g: &&Grant| g.live(now) && g.covers(a);
            let found = match mode {
                Mode::Manual => None,
                Mode::Smart => grants.iter().filter(|g| g.remembered_shape()).find(usable),
                Mode::Auto => grants.iter().find(usable),
            };
            found.map_or(Decision::Ask, |g| Decision::Allow(g.id.clone()))
        }
    }
}

// ---------------------------------------------------------------------------
// Permissions on disk (session ones in memory)

#[derive(Debug, Default, Serialize, Deserialize)]
struct Saved {
    #[serde(default)]
    grants: Vec<Grant>,
}

static GRANTS: Mutex<Option<Vec<Grant>>> = Mutex::new(None);

/// Izuki's data folder (a throwaway one under tests).
fn dir() -> std::path::PathBuf {
    #[cfg(test)]
    return std::env::temp_dir().join(format!("izuki-approvals-test-{}", std::process::id()));
    #[cfg(not(test))]
    crate::store::data_dir()
}

fn grants_path() -> std::path::PathBuf {
    dir().join("approvals.json")
}

fn with_grants<T>(f: impl FnOnce(&mut Vec<Grant>) -> T) -> T {
    let mut g = GRANTS.lock();
    let list = g.get_or_insert_with(|| {
        std::fs::read_to_string(grants_path())
            .ok()
            .and_then(|t| serde_json::from_str::<Saved>(&t).ok())
            .map(|s| s.grants)
            .unwrap_or_default()
    });
    f(list)
}

fn save_grants(list: &[Grant]) -> std::io::Result<()> {
    let kept: Vec<Grant> = list.iter().filter(|g| g.scope != Scope::Session).cloned().collect();
    let path = grants_path();
    let tmp = path.with_extension("json.tmp");
    let body = serde_json::to_string_pretty(&Saved { grants: kept }).unwrap_or_default();
    let wrote = std::fs::create_dir_all(dir()).and_then(|_| std::fs::write(&tmp, body)).and_then(|_| std::fs::rename(&tmp, &path));
    if let Err(e) = &wrote {
        eprintln!("[approvals] couldn't save permissions: {e}");
    }
    wrote
}

pub fn grants() -> Vec<Grant> {
    let now = now_ms();
    with_grants(|l| {
        l.retain(|g| g.live(now));
        l.clone()
    })
}

/// Added now; an error if an "always" permission couldn't be saved (it would
/// be gone after a restart). "This session" ones are never saved.
pub fn add_grant(g: Grant) -> anyhow::Result<Grant> {
    let saved = with_grants(|l| {
        l.retain(|x| !(x.kind == g.kind && x.app == g.app && x.site == g.site));
        l.push(g.clone());
        if g.scope == Scope::Session { Ok(()) } else { save_grants(l) }
    });
    history(&Entry::grant("permission added", &g));
    saved.map_err(|e| anyhow::anyhow!("Allowed for now, but it couldn't be saved ({e}), so it may be gone after a restart."))?;
    Ok(g)
}

/// Removed now; an error if it couldn't be saved (it would come back on restart).
pub fn revoke(id: &str) -> anyhow::Result<bool> {
    with_grants(|l| {
        let before = l.len();
        l.retain(|g| g.id != id);
        let gone = l.len() < before;
        if gone {
            save_grants(l).map_err(|e| anyhow::anyhow!("Removed for now, but it couldn't be saved ({e}), so it may come back after a restart."))?;
        }
        Ok(gone)
    })
}

/// "Reset permissions": every remembered permission and scope is gone.
pub fn reset() -> anyhow::Result<()> {
    with_grants(|l| {
        l.clear();
        save_grants(l).map_err(|e| anyhow::anyhow!("Cleared for now, but it couldn't be saved ({e}), so they may come back after a restart."))
    })?;
    history(&Entry::note("all permissions reset"));
    Ok(())
}

/// Stop pressed, or a restart: "this session" permissions end.
pub fn end_session() {
    with_grants(|l| l.retain(|g| g.scope != Scope::Session));
}

fn used(id: &str) {
    with_grants(|l| {
        if let Some(g) = l.iter_mut().find(|g| g.id == id) {
            g.uses += 1;
            if g.scope != Scope::Session {
                let _ = save_grants(l);
            }
        }
    });
}

// ---------------------------------------------------------------------------
// History

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq)]
pub struct Entry {
    pub at: i64,
    #[serde(default)]
    pub kind: Option<Kind>,
    #[serde(default)]
    pub app: String,
    #[serde(default)]
    pub site: String,
    #[serde(default)]
    pub target: String,
    /// "approved", "rejected", "allowed by permission", "allowed (auto)",
    /// "expired", "cancelled", "changed", "refused", "done", "failed"…
    pub decision: String,
    #[serde(default)]
    pub by: String,
    #[serde(default)]
    pub surface: String,
    #[serde(default)]
    pub mode: String,
}

impl Entry {
    fn of(r: &Approval, decision: &str, by: &str) -> Entry {
        Entry {
            at: now_ms(),
            kind: Some(r.kind),
            app: r.app.clone(),
            site: r.site.clone(),
            target: r.target.chars().take(80).collect(),
            decision: decision.into(),
            by: by.into(),
            surface: r.surface.clone(),
            mode: mode().name().into(),
        }
    }
    fn grant(decision: &str, g: &Grant) -> Entry {
        Entry { at: now_ms(), kind: g.kind, app: g.app.clone().unwrap_or_default(), site: g.site.clone().unwrap_or_default(), decision: decision.into(), by: "you".into(), mode: mode().name().into(), ..Default::default() }
    }
    fn note(decision: &str) -> Entry {
        Entry { at: now_ms(), decision: decision.into(), by: "you".into(), mode: mode().name().into(), ..Default::default() }
    }
}

static HISTORY_LOCK: Mutex<()> = Mutex::new(());

fn history_path() -> std::path::PathBuf {
    dir().join("approval-history.jsonl")
}

fn history(e: &Entry) {
    let _turn = HISTORY_LOCK.lock();
    let path = history_path();
    let line = serde_json::to_string(e).unwrap_or_default();
    let _ = std::fs::create_dir_all(dir());
    let appended = std::fs::OpenOptions::new().create(true).append(true).open(&path).and_then(|mut f| writeln!(f, "{line}"));
    if let Err(err) = appended {
        eprintln!("[approvals] couldn't write the history: {err}");
        return;
    }
    // Trimmed now and then (only read back once it's grown), not on every write.
    let big = std::fs::metadata(&path).map(|m| m.len() > (HISTORY_KEEP as u64 + 100) * 200).unwrap_or(false);
    if let Some(text) = big.then(|| std::fs::read_to_string(&path).ok()).flatten() {
        let lines: Vec<&str> = text.lines().collect();
        if lines.len() > HISTORY_KEEP + 100 {
            let tmp = path.with_extension("jsonl.tmp");
            let kept = lines[lines.len() - HISTORY_KEEP..].join("\n") + "\n";
            if let Err(e) = std::fs::write(&tmp, kept).and_then(|_| std::fs::rename(&tmp, &path)) {
                eprintln!("[approvals] couldn't trim the history: {e}");
            }
        }
    }
}

/// Newest first.
pub fn history_list(limit: usize) -> Vec<Entry> {
    let _turn = HISTORY_LOCK.lock();
    let text = std::fs::read_to_string(history_path()).unwrap_or_default();
    text.lines().rev().filter_map(|l| serde_json::from_str(l).ok()).take(limit).collect()
}

// ---------------------------------------------------------------------------
// Requests

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct Approval {
    pub id: String,
    /// "Gmail", "chrome"…
    pub app: String,
    /// What Izuki prepared, shown in full.
    pub draft: String,
    /// Unix ms when it was made.
    pub at: i64,
    /// "waiting", "approved", "running", "sent"/"done", "rejected", "failed",
    /// "expired", "cancelled", "void".
    pub state: String,
    /// What happened when it was approved (or why not).
    #[serde(skip_serializing_if = "String::is_empty")]
    pub result: String,
    pub kind: Kind,
    pub tier: Tier,
    pub surface: String,
    #[serde(skip_serializing_if = "String::is_empty")]
    pub site: String,
    /// The button or recipient.
    pub target: String,
    pub consequence: String,
    /// "Yes, send it".
    pub yes: String,
    /// Whether "remember" is offered (consequential, not always-ask).
    pub rememberable: bool,
    #[serde(skip)]
    pub task: u64,
    #[serde(skip)]
    pub fingerprint: u64,
    #[serde(skip)]
    pub tool: String,
    #[serde(skip)]
    pub args: Value,
    #[serde(skip)]
    pub account: Option<String>,
    #[serde(skip)]
    made: Option<Instant>,
    /// Order of arrival (two in the same millisecond still have an order).
    #[serde(skip)]
    seq: u64,
}

static SEQ: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);

/// What the person said, to a requester waiting in place.
#[derive(Debug, Clone, PartialEq)]
pub enum Answer {
    Yes,
    No,
    /// Expired, cancelled, stopped, or already done: nothing runs.
    Gone(String),
}

static LIST: Mutex<Vec<Approval>> = Mutex::new(Vec::new());
/// Requesters waiting in place, by request id.
static WAITERS: Mutex<Vec<(String, Sender<Answer>)>> = Mutex::new(Vec::new());
/// Exact actions already run, per task: never twice.
static RAN: Mutex<Vec<(u64, u64)>> = Mutex::new(Vec::new());

fn now_ms() -> i64 {
    chrono::Utc::now().timestamp_millis()
}

fn new_id() -> String {
    uuid::Uuid::new_v4().simple().to_string()[..12].to_string()
}

fn finished(state: &str) -> bool {
    !matches!(state, "waiting" | "approved" | "running" | "sending")
}

/// Tell the windows (card, Island) and the paired phones.
fn changed() {
    if let Some(app) = crate::state::app() {
        use tauri::Emitter;
        let _ = app.emit(EVENT, list());
    }
}

/// Event carrying the current list.
pub const EVENT: &str = "izuki://approvals";

fn wake(id: &str, answer: Answer) {
    let mut w = WAITERS.lock();
    w.retain(|(wid, tx)| {
        if wid == id {
            let _ = tx.send(answer.clone());
            false
        } else {
            true
        }
    });
}

fn expire(list: &mut [Approval]) -> Vec<Approval> {
    let mut gone = Vec::new();
    for a in list.iter_mut().filter(|a| a.state == "waiting") {
        if a.made.is_none_or(|m| m.elapsed() > EXPIRES) {
            a.state = "expired".into();
            a.result = "Nobody answered within 15 minutes, so nothing happened.".into();
            gone.push(a.clone());
        }
    }
    gone
}

fn expire_now() {
    let gone = expire(&mut LIST.lock());
    for a in &gone {
        wake(&a.id, Answer::Gone(a.result.clone()));
        history(&Entry::of(a, "expired", "nobody"));
    }
}

fn insert(a: Approval) -> String {
    insert_into(&mut LIST.lock(), a)
}

fn insert_into(list: &mut Vec<Approval>, a: Approval) -> String {
    let id = a.id.clone();
    list.insert(0, a);
    // Keep every waiting one; trim old finished ones.
    let mut finished_seen = 0;
    list.retain(|x| !finished(&x.state) || {
        finished_seen += 1;
        finished_seen <= 20
    });
    id
}

impl Approval {
    /// How long this card has been up, on the monotonic clock (a change to
    /// the PC's clock can't make it look newer than a later question).
    pub fn age(&self) -> Option<std::time::Duration> {
        self.made.map(|m| m.elapsed())
    }
}

fn request_from(a: &Action, tool: &str, args: &Value, account: Option<&str>) -> Approval {
    Approval {
        id: new_id(),
        app: a.app.clone(),
        draft: a.prepared.clone(),
        at: now_ms(),
        state: "waiting".into(),
        result: String::new(),
        kind: a.kind,
        tier: a.kind.tier(),
        surface: a.surface.clone(),
        site: a.site.clone(),
        target: a.target.clone(),
        consequence: if a.consequence.trim().is_empty() { a.kind.consequence().into() } else { a.consequence.clone() },
        yes: format!("Yes, {}", a.kind.verb()),
        rememberable: a.kind.tier() == Tier::Consequential,
        task: a.task,
        fingerprint: a.fingerprint(),
        tool: tool.into(),
        args: args.clone(),
        account: account.map(str::to_string),
        made: Some(Instant::now()),
        seq: SEQ.fetch_add(1, std::sync::atomic::Ordering::SeqCst),
    }
}

/// Raise (or join) a request for this exact action. The same action already
/// waiting is the same request: one card, never two.
pub fn raise(a: &Action) -> String {
    expire_now();
    let fp = a.fingerprint();
    let r = request_from(a, "", &Value::Null, None);
    let push = format!("{} · {}", if r.app.is_empty() { "Izuki" } else { &r.app }, r.target.chars().take(60).collect::<String>());
    let id = {
        // One lock for the lookup and the insert: two callers can't both miss.
        let mut list = LIST.lock();
        if let Some(id) = list.iter().find(|x| x.state == "waiting" && x.fingerprint == fp && x.task == a.task).map(|x| x.id.clone()) {
            return id;
        }
        insert_into(&mut list, r)
    };
    eprintln!("[approvals] waiting for a yes: {push}");
    crate::webpush::send_all("✋ Izuki needs your yes", &format!("{push} — tap to approve or reject"), "approval");
    changed();
    id
}

/// Ran already in this task (never twice).
pub fn already_ran(task: u64, fingerprint: u64) -> bool {
    RAN.lock().iter().any(|&(t, f)| t == task && f == fingerprint)
}

fn mark_ran(task: u64, fingerprint: u64) {
    let mut ran = RAN.lock();
    ran.push((task, fingerprint));
    let n = ran.len();
    if n > 200 {
        ran.drain(..n - 200);
    }
}

/// The whole check for one action, waiting in place when it must ask.
/// `alive` going false (Stop, the task cancelled) cancels the request.
/// Yes means: run exactly this, now, then call `finish`.
pub fn check(a: &Action, alive: &dyn Fn() -> bool) -> (Answer, Option<String>) {
    let fp = a.fingerprint();
    if a.task != 0 && already_ran(a.task, fp) {
        return (Answer::Gone("I already did exactly that once in this task, so I didn't do it again.".into()), None);
    }
    let m = mode();
    match decide(a, m, &grants()) {
        Decision::Allow(why) => {
            if why != "routine" {
                used(&why);
                let shown = request_from(a, "", &Value::Null, None);
                let mut e = Entry::of(&shown, if m == Mode::Auto { "allowed (auto-approve)" } else { "allowed by permission" }, "permission");
                e.mode = m.name().into();
                history(&e);
            }
            (Answer::Yes, None)
        }
        Decision::Refuse(why) => {
            let shown = request_from(a, "", &Value::Null, None);
            history(&Entry::of(&shown, "refused", "Izuki"));
            (Answer::Gone(why.into()), None)
        }
        Decision::Ask => {
            let id = raise(a);
            let (tx, rx) = channel();
            WAITERS.lock().push((id.clone(), tx));
            // An answer that came before the waiter was listening isn't lost.
            let early = LIST.lock().iter().find(|x| x.id == id).map(|x| x.state.clone());
            let answer = match early.as_deref() {
                Some("waiting") => None,
                Some("approved") => Some(Answer::Yes),
                Some("rejected") => Some(Answer::No),
                _ => Some(Answer::Gone("It isn't waiting any more.".into())),
            };
            let answer = if let Some(a) = answer { a } else { loop {
                match rx.recv_timeout(Duration::from_millis(250)) {
                    Ok(answer) => break answer,
                    Err(RecvTimeoutError::Timeout) => {
                        if !alive() {
                            cancel_one(&id, "Stopped.");
                            break Answer::Gone("Stopped.".into());
                        }
                        expire_now();
                        if LIST.lock().iter().any(|x| x.id == id && finished(&x.state)) {
                            break Answer::Gone("It expired.".into());
                        }
                    }
                    Err(RecvTimeoutError::Disconnected) => break Answer::Gone("Nobody is answering.".into()),
                }
            } };
            WAITERS.lock().retain(|(w, _)| *w != id);
            (answer, Some(id))
        }
    }
}

/// Right before running: the action as it is now must be the one approved.
/// Otherwise the approval is void and nothing runs.
pub fn still_same(id: &str, now: &Action) -> bool {
    let fp = now.fingerprint();
    {
        let mut list = LIST.lock();
        let Some(r) = list.iter_mut().find(|x| x.id == id) else { return false };
        if r.fingerprint == fp && r.state == "approved" {
            r.state = "running".into();
            return true;
        }
    }
    void(id);
    false
}

/// The approved action changed (another window, page or text) before it ran:
/// the yes no longer counts, and nothing runs.
pub fn void(id: &str) {
    let r = {
        let mut list = LIST.lock();
        let Some(r) = list.iter_mut().find(|x| x.id == id && !finished(&x.state)) else { return };
        r.state = "void".into();
        r.result = "What I was about to do changed after you said yes, so I didn't do it.".into();
        r.clone()
    };
    history(&Entry::of(&r, "changed (approval void)", "Izuki"));
    changed();
}

/// The approved action ran (or failed).
pub fn finish(id: &str, ok: bool, result: &str) {
    let r = {
        let mut list = LIST.lock();
        // A yes voided before it ran stays void.
        let Some(r) = list.iter_mut().find(|x| x.id == id && !finished(&x.state)) else { return };
        r.state = if ok { "done" } else { "failed" }.into();
        r.result = result.into();
        r.clone()
    };
    if ok {
        mark_ran(r.task, r.fingerprint);
    }
    history(&Entry::of(&r, if ok { "done" } else { "failed" }, "Izuki"));
    changed();
}

/// Mark a run that needed no card (a permission or routine) so it never
/// runs twice either.
pub fn ran_without_card(a: &Action) {
    if a.task != 0 && a.kind.tier() != Tier::Routine {
        mark_ran(a.task, a.fingerprint());
    }
}

fn cancel_one(id: &str, why: &str) {
    let r = {
        let mut list = LIST.lock();
        let Some(r) = list.iter_mut().find(|x| x.id == id && x.state == "waiting") else { return };
        r.state = "cancelled".into();
        r.result = why.into();
        r.clone()
    };
    if !r.tool.is_empty() {
        // A chat "yes" afterwards must not send a cancelled draft.
        crate::composio::forget_proposal(&r.tool, &r.args, r.account.as_deref());
    }
    wake(id, Answer::Gone(why.into()));
    history(&Entry::of(&r, "cancelled", "Stop"));
    changed();
}

/// The task was stopped: its waiting requests are cancelled and can never run.
pub fn cancel_task(task: u64) {
    let ids: Vec<String> = LIST.lock().iter().filter(|x| x.state == "waiting" && x.task == task).map(|x| x.id.clone()).collect();
    for id in ids {
        cancel_one(&id, "The task was stopped, so this was cancelled.");
    }
}

/// Stop / Esc / the emergency stop: every waiting request (screen steps and
/// app drafts alike) is cancelled, and "this session" permissions end.
pub fn stop_all() {
    let ids: Vec<String> = LIST.lock().iter().filter(|x| x.state == "waiting").map(|x| x.id.clone()).collect();
    for id in ids {
        cancel_one(&id, "Stopped, so this was cancelled.");
    }
    end_session();
}

/// The person answered (card, Island, voice/chat, phone).
/// `remember` adds a permission for this kind in this app/site (consequential only).
pub fn answer(id: &str, yes: bool, remember: bool, by: &str) -> anyhow::Result<Approval> {
    expire_now();
    let tool_draft = LIST.lock().iter().find(|a| a.id == id).map(|a| !a.tool.is_empty());
    match tool_draft {
        None => anyhow::bail!("that request isn't here any more"),
        // An app draft runs here, exactly once (composio).
        Some(true) => {
            let r = if yes { approve(id, by) } else { reject(id, by) }?;
            if yes && remember {
                remember_for(&r);
            }
            Ok(r)
        }
        Some(false) => {
            let r = {
                let mut list = LIST.lock();
                let a = list.iter_mut().find(|a| a.id == id).ok_or_else(|| anyhow::anyhow!("that request isn't here any more"))?;
                if a.state != "waiting" {
                    anyhow::bail!("that one is already {}", a.state);
                }
                a.state = if yes { "approved" } else { "rejected" }.into();
                if !yes {
                    a.result = format!("You said no ({by}). Nothing happened.");
                }
                a.clone()
            };
            history(&Entry::of(&r, if yes { "approved" } else { "rejected" }, by));
            crate::remote::audit(by, if yes { "approval approved" } else { "approval rejected" }, &r.app);
            if yes && remember {
                remember_for(&r);
            }
            wake(id, if yes { Answer::Yes } else { Answer::No });
            changed();
            Ok(r)
        }
    }
}

fn remember_for(r: &Approval) {
    if !r.rememberable {
        return;
    }
    let (app, site) = if r.site.trim().is_empty() { (Some(r.app.as_str()), None) } else { (None, Some(r.site.as_str())) };
    if let Ok(g) = Grant::new(Some(r.kind), app, site, Scope::Always, None) {
        // The yes still stands; the list of decisions says the "don't ask
        // again" may not survive a restart.
        if let Err(e) = add_grant(g) {
            history(&Entry::note(&e.to_string()));
        }
    }
}

/// A short no on its own: "no", "nope", "nah don't", "cancel it", "not now".
/// Not "no, send it to Sam instead" (that's a change, not a no).
pub fn is_no(said: &str) -> bool {
    let s = said.trim().trim_end_matches(['.', '!']).to_lowercase().replace('\u{2019}', "'");
    if s.ends_with('?') {
        return false;
    }
    let words: Vec<&str> = s.split(|c: char| !c.is_alphanumeric() && c != '\'').filter(|w| !w.is_empty()).collect();
    if words.is_empty() || words.len() > 4 {
        return false;
    }
    let first = ["no", "nope", "nah", "naw", "cancel", "don't", "dont", "never"];
    let rest = ["no", "nope", "nah", "don't", "dont", "do", "it", "that", "cancel", "not", "now", "thanks", "never", "mind", "bro", "please", "stop"];
    (first.contains(&words[0]) || s.starts_with("not now") || s.starts_with("never mind")) && words[1..].iter().all(|w| rest.contains(w))
}

/// The newest waiting request, for a spoken or typed "yes"/"no".
pub fn newest_waiting() -> Option<Approval> {
    list().into_iter().filter(|a| a.state == "waiting").max_by_key(|a| a.seq)
}

// ---------------------------------------------------------------------------
// App drafts (composio.rs) — the original phone-approval path, kept.

/// A held app change: keep the exact draft so it can be approved anywhere.
/// The same draft again replaces the old entry (never two of one thing).
pub fn hold(tool: &str, args: &Value, account: Option<&str>, app: &str, draft: &str) -> String {
    expire_now();
    // Only the chat's closing question goes (the card has buttons): the same
    // words inside the draft itself (a body, a workflow's input) are shown.
    const ASK: &str = "Want me to go ahead? Say “yes, send it” — or tell me what to change.";
    let draft = draft.trim_end();
    let draft = draft.strip_suffix(ASK).unwrap_or(draft).trim().to_string();
    {
        let mut list = LIST.lock();
        list.retain(|a| !(a.state == "waiting" && same_tool_action(a, tool, args, account)));
    }
    let to = draft.lines().find(|l| l.starts_with("To:") || l.starts_with("Subject:")).unwrap_or("").trim().to_string();
    let kind = kind_of_tool(tool);
    let action = Action { kind, surface: "apps".into(), app: app.into(), target: if to.is_empty() { app.into() } else { to.clone() }, prepared: draft.clone(), ..Default::default() };
    let r = request_from(&action, tool, args, account);
    let id = insert(r);
    eprintln!("[approvals] waiting for a yes: {app}");
    let first = if to.is_empty() { "A draft is ready".to_string() } else { to };
    crate::webpush::send_all("✋ Izuki needs your yes", &format!("{app} · {first} — tap to approve or reject"), "approval");
    changed();
    id
}

/// The same app action, spacing aside (composio's own key), so a retry that
/// only re-spaces the words is one card and the chat's yes settles it.
fn same_tool_action(a: &Approval, tool: &str, args: &Value, account: Option<&str>) -> bool {
    !a.tool.is_empty() && crate::composio::action_key(&a.tool, &a.args, a.account.as_deref()) == crate::composio::action_key(tool, args, account)
}

/// A connected app's tool, by its name ("GMAIL_SEND_EMAIL" → send).
fn kind_of_tool(tool: &str) -> Kind {
    let t = tool.to_ascii_lowercase();
    if ["pay", "purchase", "charge", "order", "transfer", "invoice"].iter().any(|w| t.contains(w)) {
        Kind::Purchase
    } else if t.contains("delete") || t.contains("remove") || t.contains("trash") {
        Kind::Delete
    } else if ["share", "invite", "permission"].iter().any(|w| t.contains(w)) {
        Kind::Share
    } else if ["post", "publish", "tweet", "create_post"].iter().any(|w| t.contains(w)) {
        Kind::Publish
    } else {
        Kind::Send
    }
}

/// Everything recent (waiting first, oldest waiting first).
pub fn list() -> Vec<Approval> {
    expire_now();
    let mut out = LIST.lock().clone();
    out.sort_by_key(|a| (a.state != "waiting", if a.state == "waiting" { a.seq as i64 } else { -(a.seq as i64) }));
    out
}

/// The yes went through: approved (the requester is going ahead), running,
/// or done. Every surface (card, Island, chat, voice, phone, VR) judges an
/// answer by this, so none says "failed" for a yes another says worked.
pub fn went_ahead(state: &str) -> bool {
    matches!(state, "approved" | "running" | "sending" | "sent" | "done")
}

/// What to tell the person after they answered, wherever they answered.
pub fn reply(a: &Approval) -> String {
    match a.state.as_str() {
        "sent" | "done" => "Done ✓".to_string(),
        "approved" | "running" | "sending" => "Okay, going ahead.".to_string(),
        "rejected" => "Okay, I won't. Nothing happened.".to_string(),
        _ => a.result.clone(),
    }
}

/// How many are waiting right now.
pub fn waiting() -> usize {
    list().iter().filter(|a| a.state == "waiting").count()
}

/// The same draft was approved in the chat: mark it sent here too.
pub fn settled_in_chat(tool: &str, args: &Value, account: Option<&str>, ok: bool) {
    if ok {
        settle_in_chat(tool, args, account, "sent", "Approved in the chat — done.".into(), "approved in chat");
    } else {
        settle_in_chat(tool, args, account, "failed", "Approved in the chat, but the app reported a failure.".into(), "failed");
    }
}

/// Approved in the chat, but the same action went through moments ago:
/// not done twice.
pub fn duplicate_in_chat(tool: &str, args: &Value, account: Option<&str>) {
    settle_in_chat(tool, args, account, "cancelled", "Not done twice: the same one was tried moments ago, and it went through or may have. Check before trying again.".into(), "duplicate");
}

/// Approved in the chat, but no answer says whether it went through: the
/// card says so, the same warning as an approval from the card itself.
pub fn unconfirmed_in_chat(tool: &str, args: &Value, account: Option<&str>, why: &str) {
    let result = format!("Approved in the chat, but I couldn't confirm it went through ({why}). Check before trying again: it may have run.");
    settle_in_chat(tool, args, account, "failed", result, "unconfirmed");
}

/// The chat's yes takes the waiting card, as a tap on it does (`approve`):
/// false when it was rejected or expired first, so nothing may start.
pub fn claim_in_chat(tool: &str, args: &Value, account: Option<&str>) -> bool {
    expire_now();
    let mut list = LIST.lock();
    list.iter_mut().find(|a| a.state == "waiting" && same_tool_action(a, tool, args, account)).map(|a| {
        a.state = "sending".into();
        a.result = CLAIMED.into();
    }).is_some()
}

const CLAIMED: &str = "Approved in the chat. Starting it…";

fn settle_in_chat(tool: &str, args: &Value, account: Option<&str>, state: &str, result: String, label: &str) {
    let settled = {
        let mut list = LIST.lock();
        // The card the chat claimed first: a newer waiting copy of the same
        // action (asked again meanwhile) is a different card.
        let claimed = list.iter().position(|a| a.state == "sending" && a.result == CLAIMED && same_tool_action(a, tool, args, account));
        let at = claimed.or_else(|| list.iter().position(|a| a.state == "waiting" && same_tool_action(a, tool, args, account)));
        at.map(|i| &mut list[i]).map(|a| {
            a.state = state.into();
            a.result = result;
            a.clone()
        })
    };
    if let Some(a) = settled {
        history(&Entry::of(&a, label, "chat"));
        changed();
    }
}

/// Reject: nothing happens.
pub fn reject(id: &str, by: &str) -> anyhow::Result<Approval> {
    let a = {
        expire_now();
        let mut list = LIST.lock();
        let a = list.iter_mut().find(|a| a.id == id).ok_or_else(|| anyhow::anyhow!("that draft isn't here any more"))?;
        if a.state != "waiting" {
            anyhow::bail!("that one is already {}", a.state);
        }
        a.state = "rejected".into();
        a.result = format!("Rejected from {by}. Nothing was sent.");
        a.clone()
    };
    if !a.tool.is_empty() {
        crate::composio::forget_proposal(&a.tool, &a.args, a.account.as_deref());
    }
    wake(id, Answer::No);
    crate::remote::audit(by, "approval rejected", &a.app);
    history(&Entry::of(&a, "rejected", by));
    changed();
    Ok(a)
}

/// Approve: an app draft runs exactly that draft, once, and reports what the
/// app said. A waiting screen request is woken to run its step.
pub fn approve(id: &str, by: &str) -> anyhow::Result<Approval> {
    let is_tool = LIST.lock().iter().find(|a| a.id == id).map(|a| !a.tool.is_empty());
    if is_tool == Some(false) {
        return answer(id, true, false, by);
    }
    let (tool, args, account) = {
        expire_now();
        let mut list = LIST.lock();
        let a = list.iter_mut().find(|a| a.id == id).ok_or_else(|| anyhow::anyhow!("that draft isn't here any more"))?;
        if a.state != "waiting" {
            anyhow::bail!("that one is already {}", a.state);
        }
        // Claimed before running, so two taps can't send it twice.
        a.state = "sending".into();
        (a.tool.clone(), a.args.clone(), a.account.clone())
    };
    crate::remote::audit(by, "approval approved", &tool);
    let outcome = crate::composio::run_approved(&tool, &args, account.as_deref());
    let a = {
        let mut list = LIST.lock();
        let a = list.iter_mut().find(|a| a.id == id).ok_or_else(|| anyhow::anyhow!("that draft disappeared"))?;
        match outcome {
            Ok(()) => {
                a.state = "sent".into();
                a.result = format!("Done — {} confirmed it.", a.app);
            }
            Err(e) if crate::composio::unconfirmed(&e) => {
                a.state = "failed".into();
                a.result = format!("I couldn't confirm it went through ({e:#}). Check {} before trying again: it may have been sent.", a.app);
            }
            Err(e) => {
                a.state = "failed".into();
                a.result = format!("It didn't go through: {e}");
            }
        }
        a.clone()
    };
    let label = if a.state == "sent" { "approved" } else if a.result.starts_with("I couldn't confirm") { "unconfirmed" } else { "failed" };
    history(&Entry::of(&a, label, by));
    changed();
    Ok(a)
}

/// The request list is one per process, and the test runner runs tests in
/// parallel: every test that raises, answers or clears requests, in any
/// module, holds this for its whole run (a `clear()` beside another test
/// used to delete that test's waiting request, #221).
#[cfg(test)]
pub(crate) static TEST_TURN: Mutex<()> = Mutex::new(());

#[cfg(test)]
pub fn clear() {
    LIST.lock().clear();
    WAITERS.lock().clear();
    RAN.lock().clear();
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    /// The list is shared: these tests take turns with every other module's.
    use super::TEST_TURN as TURN;

    fn act(kind: Kind, app: &str, target: &str) -> Action {
        Action { kind, surface: "screen".into(), app: app.into(), target: target.into(), prepared: "hello".into(), task: 7, ..Default::default() }
    }

    /// Only the person's own words ask: whole words, and not "don't send".
    /// A plain yes means what its question asks.
    #[test]
    fn a_plain_yes_takes_its_meaning_from_the_question() {
        let dialog = "Delete your account? This can't be undone.";
        assert_eq!(kind_in_context("Yes, I'm sure", dialog, Place::Ordinary).map(|(k, _)| k), Some(Kind::Security), "deleting an account always asks");
        assert_eq!(kind_in_context("Yes", "Delete this draft?", Place::Ordinary).map(|(k, _)| k), Some(Kind::Delete), "an ordinary delete stays ordinary");
        assert_eq!(kind_in_context("OK", "You will be charged $40. Confirm payment?", Place::Ordinary).map(|(k, _)| k), Some(Kind::Purchase));
        assert_eq!(kind_in_context("Continue", "Welcome back! You can delete old drafts in Settings.", Place::Ordinary), None, "a mention isn't a question");
        assert_eq!(kind_in_context("Cancel", dialog, Place::Ordinary), None, "not a plain yes");
        assert_eq!(kind_in_context("Send", dialog, Place::Ordinary), None, "names its own action: kind_of_control's");
        let (_, why) = kind_in_context("Yes", dialog, Place::Ordinary).unwrap();
        assert!(asked_for(&why, "delete my account") && !asked_for(&why, "check my settings"));
        // One sentence, two actions: the strictest one, so "send this message" can't cover a payment.
        let (k, _) = kind_in_context("Yes", "Do you want to pay $5 to send this message?", Place::Ordinary).unwrap();
        assert_eq!(k.tier(), Tier::AlwaysAsk, "{k:?}");
    }

    #[test]
    fn asked_for_reads_the_persons_words() {
        assert!(asked_for("Send message", "reply and send it"));
        assert!(asked_for("Send message", "send the message"), "the verb alone names it");
        assert!(!asked_for("Send", "don't send it yet"));
        assert!(!asked_for("Send", "Do not click Send"), "a not before the verb refuses it");
        assert!(!asked_for("Send", "never ever press send"));
        assert!(asked_for("Send", "don't save it, send it"), "its own clause");
        assert!(asked_for("Send", "don't wait and send it"));
        assert!(!asked_for("Send", "write a reply"));
        assert!(!asked_for("Delete", "read the deleted items folder"), "whole words");
        assert!(!asked_for("Next", "next"), "not a control that needs asking");
    }

    #[test]
    fn a1_to_a4_every_mode_and_tier() {
        let send = act(Kind::Send, "outlook", "Send");
        let pay = act(Kind::Purchase, "chrome", "Pay now");
        let quiz = act(Kind::GradedTest, "chrome", "Submit quiz");
        let open = act(Kind::Routine, "chrome", "Open");
        let remembered = Grant::new(Some(Kind::Send), Some("outlook"), None, Scope::Always, None).unwrap();
        let app_scope = Grant::new(None, Some("outlook"), None, Scope::Always, None).unwrap();
        for mode in [Mode::Manual, Mode::Smart, Mode::Auto] {
            assert!(matches!(decide(&open, mode, &[]), Decision::Allow(_)), "routine never asks ({mode:?})");
            assert_eq!(decide(&send, mode, &[]), Decision::Ask, "no permission: asks ({mode:?})");
            // A2: always-ask, even with a permission that would cover it.
            let any = Grant { kind: None, app: Some("chrome".into()), ..app_scope.clone() };
            assert_eq!(decide(&pay, mode, &[any]), Decision::Ask, "payments always ask ({mode:?})");
            // A3: never, in every mode.
            assert!(matches!(decide(&quiz, mode, &[remembered.clone()]), Decision::Refuse(_)));
        }
        // A4
        assert_eq!(decide(&send, Mode::Manual, &[remembered.clone()]), Decision::Ask, "manual ignores permissions");
        assert!(matches!(decide(&send, Mode::Smart, &[remembered.clone()]), Decision::Allow(_)));
        assert_eq!(decide(&send, Mode::Smart, &[app_scope.clone()]), Decision::Ask, "smart uses only remember-shaped permissions");
        assert!(matches!(decide(&send, Mode::Auto, &[app_scope.clone()]), Decision::Allow(_)), "auto uses broad scopes");
        let gmail = act(Kind::Send, "gmail", "Send");
        assert_eq!(decide(&gmail, Mode::Smart, &[remembered]), Decision::Ask, "another app still asks");
    }

    #[test]
    fn a_bare_no_is_a_no() {
        for no in ["no", "Nope.", "nah don't", "cancel it", "not now", "never mind", "no thanks"] {
            assert!(is_no(no), "{no}");
        }
        for not in ["no, send it to Sam instead", "now", "nothing else to add here really", "no?", "know"] {
            assert!(!is_no(not), "{not}");
        }
    }

    #[test]
    fn a5_a6_permissions_are_scoped_and_expire() {
        assert!(Grant::new(None, None, None, Scope::Always, None).is_err(), "no everything-forever permission");
        assert!(Grant::new(Some(Kind::Purchase), Some("chrome"), None, Scope::Always, None).is_err(), "always-ask kinds can't be granted");
        let old = Grant::new(Some(Kind::Send), Some("x"), None, Scope::Until, Some(now_ms() - 1)).unwrap();
        assert_eq!(decide(&act(Kind::Send, "x", "Send"), Mode::Auto, &[old]), Decision::Ask, "an ended permission doesn't count");
        let site = Grant::new(Some(Kind::Publish), None, Some("https://www.Example.com/blog"), Scope::Always, None).unwrap();
        assert_eq!(site.site.as_deref(), Some("example.com"));
        let mut post = act(Kind::Publish, "chrome", "Post");
        post.site = "https://blog.example.com/new".into();
        assert!(matches!(decide(&post, Mode::Smart, &[site.clone()]), Decision::Allow(_)), "subdomain of the site");
        post.site = "https://notexample.com".into();
        assert_eq!(decide(&post, Mode::Smart, &[site]), Decision::Ask);
    }

    #[test]
    fn a6_restart_keeps_saved_permissions_and_forgets_session_ones() {
        let _turn = TURN.lock();
        reset().unwrap();
        let kept = add_grant(Grant::new(Some(Kind::Send), Some("outlook"), None, Scope::Always, None).unwrap()).unwrap();
        add_grant(Grant::new(Some(Kind::Publish), Some("chrome"), None, Scope::Session, None).unwrap()).unwrap();
        assert_eq!(grants().len(), 2);
        *GRANTS.lock() = None; // what a restart sees: only the file
        let after: Vec<String> = grants().into_iter().map(|g| g.id).collect();
        assert_eq!(after, vec![kept.id.clone()], "session permissions end with the session");
        assert!(revoke(&kept.id).unwrap());
        *GRANTS.lock() = None;
        assert!(grants().is_empty(), "a revoked permission stays revoked after a restart");
    }

    #[test]
    fn sites_and_pages_are_told_apart() {
        assert_eq!(site_of("https://[2001:db8::1]:443/pay"), "[2001:db8::1]");
        assert_ne!(site_of("http://[2001:db8::1]/"), site_of("http://[2001:db8::2]/"), "two IPv6 hosts aren't one site");
        assert_eq!(site_of("https://bank.com@evil.example/login"), "evil.example", "the host is after the @");
        assert_eq!(site_of("https://www.Example.com:8080/a?b#c"), "example.com");
        // One approval is for one page: the same button on another page is a new action.
        let mut a = act(Kind::Send, "chrome", "Send");
        a.site = "https://mail.example.com/draft/1".into();
        let mut b = a.clone();
        b.site = "https://mail.example.com/draft/2".into();
        assert_ne!(a.fingerprint(), b.fingerprint());
        b.site = "https://mail.example.com/draft/1#top".into();
        assert_eq!(a.fingerprint(), b.fingerprint(), "a jump on the same page is the same page");
    }

    #[test]
    fn controls_are_classified_with_school_rules() {
        assert_eq!(kind_of_control("Pay now", Place::Ordinary), Some(Kind::Purchase));
        assert_eq!(kind_of_control("Delete forever", Place::Ordinary), Some(Kind::DeleteForever));
        assert_eq!(kind_of_control("Delete", Place::Ordinary), Some(Kind::Delete));
        assert_eq!(kind_of_control("Send message", Place::Ordinary), Some(Kind::Send));
        assert_eq!(kind_of_control("Sending options", Place::Ordinary), None);
        assert_eq!(kind_of_control("Submit assignment", Place::SchoolWork), Some(Kind::SchoolSubmit));
        assert_eq!(kind_of_control("Submit quiz", Place::GradedTest), Some(Kind::GradedTest));
        assert_eq!(kind_of_control("Submit", Place::Ordinary), Some(Kind::Submit));
        assert_eq!(kind_of_control("Post", Place::SchoolWork), Some(Kind::SchoolSubmit), "a discussion assignment's Post is a hand-in");
        assert_eq!(kind_of_control("Post", Place::Ordinary), Some(Kind::Publish));
        assert_eq!(Kind::SchoolSubmit.tier(), Tier::AlwaysAsk);
    }

    #[test]
    fn a7_a8_one_card_per_action_oldest_first() {
        let _turn = TURN.lock();
        clear();
        let a = act(Kind::Send, "outlook", "Send");
        let first = raise(&a);
        assert_eq!(raise(&a), first, "the same action joins the waiting request");
        let mut b = a.clone();
        b.prepared = "a different message".into();
        let second = raise(&b);
        assert_ne!(first, second);
        let waiting: Vec<_> = list().into_iter().filter(|x| x.state == "waiting").collect();
        assert_eq!(waiting.len(), 2);
        assert_eq!(waiting[0].id, first, "oldest first");
    }

    #[test]
    fn a9_expires_and_cant_be_approved() {
        let _turn = TURN.lock();
        clear();
        let id = raise(&act(Kind::Send, "outlook", "Send"));
        LIST.lock()[0].made = Some(Instant::now() - EXPIRES - Duration::from_secs(1));
        assert_eq!(list()[0].state, "expired");
        assert!(answer(&id, true, false, "test").is_err());
    }

    #[test]
    fn a10_a11_a12_cancel_twice_reject() {
        let _turn = TURN.lock();
        clear();
        // A10: cancelling the task cancels its request; approving fails.
        let id = raise(&act(Kind::Send, "outlook", "Send"));
        cancel_task(7);
        assert_eq!(list().iter().find(|a| a.id == id).unwrap().state, "cancelled");
        assert!(answer(&id, true, false, "test").is_err());
        // A11: two taps, one yes.
        let id = raise(&act(Kind::Share, "drive", "Share"));
        assert!(answer(&id, true, false, "pc").is_ok());
        assert!(answer(&id, true, false, "phone").is_err(), "a second yes is refused");
        // A12
        let id = raise(&act(Kind::Publish, "x", "Post"));
        assert_eq!(answer(&id, false, false, "pc").unwrap().state, "rejected");
    }

    /// Freebuff #221: a yes from the phone on a screen action said "failed"
    /// (it checked for "sent"; a screen action is "approved" and its task
    /// goes ahead). Every surface reads the answer the same way.
    #[test]
    fn a_yes_reads_the_same_on_every_surface() {
        let _turn = TURN.lock();
        clear();
        let id = raise(&act(Kind::Send, "outlook", "Send"));
        let by_phone = approve(&id, "phone").unwrap();
        assert_eq!(by_phone.state, "approved");
        assert!(went_ahead(&by_phone.state));
        assert_eq!(reply(&by_phone), "Okay, going ahead.");
        finish(&id, true, "Done.");
        let done = list().into_iter().find(|a| a.id == id).unwrap();
        assert!(went_ahead(&done.state) && reply(&done) == "Done ✓");
        let id = raise(&act(Kind::Share, "drive", "Share"));
        let no = reject(&id, "phone").unwrap();
        assert!(!went_ahead(&no.state));
        assert_eq!(reply(&no), "Okay, I won't. Nothing happened.");
        let id = raise(&act(Kind::Publish, "x", "Post"));
        finish(&id, false, "It didn't go through.");
        assert!(!went_ahead(&list().into_iter().find(|a| a.id == id).unwrap().state), "a failure is never success");
    }

    #[test]
    fn a13_changed_action_voids_the_yes() {
        let _turn = TURN.lock();
        clear();
        let a = act(Kind::Send, "outlook", "Send");
        let id = raise(&a);
        answer(&id, true, false, "pc").unwrap();
        let mut now = a.clone();
        now.target = "Send to everyone".into();
        assert!(!still_same(&id, &now), "a different target");
        assert_eq!(list().iter().find(|x| x.id == id).unwrap().state, "void");
        // Unchanged: runs once, never twice.
        let id = raise(&a);
        answer(&id, true, false, "pc").unwrap();
        assert!(still_same(&id, &a));
        finish(&id, true, "sent");
        assert!(already_ran(7, a.fingerprint()));
        let (again, _) = check(&a, &|| true);
        assert!(matches!(again, Answer::Gone(_)), "the same action in the same task never runs twice");
    }

    #[test]
    fn waiting_in_place_gets_the_answer_or_stops() {
        let _turn = TURN.lock();
        clear();
        // Yes from "another surface" while the requester waits.
        let a = act(Kind::Send, "teams", "Send");
        let worker = std::thread::spawn({
            let a = a.clone();
            move || check(&a, &|| true)
        });
        let id = loop {
            if let Some(r) = newest_waiting() {
                break r.id;
            }
            std::thread::sleep(Duration::from_millis(20));
        };
        answer(&id, true, false, "phone").unwrap();
        let (got, got_id) = worker.join().unwrap();
        assert_eq!(got, Answer::Yes);
        assert_eq!(got_id.as_deref(), Some(id.as_str()));
        // A18: stopped while waiting → cancelled, nothing runs.
        let stop = std::sync::Arc::new(std::sync::atomic::AtomicBool::new(false));
        let b = act(Kind::Send, "teams", "Send it now");
        let worker = std::thread::spawn({
            let stop = stop.clone();
            move || check(&b, &move || !stop.load(std::sync::atomic::Ordering::SeqCst))
        });
        while waiting() == 0 {
            std::thread::sleep(Duration::from_millis(20));
        }
        stop.store(true, std::sync::atomic::Ordering::SeqCst);
        let (got, id) = worker.join().unwrap();
        assert!(matches!(got, Answer::Gone(_)));
        assert_eq!(list().iter().find(|x| Some(&x.id) == id.as_ref()).unwrap().state, "cancelled");
    }

    #[test]
    fn only_the_closing_question_leaves_the_card() {
        let _turn = TURN.lock();
        clear();
        let ask = "Want me to go ahead? Say “yes, send it” — or tell me what to change.";
        let args = json!({ "name": "Quote", "data": { "text": ask } });
        hold("N8N_RUN_WORKFLOW", &args, None, "n8n", &format!("Here's what I'd do: start it with:
{ask}

{ask}"));
        let draft = list()[0].draft.clone();
        assert_eq!(draft.matches(ask).count(), 1, "the input's own copy stays, the closing one goes: {draft}");
        assert!(draft.ends_with(ask) && draft.starts_with("Here's what I'd do"), "{draft}");
        clear();
    }

    #[test]
    fn the_chat_yes_and_a_phone_reject_never_both_win() {
        let _turn = TURN.lock();
        clear();
        let args = json!({ "name": "Ping", "data": {}, "hook": "h" });
        // Rejected first: the chat's yes can't start it.
        let id = hold("N8N_RUN_WORKFLOW", &args, None, "n8n", "Draft");
        reject(&id, "phone").unwrap();
        assert!(!claim_in_chat("N8N_RUN_WORKFLOW", &args, None));
        // Claimed first: the reject is refused, and the chat settles its own card.
        let id = hold("N8N_RUN_WORKFLOW", &args, None, "n8n", "Draft");
        assert!(claim_in_chat("N8N_RUN_WORKFLOW", &args, None));
        assert!(reject(&id, "phone").is_err());
        // Asked again while it sends: the chat settles the card it claimed.
        let again = hold("N8N_RUN_WORKFLOW", &args, None, "n8n", "Draft");
        settled_in_chat("N8N_RUN_WORKFLOW", &args, None, true);
        assert_eq!(list().iter().find(|a| a.id == id).unwrap().state, "sent");
        assert_eq!(list().iter().find(|a| a.id == again).unwrap().state, "waiting");
        clear();
    }

    #[test]
    fn a_draft_waits_once_and_expires() {
        let _turn = TURN.lock();
        clear();
        let args = json!({ "to": "sam@example.com", "body": "Running late" });
        hold("GMAIL_SEND_EMAIL", &args, None, "Gmail", "Here's what I'd do…\n\nWant me to go ahead? Say “yes, send it” — or tell me what to change.");
        hold("GMAIL_SEND_EMAIL", &args, None, "Gmail", "Here's what I'd do…");
        let l = list();
        assert_eq!(l.iter().filter(|a| a.state == "waiting").count(), 1, "the same draft is held once");
        assert!(!l[0].draft.contains("yes, send it"), "the phone shows buttons, not the chat instruction");
        assert_eq!(l[0].kind, Kind::Send);
        LIST.lock()[0].made = Some(Instant::now() - EXPIRES - Duration::from_secs(1));
        assert_eq!(list()[0].state, "expired");
        assert_eq!(waiting(), 0);
        assert!(approve(&list()[0].id, "test phone").is_err(), "an expired draft can't be approved");
    }

    #[test]
    fn reject_sends_nothing_and_cant_be_undone_into_a_send() {
        let _turn = TURN.lock();
        clear();
        let id = hold("SLACK_SEND_MESSAGE", &json!({ "channel": "#team", "text": "hi" }), None, "Slack", "draft");
        let r = reject(&id, "test phone").unwrap();
        assert_eq!(r.state, "rejected");
        assert!(approve(&id, "test phone").is_err());
    }

    #[test]
    fn the_phone_never_sees_the_raw_tool_call() {
        let _turn = TURN.lock();
        clear();
        hold("GMAIL_SEND_EMAIL", &json!({ "to": "a@b.c" }), Some("ca_x"), "Gmail", "draft");
        let v = serde_json::to_value(list()).unwrap();
        let s = v.to_string();
        assert!(!s.contains("GMAIL_SEND_EMAIL") && !s.contains("ca_x"), "{s}");
    }
}

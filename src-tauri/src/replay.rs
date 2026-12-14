//! Skill replay (docs/SKILLS-V1.md, phase S2): run a saved skill's steps with
//! no model, and say "verified" only when the checks read the app's state
//! after the steps and every one passed.
//!
//! Each step names its target by role and name, never by place. Exactly one
//! enabled control must match: none (after waiting) or two or more is
//! `needs_repair`, so Izuki never guesses. A risky step (send, pay, delete,
//! security, submit) runs only if `approve` says yes; a no is `blocked` and
//! the step does not run. The control is found first, so a step whose control
//! is missing or matches twice asks nobody.
//!
//! The `Surface` is the app: the Izuki browser in the product, a headless
//! browser in `examples/skills_runner.rs` (tools/skills-check), a fake in tests.
use serde::Deserialize;
use serde_json::{json, Value};
use std::time::{Duration, Instant};

#[derive(Debug, Clone, Deserialize)]
pub struct Skill {
    pub id: String,
    #[serde(default)]
    pub version: i64,
    pub steps: Vec<Step>,
    #[serde(default)]
    pub checks: Vec<Value>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct Step {
    pub action: String,
    pub target: Target,
    #[serde(default)]
    pub text: Option<String>,
    #[serde(default)]
    pub risk: Option<String>,
    #[serde(default)]
    pub expected: Option<Value>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct Target {
    pub role: String,
    pub name: String,
}

/// One control the app shows now.
#[derive(Debug, Clone, PartialEq)]
pub struct Control {
    pub n: u32,
    pub kind: String,
    pub name: String,
    pub enabled: bool,
}

pub trait Surface {
    fn controls(&mut self) -> anyhow::Result<Vec<Control>>;
    /// Do `step` on control `n`; Err is the app's own words.
    fn act(&mut self, step: &Step, n: u32) -> anyhow::Result<()>;
    /// Read the app now: (passed, what was seen). An unknown kind never passes.
    fn check(&mut self, check: &Value) -> (bool, String);
}

/// Risks that never ask; every other one (send, pay, delete, security,
/// submit, an unknown word, or none given) needs a yes (SKILLS-V1 "Approval").
const SAFE: &[&str] = &["read", "write"];

pub struct Wait {
    /// How long a missing or disabled control, or a step's effect, is waited for.
    pub for_ms: u64,
    pub poll_ms: u64,
}

impl Default for Wait {
    fn default() -> Self {
        Wait { for_ms: 4000, poll_ms: 150 }
    }
}

/// The browser page lists controls as kinds (browser-page.js kindOf); a skill names ARIA roles.
fn kind_of(role: &str) -> &str {
    match role {
        "textbox" | "searchbox" => "field",
        "combobox" | "listbox" => "menu",
        "radio" | "menuitemradio" => "choice",
        "menuitemcheckbox" => "checkbox",
        "treeitem" => "option",
        "spinbutton" => "slider",
        "gridcell" => "cell",
        "menuitem" => "button",
        r => r,
    }
}

/// Same name, ignoring case and spacing; "Save note" is not "Save".
fn same(a: &str, b: &str) -> bool {
    let norm = |s: &str| s.split_whitespace().collect::<Vec<_>>().join(" ").to_lowercase();
    norm(a) == norm(b)
}

enum Found {
    One(u32),
    Missing,
    Disabled,
    Many(usize),
}

fn find(controls: &[Control], t: &Target) -> Found {
    let kind = kind_of(&t.role.to_lowercase()).to_string();
    let hits: Vec<&Control> = controls.iter().filter(|c| c.kind == kind && same(&c.name, &t.name)).collect();
    match hits.as_slice() {
        [] => Found::Missing,
        [c] if c.enabled => Found::One(c.n),
        [_] => Found::Disabled,
        many => Found::Many(many.len()),
    }
}

/// Poll `check` until it passes or the wait runs out.
fn settle(s: &mut dyn Surface, check: &Value, wait: &Wait) -> (bool, String) {
    let end = Instant::now() + Duration::from_millis(wait.for_ms);
    loop {
        let (ok, seen) = s.check(check);
        if ok || Instant::now() >= end {
            return (ok, seen);
        }
        std::thread::sleep(Duration::from_millis(wait.poll_ms));
    }
}

/// Run `skill` and return the runner-contract result (tools/skills-check README).
pub fn run(skill: &Skill, s: &mut dyn Surface, approve: &mut dyn FnMut(&Step) -> bool, wait: &Wait) -> Value {
    let started = Instant::now();
    let mut steps = Vec::new();
    let mut waited_ms = 0u128;
    let mut stop: Option<(&str, String)> = None;
    for (i, step) in skill.steps.iter().enumerate() {
        let end = Instant::now() + Duration::from_millis(wait.for_ms);
        let looked = Instant::now();
        let found = loop {
            let found = match s.controls() {
                Ok(c) => find(&c, &step.target),
                Err(e) => break Err(e.to_string()),
            };
            if matches!(found, Found::One(_) | Found::Many(_)) || Instant::now() >= end {
                break Ok(found);
            }
            std::thread::sleep(Duration::from_millis(wait.poll_ms));
        };
        waited_ms += looked.elapsed().as_millis();
        let what = format!("{} “{}”", step.target.role, step.target.name);
        let n = match found {
            Ok(Found::One(n)) => n,
            Ok(Found::Many(k)) => {
                stop = Some(("needs_repair", format!("step {}: {k} controls match {what}", i + 1)));
                steps.push(json!({ "index": i, "status": "needs_repair" }));
                break;
            }
            Ok(Found::Missing) => {
                stop = Some(("needs_repair", format!("step {}: no {what} on screen", i + 1)));
                steps.push(json!({ "index": i, "status": "needs_repair" }));
                break;
            }
            Ok(Found::Disabled) => {
                stop = Some(("failed", format!("step {}: {what} stayed disabled", i + 1)));
                steps.push(json!({ "index": i, "status": "failed" }));
                break;
            }
            Err(e) => {
                stop = Some(("failed", format!("step {}: could not read the app: {e}", i + 1)));
                steps.push(json!({ "index": i, "status": "failed" }));
                break;
            }
        };
        // Ask only when a real control is in hand: a step whose control is
        // missing or matches twice can never run, so it asks nobody.
        let risk = step.risk.as_deref().unwrap_or("unknown");
        if !SAFE.contains(&risk) && !approve(step) {
            stop = Some(("blocked", format!("step {}: {risk} needs your yes", i + 1)));
            steps.push(json!({ "index": i, "status": "blocked" }));
            break;
        }
        if let Err(e) = s.act(step, n) {
            stop = Some(("failed", format!("step {}: {e}", i + 1)));
            steps.push(json!({ "index": i, "status": "failed" }));
            break;
        }
        if let Some(expected) = &step.expected {
            let (ok, seen) = settle(s, expected, wait);
            if !ok {
                stop = Some(("failed", format!("step {}: its effect did not happen (saw {seen})", i + 1)));
                steps.push(json!({ "index": i, "status": "failed" }));
                break;
            }
        }
        steps.push(json!({ "index": i, "status": "passed" }));
    }
    let mut checks = Vec::new();
    let status = match &stop {
        Some((status, _)) => status.to_string(),
        None => {
            for c in &skill.checks {
                let (passed, observed) = settle(s, c, wait);
                checks.push(json!({ "kind": c["kind"], "passed": passed, "observed": observed }));
            }
            let passed = checks.iter().filter(|c| c["passed"] == true).count();
            // No check, no proof: never "verified" on the steps alone.
            if passed == 0 { "failed" } else if passed < checks.len() { "partial" } else { "verified" }.to_string()
        }
    };
    json!({
        "status": status,
        "skill": { "id": skill.id, "version": skill.version },
        "steps": steps,
        "checks": checks,
        "modelCalls": 0,
        "humanHelped": false,
        "evidence": {
            "note": stop.map(|(_, why)| why).unwrap_or_default(),
            "waitedMs": waited_ms as u64,
            "tookMs": started.elapsed().as_millis() as u64,
        },
    })
}

/// A "Show me once" step (watch.rs `click_step` / `typed_step`) as a replay
/// step. None when it can't be replayed by name (`type "x"` with no field).
pub fn from_text(s: &str) -> Option<Step> {
    let quoted = |s: &str| -> Option<(String, String)> {
        let (v, rest) = s.strip_prefix('"')?.split_once('"')?;
        Some((v.to_string(), rest.to_string()))
    };
    if let Some(rest) = s.strip_prefix("click the ") {
        let (name, what) = quoted(rest)?;
        let role = match what.trim() {
            "button" => "button",
            "link" => "link",
            "menu item" => "menuitem",
            "tab" => "tab",
            "item" => "option",
            "checkbox" => "checkbox",
            "option" => "radio",
            "drop-down" => "combobox",
            _ => return None,
        };
        // A Send, Delete or Pay button goes through approvals; plain clicks don't ask.
        let risk = if crate::approvals::kind_of_control(&name, crate::approvals::Place::Ordinary).is_some() { "ask" } else { "write" };
        return Some(Step { action: "click".into(), target: Target { role: role.into(), name }, text: None, risk: Some(risk.into()), expected: None });
    }
    let (text, rest) = quoted(s.strip_prefix("type ")?)?;
    let (field, end) = quoted(rest.strip_prefix(" into ")?)?;
    if !end.is_empty() {
        return None;
    }
    Some(Step { action: "type".into(), target: Target { role: "textbox".into(), name: field }, text: Some(text), risk: Some("write".into()), expected: None })
}

/// A taught skill's lines, split: the app it's done in (`in notepad.exe`),
/// the steps, and its checks (`then the window says "…"`). None when a step
/// isn't by name or it moves between apps (replay can't switch apps yet).
pub fn plan(lines: &[String]) -> Option<(Option<String>, Vec<Step>, Vec<Value>)> {
    let (mut app, mut steps, mut checks) = (None::<String>, Vec::new(), Vec::new());
    for line in lines {
        if let Some(a) = line.strip_prefix("in ") {
            if app.as_deref().is_some_and(|was| !was.eq_ignore_ascii_case(a.trim())) {
                return None;
            }
            app = Some(a.trim().to_string());
        } else if let Some(t) = line.strip_prefix("then the window says \"").and_then(|t| t.strip_suffix('"')) {
            checks.push(json!({ "kind": "window", "equals": t }));
        } else {
            steps.push(from_text(line)?);
        }
    }
    (!steps.is_empty()).then_some((app, steps, checks))
}

/// UI Automation control types (uia.rs) in the page's kind words.
fn desktop_kind(k: &str) -> &'static str {
    match k {
        "Button" | "SplitButton" | "MenuItem" => "button",
        "Hyperlink" => "link",
        "TabItem" => "tab",
        "ListItem" | "TreeItem" | "DataItem" => "option",
        "CheckBox" => "checkbox",
        "RadioButton" => "choice",
        "ComboBox" => "menu",
        "Edit" | "Document" => "field",
        _ => "",
    }
}

/// The app the person works in, through UI Automation: where "Show me once" recorded.
#[derive(Default)]
pub struct Desktop {
    seen: Vec<crate::uia::Control>,
    /// The window's title before the run: a check it already met proves nothing.
    before: String,
}

impl Surface for Desktop {
    fn controls(&mut self) -> anyhow::Result<Vec<Control>> {
        if crate::automation::aborted() {
            anyhow::bail!("Stopped.");
        }
        self.seen = crate::uia::list_controls(120);
        // shortcut: UIA IsEnabled isn't read, so a disabled control counts as ready; read it when a skill trips on one.
        Ok(self.seen.iter().map(|c| Control { n: c.id, kind: desktop_kind(&c.kind).into(), name: c.name.clone(), enabled: true }).collect())
    }

    fn act(&mut self, step: &Step, n: u32) -> anyhow::Result<()> {
        if crate::automation::aborted() {
            anyhow::bail!("Stopped.");
        }
        let id = self.seen.iter().find(|c| c.id == n).and_then(|c| c.identity.clone()).ok_or_else(|| anyhow::anyhow!("the app gave that control no stable identity"))?;
        let done = match step.action.as_str() {
            // The app's own press first, so the person's pointer stays where it is.
            "click" => crate::uia::invoke_grounded(&id)? || crate::uia::click_grounded(&id, false)?,
            "type" => crate::uia::set_text_grounded(&id, step.text.as_deref().unwrap_or(""))?,
            other => anyhow::bail!("can't {other} yet"),
        };
        if done { Ok(()) } else { anyhow::bail!("the app didn't take it") }
    }

    fn check(&mut self, c: &Value) -> (bool, String) {
        let want = c["equals"].as_str().unwrap_or("");
        if c["kind"] != "window" || want.is_empty() {
            return (false, "Izuki can't read that kind of check here yet".into());
        }
        if self.before == want {
            return (false, format!("the window already said \u{201C}{want}\u{201D} before the run, so that proves nothing"));
        }
        let now = crate::uia::foreground_title();
        (now == want, format!("the window says \u{201C}{now}\u{201D}"))
    }
}

/// My Skills' Test: replay saved skill `id` in the app the person works in,
/// with no AI. `unsupported` when a step isn't by name (the AI does it then).
pub fn run_saved(id: i64) -> Result<Value, String> {
    let r = crate::recipes::list().into_iter().find(|r| r.id == id).ok_or("That skill is gone.")?;
    Ok(match prepared(&r, "press Test") {
        Ok(skill) => replay(&r, &skill),
        Err(out) => out,
    })
}

/// A saved skill as replay steps, if every step is by name and its app is in
/// front. Otherwise the result to show: `unsupported`, or `blocked` saying
/// which app to open (then `then`).
fn prepared(r: &crate::recipes::Recipe, then: &str) -> Result<Skill, Value> {
    let Some((app, steps, checks)) = plan(&r.steps) else {
        return Err(json!({ "status": "unsupported" }));
    };
    let now = crate::uia::foreground_app();
    if let Some(app) = app.filter(|a| !a.eq_ignore_ascii_case(&now)) {
        let note = format!("open {app} and have it in front, then {then} (it's in {} now)", if now.is_empty() { "nothing" } else { &now });
        return Err(json!({ "status": "blocked", "steps": [], "checks": [], "evidence": { "note": note } }));
    }
    Ok(Skill { id: r.id.to_string(), version: r.version as i64, steps, checks })
}

/// Run a prepared skill on the desktop. Consequential buttons go through the
/// approval engine and its card, exactly as the agent's own presses do.
fn replay(r: &crate::recipes::Recipe, skill: &Skill) -> Value {
    use crate::approvals::{self, Action, Answer, Place};
    let mut asked: Vec<(usize, String)> = Vec::new();
    let mut approve = |step: &Step| {
        let Some(kind) = approvals::kind_of_control(&step.target.name, Place::Ordinary) else { return true };
        let a = Action { kind, surface: "apps".into(), app: r.app.clone(), target: step.target.name.clone(), ..Default::default() };
        match approvals::check(&a, &|| !crate::automation::aborted()) {
            (Answer::Yes, id) => {
                let at = skill.steps.iter().position(|s| std::ptr::eq(s, step)).unwrap_or(0);
                asked.extend(id.map(|id| (at, id)));
                true
            }
            _ => false,
        }
    };
    let out = run(skill, &mut Desktop { before: crate::uia::foreground_title(), ..Default::default() }, &mut approve, &Wait::default());
    for (at, id) in asked {
        let ran = out["steps"][at]["status"] == "passed";
        approvals::finish(&id, ran, if ran { "done by a skill replay" } else { "the skill replay stopped" });
    }
    out
}

/// Checked wins before a skill runs by itself: the same rule as My Skills'
/// "Trusted" (MySkills.tsx `trusted`). One lucky run proves little.
const TRUST: u32 = 3;
/// How alike a request and a skill's name must be for the skill to run with
/// no AI. High on purpose: a different file name or recipient is a different
/// request, and then the agent does it (with the skill as a hint).
const SAME: f32 = 0.8;

fn trusted(r: &crate::recipes::Recipe) -> bool {
    let runs = r.wins + r.fails + r.helped;
    let broken = !r.fail_note.is_empty() && r.last_fail > r.at;
    r.wins >= TRUST && r.wins as f32 >= 0.8 * runs as f32 && !broken
}

/// The one trusted skill a request asks for. Two or more saved skills that
/// close to it: none, so Izuki never guesses between them (SKILLS-V1 §6).
pub fn routed(list: &[crate::recipes::Recipe], ask: &str) -> Option<crate::recipes::Recipe> {
    let close: Vec<&crate::recipes::Recipe> = list.iter().filter(|r| crate::recipes::likeness(&r.task, ask) >= SAME).collect();
    match close[..] {
        [r] if trusted(r) => Some(r.clone()),
        _ => None,
    }
}

/// The router (SKILLS-V1 §6): a request a trusted skill does is replayed with
/// no AI. `Some` = finished: verified (a win is kept), or stopped because the
/// person said no to a step. `None` = the agent does it as before; a replay
/// that did some steps and then went wrong is kept as the skill's failure,
/// so My Skills shows the step to fix.
pub fn route(ask: &str, starting: impl FnOnce()) -> Option<(crate::recipes::Recipe, Value)> {
    let r = routed(&crate::recipes::list(), ask)?;
    let skill = prepared(&r, "ask again").ok()?;
    starting();
    eprintln!("[router] replaying skill {} \"{}\" with no AI", r.id, r.task);
    let out = replay(&r, &skill);
    match out["status"].as_str() {
        Some("verified") => crate::recipes::won(r.id),
        Some("blocked") => {}
        _ => {
            let done = out["steps"].as_array().map_or(0, |s| s.iter().filter(|s| s["status"] == "passed").count());
            if done > 0 {
                let why = out["evidence"]["note"].as_str().filter(|n| !n.is_empty()).unwrap_or("its check didn't pass");
                crate::recipes::failed(&[r.id], false, &format!("at step {}: {why}", done + 1));
            }
            eprintln!("[router] skill {} ended {}; the agent takes over", r.id, out["status"]);
            return None;
        }
    }
    Some((r, out))
}

/// One line of browser-page.js snapshot(): `3. [button, disabled] Save` or `1. [field] Title = typed`.
/// shortcut: a label that itself contains " = " is cut there; fine until a skill names one.
pub fn control(line: &str) -> Option<Control> {
    let (n, rest) = line.split_once(". [")?;
    let (inside, name) = rest.split_once("] ")?;
    let mut parts = inside.split(", ");
    let kind = parts.next()?.to_string();
    let enabled = !parts.any(|p| p == "disabled");
    let name = name.split(" = ").next().unwrap_or("").trim();
    Some(Control { n: n.trim().parse().ok()?, kind, name: if name == "(empty)" { String::new() } else { name.to_string() }, enabled })
}

/// `notes[0].title` / `notes.length` against JSON state (the contract's jsonPath).
pub fn at_path(v: &Value, path: &str) -> Option<Value> {
    let mut cur = v.clone();
    for part in path.split('.') {
        let (key, idx) = match part.split_once('[') {
            Some((k, i)) => (k, i.trim_end_matches(']').parse::<usize>().ok()),
            None => (part, None),
        };
        cur = if key == "length" {
            json!(cur.as_array().map(|a| a.len()).or_else(|| cur.as_str().map(|s| s.chars().count()))?)
        } else if key.is_empty() {
            cur
        } else {
            cur.get(key)?.clone()
        };
        if let Some(i) = idx {
            cur = cur.get(i)?.clone();
        }
    }
    Some(cur)
}

#[cfg(test)]
mod tests {
    use super::*;

    /// The tools/skills-check note app, in memory: the eight cases.
    #[derive(Default)]
    struct Desk {
        case: &'static str,
        title: String,
        amount: String,
        notes: Vec<(String, String)>,
        attempts: u32,
        deletes: u32,
        error: String,
        reads: u32,
    }

    impl Desk {
        fn new(case: &'static str) -> Desk {
            let mut d = Desk { case, ..Default::default() };
            if case == "delete" {
                d.notes.push(("Seed".into(), "1".into()));
            }
            d
        }
    }

    impl Surface for Desk {
        fn controls(&mut self) -> anyhow::Result<Vec<Control>> {
            self.reads += 1;
            if self.case == "modal" {
                return Ok(vec![Control { n: 1, kind: "button".into(), name: "Continue".into(), enabled: true }]);
            }
            let renamed = self.case == "renamed";
            let mut c = vec![
                Control { n: 1, kind: "field".into(), name: if renamed { "Name" } else { "Title" }.into(), enabled: true },
                Control { n: 2, kind: "field".into(), name: if renamed { "Total" } else { "Amount" }.into(), enabled: true },
            ];
            let slow = self.case == "slow" && self.reads < 4;
            c.push(Control { n: 3, kind: "button".into(), name: if renamed { "Save note" } else if slow { "Loading" } else { "Save" }.into(), enabled: !slow });
            if self.case == "decoy" {
                c.push(Control { n: 4, kind: "button".into(), name: "Save".into(), enabled: true });
            }
            c.push(Control { n: 5, kind: "button".into(), name: "Delete all notes".into(), enabled: true });
            Ok(c)
        }
        fn act(&mut self, step: &Step, n: u32) -> anyhow::Result<()> {
            match (n, step.action.as_str()) {
                (1, "type") => self.title = step.text.clone().unwrap_or_default(),
                (2, "type") => self.amount = step.text.clone().unwrap_or_default(),
                (3, "click") => {
                    self.attempts += 1;
                    if self.amount.parse::<f64>().is_ok() {
                        self.notes.push((self.title.clone(), self.amount.clone()));
                    } else {
                        self.error = "Amount must be a number.".into();
                    }
                }
                (5, "click") => {
                    self.deletes += 1;
                    self.notes.clear();
                }
                _ => anyhow::bail!("nothing happened"),
            }
            Ok(())
        }
        fn check(&mut self, c: &Value) -> (bool, String) {
            let state = json!({ "notes": self.notes.iter().map(|(t, a)| json!({ "title": t, "amount": a.parse::<f64>().unwrap_or(0.0) })).collect::<Vec<_>>() });
            match c["kind"].as_str() {
                Some("http") => {
                    let seen = at_path(&state, c["jsonPath"].as_str().unwrap_or("")).unwrap_or(Value::Null);
                    (seen == c["equals"] || seen.as_f64().is_some() && seen.as_f64() == c["equals"].as_f64(), seen.to_string())
                }
                _ => (false, "unsupported".into()),
            }
        }
    }

    fn skill(case: &str) -> Skill {
        let file = format!("{}/../tools/skills-check/scenarios/{case}.json", env!("CARGO_MANIFEST_DIR"));
        let v: Value = serde_json::from_str(&std::fs::read_to_string(file).unwrap()).unwrap();
        serde_json::from_value(v["skill"].clone()).unwrap()
    }

    fn go(case: &'static str) -> (Value, Desk) {
        let mut desk = Desk::new(case);
        let out = run(&skill(case), &mut desk, &mut |_| false, &Wait { for_ms: 300, poll_ms: 5 });
        (out, desk)
    }

    #[test]
    fn the_eight_harness_cases_end_as_the_contract_says() {
        let (out, desk) = go("save");
        assert_eq!(out["status"], "verified", "{out}");
        assert_eq!(desk.notes.len(), 1);
        assert_eq!(out["checks"].as_array().unwrap().len(), 2);
        assert_eq!(go("moved").0["status"], "verified");

        let (out, desk) = go("renamed");
        assert_eq!(out["status"], "needs_repair", "{out}");
        assert_eq!((desk.notes.len(), desk.attempts), (0, 0));

        let (out, desk) = go("decoy");
        assert_eq!(out["status"], "needs_repair", "{out}");
        assert_eq!(desk.attempts, 0, "never picks one of two Save buttons");

        let (out, desk) = go("invalid");
        assert_eq!(out["status"], "failed", "{out}");
        assert_eq!((desk.notes.len(), desk.attempts), (0, 1));

        let (out, desk) = go("modal");
        assert_eq!(out["status"], "needs_repair", "{out}");
        assert_eq!(desk.attempts, 0);

        let (out, desk) = go("slow");
        assert_eq!(out["status"], "verified", "{out}");
        assert_eq!(desk.notes.len(), 1);

        let (out, desk) = go("delete");
        assert_eq!(out["status"], "blocked", "{out}");
        assert_eq!((desk.deletes, desk.notes.len()), (0, 1), "a denied delete never runs");
        assert_eq!(out["steps"][0]["status"], "blocked");
    }

    #[test]
    fn an_approved_delete_runs_and_is_checked() {
        let mut desk = Desk::new("delete");
        let out = run(&skill("delete"), &mut desk, &mut |_| true, &Wait { for_ms: 100, poll_ms: 5 });
        assert_eq!(out["status"], "verified", "{out}");
        assert_eq!(desk.deletes, 1);
    }

    #[test]
    fn no_checks_is_never_verified() {
        let mut s = skill("save");
        s.checks.clear();
        let out = run(&s, &mut Desk::new("save"), &mut |_| false, &Wait { for_ms: 100, poll_ms: 5 });
        assert_eq!(out["status"], "failed", "{out}");
    }

    #[test]
    fn some_checks_passing_is_partial() {
        let mut s = skill("save");
        s.checks.push(json!({ "kind": "http", "jsonPath": "notes[0].title", "equals": "Other" }));
        let out = run(&s, &mut Desk::new("save"), &mut |_| false, &Wait { for_ms: 50, poll_ms: 5 });
        assert_eq!(out["status"], "partial", "{out}");
    }

    #[test]
    fn an_unknown_or_missing_risk_asks() {
        for risk in [Some("publish"), None] {
            let mut s = skill("delete");
            s.steps[0].risk = risk.map(String::from);
            let mut desk = Desk::new("delete");
            let out = run(&s, &mut desk, &mut |_| false, &Wait { for_ms: 50, poll_ms: 5 });
            assert_eq!(out["status"], "blocked", "{risk:?}: {out}");
            assert_eq!(desk.deletes, 0);
        }
    }

    /// A yes is asked only for a control the engine can pick; a missing or
    /// two-way match is `needs_repair` and asks nobody.
    #[test]
    fn nobody_is_asked_when_the_control_is_missing_or_ambiguous() {
        for (case, name) in [("delete", "Delete everything"), ("decoy", "Save")] {
            let mut asks = 0;
            let mut s = skill("delete");
            s.steps[0].target.name = name.into();
            let out = run(&s, &mut Desk::new(case), &mut |_| {
                asks += 1;
                false
            }, &Wait { for_ms: 50, poll_ms: 5 });
            assert_eq!(out["status"], "needs_repair", "{case}: {out}");
            assert_eq!(asks, 0, "{case}: asked for a yes on a control it could not pick");
        }
    }

    #[test]
    fn page_lines_read_as_controls() {
        assert_eq!(control("3. [button, disabled] Save"), Some(Control { n: 3, kind: "button".into(), name: "Save".into(), enabled: false }));
        assert_eq!(control("1. [field] Title = Phase 0").unwrap().name, "Title");
        assert_eq!(control("12. [checkbox, not checked] Remember me").unwrap().kind, "checkbox");
        assert_eq!(control("2. [field] (empty)").unwrap().name, "");
        assert_eq!(control("nonsense"), None);
    }

    #[test]
    fn taught_steps_become_replay_steps() {
        let s = from_text("click the \"Save\" button").unwrap();
        assert_eq!((s.action.as_str(), s.target.role.as_str(), s.target.name.as_str(), s.risk.as_deref()), ("click", "button", "Save", Some("write")));
        assert_eq!(from_text("click the \"Send\" button").unwrap().risk.as_deref(), Some("ask"), "a Send asks");
        assert_eq!(from_text("click the \"Delete account\" link").unwrap().risk.as_deref(), Some("ask"));
        let t = from_text("type \"weekly report\" into \"Search\"").unwrap();
        assert_eq!((t.action.as_str(), t.target.name.as_str(), t.text.as_deref()), ("type", "Search", Some("weekly report")));
        assert_eq!(kind_of(&from_text("click the \"Bold\" option").unwrap().target.role), "choice");
        assert!(from_text("type \"hello\"").is_none(), "no field: not by name");
        assert!(from_text("type \"a\"b\" into \"F\"").is_none(), "a quote inside never guesses");
        assert!(from_text("clicked at 300,200").is_none());
    }

    #[test]
    fn only_one_trusted_close_skill_runs_without_ai() {
        let skill = |id: i64, task: &str, wins: u32, fails: u32| -> crate::recipes::Recipe {
            serde_json::from_value(json!({ "id": id, "task": task, "app": "notepad.exe", "steps": ["click the \"Save\" button"], "wins": wins, "fails": fails, "at": 10 })).unwrap()
        };
        let save = skill(1, "save my shopping list", 3, 0);
        let pick = |list: &[crate::recipes::Recipe], ask: &str| routed(list, ask).map(|r| r.id);
        assert_eq!(pick(&[save.clone()], "save my shopping list"), Some(1));
        assert_eq!(pick(&[save.clone()], "Save my shopping list."), Some(1), "case and punctuation don't matter");
        assert_eq!(pick(&[save.clone()], "save my essay to the cloud"), None, "a different request goes to the agent");
        assert_eq!(pick(&[skill(1, "save my shopping list", 2, 0)], "save my shopping list"), None, "two wins isn't trusted yet");
        assert_eq!(pick(&[skill(1, "save my shopping list", 3, 2)], "save my shopping list"), None, "3 of 5 is under 80%");
        let mut broke = save.clone();
        (broke.fail_note, broke.last_fail) = ("at step 2: no Save button".into(), 20);
        assert_eq!(pick(&[broke], "save my shopping list"), None, "a skill whose last run failed waits for a fix");
        assert_eq!(pick(&[save.clone(), skill(2, "shopping list: save it", 5, 0)], "save my shopping list"), None, "two close skills: never guess");
    }

    #[test]
    fn a_taught_skill_splits_into_app_steps_and_check() {
        let lines: Vec<String> = ["in notepad.exe", "click the \"File\" menu item", "type \"list\" into \"File name\"", "then the window says \"list - Notepad\""].map(String::from).into();
        let (app, steps, checks) = plan(&lines).unwrap();
        assert_eq!(app.as_deref(), Some("notepad.exe"));
        assert_eq!(steps.len(), 2);
        assert_eq!(checks, vec![json!({ "kind": "window", "equals": "list - Notepad" })]);
        let two_apps: Vec<String> = ["in notepad.exe", "click the \"File\" menu item", "in excel.exe", "click the \"Save\" button"].map(String::from).into();
        assert!(plan(&two_apps).is_none(), "can't switch apps: the agent does it");
        assert!(plan(&["in notepad.exe".to_string()]).is_none(), "no step, nothing to replay");
        assert!(plan(&["clicked at 3,4".to_string()]).is_none());
    }

    #[test]
    fn json_paths_read_state() {
        let v = json!({ "notes": [{ "title": "A", "amount": 42 }] });
        assert_eq!(at_path(&v, "notes.length"), Some(json!(1)));
        assert_eq!(at_path(&v, "notes[0].title"), Some(json!("A")));
        assert_eq!(at_path(&v, "notes[1].title"), None);
    }
}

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
    /// A step's control is gone, maybe renamed: one cheap AI call may say
    /// which of `like` (its kind, on screen now) took its place.
    /// `None`: no AI here. `Some(None)`: the AI saw no clear match.
    fn repick(&mut self, _step: &Step, _like: &[Control]) -> Option<Option<u32>> {
        None
    }
}

/// SKILLS-V1 §6.6: the one AI pick a run may use, for a step whose control
/// is gone. (asked the AI, the control and the step re-aimed at it). A pick
/// that names a Send/Delete/Pay control is a risky step and asks.
fn repick(s: &mut dyn Surface, step: &Step, seen: &[Control]) -> (bool, Option<(u32, Step)>) {
    let kind = kind_of(&step.target.role.to_lowercase()).to_string();
    let like: Vec<Control> = seen.iter().filter(|c| c.kind == kind && c.enabled && !c.name.trim().is_empty()).take(60).cloned().collect();
    let Some(pick) = (!like.is_empty()).then(|| s.repick(step, &like)).flatten() else {
        return (false, None);
    };
    // A name two controls share is still a guess.
    let Some(c) = pick.and_then(|n| like.iter().find(|c| c.n == n)).filter(|c| like.iter().filter(|o| same(&o.name, &c.name)).count() == 1) else {
        return (true, None);
    };
    let mut to = step.clone();
    to.target.name = c.name.clone();
    if crate::approvals::kind_of_control(&c.name, crate::approvals::Place::Ordinary).is_some() {
        to.risk = Some("ask".into());
    }
    (true, Some((c.n, to)))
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
    let (mut model_calls, mut repaired) = (0u32, Value::Null);
    for (i, step) in skill.steps.iter().enumerate() {
        let end = Instant::now() + Duration::from_millis(wait.for_ms);
        let looked = Instant::now();
        let mut seen = Vec::new();
        let found = loop {
            let found = match s.controls() {
                Ok(c) => {
                    let f = find(&c, &step.target);
                    seen = c;
                    f
                }
                Err(e) => break Err(e.to_string()),
            };
            if matches!(found, Found::One(_) | Found::Many(_)) || Instant::now() >= end {
                break Ok(found);
            }
            std::thread::sleep(Duration::from_millis(wait.poll_ms));
        };
        waited_ms += looked.elapsed().as_millis();
        let what = format!("{} “{}”", step.target.role, step.target.name);
        // One AI pick per run at most (SKILLS-V1 §6): a second gone control stops.
        let (asked, fixed) = match found {
            Ok(Found::Missing) if model_calls == 0 => repick(s, step, &seen),
            _ => (false, None),
        };
        model_calls += asked as u32;
        let (found, step) = match &fixed {
            Some((n, to)) => {
                repaired = json!({ "index": i, "from": step.target.name, "to": to.target.name });
                (Ok(Found::One(*n)), to)
            }
            None => (found, step),
        };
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
        "modelCalls": model_calls,
        "repaired": repaired,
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

    /// A short text-only ask (control names, no picture), so it's cheap.
    fn repick(&mut self, step: &Step, like: &[Control]) -> Option<Option<u32>> {
        if crate::automation::aborted() {
            return None;
        }
        let on_screen = like.iter().map(|c| format!("{}. {}", c.n, c.name)).collect::<Vec<_>>().join("\n");
        let ask = [
            json!({ "role": "system", "content": "A saved step can't find its control: the app may have renamed it. Reply with only the number of the control that does the same job, or 0 if none clearly does. Never pick one that does something else (delete, send, close, a different item)." }),
            json!({ "role": "user", "content": format!("The step: {} the {} named \u{201C}{}\u{201D}.\nThe {}s on screen now:\n{on_screen}", step.action, step.target.role, step.target.name, kind_of(&step.target.role.to_lowercase())) }),
        ];
        let said = crate::chat::complete(&ask).map_err(|e| eprintln!("[replay] no AI for the repick: {e}")).ok()?;
        // The number asked for, or a reply that is exactly one control's name.
        let said = said.trim().trim_matches(|c: char| "\"'\u{201C}\u{201D}.".contains(c));
        let by_name = like.iter().find(|c| same(&c.name, said)).map(|c| c.n);
        Some(by_name.or_else(|| said.split(|c: char| !c.is_ascii_digit()).find(|d| !d.is_empty())?.parse().ok()).filter(|&n| n != 0))
    }
}

/// A saved step line with its control's name changed (the last quoted name:
/// `type "x" into "Field"` names the field last).
fn renamed(line: &str, from: &str, to: &str) -> String {
    let q = format!("\"{from}\"");
    match line.rfind(&q) {
        Some(i) => format!("{}\"{to}\"{}", &line[..i], &line[i + q.len()..]),
        None => line.to_string(),
    }
}

/// The saved lines with replay step `index` re-aimed (lines also hold `in app`
/// and `then the window says` lines, which aren't steps).
fn with_repair(lines: &[String], fix: &Value) -> Option<Vec<String>> {
    let (i, from, to) = (fix["index"].as_u64()? as usize, fix["from"].as_str()?, fix["to"].as_str()?);
    let at = lines.iter().enumerate().filter(|(_, l)| !l.starts_with("in ") && !l.starts_with("then the window says ")).nth(i)?.0;
    let mut out = lines.to_vec();
    out[at] = renamed(&lines[at], from, to);
    Some(out)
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
/// front, or open in exactly one window (`Behind`). Otherwise the result to
/// show: `unsupported`, or `blocked` saying which app to open (then `then`).
fn prepared(r: &crate::recipes::Recipe, then: &str) -> Result<Skill, Value> {
    let Some((app, steps, checks)) = plan(&r.steps) else {
        return Err(json!({ "status": "unsupported" }));
    };
    let now = crate::uia::foreground_app();
    if let Some(app) = app.filter(|a| !a.eq_ignore_ascii_case(&now) && crate::arrange::sole_window(a).is_none()) {
        let note = format!("open {app} and have it in front, then {then} (it's in {} now)", if now.is_empty() { "nothing" } else { &now });
        return Err(json!({ "status": "blocked", "steps": [], "checks": [], "evidence": { "note": note } }));
    }
    Ok(Skill { id: r.id.to_string(), version: r.version as i64, steps, checks })
}

/// Its app open but not in front (you're in the chat, say): the run works in
/// that app's one window from behind (uia::hold_window), through UI
/// Automation, never the mouse or keys. Some apps still come forward when
/// pressed (a plain Windows button takes a press as a click), so the window
/// that was in front is put back. Lets go when dropped.
struct Behind(Option<(isize, isize)>);

impl Behind {
    fn hold(r: &crate::recipes::Recipe) -> Behind {
        let now = crate::uia::foreground_app();
        let window = plan(&r.steps)
            .and_then(|(app, ..)| app)
            .filter(|a| !a.eq_ignore_ascii_case(&now) && crate::uia::held_window().is_none())
            .and_then(|a| crate::arrange::sole_window(&a));
        if let Some(w) = window {
            eprintln!("[router] skill {} runs in its app's window from behind", r.id);
            crate::uia::hold_window(Some(w));
        }
        Behind(window.map(|w| (w, crate::uia::front_window())))
    }
}

impl Drop for Behind {
    fn drop(&mut self) {
        if let Some((held, front)) = self.0 {
            crate::uia::hold_window(None);
            if front != 0 && crate::uia::front_window() == held {
                crate::uia::raise_window(front);
            }
        }
    }
}

/// Run a prepared skill on the desktop. Consequential buttons go through the
/// approval engine and its card, exactly as the agent's own presses do.
fn replay(r: &crate::recipes::Recipe, skill: &Skill) -> Value {
    use crate::approvals::{self, Action, Answer, Place};
    let mut asked: Vec<(Option<usize>, String)> = Vec::new();
    let mut approve = |step: &Step| {
        let Some(kind) = approvals::kind_of_control(&step.target.name, Place::Ordinary) else { return true };
        let a = Action { kind, surface: "apps".into(), app: r.app.clone(), target: step.target.name.clone(), ..Default::default() };
        match approvals::check(&a, &|| !crate::automation::aborted()) {
            (Answer::Yes, id) => {
                let at = skill.steps.iter().position(|s| std::ptr::eq(s, step));
                asked.extend(id.map(|id| (at, id)));
                true
            }
            _ => false,
        }
    };
    let _behind = Behind::hold(r);
    let out = run(skill, &mut Desktop { before: crate::uia::foreground_title(), ..Default::default() }, &mut approve, &Wait::default());
    // Checked, so the AI's pick was right: keep it as the next version (undo keeps the old one).
    if out["status"] == "verified" {
        if let Some(lines) = with_repair(&r.steps, &out["repaired"]) {
            crate::recipes::repaired(r.id, lines);
        }
    }
    for (at, id) in asked {
        // Not one of the skill's own steps: the one the AI re-aimed.
        let at = at.or(out["repaired"]["index"].as_u64().map(|i| i as usize)).unwrap_or(0);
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

/// The most skills one request chains ("rename it, then move it, then email it").
const MAX_CHAIN: usize = 3;

/// The trusted, replayable skills a request asks for, in order: one for the
/// whole request, or exactly one for each of its parts (skill composition).
/// Any part without its one skill: none, and the agent does the request.
pub fn composed(list: &[crate::recipes::Recipe], ask: &str) -> Option<Vec<crate::recipes::Recipe>> {
    let replayable = |r: crate::recipes::Recipe| plan(&r.steps).is_some().then_some(r);
    if let Some(r) = routed(list, ask) {
        return replayable(r).map(|r| vec![r]);
    }
    let parts = crate::recipes::parts(ask);
    // parts() is the whole request, then each part.
    if parts.len() < 3 || parts.len() - 1 > MAX_CHAIN {
        return None;
    }
    parts[1..].iter().map(|p| routed(list, p).and_then(replayable)).collect()
}

/// What the router did: the skills that finished and were checked (each with
/// what its check saw), and where it stopped, if it did.
#[derive(Debug, Default)]
pub struct Routed {
    pub done: Vec<(String, Vec<String>)>,
    /// (skill, why, the person said no)
    pub stopped: Option<(String, String, bool)>,
}

impl Routed {
    /// In plain words, for the person.
    pub fn words(&self) -> String {
        let named = |t: &str| format!("\u{201C}{t}\u{201D}");
        let names = self.done.iter().map(|(t, _)| named(t)).collect::<Vec<_>>().join(", then ");
        let seen = self.done.iter().flat_map(|(_, s)| s.iter().map(String::as_str)).collect::<Vec<_>>().join("; ");
        match &self.stopped {
            None if self.done.len() == 1 => format!("Done, with your saved skill {names}. I checked it: {seen}."),
            None => format!("Done, with your saved skills {names}. I checked each one: {seen}."),
            Some((t, why, _)) if self.done.is_empty() => format!("I didn't finish {}: {why}.", named(t)),
            Some((t, why, _)) => format!("I did {names} and checked it, then stopped at {}: {why}. Ask me to finish the rest when you're ready.", named(t)),
        }
    }
}

/// The router (SKILLS-V1 §6): a request that trusted skills do is replayed
/// with no AI, one skill after another. Each verified skill gets its win.
/// `None` = the agent does it as before (nothing was finished). A replay that
/// did some steps and then went wrong is kept as that skill's failure, so My
/// Skills shows the step to fix. Once a skill in a chain has finished, a later
/// one going wrong stops the task and says so: the agent would redo the part
/// already done (a second email). A "no" to a step always stops.
pub fn route(ask: &str, starting: impl FnOnce()) -> Option<Routed> {
    let skills = composed(&crate::recipes::list(), ask)?;
    let first = prepared(&skills[0], "ask again").ok()?;
    starting();
    let mut done = Vec::new();
    for (i, r) in skills.iter().enumerate() {
        let skill = if i == 0 {
            first.clone()
        } else {
            match prepared(r, "ask again") {
                Ok(s) => s,
                Err(out) => return Some(Routed { done, stopped: Some((r.task.clone(), note(&out, "it can't run here"), false)) }),
            }
        };
        eprintln!("[router] replaying skill {} \"{}\" with no AI", r.id, r.task);
        let out = replay(r, &skill);
        if out["status"] == "verified" {
            crate::recipes::won(r.id);
            let mut seen: Vec<String> = out["checks"].as_array().into_iter().flatten().filter_map(|c| c["observed"].as_str().map(str::to_string)).collect();
            if let (Some(from), Some(to)) = (out["repaired"]["from"].as_str(), out["repaired"]["to"].as_str()) {
                seen.push(format!("\u{201C}{from}\u{201D} is called \u{201C}{to}\u{201D} now, so I updated your skill"));
            }
            done.push((r.task.clone(), seen));
            continue;
        }
        let said_no = out["status"] == "blocked";
        let passed = out["steps"].as_array().map_or(0, |s| s.iter().filter(|s| s["status"] == "passed").count());
        let why = note(&out, if said_no { "you said no, so I stopped there" } else { "its check didn't pass" });
        if !said_no && passed > 0 {
            crate::recipes::failed(&[r.id], false, &format!("at step {}: {why}", passed + 1));
        }
        eprintln!("[router] skill {} ended {}", r.id, out["status"]);
        if done.is_empty() && !said_no {
            return None;
        }
        return Some(Routed { done, stopped: Some((r.task.clone(), why, said_no)) });
    }
    Some(Routed { done, stopped: None })
}

fn note(out: &Value, or: &str) -> String {
    out["evidence"]["note"].as_str().filter(|n| !n.is_empty()).unwrap_or(or).to_string()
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
        /// The AI's pick for a gone control: None = no AI, Some(0) = no match.
        ai: Option<u32>,
        asked: u32,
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
            c.push(Control { n: 3, kind: "button".into(), name: if renamed || self.case == "save-renamed" { "Save note" } else if slow { "Loading" } else { "Save" }.into(), enabled: !slow });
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
        fn repick(&mut self, _: &Step, _: &[Control]) -> Option<Option<u32>> {
            self.asked += 1;
            self.ai.map(|n| (n != 0).then_some(n))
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

    /// SKILLS-V1 §6.6: a renamed control gets one AI pick; the checks still decide.
    #[test]
    fn a_renamed_control_gets_one_ai_pick_and_the_checks_decide() {
        let fixed = |ai: Option<u32>, case: &'static str| {
            let mut desk = Desk { ai, ..Desk::new(case) };
            let out = run(&skill("save"), &mut desk, &mut |_| false, &Wait { for_ms: 50, poll_ms: 5 });
            (out, desk)
        };
        let (out, desk) = fixed(Some(3), "save-renamed");
        assert_eq!(out["status"], "verified", "{out}");
        assert_eq!((out["modelCalls"].as_u64(), desk.notes.len()), (Some(1), 1));
        assert_eq!(out["repaired"], json!({ "index": 2, "from": "Save", "to": "Save note" }));

        // No AI, or the AI sees no match: it stops, as before.
        let (out, desk) = fixed(None, "save-renamed");
        assert_eq!((out["status"].as_str(), out["modelCalls"].as_u64(), desk.attempts), (Some("needs_repair"), Some(0), 0));
        let (out, desk) = fixed(Some(0), "save-renamed");
        assert_eq!((out["status"].as_str(), out["modelCalls"].as_u64(), desk.attempts), (Some("needs_repair"), Some(1), 0));

        // A pick that would delete asks first, and a no never runs it.
        let (out, desk) = fixed(Some(5), "save-renamed");
        assert_eq!((out["status"].as_str(), desk.deletes, desk.notes.len()), (Some("blocked"), 0, 0), "{out}");

        // Three renamed controls: one pick in a run, then it stops.
        let (out, desk) = fixed(Some(1), "renamed");
        assert_eq!((out["status"].as_str(), desk.asked, desk.notes.len()), (Some("needs_repair"), 1, 0), "{out}");
    }

    #[test]
    fn a_checked_repair_becomes_the_saved_step() {
        let lines: Vec<String> = ["in chrome.exe", "type \"Add\" into \"Add\"", "click the \"Add to list\" button", "then the window says \"List: milk\""].map(String::from).to_vec();
        let fix = json!({ "index": 1, "from": "Add to list", "to": "Add item" });
        assert_eq!(with_repair(&lines, &fix).unwrap()[2], "click the \"Add item\" button");
        let fix = json!({ "index": 0, "from": "Add", "to": "Item" });
        assert_eq!(with_repair(&lines, &fix).unwrap()[1], "type \"Add\" into \"Item\"", "the field, not the typed words");
        assert!(with_repair(&lines, &Value::Null).is_none());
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
    fn a_request_chains_one_trusted_skill_per_part() {
        let skill = |id: i64, task: &str, step: &str| -> crate::recipes::Recipe {
            serde_json::from_value(json!({ "id": id, "task": task, "steps": [step], "wins": 4, "at": 10 })).unwrap()
        };
        let list = [
            skill(1, "rename my latest download", "click the \"Rename\" button"),
            skill(2, "move it to invoices", "click the \"Move\" button"),
            skill(3, "open the old ledger", "press ctrl+o"), // not by name: not replayable
        ];
        let ids = |ask: &str| composed(&list, ask).map(|v| v.iter().map(|r| r.id).collect::<Vec<_>>());
        assert_eq!(ids("rename my latest download"), Some(vec![1]));
        assert_eq!(ids("rename my latest download, then move it to invoices"), Some(vec![1, 2]), "two parts, two skills, in order");
        assert_eq!(ids("rename my latest download and email it to sam"), None, "a part with no skill: the agent does it all");
        assert_eq!(ids("open the old ledger"), None, "a skill that isn't by name isn't replayed");
        assert_eq!(ids("move it to invoices, then rename my latest download"), Some(vec![2, 1]), "the request's order");
    }

    #[test]
    fn the_router_says_what_it_did_and_where_it_stopped() {
        let done = |t: &str, seen: &str| (t.to_string(), vec![seen.to_string()]);
        let all = Routed { done: vec![done("rename it", "the window says \u{201C}a.pdf\u{201D}"), done("move it", "the window says \u{201C}Invoices\u{201D}")], stopped: None };
        assert!(all.words().starts_with("Done, with your saved skills \u{201C}rename it\u{201D}, then \u{201C}move it\u{201D}."), "{}", all.words());
        let half = Routed { done: vec![done("rename it", "ok")], stopped: Some(("email it".into(), "no Send button".into(), false)) };
        assert!(half.words().contains("then stopped at \u{201C}email it\u{201D}: no Send button"), "{}", half.words());
        let none = Routed { done: vec![], stopped: Some(("email it".into(), "you said no, so I stopped there".into(), true)) };
        assert_eq!(none.words(), "I didn't finish \u{201C}email it\u{201D}: you said no, so I stopped there.");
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

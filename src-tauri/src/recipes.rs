//! Skills: learning from experience.
//!
//! When a task works and Izuki has checked that it did, how it was done is
//! kept: "open blackboard" → pressed ctrl+l, typed "blackboard.school.edu",
//! clicked "Sign in". The next time a similar task comes in, the agent is told
//! what worked and goes straight there instead of rediscovering it. A request
//! with several parts gets every skill that fits a part (composition), so
//! skills taught one at a time combine into tasks nobody taught.
//!
//! Each skill keeps its real record: checked successes, failures (and the step
//! it went wrong after, so only that step needs fixing), and the times the
//! person had to step in. A demonstration (Show me once) is kept as taught but
//! not yet tried. Steps are words ("click the \"Save\" button"), not screen
//! positions, so a moved or restyled button still matches. Kept on disk
//! (recipes.json, this PC only), newest first. My Skills shows, edits,
//! exports and deletes them.

use std::collections::HashSet;
use std::path::PathBuf;

use parking_lot::Mutex;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Recipe {
    /// Stable id (when it was first kept, ms).
    #[serde(default)]
    pub id: i64,
    /// What the user asked, as they said it.
    pub task: String,
    /// The app it was done in (e.g. "chrome.exe").
    #[serde(default)]
    pub app: String,
    /// What was done, step by step, in a few words each.
    pub steps: Vec<String>,
    /// When it last worked, checked (ms since epoch); 0 = taught, never run.
    pub at: i64,
    /// Goes up each time the steps change.
    #[serde(default)]
    pub version: u32,
    /// Runs that were checked and worked.
    #[serde(default)]
    pub wins: u32,
    /// Runs that used it and didn't finish.
    #[serde(default)]
    pub fails: u32,
    /// Runs where the person had to step in (stopped it, or fixed a step).
    #[serde(default)]
    pub helped: u32,
    /// When it last failed (ms).
    #[serde(default)]
    pub last_fail: i64,
    /// Where the last failure happened ("after step 3: clicked \"Export\"").
    #[serde(default)]
    pub fail_note: String,
    /// The steps before the last change, newest first (a few), for undo.
    #[serde(default)]
    pub older: Vec<Vec<String>>,
}

impl Recipe {
    fn new(task: &str, app: &str, steps: &[String], now: i64) -> Self {
        Recipe {
            id: now,
            task: task.trim().chars().take(160).collect(),
            app: app.to_string(),
            steps: steps.iter().map(|s| s.trim().to_string()).filter(|s| !s.is_empty()).take(20).collect(),
            at: 0,
            version: 1,
            wins: 0,
            fails: 0,
            helped: 0,
            last_fail: 0,
            fail_note: String::new(),
            older: Vec::new(),
        }
    }

    fn set_steps(&mut self, steps: Vec<String>) {
        if steps != self.steps {
            let old = std::mem::replace(&mut self.steps, steps);
            self.older.insert(0, old);
            self.older.truncate(3);
            self.version += 1;
        }
    }
}

const KEEP: usize = 200;
/// How alike two requests must be (share of meaningful words) to reuse a recipe.
const ALIKE: f32 = 0.5;
/// How alike they must be to be the same skill (updated, not added).
const SAME: f32 = 0.85;
/// Most skills handed to one task.
const MAX_SKILLS: usize = 3;

static CACHE: Mutex<Option<Vec<Recipe>>> = Mutex::new(None);

fn file() -> PathBuf {
    crate::store::data_dir().join("recipes.json")
}

fn with_recipes<T>(f: impl FnOnce(&mut Vec<Recipe>) -> T) -> T {
    let mut guard = CACHE.lock();
    let list = guard.get_or_insert_with(|| {
        if cfg!(test) {
            return Vec::new();
        }
        let mut list: Vec<Recipe> = std::fs::read_to_string(file())
            .ok()
            .and_then(|raw| serde_json::from_str(&raw).ok())
            .unwrap_or_default();
        upgrade(&mut list);
        list
    });
    f(list)
}

/// Recipes kept before skills had a record: they get a version, but no win —
/// nobody checked those runs, so a win for them would be invented.
fn upgrade(list: &mut [Recipe]) {
    for (i, r) in list.iter_mut().enumerate() {
        if r.version == 0 {
            r.version = 1;
        }
        if r.id == 0 {
            r.id = r.at - i as i64;
        }
        // Skills learned in a chat before 1.0.246 were named with the chat
        // the agent was given after the request: keep only the request.
        if let Some((asked, _)) = r.task.split_once("\n\n(") {
            r.task = asked.trim().to_string();
        }
    }
}

fn save(list: &[Recipe]) {
    if cfg!(test) {
        return;
    }
    if let Ok(json) = serde_json::to_string_pretty(list) {
        let _ = std::fs::write(file(), json);
    }
}

/// The words that carry the meaning of a request.
fn words(s: &str) -> HashSet<String> {
    const SKIP: &[&str] = &[
        "a", "an", "the", "my", "me", "to", "and", "please", "can", "you", "could", "would", "for", "on",
        "in", "of", "it", "this", "that", "some", "go", "i", "want", "need", "hey", "nova", "izuki", "now",
        "just", "up", "open", "with", "at", "is", "be", "then",
    ];
    s.to_lowercase()
        .split(|c: char| !c.is_alphanumeric())
        .filter(|w| w.len() > 1 && !SKIP.contains(w))
        .map(str::to_string)
        .collect()
}

/// How alike two requests are: 0 (nothing shared) … 1 (same words).
pub fn likeness(a: &str, b: &str) -> f32 {
    let (x, y) = (words(a), words(b));
    if x.is_empty() || y.is_empty() {
        // "Open Spotify" vs "open spotify": only the skipped word "open" plus one word each.
        return if a.trim().eq_ignore_ascii_case(b.trim()) { 1.0 } else { 0.0 };
    }
    let shared = x.intersection(&y).count() as f32;
    shared / x.union(&y).count() as f32
}

/// Keep a skill: `worked` = Izuki did it and checked the result; otherwise
/// the person showed it (taught, not tried yet). An alike skill is updated.
fn learn(list: &mut Vec<Recipe>, task: &str, app: &str, steps: &[String], worked: bool, now: i64) {
    let mut fresh = Recipe::new(task, app, steps, now);
    if fresh.steps.is_empty() || fresh.task.is_empty() {
        return;
    }
    // Two skills kept in the same millisecond still get different ids.
    while list.iter().any(|r| r.id == fresh.id) {
        fresh.id -= 1;
    }
    let mut r = match list.iter().position(|r| likeness(&r.task, &fresh.task) >= SAME) {
        Some(i) => {
            let mut r = list.remove(i);
            r.task = fresh.task;
            r.app = fresh.app;
            r.set_steps(fresh.steps);
            r
        }
        None => fresh,
    };
    if worked {
        r.wins += 1;
        r.at = now;
    }
    list.insert(0, r);
    list.truncate(KEEP);
}

/// A run that used these skills didn't finish: count it, and where. With
/// several skills, which part broke isn't known: none is blamed (a guess would
/// mark a working skill "needs a look"); a Stop still counts for each.
fn mark(list: &mut [Recipe], ids: &[i64], stepped_in: bool, note: &str, now: i64) {
    for r in list.iter_mut().filter(|r| ids.contains(&r.id)) {
        if stepped_in {
            r.helped += 1;
        } else if ids.len() == 1 {
            r.fails += 1;
            r.last_fail = now;
            r.fail_note = note.chars().take(200).collect();
        }
    }
}

/// The parts of a request ("rename it, then move it to invoices and email
/// it"), each looked up on its own as well as the whole.
pub fn parts(task: &str) -> Vec<String> {
    let lower = task.to_lowercase();
    let mut out = vec![lower.clone()];
    let mut rest = lower.as_str();
    let seps = [", then ", " and then ", " then ", ", and ", " and ", "; ", ", "];
    while !rest.is_empty() {
        // The first separator; at the same place, the longest (", then " over ", ").
        match seps.iter().filter_map(|s| rest.find(s).map(|i| (i, std::cmp::Reverse(s.len())))).min().map(|(i, l)| (i, l.0)) {
            Some((i, len)) => {
                out.push(rest[..i].to_string());
                rest = &rest[i + len..];
            }
            None => {
                out.push(rest.to_string());
                break;
            }
        }
    }
    out.retain(|p| !words(p).is_empty());
    out.dedup();
    out
}

/// The skills for a request: the best one for the whole, then one for each
/// part it has, most alike first, once each, at most MAX_SKILLS.
fn pick(list: &[Recipe], task: &str) -> Vec<Recipe> {
    let mut out: Vec<Recipe> = Vec::new();
    for part in parts(task) {
        let best = list
            .iter()
            .map(|r| (likeness(&r.task, &part), r))
            .filter(|(l, r)| *l >= ALIKE && !out.iter().any(|o| o.id == r.id))
            .max_by(|a, b| a.0.total_cmp(&b.0));
        if let Some((_, r)) = best {
            out.push(r.clone());
        }
        if out.len() == MAX_SKILLS {
            break;
        }
    }
    out
}

/// The words of a step or a run, for matching: lower case, letters, digits
/// and single spaces (quotes and punctuation dropped).
fn plain(s: &str) -> String {
    s.to_lowercase()
        .split(|c: char| !c.is_alphanumeric())
        .filter(|w| !w.is_empty())
        .collect::<Vec<_>>()
        .join(" ")
}

/// Did this run follow the skill? At least one step, and at least half of
/// them, appear in what the run did. A skill that was only offered (recalled
/// for a similar request, then not taken) is not a use.
pub fn followed(r: &Recipe, route: &[String]) -> bool {
    let run = plain(&route.join(" "));
    let steps: Vec<String> = r.steps.iter().map(|s| plain(s)).filter(|s| !s.is_empty()).collect();
    if steps.is_empty() {
        return false;
    }
    let found = steps.iter().filter(|s| run.contains(s.as_str())).count();
    found > 0 && found * 2 >= steps.len()
}

fn now_ms() -> i64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_millis() as i64)
        .unwrap_or(0)
}

/// Keep how a task was done, after Izuki checked that it worked. The skills
/// it `used` worked too: each gets its win (once, even if it's the one kept).
pub fn remember(task: &str, app: &str, steps: &[String], used: &[i64]) {
    with_recipes(|list| {
        let now = now_ms();
        learn(list, task, app, steps, true, now);
        credit(list, used, now);
        save(list);
    });
}

/// A checked run used these skills: a win for each, except the one `learn`
/// just kept at the top (it has its win already).
fn credit(list: &mut [Recipe], used: &[i64], now: i64) {
    let kept = list.first().map(|r| r.id);
    for r in list.iter_mut().filter(|r| used.contains(&r.id) && Some(r.id) != kept) {
        r.wins += 1;
        r.at = now;
    }
}

/// The router replayed skill `id` and its checks passed: one more win.
pub fn won(id: i64) {
    with_recipes(|list| {
        let now = now_ms();
        if let Some(r) = list.iter_mut().find(|r| r.id == id) {
            r.wins += 1;
            r.at = now;
        }
        save(list);
    });
}

/// Keep a task the person showed (Show me once): taught, not tried yet.
pub fn teach(task: &str, app: &str, steps: &[String]) {
    with_recipes(|list| {
        learn(list, task, app, steps, false, now_ms());
        save(list);
    });
}

/// The best past recipe for a request, if one is alike enough.
pub fn recall(task: &str) -> Option<Recipe> {
    recall_all(task).into_iter().next()
}

/// Every skill that fits the request or one of its parts.
pub fn recall_all(task: &str) -> Vec<Recipe> {
    with_recipes(|list| pick(list, task))
}

/// A run that used `ids` ended without a checked result. `stepped_in`: the
/// person stopped it. `note`: where it went wrong.
pub fn failed(ids: &[i64], stepped_in: bool, note: &str) {
    if ids.is_empty() {
        return;
    }
    with_recipes(|list| {
        mark(list, ids, stepped_in, note, now_ms());
        save(list);
    });
}

/// Every skill, newest first (My Skills).
pub fn list() -> Vec<Recipe> {
    with_recipes(|list| list.clone())
}

/// The person changed a skill's name or steps (My Skills). Fixing steps
/// counts as stepping in; the last failure is cleared, since it's fixed.
pub fn edit(id: i64, task: &str, steps: &[String]) -> anyhow::Result<Recipe> {
    let steps: Vec<String> = steps.iter().map(|s| s.trim().to_string()).filter(|s| !s.is_empty()).take(20).collect();
    if task.trim().is_empty() || steps.is_empty() {
        anyhow::bail!("A skill needs a name and at least one step.");
    }
    with_recipes(|list| {
        let r = list.iter_mut().find(|r| r.id == id).ok_or_else(|| anyhow::anyhow!("That skill is gone."))?;
        r.task = task.trim().chars().take(160).collect();
        if steps != r.steps {
            r.set_steps(steps);
            r.helped += 1;
            r.fail_note.clear();
        }
        let out = r.clone();
        save(list);
        Ok(out)
    })
}

/// Put back the steps from before the last change.
pub fn undo(id: i64) -> anyhow::Result<Recipe> {
    with_recipes(|list| {
        let r = list.iter_mut().find(|r| r.id == id).ok_or_else(|| anyhow::anyhow!("That skill is gone."))?;
        if r.older.is_empty() {
            anyhow::bail!("Nothing to undo for this skill.");
        }
        r.steps = r.older.remove(0);
        r.version += 1;
        let out = r.clone();
        save(list);
        Ok(out)
    })
}

/// Delete one skill, or every skill with `None`.
pub fn forget(id: Option<i64>) {
    with_recipes(|list| {
        match id {
            Some(id) => list.retain(|r| r.id != id),
            None => list.clear(),
        }
        save(list);
    });
}

/// Every skill as a file in Downloads (the person's to keep or move).
pub fn export() -> anyhow::Result<PathBuf> {
    let list = list();
    let folder = dirs::download_dir().or_else(dirs::desktop_dir).unwrap_or_else(crate::store::data_dir);
    let out = folder.join(format!("Izuki skills {}.json", chrono::Local::now().format("%Y-%m-%d %H%M")));
    std::fs::write(&out, serde_json::to_string_pretty(&list)?)?;
    Ok(out)
}

#[cfg(test)]
mod tests {
    #[test]
    fn a_skill_named_with_the_chat_keeps_only_the_request() {
        let mut list = vec![Recipe::new("save my list\n\n(The conversation just before, oldest first \u{2014} use it\nUser: hi", "notepad.exe", &["click the \"Save\" button".to_string()], 5)];
        upgrade(&mut list);
        assert_eq!(list[0].task, "save my list");
    }

    use super::*;

    fn s(v: &[&str]) -> Vec<String> {
        v.iter().map(|x| x.to_string()).collect()
    }

    #[test]
    fn similar_requests_find_the_recipe() {
        assert!(likeness("open blackboard", "Open Blackboard please") > 0.9);
        assert!(likeness("play some chill music on youtube", "play chill music on YouTube") >= ALIKE);
        assert!(likeness("open blackboard", "open spotify") < ALIKE);
        remember("open blackboard", "chrome.exe", &["pressed ctrl+l".into(), "typed \"blackboard.uh.edu\"".into()], &[]);
        let r = recall("hey nova open my blackboard").expect("found");
        assert_eq!(r.steps.len(), 2);
        assert!(recall("check the weather").is_none());
    }

    #[test]
    fn a_skill_keeps_its_real_record_and_versions() {
        let mut list = Vec::new();
        learn(&mut list, "export the report as pdf", "word.exe", &s(&["click \"File\"", "click \"Export\""]), false, 10);
        assert_eq!((list[0].wins, list[0].at, list[0].version), (0, 0, 1), "taught is not a success");
        learn(&mut list, "export the report as pdf", "word.exe", &s(&["click \"File\"", "click \"Export\""]), true, 20);
        assert_eq!(list.len(), 1);
        assert_eq!((list[0].wins, list[0].at, list[0].version), (1, 20, 1), "same steps: same version");
        learn(&mut list, "Export the report as PDF", "word.exe", &s(&["press ctrl+e"]), true, 30);
        assert_eq!((list[0].wins, list[0].version), (2, 2));
        assert_eq!(list[0].older[0], s(&["click \"File\"", "click \"Export\""]), "the old way is kept for undo");
        let id = list[0].id;
        mark(&mut list, &[id], false, "after step 1: press ctrl+e", 40);
        mark(&mut list, &[id], true, "", 50);
        assert_eq!((list[0].fails, list[0].helped, list[0].last_fail), (1, 1, 40));
        assert_eq!(list[0].fail_note, "after step 1: press ctrl+e");
        mark(&mut list, &[id + 1], false, "", 60);
        assert_eq!(list[0].fails, 1, "another skill's failure isn't this one's");
        mark(&mut list, &[id, id + 1], false, "after step 6: x", 65);
        assert_eq!((list[0].fails, list[0].fail_note.as_str()), (1, "after step 1: press ctrl+e"), "several skills: which broke isn't known, none blamed");
        mark(&mut list, &[id, id + 1], true, "", 66);
        assert_eq!(list[0].helped, 2, "a Stop still counts for each");
        learn(&mut list, "x", "", &[], true, 70);
        assert_eq!(list.len(), 1, "no steps, nothing kept");
    }

    #[test]
    fn skills_combine_for_a_request_with_parts() {
        let mut list = Vec::new();
        learn(&mut list, "rename the invoice with today's date", "explorer.exe", &s(&["rename"]), true, 1);
        learn(&mut list, "move the file to my invoices folder", "explorer.exe", &s(&["move"]), true, 2);
        learn(&mut list, "email the accountant", "outlook.exe", &s(&["email"]), true, 3);
        learn(&mut list, "check the weather", "", &s(&["weather"]), true, 4);
        let task = "Rename the invoice with today's date, then move the file to my invoices folder and email the accountant";
        let got = pick(&list, task);
        let names: Vec<&str> = got.iter().map(|r| r.steps[0].as_str()).collect();
        assert_eq!(names, ["rename", "move", "email"]);
        // The combined run worked: it's kept, and each skill it used gets a win, once.
        let used: Vec<i64> = got.iter().map(|r| r.id).collect();
        learn(&mut list, task, "explorer.exe", &s(&["rename", "move", "email"]), true, 9);
        credit(&mut list, &used, 9);
        let wins = |step: &str| list.iter().find(|r| r.steps == [step]).map(|r| r.wins);
        assert_eq!((wins("rename"), wins("move"), wins("email"), wins("weather")), (Some(2), Some(2), Some(2), Some(1)));
        assert_eq!(list[0].wins, 1, "the combined skill: its own one win");
        assert!(pick(&list, "play some music").is_empty());
        assert_eq!(pick(&list, "check the weather").len(), 1, "one part, one skill");
        assert_eq!(parts("rename it, then move it and email it"), ["rename it, then move it and email it", "rename it", "move it", "email it"]);
    }

    #[test]
    fn old_recipes_load_without_an_invented_win() {
        let raw = r#"[{"task":"open blackboard","app":"chrome.exe","steps":["pressed ctrl+l"],"at":5}]"#;
        let mut list: Vec<Recipe> = serde_json::from_str(raw).unwrap();
        upgrade(&mut list);
        assert_eq!((list[0].version, list[0].wins, list[0].id), (1, 0, 5), "those runs were never checked");
    }

    #[test]
    fn only_a_followed_skill_is_a_use() {
        let mut list = Vec::new();
        learn(&mut list, "email the accountant", "outlook.exe", &s(&["clicked \"New\"", "typed \"hi\"", "clicked \"Send\""]), true, 1);
        learn(&mut list, "check the weather", "", &s(&["clicked \"Weather\""]), true, 2);
        let email = list.iter().find(|r| r.task.contains("email")).unwrap().clone();
        let weather = list.iter().find(|r| r.task.contains("weather")).unwrap().clone();
        let route = s(&["clicked \"New\"", "typed \"hi\"", "clicked \"Send\""]);
        assert!(followed(&email, &route), "the email skill was followed");
        assert!(!followed(&weather, &route), "the weather skill was only offered");
        assert!(!followed(&email, &[]), "a run that did nothing followed nothing");
        credit(&mut list, &[email.id], 9);
        let wins = |id: i64| list.iter().find(|r| r.id == id).map(|r| r.wins);
        assert_eq!((wins(email.id), wins(weather.id)), (Some(2), Some(1)), "only the skill the run followed gains a win");
    }
}

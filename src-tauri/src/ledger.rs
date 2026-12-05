//! What a task has already done, kept on disk, so a task picked up again
//! (after Izuki closed, a crash, a retry, "keep going" from the phone) knows
//! it for itself instead of trusting the AI to remember.
//!
//! Every action that changes something on a page (a click, a drag, an
//! upload) is noted with its task, the page and the control's name. When the
//! same task runs again, a step it already did in an earlier run is refused
//! before it runs, unless the request asks for that many ("add two boxes":
//! one more Add after one, never a third). The AI is also told the record at
//! the start, so it plans from the facts. Every chat lane runs its steps
//! through chat::run_tool, so the Chat tab, voice, the phone, calls, Telegram
//! and missions all share it.

use std::cell::RefCell;

use parking_lot::Mutex;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
struct Done {
    /// The task: its words, normalised, then "#" and its first run (or a pinned name).
    task: String,
    /// The step: its kind, the page and the control by name (never its number).
    step: String,
    /// The run it happened in: one per request.
    run: u64,
    /// When (ms since epoch).
    at: i64,
}

/// A record older than this belongs to a finished task, not one to pick up.
const KEEP_MS: i64 = 48 * 3_600_000;
const KEEP_MAX: usize = 500;
/// A bare "keep going" picks up the last task done within this.
const RECENT_MS: i64 = 3_600_000;

static RECORD: Mutex<Option<Vec<Done>>> = Mutex::new(None);

thread_local! {
    /// The request this thread is working on: (its run, its task).
    static NOW: RefCell<Option<(u64, String)>> = const { RefCell::new(None) };
    /// A task fixed from outside (a mission: its id), whatever is asked.
    static PIN: RefCell<Option<String>> = const { RefCell::new(None) };
}

fn file() -> std::path::PathBuf {
    crate::store::data_dir().join("step-ledger.json")
}

fn now_ms() -> i64 {
    chrono::Utc::now().timestamp_millis()
}

fn with<T>(f: impl FnOnce(&mut Vec<Done>) -> T) -> T {
    let mut guard = RECORD.lock();
    let list = guard.get_or_insert_with(|| {
        // A test never reads or writes the person's own record.
        if cfg!(test) {
            return Vec::new();
        }
        std::fs::read_to_string(file()).ok().and_then(|raw| serde_json::from_str(&raw).ok()).unwrap_or_default()
    });
    f(list)
}

fn save(list: &[Done]) {
    if cfg!(test) {
        return;
    }
    if let Ok(json) = serde_json::to_string(list) {
        // Written whole to a side file, then swapped in: a crash mid-write
        // leaves the old record, never a broken one.
        let tmp = file().with_extension("json.tmp");
        if std::fs::write(&tmp, json).is_ok() {
            let _ = std::fs::rename(&tmp, file());
        }
    }
}

/// The task a request resumes, if it resumes one with a record: "Resume the
/// task Izuki was doing when it closed: …" and "Continue with my last
/// request: …" its latest run, a bare "keep going" the last task done lately.
/// Anything else is a new task, even in the same words: asking again is
/// asking for it again.
const RESUME: [&str; 2] = ["resume the task izuki was doing when it closed:", "continue with my last request:"];

/// The request only picks a task up again: it asks for nothing more by itself.
fn only_resumes(asked: &str) -> bool {
    let low = asked.trim().to_lowercase();
    RESUME.iter().any(|p| low.starts_with(p)) || crate::brain::is_bare_keep_going(asked)
}

fn resumes(asked: &str) -> Option<String> {
    let said = asked.trim();
    let low = said.to_lowercase();
    for prefix in RESUME {
        if low.starts_with(prefix) {
            // The task may span lines; what was already done follows it (chatHistory.ts resumePrompt).
            let rest = &said[prefix.len()..];
            let named = format!("{}#", norm(rest.rsplit_once("\nAlready done before it closed:").map_or(rest, |(task, _)| task)));
            return with(|l| l.iter().rev().find(|d| d.task.starts_with(&named)).map(|d| d.task.clone()));
        }
    }
    if crate::brain::is_bare_keep_going(said) {
        let since = now_ms() - RECENT_MS;
        return with(|l| l.iter().rev().find(|d| d.at >= since).map(|d| d.task.clone()));
    }
    None
}

fn norm(s: &str) -> String {
    s.split_whitespace().collect::<Vec<_>>().join(" ").to_lowercase()
}

/// A request starts: its steps are a run of the task it resumes, or of a new one.
pub fn begin(asked: &str) {
    let run = rand::random::<u64>() | 1;
    let task = PIN.with(|p| p.borrow().clone()).or_else(|| resumes(asked)).unwrap_or_else(|| format!("{}#{run}", norm(asked)));
    NOW.with(|n| *n.borrow_mut() = Some((run, task)));
}

/// While the guard lives, every request on this thread is task `task` (a
/// mission: picked up after a restart, it is the same task).
pub fn pin(task: String) -> Pinned {
    PIN.with(|p| *p.borrow_mut() = Some(task));
    Pinned
}
pub struct Pinned;
impl Drop for Pinned {
    fn drop(&mut self) {
        PIN.with(|p| *p.borrow_mut() = None);
    }
}

/// Task `from` goes on as task `to` (an interrupted mission retried under a
/// new id): its record comes with it.
pub fn carry(from: &str, to: &str) {
    with(|l| {
        let mut moved = false;
        for d in l.iter_mut().filter(|d| d.task == from) {
            d.task = to.to_string();
            moved = true;
        }
        if moved {
            save(l);
        }
    });
}

/// What this task did in earlier runs, in words, for the AI ("" if nothing).
pub fn earlier() -> String {
    let Some((run, task)) = NOW.with(|n| n.borrow().clone()) else { return String::new() };
    let mut seen: Vec<(String, usize)> = Vec::new();
    with(|l| {
        for d in l.iter().filter(|d| d.task == task && d.run != run) {
            match seen.iter_mut().find(|(s, _)| *s == d.step) {
                Some((_, n)) => *n += 1,
                None => seen.push((d.step.clone(), 1)),
            }
        }
    });
    seen.iter().map(|(s, n)| if *n > 1 { format!("{s} (\u{00D7}{n})") } else { s.clone() }).collect::<Vec<_>>().join("; ")
}

/// Before step `step` runs: None to go ahead, or why not. Refused when this
/// task already did it in an earlier run, unless the request asks for more
/// of it than have been done (asked: what this run was asked).
pub fn check(step: &str, asked: &str) -> Option<String> {
    let (run, task) = NOW.with(|n| n.borrow().clone())?;
    let (before, here) = with(|l| {
        let mine = l.iter().filter(|d| d.task == task && d.step == step);
        let before = mine.clone().filter(|d| d.run != run).count();
        (before, mine.filter(|d| d.run == run).count())
    });
    if before == 0 {
        return None;
    }
    // The count is in the task's own words, not "keep going" ("keep" isn't "more").
    // A pinned task's name ("mission <id>") isn't words: its count is in what it asks.
    let own = task.rsplit_once('#').map_or(asked, |(t, _)| t);
    let more = match times_asked(own).or_else(|| times_asked(asked)) {
        Some(n) => before + here < n,
        None => crate::vision::wants_repeat(if only_resumes(asked) { own } else { asked }),
    };
    (!more).then(|| {
        format!(
            "That didn't work: Izuki's record shows this task already did that before it was interrupted ({step}{}). \
             It isn't done again. Read the page ([BROWSE: here]) to see where things stand, and do only what is left — \
             or tell the person it's already done.",
            if before + here > 1 { format!(", {} times", before + here) } else { String::new() }
        )
    })
}

/// Step `step` was done (it ran and didn't fail): noted for this task.
pub fn record(step: &str) {
    let Some((run, task)) = NOW.with(|n| n.borrow().clone()) else { return };
    let at = now_ms();
    with(|l| {
        l.retain(|d| at - d.at < KEEP_MS);
        l.push(Done { task, step: step.to_string(), run, at });
        let n = l.len();
        l.drain(..n.saturating_sub(KEEP_MAX));
        save(l);
    });
}

/// How many times the request asks for ("add two boxes", "3 times",
/// "twice"): Some(n) for two or more, None when it doesn't say. Addresses
/// and their numbers are not counts.
pub fn times_asked(asked: &str) -> Option<usize> {
    const WORDS: [&str; 9] = ["two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
    asked
        .split_whitespace()
        .filter(|w| !w.contains("://") && !w.contains('/') && !w.contains(':'))
        .flat_map(|w| w.split(|c: char| !c.is_alphanumeric()))
        .find_map(|w| {
            let w = w.to_lowercase();
            match w.as_str() {
                "twice" | "double" => Some(2),
                "thrice" | "triple" => Some(3),
                _ => WORDS.iter().position(|n| *n == w).map(|i| i + 2).or_else(|| w.parse::<usize>().ok().filter(|n| (2..=50).contains(n))),
            }
        })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn fresh() {
        *RECORD.lock() = Some(Vec::new());
    }

    /// A task picked up again does only what's left: as many as were asked
    /// for, never one already done when one was asked, whatever the AI writes.
    #[test]
    fn a_resumed_task_never_redoes_what_it_already_did() {
        fresh();
        let order = "Open http://127.0.0.1:5000/shop and add two boxes, then press Next";
        let add = "click | http://127.0.0.1:5000/shop | [button] Add box";
        let next = "click | http://127.0.0.1:5000/shop | [button] Next";
        begin(order);
        assert_eq!(check(add, order), None, "nothing done yet");
        record(add);
        assert_eq!(check(add, order), None, "the second box, in the same run");
        // Izuki closes here, one box added. The resume is a new run of the same task.
        begin("Resume the task Izuki was doing when it closed: Open http://127.0.0.1:5000/shop and add two boxes, then press Next\nAlready done before it closed: …");
        assert!(earlier().contains("[button] Add box"), "the AI is told what was done: {}", earlier());
        assert_eq!(check(add, "keep going"), None, "one more box: two were asked for");
        record(add);
        assert!(check(add, "keep going").is_some_and(|no| no.contains("2 times")), "never a third");
        assert_eq!(check(next, "keep going"), None, "Next hadn't been pressed");
        // A task over several lines is picked up whole.
        let long = "Open http://127.0.0.1:5000/shop\nand press Pay";
        let pay = "click | http://127.0.0.1:5000/shop | [button] Pay";
        begin(long);
        record(pay);
        begin(&format!("Resume the task Izuki was doing when it closed: {long}\nAlready done before it closed: [Done for real: Click: Pay]\nCheck the page first."));
        assert!(check(pay, "keep going").is_some(), "Pay isn't pressed twice");

        // One order, placed before a close, is not placed again on "keep going".
        let buy = "Buy the blue mug on http://shop.example/mug";
        let place = "click | http://shop.example/mug | [button] Place order";
        begin(buy);
        record(place);
        begin("keep going");
        assert!(check(place, "keep going").is_some(), "a bare keep going picks up the last task");
        assert_eq!(check(place, "keep going, buy it again"), None, "unless the person asks for it again");
        // The same words asked afresh are a new order, not a resume.
        begin(buy);
        assert_eq!(check(place, buy), None);

        // A mission is its own task, whatever it's asked: after a restart it is the same one.
        {
            let _pin = pin("mission m-1".into());
            begin("Book the van for Friday");
            record("click | http://vans.example | [button] Book");
        }
        {
            let _pin = pin("mission m-1".into());
            begin("Book the van for Friday");
            assert!(check("click | http://vans.example | [button] Book", "Book the van for Friday").is_some());
        }
        // Retried under a new id after the interruption, it is still the same task.
        carry("mission m-1", "mission m-2");
        let _pin = pin("mission m-2".into());
        begin("Book the van for Friday");
        assert!(earlier().contains("[button] Book"));
        assert!(check("click | http://vans.example | [button] Book", "Book the van for Friday").is_some());
    }

    #[test]
    fn counts_come_from_words_not_addresses() {
        assert_eq!(times_asked("add two boxes"), Some(2));
        assert_eq!(times_asked("press it 3 times"), Some(3));
        assert_eq!(times_asked("click twice"), Some(2));
        assert_eq!(times_asked("Open http://127.0.0.1:5000/ and confirm the pickup"), None);
        assert_eq!(times_asked("at 10:30 book one van"), None);
        assert_eq!(times_asked("add a box"), None);
    }
}

//! What a task has already done, kept on disk, so a task picked up again
//! (after Izuki closed, a crash, a retry, "keep going" from the phone) knows
//! it for itself instead of trusting the AI to remember.
//!
//! Every action that changes something is noted with its task and what it
//! is meant to do (on a page: the page and the control's name; else the
//! file, command or workflow), before it runs ("started": still so after a
//! crash, so its result is unknown), then with what came of it, a short
//! excerpt of what it returned, and how it ended (`Done::outcome`). Steps
//! outside any task (a change allowed on its card later) are kept too, as
//! run 0. When the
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
    /// A pinned task's step (a mission's): a bare "keep going" elsewhere never picks it up.
    #[serde(default)]
    pinned: bool,
    /// When (ms since epoch).
    at: i64,
    /// How it ended:
    /// - "started": still running, or interrupted (a crash, a close) if it stays so;
    /// - "awaiting": waiting for the person's approval (not done);
    /// - "declined": the person said no (not done);
    /// - "done": it ran and said so, but its effect wasn't checked;
    /// - "confirmed": done and verified (the page changed, the file reads back, a proof check passed);
    /// - "unconfirmed": uncertain (it ran, but its effect wasn't seen, or a check failed);
    /// - "failed": it didn't happen.
    ///
    /// Older records were kept only once done, as "confirmed".
    #[serde(default = "confirmed")]
    outcome: String,
    #[serde(default)]
    id: u64,
    /// What it returned, cut short: the actual outcome, in its own words.
    #[serde(default)]
    said: String,
}

fn confirmed() -> String {
    "confirmed".into()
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
    /// This request has read the page since it began.
    static LOOKED: std::cell::Cell<bool> = const { std::cell::Cell::new(false) };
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
        match std::fs::read_to_string(file()) {
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => Vec::new(),
            read => read.ok().and_then(|raw| serde_json::from_str(&raw).ok()).unwrap_or_else(|| {
                // Unreadable is not empty: kept aside, so the next save can't erase what it held.
                let kept = std::fs::copy(file(), file().with_extension("json.bad")).is_ok();
                eprintln!("[ledger] couldn't read the step record (copy kept: {kept}); starting a new one");
                Vec::new()
            }),
        }
    });
    f(list)
}

/// Whether the record reached the disk.
fn save(list: &[Done]) -> bool {
    if cfg!(test) {
        return true;
    }
    // Written whole to a side file, then swapped in: a crash mid-write
    // leaves the old record, never a broken one.
    let tmp = file().with_extension("json.tmp");
    let saved = serde_json::to_string(list).is_ok_and(|json| std::fs::write(&tmp, json).is_ok() && std::fs::rename(&tmp, file()).is_ok());
    if !saved {
        eprintln!("[ledger] couldn't save the step record");
    }
    saved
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
    // Resumed again and again, the prefixes pile up: the task is under all of them.
    let mut rest = said;
    while let Some(p) = RESUME.iter().find(|p| rest.get(..p.len()).is_some_and(|h| h.eq_ignore_ascii_case(p))) {
        rest = rest[p.len()..].trim_start();
    }
    if rest.len() != said.len() {
        // The task may span lines; what was already done follows it (chatHistory.ts resumePrompt).
        let named = format!("{}#", norm(rest.rsplit_once("\nAlready done before it closed:").map_or(rest, |(task, _)| task)));
        return with(|l| l.iter().rev().find(|d| d.task.starts_with(&named)).map(|d| d.task.clone()));
    }
    if crate::brain::is_bare_keep_going(said) {
        let since = now_ms() - RECENT_MS;
        return with(|l| l.iter().rev().find(|d| d.at >= since && d.run != 0 && !d.pinned).map(|d| d.task.clone()));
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
    LOOKED.with(|l| l.set(false));
}

/// What follows on this thread belongs to no task (a change allowed on its
/// card after its request ended): recorded as run 0, never resumed.
pub fn end() {
    NOW.with(|n| *n.borrow_mut() = None);
}

/// The page was read in this request: a step whose result is unknown may
/// now be judged from what it shows.
pub fn looked() {
    LOOKED.with(|l| l.set(true));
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

/// What this task did in earlier runs, in words, for the AI ("" if nothing).
pub fn earlier() -> String {
    let Some((run, task)) = NOW.with(|n| n.borrow().clone()) else { return String::new() };
    // (step, how it went, how many times, what the latest returned)
    let mut seen: Vec<(String, &'static str, usize, String)> = Vec::new();
    with(|l| {
        for d in l.iter().filter(|d| d.task == task && d.run != run) {
            let how = match d.outcome.as_str() {
                "confirmed" => "done and verified",
                "done" => "done, not verified",
                "unconfirmed" => "uncertain: it ran, but its effect wasn't seen",
                "failed" => "tried; it didn't work",
                "awaiting" => "was waiting for the person's approval: not done",
                "declined" => "the person said no: not done",
                _ => "interrupted: started, unknown whether it happened",
            };
            match seen.iter_mut().find(|(s, h, ..)| *s == d.step && *h == how) {
                Some((_, _, n, said)) => (*n, *said) = (*n + 1, d.said.clone()),
                None => seen.push((d.step.clone(), how, 1, d.said.clone())),
            }
        }
    });
    seen.iter()
        .map(|(s, how, n, said)| {
            let times = if *n > 1 { format!(", \u{00D7}{n}") } else { String::new() };
            let got = if said.is_empty() { String::new() } else { format!(": \u{201C}{said}\u{201D}") };
            format!("{s} ({how}{times}{got})")
        })
        .collect::<Vec<_>>()
        .join("; ")
}

/// Before step `step` runs: None to go ahead, or why not. Refused when this
/// task already did it in an earlier run, unless the request asks for more
/// of it than have been done (asked: what this run was asked). `page`: the
/// step acts on a page, so reading the page settles a result unknown.
pub fn check(step: &str, asked: &str, page: bool) -> Option<String> {
    let (run, task) = NOW.with(|n| n.borrow().clone())?;
    // Failed, declined or left waiting: it didn't happen. Done (verified or
    // not) did. Interrupted or uncertain: it may have.
    let (before, unsure, here) = with(|l| {
        let mine = l.iter().filter(|d| d.task == task && d.step == step && !matches!(d.outcome.as_str(), "failed" | "awaiting" | "declined"));
        let earlier = mine.clone().filter(|d| d.run != run);
        let happened = |d: &&Done| matches!(d.outcome.as_str(), "confirmed" | "done");
        (earlier.clone().filter(happened).count(), earlier.filter(|d| !happened(d)).count(), mine.filter(|d| d.run == run).count())
    });
    // Off a page nothing Izuki can read settles it: the person says.
    if unsure > 0 && !(page && LOOKED.with(|l| l.get())) {
        let then = if page {
            "Read the page first ([BROWSE: here]). If it already happened, don't do it again; if it didn't, do it then."
        } else {
            "Don't do it again now: tell the person, and ask whether it happened or should be done again."
        };
        return Some(format!(
            "That didn't work: Izuki's record shows this task started that step before ({step}), \
             but not whether it worked. {then}"
        ));
    }
    // Next, Back and the like move through pages: the page says where things stand.
    if turns_page(control(step)) {
        return None;
    }
    // The count is in the task's own words, not "keep going" ("keep" isn't "more").
    // A pinned task's name ("mission <id>") isn't words: its count is in what it asks.
    let own = task.rsplit_once('#').map_or(asked, |(t, _)| t);
    let more = match times_asked(&about(step, own)).or_else(|| times_asked(&about(step, asked))) {
        // A count asked for holds, in this run too, and a press that may have
        // happened (its result lost in a close) counts toward it: one too few
        // can be asked for again, one too many can't be taken back. Seen live
        // 2026-12-05: "press + twice", cut off after the first, pressed twice more.
        Some(n) => before + unsure + here < n,
        // After a look, an unknown step is judged from the page, not counted.
        None if before == 0 => return None,
        None => repeat_asked(step, if only_resumes(asked) { own } else { asked }),
    };
    (!more).then(|| {
        format!(
            "That didn't work: Izuki's record shows this task already did that before it was interrupted ({step}{}). \
             It isn't done again. {}",
            if before + here > 1 { format!(", {} times", before + here) } else { String::new() },
            if page {
                // Live 2026-12-08: with "or tell the person" on offer, the AI handed the task's next step (Next) back to the person.
                "Read the page ([BROWSE: here]) to see where things stand, then do the rest of the task yourself: the steps after this one. \
                 Only when nothing is left, tell the person it's done."
            } else {
                "Tell the person it's already done; they can ask for it again if they want it twice."
            }
        )
    })
}

/// Step `step` is about to run: noted on disk first, so a crash before it
/// returns leaves "started" (unknown) on the record. Its id is for `finish`;
/// None when the record couldn't be saved (nothing would survive a restart).
pub fn start(step: &str) -> Option<u64> {
    let (run, task) = NOW.with(|n| n.borrow().clone()).unwrap_or_default();
    let at = now_ms();
    let id = rand::random::<u64>() | 1;
    with(|l| -> bool {
        l.retain(|d| at - d.at < KEEP_MS);
        let pinned = PIN.with(|p| p.borrow().is_some());
        l.push(Done { task, step: step.to_string(), run, pinned, at, outcome: "started".into(), id, said: String::new() });
        let n = l.len();
        l.drain(..n.saturating_sub(KEEP_MAX));
        // Not saved: not on the record either, or it would stand for an attempt that never ran.
        save(l) || {
            l.retain(|d| d.id != id);
            false
        }
    })
    .then_some(id)
}

/// How step `id` ended (an outcome `Done::outcome` lists), and what it
/// returned (`said`, kept short). "started" again: it is under way after all
/// (a step that waited for approval and got it).
pub fn finish(id: u64, outcome: &str, said: &str) {
    with(|l| {
        if let Some(d) = l.iter_mut().find(|d| d.id == id) {
            d.outcome = outcome.to_string();
            let one = said.split_whitespace().collect::<Vec<_>>().join(" ");
            d.said = if one.chars().count() > 160 { format!("{}\u{2026}", one.chars().take(159).collect::<String>()) } else { one };
            let _ = save(l);
        }
    });
}

/// A step's control, by name ("Place order" in "click | url | [button] Place order").
/// A control that moves through pages (Next, Back, Load more): pressed as
/// often as the pages need. Not +, Add or Increase: they change an amount,
/// so the count asked for holds.
fn turns_page(name: &str) -> bool {
    let n = name.trim().to_lowercase();
    matches!(n.as_str(), ">" | "<" | "\u{203A}" | "\u{2039}" | "\u{BB}" | "\u{AB}" | "back" | "forward")
        || ["next", "previous", "show more", "load more"].iter().any(|w| n.starts_with(w))
}

fn control(step: &str) -> &str {
    step.rsplit_once(']').map_or(step, |(_, name)| name).trim()
}

/// The parts of `asked` that name step `step`'s control: in "add two boxes,
/// then place the order", the "two" is for Add box, never for Place order.
fn about(step: &str, asked: &str) -> String {
    const SKIP: [&str; 8] = ["and", "the", "press", "enter", "into", "onto", "click", "with"];
    let name = control(step).to_lowercase();
    let names: Vec<&str> = name.split(|c: char| !c.is_alphanumeric()).filter(|w| w.chars().count() >= 3 && !SKIP.contains(w)).collect();
    let low = asked.to_lowercase();
    let parts: Vec<&str> = low
        .split([',', ';', '\n'])
        .flat_map(|c| c.split(". "))
        .flat_map(|c| c.split(" and "))
        .flat_map(|c| c.split(" then "))
        .filter(|c| !c.trim().is_empty())
        .collect();
    // Named, or pointed at in a one-part request ("click it twice").
    let pointed = parts.len() == 1;
    parts
        .into_iter()
        .filter(|c| {
            c.split(|ch: char| !ch.is_alphanumeric())
                .any(|w| (pointed && ["it", "this", "that"].contains(&w)) || names.iter().any(|n| w.starts_with(n) || (w.chars().count() >= 4 && n.starts_with(w))))
                // A control named by a sign ("+"), not a number: the part that shows it.
                || (!name.is_empty() && !name.chars().any(char::is_alphanumeric) && c.contains(name.as_str()))
        })
        .collect::<Vec<_>>()
        .join(". ")
}

/// The request asks for step `step` again: where it names that step ("add
/// more boxes", "press + twice"), or a plain "again" / "repeat" ("buy it again").
pub fn repeat_asked(step: &str, asked: &str) -> bool {
    let named = about(step, asked);
    times_asked(&named).is_some()
        || crate::vision::wants_repeat(&named)
        || asked.to_lowercase().split(|c: char| !c.is_alphanumeric()).any(|w| w == "again" || w == "repeat")
}

/// How many times the request asks for ("add two boxes", "3 times",
/// "twice"): Some(n) for two or more, None when it doesn't say. A number
/// counts only for the action ("3 times") or the thing asked for ("two
/// boxes"): addresses, names ("room 12", "order 3", "labelled 2") and sizes
/// ("two nights", "2 people") are not counts, so they can't allow a repeat.
pub fn times_asked(asked: &str) -> Option<usize> {
    const WORDS: [&str; 9] = ["two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
    const NAMES: [&str; 30] = [
        "room", "rooms", "order", "option", "number", "no", "item", "step", "page", "floor", "seat", "table", "gate", "flight", "line", "row",
        "ticket", "case", "id", "unit", "apartment", "apt", "suite", "level", "platform", "bus", "route", "labelled", "labeled", "named",
    ];
    const SIZES: [&str; 22] = [
        "night", "nights", "day", "days", "hour", "hours", "minute", "minutes", "week", "weeks", "month", "months", "year", "years", "people",
        "persons", "guests", "adults", "children", "kids", "pm", "am",
    ];
    let words: Vec<String> = asked
        .split_whitespace()
        .filter(|w| !w.contains("://") && !w.contains('/') && !w.contains(':'))
        .flat_map(|w| w.split(|c: char| !c.is_alphanumeric()).map(str::to_lowercase).collect::<Vec<_>>())
        .filter(|w| !w.is_empty())
        .collect();
    words.iter().enumerate().find_map(|(i, w)| {
        let n = match w.as_str() {
            "twice" | "double" => return Some(2),
            "thrice" | "triple" => return Some(3),
            _ => WORDS.iter().position(|n| n == w).map(|i| i + 2).or_else(|| w.parse::<usize>().ok().filter(|n| (2..=50).contains(n)))?,
        };
        let next = words.get(i + 1).map(String::as_str);
        if matches!(next, Some("times" | "time" | "x")) {
            return Some(n);
        }
        // A count comes before what it counts ("two boxes"), never after a name ("room 12").
        let named = i > 0 && NAMES.contains(&words[i - 1].as_str());
        (!named && next.is_some_and(|w| !SIZES.contains(&w) && !w.chars().all(|c| c.is_ascii_digit()))).then_some(n)
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    static SERIAL: Mutex<()> = Mutex::new(());

    /// An empty record, this test's alone while the guard lives.
    fn fresh() -> parking_lot::MutexGuard<'static, ()> {
        let one = SERIAL.lock();
        *RECORD.lock() = Some(Vec::new());
        one
    }

    fn record(step: &str) {
        finish(start(step).unwrap(), "confirmed", "");
    }

    /// A page step, as most of these are.
    fn check(step: &str, asked: &str) -> Option<String> {
        super::check(step, asked, true)
    }

    /// A step cut off by a crash is on the record as started: not repeated
    /// until the page is read, then judged from the page. A failed one didn't
    /// happen, and one that changed nothing visible is not counted as sure.
    #[test]
    fn every_step_has_its_outcome_on_the_record() {
        let _one = fresh();
        let buy = "Buy the red kettle on http://shop.example/kettle";
        let place = "click | http://shop.example/kettle | [button] Place order";
        begin(buy);
        let _cut_off = start(place); // Izuki closes before the click returns.
        begin("keep going");
        assert!(earlier().contains("unknown whether it happened"), "{}", earlier());
        let no = check(place, "keep going").expect("not repeated blindly");
        assert!(no.contains("Read the page first"), "{no}");
        looked();
        assert_eq!(check(place, "keep going"), None, "after a look, the page decides");

        let save = "click | http://notes.example | [button] Save";
        begin("Save my note on http://notes.example");
        finish(start(save).unwrap(), "failed", "That didn't work: the button is disabled");
        begin("keep going");
        assert!(earlier().contains("didn't work"));
        assert_eq!(check(save, "keep going"), None, "a failed step can be tried again");

        let like = "click | http://pics.example | [button] Like";
        begin("Like the photo on http://pics.example");
        finish(start(like).unwrap(), "unconfirmed", "Did: click Like (not confirmed: nothing on the page changed)");
        begin("keep going");
        assert!(check(like, "keep going").is_some(), "unsure: look first");
        looked();
        assert_eq!(check(like, "keep going"), None);

        // Off a page (a workflow, a command), reading a page settles nothing:
        // an unknown result is the person's to confirm, and the record keeps
        // what each step returned.
        let send = "workflow Send invoice: to the Acme team";
        begin("Send the Acme invoice with my workflow");
        let _cut = start(send);
        begin("keep going");
        looked();
        let no = super::check(send, "keep going", false).expect("not sent twice blindly");
        assert!(no.contains("ask whether it happened") && !no.contains("BROWSE"), "{no}");
        let run = "run mkdir reports";
        begin("Make a reports folder");
        finish(start(run).unwrap(), "unconfirmed", "  Directory:\n  C:\\work\n reports ");
        begin("keep going");
        assert!(earlier().contains("its effect wasn't seen") && earlier().contains("Directory: C:\\work reports"), "{}", earlier());

        // Done but not verified happened; waiting for approval or turned down didn't.
        let flow = "workflow Post update: the release";
        let pay = "click | http://shop.example | [button] Pay";
        let wipe = "run Remove-Item old.log";
        begin("Post the release update, pay, and clear the old log");
        finish(start(flow).unwrap(), "done", "The \"Post update\" workflow ran. It answered: ok");
        finish(start(pay).unwrap(), "awaiting", "");
        finish(start(wipe).unwrap(), "declined", "The person said no");
        begin("keep going");
        assert!(super::check(flow, "keep going", false).is_some_and(|no| no.contains("already did")), "posted once");
        assert_eq!(check(pay, "keep going"), None, "never paid: its card was still waiting");
        assert_eq!(super::check(wipe, "keep going", false), None, "turned down: nothing happened");
        let told = earlier();
        assert!(told.contains("done, not verified") && told.contains("approval: not done") && told.contains("said no"), "{told}");

        // A change allowed on its card after its request ended: on the record, no task's.
        end();
        let saved = start("save notes.txt").expect("recorded outside a task");
        finish(saved, "confirmed", "Saved notes.txt");
        assert!(with(|l| l.iter().any(|d| d.id == saved && d.run == 0 && d.said == "Saved notes.txt")));
        begin("keep going");
        assert!(!earlier().contains("notes.txt"), "never picked up as a task");
    }

    /// Records kept before outcomes existed were written once done.
    #[test]
    fn an_older_record_reads_as_done() {
        let old: Done = serde_json::from_str(r#"{"task":"t#1","step":"s","run":1,"at":0}"#).unwrap();
        assert_eq!(old.outcome, "confirmed");
    }

    /// A task picked up again does only what's left: as many as were asked
    /// for, never one already done when one was asked, whatever the AI writes.
    #[test]
    fn a_resumed_task_never_redoes_what_it_already_did() {
        let _one = fresh();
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
        // Retried under a new id, it keeps its record's name (missions.rs `record`): the same task.
        let _pin = pin("mission m-1".into());
        begin("Book the van for Friday");
        assert!(earlier().contains("[button] Book"));
        assert!(check("click | http://vans.example | [button] Book", "Book the van for Friday").is_some());
    }

    /// "Add two boxes, then place the order": two boxes, one order, and
    /// Next as often as the pages need, after a restart too.
    #[test]
    fn a_count_belongs_to_the_step_it_names() {
        let _one = fresh();
        let order = "Open http://shop.example and add two boxes, then place the order";
        let add = "click | http://shop.example | [button] Add box";
        let place = "click | http://shop.example | [button] Place order";
        let next = "click | http://shop.example | [button] Next";
        begin(order);
        record(add);
        record(next);
        record(place);
        begin("keep going");
        assert_eq!(check(add, "keep going"), None, "the second box");
        assert!(check(place, "keep going").is_some(), "never a second order");
        assert_eq!(check(next, "keep going"), None, "a wizard's next page");
        assert_eq!(check(place, "place the order again"), None, "unless asked for again");
        assert!(!repeat_asked("[button] Place order", "add two boxes and place the order"));
        assert!(!repeat_asked("[button] Place order", "add it twice and place the order"));
        assert!(repeat_asked("[button] Place order", "click it twice"));
        assert!(repeat_asked("[button] Add box", "add two boxes and place the order"));
    }

    /// "Add one box": Add and + change an amount, so after a restart they
    /// aren't pressed again the way Next is.
    #[test]
    fn an_amount_control_keeps_its_count() {
        let _one = fresh();
        let add = "click | http://shop.example | [button] Add";
        let plus = "click | http://shop.example | [button] +";
        begin("Open http://shop.example and add one box to my cart");
        record(add);
        record(plus);
        begin("keep going");
        assert!(check(add, "keep going").is_some(), "one box stays one");
        assert!(check(plus, "keep going").is_some(), "and + isn't pressed again");
    }

    /// "Press + twice", cut off after the first: the second is still owed.
    #[test]
    fn a_sign_keeps_the_count_asked_for() {
        let _one = fresh();
        let plus = "click | http://shop.example | [button] +";
        begin("Open http://shop.example and press + twice");
        record(plus);
        begin("keep going");
        assert_eq!(check(plus, "keep going"), None, "the second press");
        record(plus);
        assert!(check(plus, "keep going").is_some(), "never a third");
    }

    /// "Press + twice", closed right after the first press (its result lost):
    /// after a look, one more press, never two. And the count holds in one run.
    #[test]
    fn a_press_lost_in_a_close_still_counts() {
        let _one = fresh();
        let plus = "click | http://shop.example | [button] +";
        begin("Open http://shop.example and press the \"+\" button twice, then press Next once.");
        let _cut = start(plus);
        begin("keep going");
        looked();
        assert_eq!(check(plus, "keep going"), None, "the second press");
        record(plus);
        assert!(check(plus, "keep going").is_some(), "never a third, even with the first unknown");

        let more = "click | http://shop.example/b | [button] +";
        begin("Open http://shop.example/b and press + twice");
        record(more);
        assert_eq!(check(more, "press + twice"), None);
        record(more);
        assert!(check(more, "press + twice").is_some(), "twice in one run is twice");
    }

    /// A button labelled "2" pressed once: its label is not a count.
    #[test]
    fn a_number_label_is_not_a_count() {
        let _one = fresh();
        let two = "click | http://shop.example | [button] 2";
        begin("Open http://shop.example and press the button labelled 2 once");
        record(two);
        begin("keep going");
        assert!(check(two, "keep going").is_some());
    }

    #[test]
    fn counts_come_from_words_not_addresses() {
        assert_eq!(times_asked("add two boxes"), Some(2));
        assert_eq!(times_asked("press it 3 times"), Some(3));
        assert_eq!(times_asked("click twice"), Some(2));
        assert_eq!(times_asked("Open http://127.0.0.1:5000/ and confirm the pickup"), None);
        assert_eq!(times_asked("at 10:30 book one van"), None);
        assert_eq!(times_asked("add a box"), None);
        // Names and sizes are not counts: none of these allows a second booking.
        for one in ["Book room 12", "book room 12 for two nights", "cancel order 3", "pick option 4", "book a table for 4 people", "press the button labelled 2"] {
            assert_eq!(times_asked(one), None, "{one}");
        }
        assert_eq!(times_asked("book two rooms"), Some(2));
    }

    /// "Book room 12" done before a close: picking it up never books again.
    #[test]
    fn a_room_number_is_not_permission_to_book_again() {
        let _one = fresh();
        let book = "click | http://hotel.example | [button] Book";
        begin("Open http://hotel.example and book room 12");
        record(book);
        begin("keep going");
        assert!(check(book, "keep going").is_some());
    }

    /// Resumed twice, the task is still the one under both prefixes.
    #[test]
    fn a_resume_of_a_resume_is_the_same_task() {
        let _one = fresh();
        let pay = "click | http://shop.example | [button] Pay";
        begin("Open http://shop.example and pay");
        record(pay);
        let again = "Continue with my last request: Resume the task Izuki was doing when it closed: Open http://shop.example and pay";
        begin(again);
        assert!(check(pay, again).is_some(), "paid once already");
    }

    /// A mission's steps (a pinned task) are never what a chat's "keep going" picks up.
    #[test]
    fn keep_going_never_picks_up_a_mission() {
        let _one = fresh();
        let send = "click | http://mail.example | [button] Send";
        {
            let _pin = pin("mission 7".into());
            begin("send the report");
            record(send);
        }
        begin("keep going");
        assert_eq!(check(send, "keep going"), None, "a new task, not the mission's");
        assert!(!NOW.with(|n| n.borrow().as_ref().is_some_and(|(_, t)| t == "mission 7")));
    }
}

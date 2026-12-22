//! Timers — "Hey Nova, set a timer for 10 minutes", "pasta timer 12
//! minutes", "timer for the laundry, 45 minutes". Each one counts down on
//! the Island; when it's done Izuki chimes and says so out loud. Several can
//! run at once. "How long's left on the pasta?", "pause the timer",
//! "cancel the timer".

use std::time::{Duration, Instant};

use parking_lot::Mutex;
use serde::Serialize;
use tauri::{AppHandle, Emitter};

#[derive(Debug, Clone)]
struct Timer {
    id: u64,
    label: String,
    ends: Instant,
    total: u64,
    /// Paused, with this much left. One list for running and paused, so a
    /// pause, resume or cancel is one step under one lock.
    paused: Option<Duration>,
}

static TIMERS: Mutex<Vec<Timer>> = Mutex::new(Vec::new());

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct Running {
    pub id: u64,
    pub label: String,
    pub left: u64,
    pub total: u64,
}

impl Timer {
    fn running(&self, now: Instant) -> bool {
        self.paused.is_none() && self.ends > now
    }
    fn left(&self, now: Instant) -> u64 {
        let d = self.paused.unwrap_or_else(|| self.ends.saturating_duration_since(now));
        d.as_secs() + u64::from(d.subsec_nanos() > 0)
    }
    fn name(&self) -> &str {
        self.label.trim_end_matches(" timer")
    }
}

/// Paused timers: id, name and seconds left (for the Island).
pub fn paused() -> Vec<(u64, String, u64)> {
    let now = Instant::now();
    TIMERS.lock().iter().filter(|t| t.paused.is_some()).map(|t| (t.id, t.label.clone(), t.left(now))).collect()
}

/// A timer by this name (no name: any), running or paused.
pub fn has(label: &Option<String>) -> bool {
    let now = Instant::now();
    TIMERS.lock().iter().any(|t| (t.running(now) || t.paused.is_some()) && matches(&t.label, label))
}

/// The timers running now, soonest first (for the Island).
pub fn running() -> Vec<Running> {
    let now = Instant::now();
    let mut out: Vec<Running> = TIMERS
        .lock()
        .iter()
        .filter(|t| t.running(now))
        .map(|t| Running { id: t.id, label: t.label.clone(), left: t.left(now), total: t.total })
        .collect();
    out.sort_by_key(|t| t.left);
    out
}

#[derive(Debug, PartialEq)]
pub enum Ask {
    Start { secs: u64, label: String },
    Cancel(Option<String>),
    Left(Option<String>),
    /// "What timers do I have?"
    List,
    Pause(Option<String>),
    Resume(Option<String>),
}

/// What a timer request wants, or None when it isn't one.
pub fn parse(said: &str) -> Option<Ask> {
    let s = said.to_lowercase();
    let s = s.trim().trim_end_matches(['.', '!', '?']);
    let s = s.trim_start_matches("hey nova").trim_start_matches("hey izuki").trim_start_matches([',', ' ']).trim();
    if !s.contains("timer") {
        return None;
    }
    // "Don't cancel the timer" is not a cancel.
    if [" don't ", " dont ", " do not ", " never "].iter().any(|w| format!(" {s} ").contains(w)) {
        return None;
    }
    // "Cancel the 10 minutes timer": an unnamed timer goes by its length.
    let label = label_in(s).or_else(|| duration_in(s).map(pretty));
    if ["pause", "hold"].iter().any(|w| s.starts_with(w)) {
        return Some(Ask::Pause(label));
    }
    if ["resume", "unpause", "continue", "carry on with"].iter().any(|w| s.starts_with(w)) {
        return Some(Ask::Resume(label));
    }
    if ["cancel", "stop", "delete", "remove", "clear", "turn off"].iter().any(|w| s.starts_with(w) || s.contains(&format!(" {w} "))) {
        return Some(Ask::Cancel(label));
    }
    // Whole words only ("set a playlist timer for 10 minutes" starts one),
    // and a duration means it's a new timer.
    let padded = format!(" {s} ");
    let asking = ["which ", "what ", "any ", "show ", "list ", "how many ", "do i "].iter().any(|w| s.starts_with(w));
    if (duration_in(s).is_none() || asking)
        && ["what timer", "which timer", "my timers", "any timer", "list timer", "list my timer", "show my timer", "timers running", "timers do i have"]
            .iter()
            .any(|w| padded.contains(&format!(" {w}")))
    {
        return Some(Ask::List);
    }
    if s.contains("how long") || s.contains("how much time") || s.contains("left on") || s.contains("time left") {
        return Some(Ask::Left(label));
    }
    let secs = duration_in(s)?;
    Some(Ask::Start { secs, label: label_in(s).unwrap_or_else(|| default_label(secs)) })
}

/// "12 minutes", "an hour and a half", "90 seconds", "1h 30m", "half an hour".
fn duration_in(s: &str) -> Option<u64> {
    if s.contains("half an hour") || s.contains("half hour") {
        return Some(30 * 60);
    }
    let words: Vec<&str> = s.split(|c: char| c.is_whitespace() || c == ',').filter(|w| !w.is_empty()).collect();
    let mut total = 0u64;
    let mut found = false;
    for (i, w) in words.iter().enumerate() {
        let next = words.get(i + 1).copied().unwrap_or("");
        let (num, unit_inline) = split_num(w);
        let n: Option<f64> = match num.as_str() {
            "a" | "an" | "one" => Some(1.0),
            "two" => Some(2.0),
            "three" => Some(3.0),
            "five" => Some(5.0),
            "ten" => Some(10.0),
            "fifteen" => Some(15.0),
            "twenty" => Some(20.0),
            "thirty" => Some(30.0),
            "forty" => Some(40.0),
            other => other.parse::<f64>().ok(),
        };
        let Some(n) = n else { continue };
        let unit = if unit_inline.is_empty() { next.to_string() } else { unit_inline };
        let mult = if unit.starts_with("hour") || unit == "h" || unit == "hr" || unit == "hrs" {
            3600.0
        } else if unit.starts_with("min") || unit == "m" {
            60.0
        } else if unit.starts_with("sec") || unit == "s" {
            1.0
        } else {
            continue;
        };
        total += (n * mult) as u64;
        found = true;
        if unit.starts_with("hour") && words.get(i + 2..i + 5).is_some_and(|x| x.join(" ") == "and a half") {
            total += 1800;
        }
    }
    (found && total > 0).then_some(total.min(24 * 3600))
}

/// "12m" → ("12", "m"); "12" → ("12", "").
fn split_num(w: &str) -> (String, String) {
    let i = w.find(|c: char| !(c.is_ascii_digit() || c == '.')).unwrap_or(w.len());
    if i == 0 {
        (w.to_string(), String::new())
    } else {
        (w[..i].to_string(), w[i..].to_string())
    }
}

/// "pasta timer", "timer for the pasta", "laundry timer" → "Pasta"/"Laundry".
fn label_in(s: &str) -> Option<String> {
    const SKIP: &[&str] = &["a", "an", "the", "my", "set", "start", "make", "cancel", "stop", "pause", "resume", "unpause", "continue", "hold", "how", "long", "is", "left", "on", "for", "of", "please", "new", "another", "minute", "minutes", "hour", "hours", "second", "seconds", "and", "half"];
    let clean = |w: &str| -> Option<String> {
        let w = w.trim_matches(|c: char| !c.is_alphabetic());
        (w.len() > 2 && !SKIP.contains(&w) && w.parse::<f64>().is_err() && !w.chars().next().is_some_and(|c| c.is_ascii_digit()))
            .then(|| capital(w))
    };
    let words: Vec<&str> = s.split_whitespace().collect();
    // "a timer for 2 minutes called tea"
    if let Some(i) = words.iter().position(|w| ["called", "named", "labeled", "labelled"].contains(w)) {
        if let Some(l) = words.get(i + 1).and_then(|w| clean(w)) {
            return Some(l);
        }
    }
    let at = words.iter().position(|w| w.starts_with("timer"))?;
    // "pasta timer"
    if at > 0 {
        if let Some(l) = clean(words[at - 1]) {
            return Some(l);
        }
    }
    // "timer for the pasta (for 12 minutes)"
    let mut i = at + 1;
    while i < words.len() {
        if ["for", "the", "my"].contains(&words[i]) {
            i += 1;
            continue;
        }
        return clean(words[i]);
    }
    None
}

fn default_label(secs: u64) -> String {
    format!("{} timer", pretty(secs))
}

/// 750 → "12 minutes 30 seconds"; 3600 → "1 hour".
pub fn pretty(secs: u64) -> String {
    let (h, m, s) = (secs / 3600, (secs % 3600) / 60, secs % 60);
    let part = |n: u64, w: &str| format!("{n} {w}{}", if n == 1 { "" } else { "s" });
    let mut parts = Vec::new();
    if h > 0 {
        parts.push(part(h, "hour"));
    }
    if m > 0 {
        parts.push(part(m, "minute"));
    }
    if s > 0 && h == 0 {
        parts.push(part(s, "second"));
    }
    if parts.is_empty() { "0 seconds".into() } else { parts.join(" ") }
}

/// No timer by that name: say which ones are running instead of "none".
fn missing(t: &[Timer], label: &Option<String>) -> String {
    let now = Instant::now();
    let names: Vec<String> = t.iter().filter(|x| x.running(now)).map(|x| capital(x.name())).collect();
    match label {
        Some(l) if !names.is_empty() => format!("There's no {l} timer. Running now: {}.", names.join(", ")),
        _ => "There's no timer running.".into(),
    }
}

/// A timer's name fits what was said, as whole words (no name: any timer);
/// "1 minute" isn't the "11 minutes timer".
fn matches(timer: &str, label: &Option<String>) -> bool {
    label.as_ref().map_or(true, |l| format!(" {} ", timer.to_lowercase()).contains(&format!(" {} ", l.to_lowercase())))
}

/// The running (soonest first) or paused timer meant.
fn pick(t: &[Timer], label: &Option<String>, paused: bool) -> Option<usize> {
    let now = Instant::now();
    (0..t.len())
        .filter(|&i| matches(&t[i].label, label) && if paused { t[i].paused.is_some() } else { t[i].running(now) })
        .min_by_key(|&i| t[i].left(now))
}

/// Ring when it's due, unless it was paused, cancelled or moved on by a resume
/// (a resume starts its own wait; this one then finds the end still ahead).
fn ring_after(app: &AppHandle, id: u64, wait: Duration) {
    let app = app.clone();
    std::thread::spawn(move || {
        std::thread::sleep(wait);
        let done = {
            let mut t = TIMERS.lock();
            let now = Instant::now() + Duration::from_millis(50);
            let due = t.iter().position(|x| x.id == id && x.paused.is_none() && x.ends <= now);
            due.map(|i| t.remove(i))
        };
        if let Some(x) = done {
            let l = x.label;
            let text = if l.ends_with(" timer") { format!("⏰ Your {l} is done!") } else { format!("⏰ {l} — time's up!") };
            let _ = app.emit(crate::buddy::EVENT, crate::buddy::Say { text, urgent: true });
        }
    });
}

/// An Island button, on exactly the timer it shows: "pause", "resume" or "cancel".
pub fn act_on(app: &AppHandle, verb: &str, id: u64) -> String {
    let mut t = TIMERS.lock();
    let Some(i) = t.iter().position(|x| x.id == id) else { return "That timer has already finished.".into() };
    match verb {
        "pause" => pause_at(&mut t, i),
        "resume" => resume_at(app, &mut t, i),
        _ => format!("Cancelled the {} timer.", t.remove(i).name()),
    }
}

fn pause_at(t: &mut [Timer], i: usize) -> String {
    let now = Instant::now();
    if !t[i].running(now) {
        return format!("The {} timer is already paused.", t[i].name());
    }
    t[i].paused = Some(t[i].ends.saturating_duration_since(now));
    format!("Paused the {} timer with {} left. Say \"resume my timer\" to carry on.", t[i].name(), pretty(t[i].left(now)))
}

fn resume_at(app: &AppHandle, t: &mut [Timer], i: usize) -> String {
    let Some(left) = t[i].paused.take() else { return format!("The {} timer is already running.", t[i].name()) };
    t[i].ends = Instant::now() + left;
    ring_after(app, t[i].id, left);
    format!("Resumed the {} timer: {} left.", t[i].name(), pretty(t[i].left(Instant::now())))
}

pub fn run(app: &AppHandle, ask: Ask) -> String {
    let mut t = TIMERS.lock();
    match ask {
        Ask::Start { secs, label } => {
            let id = rand::random::<u32>() as u64;
            t.push(Timer { id, label: label.clone(), ends: Instant::now() + Duration::from_secs(secs), total: secs, paused: None });
            ring_after(app, id, Duration::from_secs(secs));
            if label.ends_with(" timer") {
                format!("{} — starting now.", capital(&label))
            } else {
                format!("{label} timer set for {}.", pretty(secs))
            }
        }
        Ask::Cancel(label) => match pick(&t, &label, false).or_else(|| pick(&t, &label, true)) {
            Some(i) => format!("Cancelled the {} timer.", t.remove(i).name()),
            None => missing(&t, &label),
        },
        Ask::Pause(label) => match pick(&t, &label, false) {
            Some(i) => pause_at(&mut t, i),
            None => missing(&t, &label),
        },
        Ask::Resume(label) => match pick(&t, &label, true) {
            Some(i) => resume_at(app, &mut t, i),
            None => "There's no paused timer.".into(),
        },
        Ask::List => {
            let now = Instant::now();
            let mut all: Vec<&Timer> = t.iter().filter(|x| x.running(now) || x.paused.is_some()).collect();
            if all.is_empty() {
                return "There's no timer running.".into();
            }
            all.sort_by_key(|x| (x.paused.is_some(), x.left(now)));
            all.iter()
                .map(|x| match x.paused {
                    None => format!("⏲️ {}: {} left", capital(x.name()), pretty(x.left(now))),
                    Some(_) => format!("⏸️ {}: {} left, paused", capital(x.name()), pretty(x.left(now))),
                })
                .collect::<Vec<_>>()
                .join("\n")
        }
        Ask::Left(label) => match pick(&t, &label, false).or_else(|| pick(&t, &label, true)) {
            Some(i) => format!("{} left on the {}.", pretty(t[i].left(Instant::now())), t[i].name()),
            None => missing(&t, &label),
        },
    }
}

fn capital(s: &str) -> String {
    let mut c = s.chars();
    c.next().map(|f| f.to_uppercase().collect::<String>() + c.as_str()).unwrap_or_default()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn understands_timer_requests() {
        assert_eq!(parse("Hey Nova, set a timer for 10 minutes"), Some(Ask::Start { secs: 600, label: "10 minutes timer".into() }));
        assert_eq!(parse("pasta timer 12 minutes"), Some(Ask::Start { secs: 720, label: "Pasta".into() }));
        assert_eq!(parse("set a timer for the laundry for 45 minutes"), Some(Ask::Start { secs: 2700, label: "Laundry".into() }));
        assert_eq!(parse("timer for an hour and a half"), Some(Ask::Start { secs: 5400, label: "1 hour 30 minutes timer".into() }));
        assert_eq!(parse("set a 90 second timer"), Some(Ask::Start { secs: 90, label: "1 minute 30 seconds timer".into() }));
        assert_eq!(parse("timer half an hour"), Some(Ask::Start { secs: 1800, label: "30 minutes timer".into() }));
        assert_eq!(parse("cancel the pasta timer"), Some(Ask::Cancel(Some("Pasta".into()))));
        assert_eq!(parse("set a timer for 2 minutes called tea"), Some(Ask::Start { secs: 120, label: "Tea".into() }));
        assert_eq!(parse("stop the tea timer"), Some(Ask::Cancel(Some("Tea".into()))));
        assert_eq!(parse("which timers are set for 10 minutes"), Some(Ask::List));
        assert_eq!(parse("pause my timer"), Some(Ask::Pause(None)));
        assert_eq!(parse("pause the tea timer"), Some(Ask::Pause(Some("Tea".into()))));
        assert_eq!(parse("resume the timer"), Some(Ask::Resume(None)));
        assert_eq!(parse("don't cancel the timer"), None);
        assert_eq!(parse("cancel the 10 minutes timer"), Some(Ask::Cancel(Some("10 minutes".into()))));
        assert!(matches("10 minutes timer", &Some("10 minutes".into())) && !matches("11 minutes timer", &Some("1 minute".into())));
        assert_eq!(parse("please do not stop my timer"), None);
        assert_eq!(parse("set a timer for 2 minutes called éclair"), Some(Ask::Start { secs: 120, label: "Éclair".into() }));
        assert_eq!(parse("how long is left on the timer"), Some(Ask::Left(None)));
        assert_eq!(parse("what timers do i have"), Some(Ask::List));
        assert_eq!(parse("any timers running?"), Some(Ask::List));
        assert_eq!(parse("set a playlist timer for 10 minutes"), Some(Ask::Start { secs: 600, label: "Playlist".into() }));
        assert_eq!(parse("open notepad"), None);
        assert_eq!(parse("what is a timer in electronics"), None);
        assert_eq!(pretty(750), "12 minutes 30 seconds");
    }
}

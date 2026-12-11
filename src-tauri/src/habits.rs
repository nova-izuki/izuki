//! Habits: Izuki notices a request made most days at about the same time and
//! offers, once, to do it by itself ("You ask me to check my email most days
//! around 8 AM. Want me to do that every day at 8 AM?"). It only offers. A
//! "yes" asks for the routine in words (offers.rs), which routines.rs shows
//! back and keeps off until it's turned on, so nothing runs unasked.
//!
//! Kept on this PC only, while "Learn from me" is on: the words of short requests and when they were
//! made, for three weeks, in `habits.json` in Izuki's data folder.

use std::path::PathBuf;
use std::time::Duration;

use chrono::{Local, TimeZone, Timelike};
use parking_lot::Mutex;
use serde::{Deserialize, Serialize};
use tauri::AppHandle;

const KEEP_MS: i64 = 21 * 24 * 3600 * 1000;
/// The same request on this many different days, at about the same hour.
const DAYS: usize = 3;
/// "About the same hour": the earliest and latest are at most this far apart.
const SPREAD_HOURS: u32 = 2;

#[derive(Serialize, Deserialize, Default)]
#[serde(default)]
struct Log {
    /// (the request in plain words, when in ms).
    seen: Vec<(String, i64)>,
    /// Requests already offered as a routine, as fingerprints (not the
    /// words, which are kept three weeks only): never offered twice.
    offered: Vec<String>,
}

static LOCK: Mutex<()> = Mutex::new(());

fn path() -> PathBuf {
    crate::store::data_dir().join("habits.json")
}

fn read() -> Log {
    let mut log: Log = std::fs::read_to_string(path()).ok().and_then(|s| serde_json::from_str(&s).ok()).unwrap_or_default();
    forget_words(&mut log.offered);
    log
}

/// Offers kept in words by 1.0.237 become fingerprints.
fn forget_words(offered: &mut [String]) {
    for o in offered {
        if !(o.len() == 64 && o.chars().all(|c| c.is_ascii_hexdigit())) {
            *o = mark(o);
        }
    }
}

fn mark(key: &str) -> String {
    use sha2::{Digest, Sha256};
    format!("{:x}", Sha256::digest(key.as_bytes()))
}

/// Settings → "Learn from me" (habits and how you write).
pub fn learning() -> bool {
    crate::state::try_store().is_some_and(|s| s.settings().learn_from_me)
}

fn write(log: &Log) {
    if let Ok(s) = serde_json::to_string(log) {
        let _ = std::fs::write(path(), s);
    }
}

/// The request in plain words, or None when it isn't one to learn from:
/// a yes or no, a stop, something already timed ("every day at…"), or too
/// short or long to be a repeatable ask.
fn plain(said: &str) -> Option<String> {
    if crate::offers::is_yes(said) || crate::offers::is_no(said) || crate::routines::scheduled(said) {
        return None;
    }
    let mut s = said.to_lowercase().replace(|c: char| !c.is_alphanumeric() && c != '\'' && c != ' ', " ");
    s = s.split_whitespace().collect::<Vec<_>>().join(" ");
    for lead in ["hey izuki ", "hi izuki ", "izuki ", "hey nova ", "nova ", "please ", "can you ", "could you ", "would you ", "will you "] {
        while let Some(rest) = s.strip_prefix(lead) {
            s = rest.to_string();
        }
    }
    for tail in [" please", " for me", " now"] {
        while let Some(rest) = s.strip_suffix(tail) {
            s = rest.to_string();
        }
    }
    let words = s.split_whitespace().count();
    let control = ["stop", "cancel", "pause", "never mind", "nevermind", "thanks", "thank you"].iter().any(|w| s == *w || s.starts_with(&format!("{w} ")));
    ((2..=12).contains(&words) && !control && !s.contains("every ")).then_some(s)
}

/// The hour a request is usually made, if it's a habit by `now`: made on
/// [`DAYS`] different days in the last two weeks, within [`SPREAD_HOURS`],
/// and today's at that time too.
fn habit_hour<Tz: TimeZone>(seen: &[(String, i64)], key: &str, now: chrono::DateTime<Tz>) -> Option<u32> {
    let tz = now.timezone();
    let since = now.timestamp_millis() - 14 * 24 * 3600 * 1000;
    let mut days: Vec<(chrono::NaiveDate, u32)> = Vec::new();
    for (k, at) in seen.iter().filter(|(k, at)| k == key && *at >= since) {
        let _ = k;
        let t = tz.timestamp_millis_opt(*at).single()?;
        if !days.iter().any(|(d, _)| *d == t.date_naive()) {
            days.push((t.date_naive(), t.hour()));
        }
    }
    if days.len() < DAYS {
        return None;
    }
    // Hours on a clock face, so 11 PM and midnight are an hour apart.
    let hours: Vec<u32> = days.iter().map(|(_, h)| *h).collect();
    let (start, spread) = hours.iter().map(|&s| (s, hours.iter().map(|&h| (h + 24 - s) % 24).max().unwrap_or(0))).min_by_key(|&(_, spread)| spread)?;
    let mut from_start: Vec<u32> = hours.iter().map(|&h| (h + 24 - start) % 24).collect();
    from_start.sort_unstable();
    let typical = (start + from_start[from_start.len() / 2]) % 24;
    let apart = |a: u32, b: u32| a.abs_diff(b).min(24 - a.abs_diff(b));
    (spread <= SPREAD_HOURS && apart(now.hour(), typical) <= SPREAD_HOURS).then_some(typical)
}

fn clock(hour: u32) -> String {
    match hour {
        0 => "12 AM".into(),
        12 => "12 PM".into(),
        h if h < 12 => format!("{h} AM"),
        h => format!("{} PM", h - 12),
    }
}

/// Note a request the person just made; offer it as a routine, once, when it
/// has become a habit. The offer waits a little so it never lands in the
/// middle of the answer (buddy.rs also holds it while Izuki is busy).
pub fn note(app: &AppHandle, said: &str) {
    if !learning() {
        return;
    }
    let Some(key) = plain(said) else { return };
    let now = Local::now();
    let hour = {
        let _g = LOCK.lock();
        let mut log = read();
        log.seen.push((key.clone(), now.timestamp_millis()));
        let oldest = now.timestamp_millis() - KEEP_MS;
        log.seen.retain(|(_, at)| *at >= oldest);
        let extra = log.seen.len().saturating_sub(600);
        log.seen.drain(..extra);
        let hour = if log.offered.contains(&mark(&key)) { None } else { habit_hour(&log.seen, &key, now) };
        write(&log);
        hour
    };
    let Some(hour) = hour else { return };
    let app = app.clone();
    std::thread::spawn(move || {
        std::thread::sleep(Duration::from_secs(30));
        // Turned off meanwhile, or not a moment for a question (it would be
        // kept for later without the yes it needs): asked another day.
        if !learning() || crate::buddy::would_wait() {
            return;
        }
        let at = clock(hour);
        let text = format!("You ask me to {key} most days around {at}. Want me to do that by myself every day at {at}?");
        if crate::buddy::say(&app, &format!("habit-{key}"), &text, crate::buddy::Level::Chat) {
            crate::offers::make(&format!("every day at {at} {key}"));
            let _g = LOCK.lock();
            let mut log = read();
            let marked = mark(&key);
            if !log.offered.contains(&marked) {
                log.offered.push(marked);
            }
            write(&log);
        }
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    use chrono::FixedOffset;

    fn at(day: u32, hour: u32) -> chrono::DateTime<FixedOffset> {
        FixedOffset::east_opt(0).unwrap().with_ymd_and_hms(2026, 12, day, hour, 10, 0).unwrap()
    }

    #[test]
    fn plain_words_only_for_repeatable_asks() {
        assert_eq!(plain("Hey Izuki, can you check my email please?").as_deref(), Some("check my email"));
        assert_eq!(plain("open spotify for me").as_deref(), Some("open spotify"));
        assert_eq!(plain("yes"), None);
        assert_eq!(plain("stop"), None);
        assert_eq!(plain("hi"), None, "one word is no habit");
        assert_eq!(plain("every weekday at 8 check my email"), None, "already a routine");
    }

    #[test]
    fn three_days_at_the_same_hour_is_a_habit() {
        let k = "check my email";
        let seen: Vec<(String, i64)> = [at(1, 8), at(2, 9), at(3, 8)].iter().map(|t| (k.to_string(), t.timestamp_millis())).collect();
        assert_eq!(habit_hour(&seen, k, at(3, 8)), Some(8));
        assert_eq!(habit_hour(&seen, k, at(3, 17)), None, "offered near its usual time only");
        assert_eq!(habit_hour(&seen[..2], k, at(2, 9)), None, "two days isn't a habit");
        let same_day: Vec<_> = [at(3, 8), at(3, 9), at(3, 10)].iter().map(|t| (k.to_string(), t.timestamp_millis())).collect();
        assert_eq!(habit_hour(&same_day, k, at(3, 10)), None, "three times in one day isn't a daily habit");
        let scattered: Vec<_> = [at(1, 8), at(2, 14), at(3, 21)].iter().map(|t| (k.to_string(), t.timestamp_millis())).collect();
        assert_eq!(habit_hour(&scattered, k, at(3, 21)), None, "no usual hour");
        let old: Vec<_> = [at(1, 8), at(2, 8)].iter().map(|t| (k.to_string(), t.timestamp_millis())).chain([(k.to_string(), at(28, 8).timestamp_millis())]).collect();
        assert_eq!(habit_hour(&old, k, at(28, 8)), None, "older than two weeks doesn't count");
        let late: Vec<_> = [at(1, 23), at(3, 0), at(4, 0)].iter().map(|t| (k.to_string(), t.timestamp_millis())).collect();
        assert_eq!(habit_hour(&late, k, at(4, 0)), Some(0), "11 PM and midnight are an hour apart");
        assert_eq!(habit_hour(&late, k, at(4, 23)), Some(0));
    }

    #[test]
    fn offers_are_kept_as_fingerprints_not_words() {
        let mut offered = vec!["check my email".to_string(), mark("open spotify")];
        forget_words(&mut offered);
        assert_eq!(offered, vec![mark("check my email"), mark("open spotify")]);
        assert!(!offered.iter().any(|o| o.contains("email")));
    }

    #[test]
    fn the_offer_reads_as_a_routine() {
        assert_eq!(clock(8), "8 AM");
        assert_eq!(clock(0), "12 AM");
        assert_eq!(clock(13), "1 PM");
        assert!(crate::routines::scheduled(&format!("every day at {} {}", clock(8), "check my email")), "a yes must make a routine");
    }
}

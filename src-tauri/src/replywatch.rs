//! Waiting for a reply. After Izuki sends an email for you (always with your
//! yes), it keeps an eye out for the answer: every ten minutes it searches
//! your linked Gmail accounts for mail from that person since the send, and
//! when one arrives you get a heads-up (on the PC and the phone, the way
//! you set heads-ups). It stops after two weeks, or once they've answered.
//! No answer after three days: one nudge, with the words that get a
//! follow-up drafted (which, like any email, waits for your yes).
//!
//! Read-only: it never answers anyone by itself. "Any replies?" / "who
//! hasn't replied?" read the list straight off this PC (instant.rs).
//! Saved in %APPDATA%\Izuki\replies.json.

use std::time::{Duration, Instant};

use parking_lot::Mutex;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use tauri::AppHandle;

const EVERY: Duration = Duration::from_secs(10 * 60);
const GIVE_UP_MS: i64 = 14 * 24 * 3600 * 1000;
const KEEP: usize = 30;
const NUDGE_MS: i64 = 3 * 24 * 3600 * 1000;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Waiting {
    /// Their address, alone ("maya@example.com").
    pub to: String,
    pub subject: String,
    /// Unix ms.
    pub sent_at: i64,
    #[serde(default)]
    pub replied_at: Option<i64>,
    /// Who answered. What they wrote is shown once in the heads-up and never
    /// kept, so it can't reach the AI through "any replies?".
    #[serde(default)]
    pub who: String,
    /// Told once that they haven't answered.
    #[serde(default)]
    pub nudged: bool,
}

static LOCK: Mutex<()> = Mutex::new(());
static LAST: Mutex<Option<Instant>> = Mutex::new(None);

fn file() -> std::path::PathBuf {
    crate::store::data_dir().join("replies.json")
}

fn read() -> Vec<Waiting> {
    std::fs::read_to_string(file()).ok().and_then(|s| serde_json::from_str(&s).ok()).unwrap_or_default()
}

/// Whole or not at all, like missions.json.
fn write(all: &[Waiting]) {
    let path = file();
    let tmp = path.with_extension("json.tmp");
    let saved = serde_json::to_string_pretty(all)
        .map_err(std::io::Error::other)
        .and_then(|s| std::fs::write(&tmp, s))
        .and_then(|_| std::fs::rename(&tmp, &path));
    if let Err(e) = saved {
        eprintln!("[replies] couldn't save the list: {e}");
        let _ = std::fs::remove_file(&tmp);
    }
}

fn now() -> i64 {
    chrono::Utc::now().timestamp_millis()
}

/// The plain address in "Maya <maya@x.com>", only when it really is one —
/// it goes into a Gmail search, so nothing else may ride along.
pub fn address(s: &str) -> Option<String> {
    let s = s.trim();
    let inner = match (s.rfind('<'), s.rfind('>')) {
        (Some(a), Some(b)) if a < b => &s[a + 1..b],
        _ => s,
    };
    let a = inner.trim().trim_end_matches(['.', ',', ';', ':', '!', '?']).to_ascii_lowercase();
    let mut parts = a.split('@');
    let (user, host) = (parts.next()?, parts.next()?);
    let fine = parts.next().is_none()
        && !user.is_empty()
        && host.contains('.')
        && !host.starts_with('.')
        && !host.ends_with('.')
        && a.chars().all(|c| c.is_ascii_alphanumeric() || "._%+-@".contains(c));
    fine.then_some(a)
}

/// The watch an email Izuki just sent starts, or `None` for anything else.
/// shortcut: only the main recipient is watched, not Cc or extra ones, and a sent
/// draft (GMAIL_SEND_DRAFT) names no recipient so it isn't watched; add them if people ask.
pub fn watch_for(tool: &str, args: &Value, at: i64) -> Option<Waiting> {
    if !["GMAIL_SEND_EMAIL", "GMAIL_REPLY_TO_THREAD"].contains(&tool) {
        return None;
    }
    let to = ["recipient_email", "to"].iter().find_map(|k| args[*k].as_str()).and_then(address)?;
    let subject = args["subject"].as_str().unwrap_or("").trim().chars().take(120).collect();
    Some(Waiting { to, subject, sent_at: at, replied_at: None, who: String::new(), nudged: false })
}

/// Remember an email Izuki really sent, to watch for the answer.
pub fn sent(tool: &str, args: &Value) {
    let Some(w) = watch_for(tool, args, now()) else { return };
    let _g = LOCK.lock();
    let mut all = read();
    all.insert(0, w);
    all.truncate(KEEP);
    write(&all);
}

/// The Gmail search for their answer: mail from them since the send.
pub fn query(w: &Waiting) -> String {
    format!("from:{} after:{}", w.to, w.sent_at / 1000)
}

fn open(w: &Waiting, at: i64) -> bool {
    w.replied_at.is_none() && at - w.sent_at < GIVE_UP_MS
}

/// Three days and no answer (checked just now): the one nudge, as (title, body).
/// The words it offers name the address, so the draft's address check sees it typed.
pub fn nudge(w: &Waiting, at: i64) -> Option<(String, String)> {
    if w.nudged || !open(w, at) || at - w.sent_at < NUDGE_MS {
        return None;
    }
    let days = (at - w.sent_at) / (24 * 3600 * 1000);
    let (what, about) = if w.subject.is_empty() { ("your email".to_string(), String::new()) } else { (format!("“{}”", w.subject), format!(" about {}", w.subject)) };
    Some((format!("⏳ No reply from {} yet", w.to),
        format!("{} hasn't answered {what} in {days} days. Say “email {} a follow-up{about}” and I'll draft one for you to check.", w.to, w.to)))
}

/// From the heads-up loop: look for answers, at most every ten minutes. The
/// same switch as the inbox heads-up: email heads-ups off, no looking.
pub fn tick(app: &AppHandle) {
    if !crate::composio::configured() || !crate::state::store().settings().heads_up_email {
        return;
    }
    {
        let mut last = LAST.lock();
        if last.is_some_and(|t| t.elapsed() < EVERY) {
            return;
        }
        *last = Some(Instant::now());
    }
    let at = now();
    let pending: Vec<Waiting> = {
        let _g = LOCK.lock();
        read().into_iter().filter(|w| open(w, at)).collect()
    };
    let mut told: Vec<String> = Vec::new();
    for w in pending {
        let found = match crate::mail::search(&query(&w), 3, None) {
            Ok(f) => f,
            Err(e) => {
                eprintln!("[replies] couldn't check: {e}");
                return;
            }
        };
        // The first answer, never one of your own sent copies.
        let Some(m) = found.mails.iter().filter(|m| !m.labels.iter().any(|l| l == "SENT")).min_by_key(|m| m.at) else {
            if let Some((title, body)) = nudge(&w, at) {
                let _g = LOCK.lock();
                let mut all = read();
                if let Some(x) = all.iter_mut().find(|x| x.to == w.to && x.sent_at == w.sent_at) {
                    x.nudged = true;
                }
                write(&all);
                crate::headsup::deliver(app, &title, &body);
            }
            continue;
        };
        let who = if m.from.trim().is_empty() { w.to.clone() } else { m.from.clone() };
        {
            let _g = LOCK.lock();
            let mut all = read();
            if let Some(x) = all.iter_mut().find(|x| x.to == w.to && x.sent_at == w.sent_at) {
                x.replied_at = Some(m.at.unwrap_or(at));
                x.who = who.clone();
            }
            write(&all);
        }
        // Two emails to the same person, one answer: told once.
        if told.contains(&m.id) {
            continue;
        }
        told.push(m.id.clone());
        let about = if w.subject.is_empty() { String::new() } else { format!(" to “{}”", w.subject) };
        // The name is in the body too: Telegram and Discord get only the body.
        crate::headsup::deliver(app, &format!("📬 {who} replied"), &format!("{who} answered{about}: {}", m.snippet.chars().take(200).collect::<String>()));
    }
}

/// "Any replies?" — what's still waiting, and who answered lately.
pub fn spoken() -> String {
    line(&read(), now())
}

fn named(w: &Waiting) -> String {
    if w.subject.is_empty() { w.to.clone() } else { format!("{} (“{}”)", w.to, w.subject) }
}

/// The morning brief's line: who you're still waiting on, if anyone.
pub fn brief_line() -> Option<String> {
    brief_of(&read(), now())
}

fn brief_of(all: &[Waiting], at: i64) -> Option<String> {
    let left: Vec<&Waiting> = all.iter().filter(|w| open(w, at)).collect();
    let more = if left.len() > 4 { format!(", and {} more", left.len() - 4) } else { String::new() };
    (!left.is_empty()).then(|| format!("📬 Still waiting for a reply from {}{more}.", left.iter().take(4).map(|w| named(w)).collect::<Vec<_>>().join(", ")))
}

fn line(all: &[Waiting], at: i64) -> String {
    let waiting: Vec<String> = all.iter().filter(|w| open(w, at)).take(5).map(named).collect();
    let answered: Vec<String> = all.iter().filter(|w| w.replied_at.is_some_and(|r| at - r < 7 * 24 * 3600 * 1000)).take(3)
        .map(|w| { let who = if w.who.is_empty() { &w.to } else { &w.who }; if w.subject.is_empty() { who.clone() } else { format!("{who} (“{}”)", w.subject) } }).collect();
    if waiting.is_empty() && answered.is_empty() {
        return "You're not waiting on any replies. When I send an email for you, I'll watch for the answer and tell you when it comes.".into();
    }
    let mut out = Vec::new();
    if !answered.is_empty() {
        out.push(format!("Replied: {}.", answered.join("; ")));
    }
    out.push(if waiting.is_empty() { "Nobody else to wait for.".into() } else { format!("Still waiting on {}.", waiting.join(", ")) });
    out.join(" ")
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn only_a_real_address_is_watched() {
        assert_eq!(address("Maya Lee <Maya.Lee@Example.com>").as_deref(), Some("maya.lee@example.com"));
        assert_eq!(address("bob@shop.co.uk").as_deref(), Some("bob@shop.co.uk"));
        assert_eq!(address("maya@example.com.").as_deref(), Some("maya@example.com"), "a full stop after it");
        for bad in ["", "maya", "maya@", "@x.com", "a@b", "a@b.com OR from:me", "a@b.com\"", "a@@b.com", "a@b.com)"] {
            assert_eq!(address(bad), None, "{bad}");
        }
    }

    #[test]
    fn a_sent_email_starts_a_watch() {
        let w = watch_for("GMAIL_SEND_EMAIL", &json!({ "recipient_email": "maya@example.com", "subject": "Table for 12", "body": "Hi" }), 1_700_000_000_000).unwrap();
        assert_eq!(query(&w), "from:maya@example.com after:1700000000");
        assert!(watch_for("GMAIL_REPLY_TO_THREAD", &json!({ "recipient_email": "maya@example.com", "thread_id": "t1" }), 0).is_some());
        assert!(watch_for("GMAIL_CREATE_EMAIL_DRAFT", &json!({ "recipient_email": "maya@example.com" }), 0).is_none());
        assert!(watch_for("SLACK_SEND_MESSAGE", &json!({ "channel": "x" }), 0).is_none());
        assert!(watch_for("GMAIL_SEND_EMAIL", &json!({ "recipient_email": "not an address" }), 0).is_none());
    }

    #[test]
    fn the_list_says_who_answered_and_who_hasnt() {
        let day = 24 * 3600 * 1000;
        let now = 30 * day;
        let w = |to: &str, sent: i64, replied: Option<i64>| Waiting { to: to.into(), subject: "Quote".into(), sent_at: sent, replied_at: replied, who: if replied.is_some() { "Bob".into() } else { String::new() }, nudged: false };
        assert!(line(&[], now).starts_with("You're not waiting"));
        let s = line(&[w("a@x.com", now - day, None), w("b@x.com", now - 2 * day, Some(now - day)), w("old@x.com", now - 20 * day, None)], now);
        assert!(s.contains("Replied: Bob (“Quote”)."), "{s}");
        assert!(s.contains("Still waiting on a@x.com (“Quote”)."), "{s}");
        assert!(!s.contains("old@x.com"), "two weeks on, it stops waiting: {s}");
    }

    #[test]
    fn three_quiet_days_bring_one_nudge() {
        let day = 24 * 3600 * 1000;
        let mut w = watch_for("GMAIL_SEND_EMAIL", &json!({ "recipient_email": "sam@example.com", "subject": "Invite" }), 0).unwrap();
        assert_eq!(nudge(&w, 2 * day), None, "too soon");
        let (title, body) = nudge(&w, 3 * day + 5).unwrap();
        assert_eq!(title, "⏳ No reply from sam@example.com yet");
        assert!(body.contains("hasn't answered “Invite” in 3 days") && body.contains("“email sam@example.com a follow-up about Invite”"), "{body}");
        w.nudged = true;
        assert_eq!(nudge(&w, 4 * day), None, "only once");
        w.nudged = false;
        w.replied_at = Some(day);
        assert_eq!(nudge(&w, 4 * day), None, "they answered");
        w.replied_at = None;
        assert_eq!(nudge(&w, 15 * day), None, "past two weeks it stopped waiting");
    }

    #[test]
    fn the_morning_brief_names_who_hasnt_answered() {
        let day = 24 * 3600 * 1000;
        let mut a = watch_for("GMAIL_SEND_EMAIL", &json!({ "recipient_email": "sam@example.com", "subject": "Invite" }), 0).unwrap();
        assert_eq!(brief_of(&[a.clone()], day).as_deref(), Some("📬 Still waiting for a reply from sam@example.com (“Invite”)."));
        a.replied_at = Some(day);
        assert_eq!(brief_of(&[a], 2 * day), None, "nothing to wait for, no line");
        let many: Vec<Waiting> = (0..6).map(|i| watch_for("GMAIL_SEND_EMAIL", &json!({ "recipient_email": format!("p{i}@example.com") }), 0).unwrap()).collect();
        assert!(brief_of(&many, day).unwrap().ends_with("p3@example.com, and 2 more."));
    }
}

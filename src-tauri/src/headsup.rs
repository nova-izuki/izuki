//! Heads-ups — Izuki telling you things before you ask, the way a good
//! assistant does: a new email the moment it lands, a meeting a few minutes
//! before it starts, a short brief in the morning, and anything your own
//! automations (n8n, or anything that can send a web request) want to say.
//!
//! No AI is used for any of it: the checks run the apps' own tools through
//! Composio (the user's free key) and the messages are written from the
//! results, so it costs no AI quota at all. Each goes to a Windows
//! notification on the PC and/or the paired phone (Telegram / Discord),
//! as chosen in Izuki → Apps.

use std::collections::HashSet;
use std::time::{Duration, Instant};

use chrono::{Local, TimeZone};
use parking_lot::Mutex;
use serde_json::{json, Value};
use tauri::{AppHandle, Emitter};

use crate::model::StatusEvent;

const TICK: Duration = Duration::from_secs(30);
const EMAIL_EVERY: Duration = Duration::from_secs(3 * 60);
/// A quiet inbox is checked less and less often, up to this.
///
/// The log told on us: the same search ran every three minutes all day and
/// returned the same already-seen emails every time — 480 round trips to
/// Gmail for nothing, on a laptop, on battery. Mail arrives in bursts, so
/// back off while it's quiet and come straight back the moment something
/// lands.
const EMAIL_IDLE_MAX: Duration = Duration::from_secs(30 * 60);
const CALENDAR_EVERY: Duration = Duration::from_secs(2 * 60);
const APPS_EVERY: Duration = Duration::from_secs(10 * 60);
/// While the list can't be fetched (offline): look again this soon.
const APPS_RETRY: Duration = Duration::from_secs(2 * 60);
const SCHOOL_EVERY: Duration = Duration::from_secs(30 * 60);
/// How far ahead a meeting is announced.
const MEETING_AHEAD_MIN: i64 = 15;

#[derive(Default)]
struct State {
    account_scope: String,
    connected: Vec<String>,
    /// The linked-apps list loaded at least once for this account. Until it
    /// has, nothing says "Gmail isn't linked" — offline isn't "not linked".
    apps_known: bool,
    /// The last look at the linked apps failed (offline): look again sooner,
    /// and say so in the log once per outage, not every time.
    apps_failing: bool,
    apps_at: Option<Instant>,
    email_at: Option<Instant>,
    /// How long to wait before the next inbox check — doubles while the inbox
    /// is quiet, back to EMAIL_EVERY as soon as something new arrives.
    email_wait: Option<Duration>,
    calendar_at: Option<Instant>,
    /// Emails already seen (the first look only learns what's there).
    seen_mail: Option<HashSet<String>>,
    told_events: HashSet<String>,
    school_at: Option<Instant>,
    /// Everything due, from the school calendar links.
    school: Vec<Due>,
    /// (assignment, "24h" / "2h") already told.
    told_school: HashSet<String>,
    /// Why nothing is arriving, said once when it changes. Every failure below
    /// is otherwise only a line in the log, so the switches read "on" while
    /// nothing can possibly arrive.
    reason: String,
}

static STATE: Mutex<Option<State>> = Mutex::new(None);

/// Refresh checks after the user returns from connecting an app. `tick`
/// itself holds STATE while listing accounts, so never block on that lock.
pub fn connections_checked(list: &[String]) {
    if let Some(mut guard) = STATE.try_lock() {
        let st = guard.get_or_insert_with(State::default);
        if st.connected != list {
            st.connected = list.to_vec();
            st.email_at = None;
            st.email_wait = None;
            st.calendar_at = None;
        }
        st.apps_known = true;
        st.apps_failing = false;
        st.apps_at = Some(Instant::now());
    }
}

pub fn spawn(app: AppHandle) {
    std::thread::Builder::new()
        .name("izuki-headsup".into())
        .spawn(move || loop {
            std::thread::sleep(TICK);
            let _ = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| tick(&app)));
        })
        .ok();
}

fn due(at: Option<Instant>, every: Duration) -> bool {
    at.is_none_or(|t| t.elapsed() >= every)
}

/// How long to wait before looking at the inbox again.
///
/// Nothing new: wait twice as long, up to half an hour. Something arrived:
/// straight back to every few minutes, because mail comes in bursts and a
/// reply you're waiting on shouldn't sit for 30 minutes.
fn next_email_wait(now: Option<Duration>, quiet: bool) -> Duration {
    if !quiet {
        return EMAIL_EVERY;
    }
    (now.unwrap_or(EMAIL_EVERY) * 2).min(EMAIL_IDLE_MAX)
}

/// Say once — and only when it changes — why no heads-up is arriving, so the
/// switches in the Apps tab can't sit "on" while nothing can possibly come.
/// Empty means everything it needs is there.
fn set_reason(app: &AppHandle, st: &mut State, why: &str) {
    if st.reason == why {
        return;
    }
    st.reason = why.to_string();
    if why.is_empty() {
        return;
    }
    eprintln!("[headsup] idle: {why}");
    let _ = app.emit(
        crate::events::STATUS,
        StatusEvent { kind: "info", message: "Heads-ups are on — one more step needed".into(), detail: Some(why.to_string()) },
    );
}

fn tick(app: &AppHandle) {
    release_held(app);
    crate::replywatch::tick(app);
    let settings = crate::state::store().settings();
    let mut guard = STATE.lock();
    let st = guard.get_or_insert_with(State::default);
    let scope = format!("{}:{}", settings.composio_user_id, settings.composio_api_key);
    if st.account_scope != scope {
        st.account_scope = scope;
        st.connected.clear(); st.apps_at = None;
        st.apps_known = false; st.apps_failing = false;
        st.email_at = None; st.email_wait = None; st.calendar_at = None;
        st.seen_mail = None; st.told_events.clear();
        st.reason.clear();
    }

    // School work: from the calendar links, no app key needed.
    let feeds: Vec<String> = settings.school_feeds.iter().map(|f| f.trim().to_string()).filter(|f| !f.is_empty()).collect();
    if !feeds.is_empty() && due(st.school_at, SCHOOL_EVERY) {
        st.school_at = Some(Instant::now());
        let mut all = Vec::new();
        for f in &feeds {
            match fetch_feed(f) {
                Ok(mut d) => all.append(&mut d),
                Err(e) => eprintln!("[headsup] school feed: {e}"),
            }
        }
        // (Only when something here uses it: school heads-ups or the brief.)
        if !all.is_empty() && (settings.heads_up_school || settings.morning_brief) {
            // What's handed in, from Blackboard when it's readable too, so no
            // reminder comes for work that's already in.
            let wanted: Vec<(&str, chrono::DateTime<Local>)> = all.iter().map(|d: &Due| (d.title.as_str(), d.at)).collect();
            let marks = crate::campus::handed_in_from_blackboard(&wanted, 0, 14);
            for (d, mark) in all.iter_mut().zip(marks) {
                d.done = d.done.or(mark);
            }
        }
        if !all.is_empty() {
            st.school = all;
        }
    } else if feeds.is_empty() && settings.heads_up_school && due(st.school_at, SCHOOL_EVERY) && crate::blackboard::can_read_due() {
        // No calendar link: the same due dates Campus reads from Blackboard
        // itself (through the browser extension, signed in as you).
        st.school_at = Some(Instant::now());
        match crate::blackboard::due_items(0, 14) {
            Ok(items) => {
                st.school = items.into_iter().map(|d| Due { uid: d.id, title: d.title, at: d.at, done: d.done }).collect();
                eprintln!("[headsup] school: {} due date(s) read from Blackboard", st.school.len());
            }
            Err(e) => eprintln!("[headsup] Blackboard due dates: {e}"),
        }
    }
    if settings.heads_up_school {
        if let Some(body) = school_heads_up(&school_due_soon(st)) {
            deliver(app, "School", &body);
        }
    }

    if !crate::composio::configured() {
        set_reason(
            app,
            st,
            "Email and calendar heads-ups need your accounts connected. Add your free Composio key in Izuki → Apps, then connect Gmail or Google Calendar.",
        );
        if settings.morning_brief && brief_due(&settings.morning_brief_at) {
            let text = morning_brief(false, false, &st.school);
            mark_brief_sent();
            deliver(app, "Good morning", &text);
        }
        return;
    }

    if due(st.apps_at, if st.apps_failing { APPS_RETRY } else { APPS_EVERY }) {
        st.apps_at = Some(Instant::now());
        match crate::composio::connected() {
            Ok(list) => {
                if st.apps_failing {
                    eprintln!("[headsup] linked apps reachable again");
                }
                st.connected = list;
                st.apps_known = true;
                st.apps_failing = false;
            }
            Err(e) => {
                if !st.apps_failing {
                    eprintln!("[headsup] couldn't list linked apps (trying again every couple of minutes): {e}");
                }
                st.apps_failing = true;
            }
        }
    }
    let linked = st.connected.clone();
    let has = |slug: &str| linked.iter().any(|c| c == slug);

    // Connected, but not to anything this watches: say so rather than leaving
    // every switch on and nothing arriving. (Never on a guess: offline at
    // start-up isn't "Gmail isn't linked".)
    set_reason(
        app,
        st,
        match (!st.apps_known, !has("gmail"), !has("googlecalendar")) {
            (true, _, _) => "",
            (false, true, true) => "Connected, but Gmail and Google Calendar aren't linked yet. Link either one and heads-ups start on their own.",
            (false, true, false) => "Google Calendar is linked, but Gmail isn't — link Gmail for new-mail heads-ups.",
            (false, false, true) => "Gmail is linked, but Google Calendar isn't — link it for meeting heads-ups.",
            (false, false, false) => "",
        },
    );

    if settings.heads_up_email && has("gmail") && due(st.email_at, st.email_wait.unwrap_or(EMAIL_EVERY)) {
        st.email_at = Some(Instant::now());
        match new_emails(st) {
            Ok(mails) => {
                st.email_wait = Some(next_email_wait(st.email_wait, mails.is_empty()));
                // The newest on the Island too (a 📧 tile: tap it and Izuki reads it to you).
                if let Some((from, subject)) = mails.first() {
                    let _ = app.emit(crate::events::ISLAND_MAIL, json!({ "from": from, "subject": subject, "more": mails.len().saturating_sub(1) }));
                }
                let lines: Vec<String> = mails
                    .iter()
                    .map(|(from, subject)| if subject.is_empty() { format!("New email from {from}") } else { format!("{from}: {subject}") })
                    .collect();
                deliver_many(app, "📧", &lines, "new emails");
                // The ones that matter, Izuki also says out loud (buddy mode).
                crate::buddy::new_mail(app, &lines);
            }
            // A failed check isn't a quiet inbox — but it shouldn't be retried
            // at full speed either (offline means every 30 s forever).
            Err(e) => {
                st.email_wait = Some(next_email_wait(st.email_wait, true));
                eprintln!("[headsup] email check: {e}");
            }
        }
    }

    if settings.heads_up_calendar && has("googlecalendar") && due(st.calendar_at, CALENDAR_EVERY) {
        st.calendar_at = Some(Instant::now());
        match meetings_soon(st) {
            Ok(lines) => {
                for l in lines {
                    deliver(app, "Coming up", &format!("📅 {l}"));
                    crate::buddy::say(app, &format!("meeting-{l}"), &format!("Coming up: {l}."), crate::buddy::Level::Important);
                }
            }
            Err(e) => eprintln!("[headsup] calendar check: {e}"),
        }
    }

    if settings.morning_brief && brief_due(&settings.morning_brief_at) {
        let text = morning_brief(has("gmail"), has("googlecalendar"), &st.school);
        mark_brief_sent();
        deliver(app, "Good morning", &text);
    }
}

// ---------------------------------------------------------------------------
// Email
// ---------------------------------------------------------------------------

/// New mail in every linked Gmail account (not promotions or social — but a
/// job or security email counts wherever Gmail filed it).
fn new_emails(st: &mut State) -> anyhow::Result<Vec<(String, String)>> {
    let f = crate::mail::search("is:unread in:inbox newer_than:1d", 15, None)?;
    let first_look = st.seen_mail.is_none();
    let seen = st.seen_mail.get_or_insert_with(HashSet::new);
    let mut lines = Vec::new();
    for m in f.mails {
        let promo = m.labels.iter().any(|l| l == "CATEGORY_PROMOTIONS" || l == "CATEGORY_SOCIAL");
        // Per account: the same id in two accounts is two emails.
        if !seen.insert(format!("{}/{}", m.account, m.id)) || first_look || (promo && crate::mail::why_important(&m).is_none()) {
            continue;
        }
        lines.push((m.from, m.subject));
    }
    Ok(lines)
}

// ---------------------------------------------------------------------------
// Digging through the inbox
// ---------------------------------------------------------------------------

/// One email that matters, and what to do about it.
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize, PartialEq)]
pub struct InboxItem {
    pub from: String,
    pub subject: String,
    /// "reply", "money", "delivery", "school", "work", "meeting", "security", "personal".
    pub kind: String,
    /// The to-do, in plain words ("Pay the electric bill by Friday").
    #[serde(default)]
    pub action: String,
    #[serde(default)]
    pub urgent: bool,
}

#[derive(Debug, Clone, Default, serde::Serialize, serde::Deserialize)]
pub struct InboxDigest {
    /// One or two spoken sentences.
    pub summary: String,
    pub items: Vec<InboxItem>,
    /// How many emails were looked at, and how many were just noise.
    pub looked_at: usize,
    pub skipped: usize,
    /// Addresses actually searched and any that could not be opened.
    #[serde(default)]
    pub checked: Vec<String>,
    #[serde(default)]
    pub failed: Vec<(String, String)>,
    /// Every email from the last few days that was read (promotions and
    /// social included), and when (unix ms) — so "Check again" visibly
    /// checked, even when it finds the same thing.
    #[serde(default)]
    pub found: usize,
    #[serde(default)]
    pub checked_at: i64,
}

static DIGEST: Mutex<Option<(InboxDigest, Instant)>> = Mutex::new(None);

/// The last digest from the past hour, if any. Never reads mail or asks the AI.
pub fn cached_digest() -> Option<InboxDigest> {
    DIGEST.lock().clone().filter(|(_, at)| at.elapsed() < Duration::from_secs(3600)).map(|(d, _)| d)
}

/// Read the last few days of email (not promotions or social) and have the
/// AI pick out what actually matters and the real to-dos — the way a good
/// assistant goes through your inbox, not just a count. Cached ten minutes.
pub fn inbox_digest(fresh: bool) -> anyhow::Result<InboxDigest> {
    if !fresh {
        if let Some((d, at)) = DIGEST.lock().clone() {
            if at.elapsed() < Duration::from_secs(600) {
                return Ok(d);
            }
        }
    }
    // Every linked account; promotions only when they look like they matter.
    let found = crate::mail::search("in:inbox newer_than:3d -category:social", 30, None)?;
    let many = found.checked.len() > 1;
    let coverage = coverage_note(&found);
    if found.checked.is_empty() {
        anyhow::bail!("I couldn't open any of your Gmail accounts.{coverage}");
    }
    let mails: Vec<Mail> = found
        .mails
        .iter()
        .filter(|m| !m.labels.iter().any(|l| l == "CATEGORY_PROMOTIONS") || crate::mail::why_important(m).is_some())
        .take(25)
        .map(|m| Mail {
            from: if many { format!("{} (to {})", m.from, m.account) } else { m.from.clone() },
            subject: clip(&m.subject, 90),
            snippet: m.snippet.clone(),
        })
        .collect();
    if mails.is_empty() {
        let d = InboxDigest {
            summary: format!("Your inbox is quiet — nothing new in the last few days.{coverage}"),
            checked: found.checked.clone(),
            failed: found.failed.clone(),
            found: found.mails.len(),
            checked_at: chrono::Utc::now().timestamp_millis(),
            ..Default::default()
        };
        *DIGEST.lock() = Some((d.clone(), Instant::now()));
        return Ok(d);
    }
    let list: String = mails
        .iter()
        .enumerate()
        .map(|(i, m)| format!("{}. From: {} | Subject: {} | {}\n", i + 1, m.from, m.subject, m.snippet))
        .collect();
    let reply = crate::chat::complete(&[
        json!({ "role": "system", "content": DIGEST_PROMPT }),
        json!({ "role": "user", "content": format!("Today is {}.\nEmails:\n{list}", chrono::Local::now().format("%A %-d %B %Y")) }),
    ])?;
    let mut d = parse_digest(&reply).unwrap_or_else(|| InboxDigest { summary: reply.trim().chars().take(400).collect(), ..Default::default() });
    d.checked = found.checked.clone();
    d.failed = found.failed.clone();
    d.summary.push_str(&coverage);
    d.looked_at = mails.len();
    d.skipped = mails.len().saturating_sub(d.items.len());
    d.found = found.mails.len();
    d.checked_at = chrono::Utc::now().timestamp_millis();
    *DIGEST.lock() = Some((d.clone(), Instant::now()));
    Ok(d)
}

const DIGEST_PROMPT: &str = "You go through the user's recent emails like a sharp personal assistant. \
Pick ONLY the ones that matter to them as a person: someone waiting for a reply, money (bills, payments, \
refunds, invoices, bank), deliveries, school or work tasks and deadlines, meetings and appointments, \
security alerts about their accounts, and personal messages from real people. Skip newsletters, marketing, \
receipts with nothing to do, and automated noise, including AI-assistant product notifications that don't \
ask you to do anything real. For each one that matters, write the real to-do in plain \
words with any date or amount (\"Pay the £42 electric bill by Friday\", \"Reply to Sam about Saturday's \
shift\"). Reply with ONLY JSON: {\"summary\": \"one or two friendly spoken sentences about what matters most\", \
\"items\": [{\"from\": \"name\", \"subject\": \"subject\", \"kind\": \"reply|money|delivery|school|work|meeting|security|personal\", \
\"action\": \"the to-do, or empty\", \"urgent\": true or false}]}. Most important first, at most 8 items. \
If nothing matters, items is [] and the summary says the inbox is all clear.";

fn parse_digest(reply: &str) -> Option<InboxDigest> {
    let a = reply.find('{')?;
    let b = reply.rfind('}')?;
    let v: Value = serde_json::from_str(&reply[a..=b]).ok()?;
    let items: Vec<InboxItem> = v["items"].as_array().map(|arr| arr.iter().filter_map(|x| serde_json::from_value(x.clone()).ok()).take(8).collect()).unwrap_or_default();
    Some(InboxDigest { summary: v["summary"].as_str().unwrap_or("").trim().to_string(), items, ..Default::default() })
}

/// "What's important in my email?", "go through my inbox", "anything I need to do in my email?"
pub fn is_inbox_question(said: &str) -> bool {
    let s = said.to_lowercase();
    let mail = ["email", "e-mail", "inbox", "gmail", "mail"].iter().any(|w| s.contains(w));
    let dig = [
        "important", "anything i need", "what do i need", "go through", "dig through", "check my", "summar", "catch me up",
        "what's new", "whats new", "anything new", "to do", "todo", "need to do", "anything urgent", "urgent",
    ]
    .iter()
    .any(|w| s.contains(w))
        // "Any good emails?", "anything worth reading in my gmail".
        || crate::mail::wants_what_matters(said);
    mail && dig && !crate::mail::names_other_mail(said) && !["send", "write", "reply to", "draft", "delete", "archive"].iter().any(|w| s.contains(w))
}

/// The digest, said out loud. An explicit request is a fresh look; the
/// ten-minute cache is for the Inbox card and heads-ups, not for "check again".
pub fn inbox_spoken() -> String {
    match inbox_digest(true) {
        Ok(d) => {
            let mut s = d.summary.clone();
            let todo: Vec<String> = d.items.iter().filter(|i| !i.action.trim().is_empty()).take(3).map(|i| i.action.trim().trim_end_matches('.').to_string()).collect();
            if !todo.is_empty() && !s.to_lowercase().contains(&todo[0].to_lowercase()) {
                s.push_str(&format!(" To do: {}.", todo.join("; ")));
            }
            if d.skipped > 0 {
                s.push_str(&format!(" I skipped {} that didn't need you.", d.skipped));
            }
            s
        }
        Err(e) => format!("I couldn't read your email just now: {e}"),
    }
}

/// What's in the inbox right now, for the "wake up" briefing: how many
/// unread emails came today (primary inbox), and who the first few are
/// from, with their subjects.
/// Unread mail from the last day across every linked account (important
/// ones first), for the wake-up briefing: (how many, the first few).
pub fn inbox_today() -> anyhow::Result<(usize, Vec<(String, String)>)> {
    let b = crate::mail::brief()?;
    if b.found.checked.is_empty() {
        anyhow::bail!("couldn't open any Gmail account");
    }
    let mut first: Vec<(String, String)> = b.important.iter().filter(|(m, _)| m.unread).map(|(m, _)| (m.from.clone(), m.subject.clone())).collect();
    for m in b.received.iter().filter(|m| m.unread) {
        if first.len() >= 3 {
            break;
        }
        if !first.iter().any(|(f, s)| *f == m.from && *s == m.subject) {
            first.push((m.from.clone(), m.subject.clone()));
        }
    }
    first.truncate(3);
    Ok((b.unread, first))
}

/// " (Searched a@x and b@y. Couldn't open c@z: …)" — what a summary covered.
fn coverage_note(f: &crate::mail::Found) -> String {
    let mut s = String::new();
    if f.checked.len() > 1 {
        s.push_str(&format!(" (I went through {} Gmail accounts.)", f.checked.len()));
    }
    for (acc, why) in &f.failed {
        s.push_str(&format!(" I couldn't open {acc} ({why}), so it's not included."));
    }
    if f.needs_sign_in > 0 {
        s.push_str(&format!(" {} Gmail link{} need signing in again (Apps).", f.needs_sign_in, if f.needs_sign_in == 1 { "" } else { "s" }));
    }
    s
}

/// The rest of today's calendar: (time, title), for the briefing.
pub fn calendar_today() -> anyhow::Result<Vec<(String, String)>> {
    let now = Local::now();
    let end = now.date_naive().and_hms_opt(23, 59, 0).and_then(|t| Local.from_local_datetime(&t).single()).unwrap_or(now);
    Ok(events_between(now, end)?
        .into_iter()
        .take(4)
        .map(|e| (e.start.with_timezone(&Local).format("%-I:%M %p").to_string(), e.title))
        .collect())
}

/// One email, as the inbox digest reads it.
struct Mail {
    from: String,
    subject: String,
    /// The start of the email itself, when the tool gives it.
    snippet: String,
}

// ---------------------------------------------------------------------------
// Calendar
// ---------------------------------------------------------------------------

struct Event {
    id: String,
    title: String,
    start: chrono::DateTime<chrono::FixedOffset>,
}

fn events_between(from: chrono::DateTime<Local>, to: chrono::DateTime<Local>) -> anyhow::Result<Vec<Event>> {
    let data = crate::composio::execute(
        "GOOGLECALENDAR_EVENTS_LIST",
        json!({
            "calendarId": "primary",
            "timeMin": from.to_rfc3339(),
            "timeMax": to.to_rfc3339(),
            "singleEvents": true,
            "orderBy": "startTime",
            "maxResults": 10
        }),
    )?;
    Ok(find_array(&data, &["items", "events"])
        .unwrap_or_default()
        .iter()
        .filter_map(|e| {
            // All-day events have a date, not a time — nothing to warn about.
            let start = e["start"]["dateTime"].as_str().or(e["start_time"].as_str())?;
            let start = chrono::DateTime::parse_from_rfc3339(start).ok()?;
            let title = str_of(e, &["summary", "title"]).unwrap_or_else(|| "(no title)".into());
            let id = str_of(e, &["id", "event_id"]).unwrap_or_else(|| format!("{title}@{start}"));
            Some(Event { id, title: clip(&title, 80), start })
        })
        .collect())
}

fn meetings_soon(st: &mut State) -> anyhow::Result<Vec<String>> {
    let now = Local::now();
    let events = events_between(now, now + chrono::Duration::minutes(MEETING_AHEAD_MIN + 1))?;
    let mut lines = Vec::new();
    for e in events {
        let mins = (e.start.timestamp() - now.timestamp()) / 60;
        if !(0..=MEETING_AHEAD_MIN).contains(&mins) || !st.told_events.insert(e.id.clone()) {
            continue;
        }
        lines.push(if mins <= 1 { format!("Starting now: {}", e.title) } else { format!("In {mins} min: {}", e.title) });
    }
    if st.told_events.len() > 500 {
        st.told_events.clear();
    }
    Ok(lines)
}

// ---------------------------------------------------------------------------
// Morning brief
// ---------------------------------------------------------------------------

fn brief_file() -> std::path::PathBuf {
    crate::store::data_dir().join("brief-sent.txt")
}

fn today() -> String {
    Local::now().format("%Y-%m-%d").to_string()
}

/// Past the chosen time today (within 3 hours of it) and not sent yet.
fn brief_due(at: &str) -> bool {
    let Some((h, m)) = at.split_once(':').and_then(|(h, m)| Some((h.trim().parse::<u32>().ok()?, m.trim().parse::<u32>().ok()?))) else {
        return false;
    };
    let now = Local::now();
    let Some(when) = now.date_naive().and_hms_opt(h.min(23), m.min(59), 0) else { return false };
    let Some(when) = crate::reminders::wall_clock(&Local, when) else { return false };
    let late = now.signed_duration_since(when);
    if late < chrono::Duration::zero() || late > chrono::Duration::hours(3) {
        return false;
    }
    std::fs::read_to_string(brief_file()).map(|d| d.trim() != today()).unwrap_or(true)
}

fn mark_brief_sent() {
    let _ = std::fs::write(brief_file(), today());
}

fn morning_brief(gmail: bool, calendar: bool, school: &[Due]) -> String {
    let mut parts = vec!["☀️ Good morning! Here's your day:".to_string()];
    if calendar {
        let now = Local::now();
        let end = now.date_naive().and_hms_opt(23, 59, 0).and_then(|t| Local.from_local_datetime(&t).single()).unwrap_or(now);
        match events_between(now, end) {
            Ok(ev) if ev.is_empty() => parts.push("📅 Nothing on your calendar today.".into()),
            Ok(ev) => {
                parts.push(format!("📅 {} on your calendar:", if ev.len() == 1 { "One thing".to_string() } else { format!("{} things", ev.len()) }));
                for e in ev.iter().take(6) {
                    parts.push(format!("  • {} — {}", e.start.with_timezone(&Local).format("%-I:%M %p"), e.title));
                }
            }
            Err(e) => eprintln!("[headsup] brief calendar: {e}"),
        }
    }
    if gmail {
        // Every account, each count backed by the emails behind it, and
        // anything that couldn't be checked said plainly.
        match crate::mail::brief() {
            Ok(b) => parts.extend(crate::mail::brief_lines(&b)),
            Err(e) => parts.push(format!("📧 I couldn't check your email this morning ({e}).")),
        }
    }
    parts.extend(crate::replywatch::brief_line());
    let now = Local::now();
    let soon: Vec<&Due> = school
        .iter()
        // (Not what's already handed in.)
        .filter(|d| d.at > now && d.at.date_naive() <= now.date_naive() + chrono::Days::new(1) && d.done != Some(true))
        .collect();
    if !soon.is_empty() {
        parts.push("📚 School work due today or tomorrow:".into());
        for d in soon.iter().take(6) {
            parts.push(format!("  • {} — {}", when(d.at), d.title));
        }
    }
    let now_ms = Local::now().timestamp_millis();
    let end_ms = Local::now().date_naive().and_hms_opt(23, 59, 59).and_then(|t| Local.from_local_datetime(&t).single()).map(|t| t.timestamp_millis()).unwrap_or(now_ms);
    let todays: Vec<_> = crate::reminders::list().into_iter().filter(|r| r.at >= now_ms && r.at <= end_ms).collect();
    if !todays.is_empty() {
        parts.push("⏰ Reminders today:".into());
        for r in todays.iter().take(5) {
            let at = Local.timestamp_millis_opt(r.at).single().map(|t| t.format("%-I:%M %p").to_string()).unwrap_or_default();
            parts.push(format!("  • {at} — {}", r.text));
        }
    }
    if parts.len() == 1 {
        parts.push("Nothing scheduled — a clear day. Have a great one!".into());
    }
    parts.join("\n")
}

// ---------------------------------------------------------------------------
// School work (a private calendar link from Blackboard, Canvas, Moodle…)
// ---------------------------------------------------------------------------

#[derive(Debug, Clone)]
pub struct Due {
    uid: String,
    title: String,
    at: chrono::DateTime<Local>,
    /// Handed in (from Blackboard's grade records); None from a calendar feed.
    done: Option<bool>,
}

/// A school calendar feed's items: (id, title, due), for Campus (campus.rs).
pub fn fetch_school_feed(url: &str) -> anyhow::Result<Vec<(String, String, chrono::DateTime<Local>)>> {
    Ok(fetch_feed(url)?.into_iter().map(|d| (d.uid, d.title, d.at)).collect())
}

fn fetch_feed(url: &str) -> anyhow::Result<Vec<Due>> {
    // Calendar apps hand these out as webcal://; it's plain https.
    let url = url.replacen("webcal://", "https://", 1);
    let text = reqwest::blocking::Client::builder()
        .timeout(Duration::from_secs(30))
        .build()?
        .get(&url)
        .send()?
        .error_for_status()?
        .text()?;
    let items = parse_ics(&text);
    if items.is_empty() && !text.contains("BEGIN:VCALENDAR") {
        anyhow::bail!("that link isn't a calendar feed (.ics)");
    }
    Ok(items)
}

/// The events in an iCalendar file: what's due and when.
pub fn parse_ics(text: &str) -> Vec<Due> {
    // Long lines are folded onto the next line starting with a space.
    let mut lines: Vec<String> = Vec::new();
    for raw in text.lines() {
        if (raw.starts_with(' ') || raw.starts_with('\t')) && !lines.is_empty() {
            lines.last_mut().unwrap().push_str(&raw[1..]);
        } else {
            lines.push(raw.trim_end_matches('\r').to_string());
        }
    }
    let mut out = Vec::new();
    let (mut uid, mut title, mut start, mut end, mut inside) = (String::new(), String::new(), None, None, false);
    for l in lines {
        if l == "BEGIN:VEVENT" {
            inside = true;
            uid.clear();
            title.clear();
            start = None;
            end = None;
            continue;
        }
        if l == "END:VEVENT" {
            inside = false;
            // Assignments are often all-day or end-at-the-deadline events.
            if let Some(at) = end.or(start) {
                if !title.is_empty() {
                    let id = if uid.is_empty() { format!("{title}@{at}") } else { uid.clone() };
                    out.push(Due { uid: id, title: clip(&title, 90), at, done: None });
                }
            }
            continue;
        }
        if !inside {
            continue;
        }
        let Some((key, value)) = l.split_once(':') else { continue };
        let name = key.split(';').next().unwrap_or("");
        match name {
            "UID" => uid = value.to_string(),
            "SUMMARY" => title = value.replace("\\,", ",").replace("\\;", ";").replace("\\n", " ").trim().to_string(),
            "DTSTART" => start = ics_time(key, value),
            "DTEND" | "DUE" => end = ics_time(key, value),
            _ => {}
        }
    }
    out
}

fn ics_time(key: &str, value: &str) -> Option<chrono::DateTime<Local>> {
    let v = value.trim();
    if key.contains("VALUE=DATE") && !key.contains("DATE-TIME") || v.len() == 8 {
        // A whole day: treat it as due by the end of it.
        let d = chrono::NaiveDate::parse_from_str(v, "%Y%m%d").ok()?;
        return Local.from_local_datetime(&d.and_hms_opt(23, 59, 0)?).single();
    }
    if let Some(utc) = v.strip_suffix('Z') {
        let t = chrono::NaiveDateTime::parse_from_str(utc, "%Y%m%dT%H%M%S").ok()?;
        return Some(chrono::Utc.from_utc_datetime(&t).with_timezone(&Local));
    }
    let t = chrono::NaiveDateTime::parse_from_str(v, "%Y%m%dT%H%M%S").ok()?;
    crate::reminders::wall_clock(&Local, t)
}

fn when(at: chrono::DateTime<Local>) -> String {
    let today = Local::now().date_naive();
    let day = if at.date_naive() == today {
        "today".to_string()
    } else if at.date_naive() == today + chrono::Days::new(1) {
        "tomorrow".to_string()
    } else {
        at.format("%a").to_string()
    };
    format!("{day} {}", at.format("%-I:%M %p"))
}

/// Work due within a day (once) and within two hours (once more).
fn school_due_soon(st: &mut State) -> Vec<String> {
    let now = Local::now();
    let mut lines = Vec::new();
    for d in &st.school {
        // Already handed in: no "due today" for it (eight of those came at
        // once, for work that was partly done).
        if d.done == Some(true) {
            continue;
        }
        let left = d.at.signed_duration_since(now);
        if left <= chrono::Duration::zero() {
            continue;
        }
        let stage = if left <= chrono::Duration::hours(2) {
            "2h"
        } else if left <= chrono::Duration::hours(24) {
            "24h"
        } else {
            continue;
        };
        if !st.told_school.insert(format!("{}:{stage}", d.uid)) {
            continue;
        }
        // Told "within 2 hours" first? Don't say "within a day" after.
        st.told_school.insert(format!("{}:24h", d.uid));
        lines.push(format!("Due {}: {}", when(d.at), d.title));
    }
    lines
}

// ---------------------------------------------------------------------------
// Delivery
// ---------------------------------------------------------------------------

/// School work coming due, as ONE heads-up. Each item used to be its own:
/// waking the laptop at 1:51 am sent eight notifications (and eight phone
/// messages) inside a second, one per thing due that day.
fn school_heads_up(lines: &[String]) -> Option<String> {
    const SHOWN: usize = 6;
    match lines {
        [] => None,
        [one] => Some(format!("📚 {one}")),
        _ => {
            let mut out = vec![format!("📚 {} things due soon:", lines.len())];
            out.extend(lines.iter().take(SHOWN).map(|l| format!("• {l}")));
            if lines.len() > SHOWN {
                out.push(format!("…and {} more — ask me “what's due this week?” for the rest.", lines.len() - SHOWN));
            }
            Some(out.join("\n"))
        }
    }
}

fn deliver_many(app: &AppHandle, icon: &str, lines: &[String], plural: &str) {
    match lines.len() {
        0 => {}
        1..=3 => {
            for l in lines {
                deliver(app, "New email", &format!("{icon} {l}"));
            }
        }
        n => deliver(app, "New email", &format!("{icon} {n} {plural} — the latest from {}", lines[0])),
    }
}

/// "22:00-07:00" → minutes since midnight (start, end). None: off or unreadable.
pub fn quiet_span(spec: &str) -> Option<(u32, u32)> {
    let (a, b) = spec.trim().split_once('-')?;
    let mins = |t: &str| -> Option<u32> {
        let (h, m) = t.trim().split_once(':')?;
        let (h, m) = (h.trim().parse::<u32>().ok()?, m.trim().parse::<u32>().ok()?);
        (h < 24 && m < 60).then_some(h * 60 + m)
    };
    let (a, b) = (mins(a)?, mins(b)?);
    (a != b).then_some((a, b))
}

/// Is `now` (minutes since midnight) inside the quiet span? It may run past
/// midnight ("22:00-07:00").
pub fn in_quiet(spec: &str, now: u32) -> bool {
    match quiet_span(spec) {
        None => false,
        Some((a, b)) if a < b => now >= a && now < b,
        Some((a, b)) => now >= a || now < b,
    }
}

/// Quiet hours right now (Settings → Island → Quiet hours).
pub fn quiet_now() -> bool {
    use chrono::Timelike;
    let n = chrono::Local::now();
    in_quiet(&crate::state::store().settings().quiet_hours, n.hour() * 60 + n.minute())
}

/// Heads-ups that came during quiet hours, kept on disk so a restart
/// overnight doesn't lose them.
#[derive(Default, serde::Serialize, serde::Deserialize)]
struct Held {
    /// (title, first line) — the first 50.
    items: Vec<(String, String)>,
    /// How many came in all.
    count: usize,
}

static HELD: parking_lot::Mutex<Option<Held>> = parking_lot::Mutex::new(None);

fn held_path() -> std::path::PathBuf {
    crate::store::data_dir().join("headsup-held.json")
}

fn with_held<T>(f: impl FnOnce(&mut Held) -> T) -> T {
    let mut g = HELD.lock();
    let held = g.get_or_insert_with(|| std::fs::read_to_string(held_path()).ok().and_then(|s| serde_json::from_str(&s).ok()).unwrap_or_default());
    let before = (held.count, held.items.len());
    let out = f(held);
    if (held.count, held.items.len()) != before {
        let _ = std::fs::write(held_path(), serde_json::to_string(&*held).unwrap_or_default());
    }
    out
}

/// When quiet hours end: everything held, as one heads-up.
fn release_held(app: &AppHandle) {
    if quiet_now() {
        return;
    }
    let held = with_held(std::mem::take);
    if held.count == 0 {
        return;
    }
    let mut lines: Vec<String> = held.items.iter().take(8).map(|(t, b)| format!("• {t}: {b}")).collect();
    if held.count > 8 {
        lines.push(format!("…and {} more", held.count - 8));
    }
    deliver(app, &format!("While it was quiet ({})", held.count), &lines.join("\n"));
}

/// Tell the user, wherever they chose: a Windows notification (and the
/// panel's toast) on this PC, and/or their phone. During quiet hours it
/// waits, and comes with the others in one summary when they end.
pub fn deliver(app: &AppHandle, title: &str, body: &str) {
    if quiet_now() {
        eprintln!("[headsup] held for after quiet hours: {title}");
        with_held(|held| {
            held.count += 1;
            if held.items.len() < 50 {
                held.items.push((title.to_string(), held_line(body)));
            }
        });
        return;
    }
    deliver_now(app, title, body);
}

/// A heads-up kept for the quiet-hours summary, on one line. Only the first
/// line was kept, so "📚 8 things due soon:" came back without one of the
/// eight.
fn held_line(body: &str) -> String {
    let mut lines = body.lines().map(str::trim).filter(|l| !l.is_empty());
    let first = lines.next().unwrap_or("").to_string();
    let rest: Vec<&str> = lines.map(|l| l.trim_start_matches("• ")).collect();
    let line = if rest.is_empty() { first } else { format!("{} {}", first, rest.join("; ")) };
    // Room for the whole list: six items and "…and N more".
    clip(&line, 1200)
}

/// Straight away, quiet hours or not: an answer to something you just did
/// (a test, "calendar linked").
pub fn deliver_now(app: &AppHandle, title: &str, body: &str) {
    let settings = crate::state::store().settings();
    eprintln!("[headsup] {title}: {}", body.lines().next().unwrap_or(""));
    if settings.heads_up_pc {
        use tauri_plugin_notification::NotificationExt;
        if let Err(e) = app.notification().builder().title(title).body(body).show() {
            eprintln!("[headsup] Windows notification failed: {e}");
        }
        let _ = app.emit(crate::events::STATUS, StatusEvent { kind: "info", message: title.to_string(), detail: Some(body.to_string()) });
    }
    if settings.heads_up_phone {
        crate::companion::notify_everywhere(body);
        // A real notification on phones that switched it on (Touch Grass → 🔔).
        crate::webpush::send_all(title, body, "headsup");
    }
}

/// A sample, from the Apps tab, so the user sees where heads-ups land.
pub fn test(app: &AppHandle) {
    deliver_now(app, "Izuki heads-up", "👋 This is how I'll tell you about new email, meetings and more.");
}

// ---------------------------------------------------------------------------
// Reading tool results
// ---------------------------------------------------------------------------

/// The first array under any of `keys`, searched a few levels deep —
/// tool results nest their lists differently.
fn find_array(v: &Value, keys: &[&str]) -> Option<Vec<Value>> {
    fn walk(v: &Value, keys: &[&str], depth: u8) -> Option<Vec<Value>> {
        if depth > 4 {
            return None;
        }
        if let Some(obj) = v.as_object() {
            for k in keys {
                if let Some(a) = obj.get(*k).and_then(Value::as_array) {
                    return Some(a.clone());
                }
            }
            for child in obj.values() {
                if let Some(a) = walk(child, keys, depth + 1) {
                    return Some(a);
                }
            }
        }
        None
    }
    walk(v, keys, 0)
}

fn str_of(v: &Value, keys: &[&str]) -> Option<String> {
    keys.iter().find_map(|k| v[*k].as_str().map(|s| s.trim().to_string()).filter(|s| !s.is_empty()))
}

fn clip(s: &str, max: usize) -> String {
    if s.chars().count() <= max {
        s.to_string()
    } else {
        format!("{}…", s.chars().take(max).collect::<String>())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// The log showed the same inbox search running every three minutes all
    /// day and returning nothing new every time. A quiet inbox has to cost
    /// less than that.
    #[test]
    fn a_quiet_inbox_is_checked_less_and_less_often() {
        let mut wait = None;
        for _ in 0..3 {
            wait = Some(next_email_wait(wait, true));
        }
        assert_eq!(wait, Some(EMAIL_EVERY * 8), "three quiet checks in a row: back off");
        // However long it's been quiet, it never stops looking.
        for _ in 0..50 {
            wait = Some(next_email_wait(wait, true));
        }
        assert_eq!(wait, Some(EMAIL_IDLE_MAX), "capped, never off");
        // And one new email puts it straight back to normal speed.
        assert_eq!(next_email_wait(wait, false), EMAIL_EVERY);
        // Half an hour of checks instead of 480 of them.
        assert!(EMAIL_IDLE_MAX >= EMAIL_EVERY * 8);
    }

    #[test]
    fn quiet_hours_run_past_midnight() {
        let at = |h: u32, m: u32| h * 60 + m;
        assert!(in_quiet("22:00-07:00", at(23, 30)));
        assert!(in_quiet("22:00-07:00", at(3, 0)));
        assert!(!in_quiet("22:00-07:00", at(7, 0)), "ends at 7 sharp");
        assert!(!in_quiet("22:00-07:00", at(12, 0)));
        assert!(in_quiet("13:00-14:30", at(14, 0)));
        assert!(!in_quiet("13:00-14:30", at(15, 0)));
        assert!(!in_quiet("", at(23, 0)), "empty is off");
        assert!(!in_quiet("late-ish", at(23, 0)));
        assert!(!in_quiet("22:00-22:00", at(22, 0)));
        assert!(in_quiet(" 9:05 - 9:10 ", at(9, 7)));
    }

    #[test]
    fn reads_a_digest_and_hears_inbox_questions() {
        let d = parse_digest(r#"Sure! {"summary":"Two things need you.","items":[{"from":"EDF","subject":"Your bill","kind":"money","action":"Pay the £42 bill by Friday","urgent":true},{"from":"Sam","subject":"Saturday","kind":"reply","action":"Reply to Sam","urgent":false}]}"#).unwrap();
        assert_eq!(d.items.len(), 2);
        assert_eq!(d.items[0].kind, "money");
        assert!(d.items[0].urgent);
        assert!(is_inbox_question("what's important in my email?"));
        assert!(is_inbox_question("go through my inbox"));
        assert!(is_inbox_question("anything urgent in my gmail"));
        assert!(!is_inbox_question("check my Outlook inbox for anything important"));
        assert!(!is_inbox_question("send an email to sam"));
        assert!(!is_inbox_question("what is email"));
    }

    #[test]
    fn reads_gmail_results() {
        let data = json!({ "messages": [
            { "messageId": "a1", "sender": "Sam Lee <sam@x.com>", "subject": "Friday?" },
            { "id": "a2", "from": "\"Bank\" <no-reply@bank.com>", "subject": "" }
        ]});
        let m = crate::mail::parse(&data, "me@example.com");
        assert_eq!(m.len(), 2);
        assert_eq!(m[0].account, "me@example.com");
        assert_eq!(m[0].from, "Sam Lee");
        assert_eq!(m[0].subject, "Friday?");
        assert_eq!(m[1].from, "Bank");
    }

    #[test]
    fn first_look_only_learns() {
        let mut st = State::default();
        // Can't call the real tool here; check the seen-set rule directly.
        let seen = st.seen_mail.get_or_insert_with(HashSet::new);
        assert!(seen.insert("x".into()));
        assert!(!seen.insert("x".into()));
    }

    #[test]
    fn reads_a_school_calendar() {
        let ics = "BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:bb-1\r\nSUMMARY:Essay 2 \\, English 101\r\nDTSTART;VALUE=DATE:20300115\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nUID:bb-2\r\nSUMMARY:Lab report due for CHEM 110 - a very long title that\r\n  continues here\r\nDTSTART:20300116T045900Z\r\nDTEND:20300116T045900Z\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n";
        let items = parse_ics(ics);
        assert_eq!(items.len(), 2);
        assert_eq!(items[0].title, "Essay 2 , English 101");
        assert_eq!(items[0].at.format("%H:%M").to_string(), "23:59");
        assert!(items[1].title.ends_with("continues here"), "{}", items[1].title);
    }

    #[test]
    fn school_work_due_together_is_one_heads_up() {
        assert_eq!(school_heads_up(&[]), None);
        assert_eq!(school_heads_up(&["Due today 11:59 PM: Quiz".into()]).as_deref(), Some("📚 Due today 11:59 PM: Quiz"));
        let eight: Vec<String> = (1..=8).map(|i| format!("Due today 11:59 PM: Lab {i}")).collect();
        let body = school_heads_up(&eight).unwrap();
        assert!(body.starts_with("📚 8 things due soon:"), "{body}");
        assert_eq!(body.lines().filter(|l| l.starts_with("• ")).count(), 6, "{body}");
        assert!(body.contains("Lab 6") && !body.contains("Lab 7"), "{body}");
        assert!(body.ends_with("…and 2 more — ask me “what's due this week?” for the rest."), "{body}");
        assert!(crate::campus::parse("what's due this week?").is_some());
    }

    #[test]
    fn a_grouped_heads_up_keeps_its_items_through_quiet_hours() {
        let body = school_heads_up(&["Due today 11:59 PM: Quiz 9".into(), "Due today 11:59 PM: Lab 9.2.1".into()]).unwrap();
        assert_eq!(held_line(&body), "📚 2 things due soon: Due today 11:59 PM: Quiz 9; Due today 11:59 PM: Lab 9.2.1");
        assert_eq!(held_line("📧 Ana: lunch?"), "📧 Ana: lunch?");
        let eight: Vec<String> = (1..=8).map(|i| format!("Due today 11:59 PM: Lab 9.{i}.1 Conducting Vulnerability Scanning Using Nessus — Incident Response and Handling (ITSY-2342)")).collect();
        let kept = held_line(&school_heads_up(&eight).unwrap());
        assert!(kept.contains("Lab 9.6.1") && kept.ends_with("for the rest."), "the whole list survives: {kept}");
        assert!(held_line(&"x".repeat(5000)).chars().count() <= 1201);
    }

    #[test]
    fn work_already_handed_in_gets_no_heads_up() {
        let mut st = State::default();
        let soon = Local::now() + chrono::Duration::hours(5);
        st.school = vec![
            Due { uid: "done".into(), title: "Journal".into(), at: soon, done: Some(true) },
            Due { uid: "todo".into(), title: "Lab 9.2.1".into(), at: soon, done: Some(false) },
            Due { uid: "feed".into(), title: "Quiz".into(), at: soon, done: None },
        ];
        let lines = school_due_soon(&mut st);
        assert_eq!(lines.len(), 2, "{lines:?}");
        assert!(!lines.iter().any(|l| l.contains("Journal")), "{lines:?}");
    }

    #[test]
    fn school_work_is_told_once_per_stage() {
        let mut st = State::default();
        st.school = vec![Due { uid: "a".into(), title: "Quiz".into(), at: Local::now() + chrono::Duration::hours(5), done: None }];
        assert_eq!(school_due_soon(&mut st).len(), 1);
        assert_eq!(school_due_soon(&mut st).len(), 0);
        st.school[0].at = Local::now() + chrono::Duration::minutes(90);
        assert_eq!(school_due_soon(&mut st).len(), 1);
        assert_eq!(school_due_soon(&mut st).len(), 0);
    }

    #[test]
    fn brief_time_parses() {
        assert!(!brief_due("nonsense"));
        assert!(!brief_due("25"));
    }
}

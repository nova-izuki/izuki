//! Screen time — "how long was I on YouTube today?", "what did I spend most
//! time on?". Every few seconds while you're at the PC, the app in front (or
//! the big site in a browser: YouTube, Netflix, Instagram…) gets the time
//! counted. Only names and minutes are kept — never titles or what was on
//! screen — on this PC, for two weeks.

use std::collections::BTreeMap;
use std::path::PathBuf;
use std::time::Duration;

use parking_lot::Mutex;

/// day ("2026-10-04") → name → seconds.
type Days = BTreeMap<String, BTreeMap<String, u64>>;

static DAYS: Mutex<Option<Days>> = Mutex::new(None);
const TICK: u64 = 10;

fn path() -> PathBuf {
    crate::store::data_dir().join("screentime.json")
}

fn today() -> String {
    chrono::Local::now().format("%Y-%m-%d").to_string()
}

fn with<T>(f: impl FnOnce(&mut Days) -> T) -> T {
    let mut g = DAYS.lock();
    let days = g.get_or_insert_with(|| std::fs::read_to_string(path()).ok().and_then(|s| serde_json::from_str(&s).ok()).unwrap_or_default());
    f(days)
}

/// Big sites people ask about, found in a browser tab's title.
const SITES: &[(&str, &str)] = &[
    ("youtube", "YouTube"), ("netflix", "Netflix"), ("instagram", "Instagram"), ("tiktok", "TikTok"), ("facebook", "Facebook"),
    ("whatsapp", "WhatsApp"), ("gmail", "Gmail"), ("outlook", "Outlook"), ("blackboard", "Blackboard"), ("canvas", "Canvas"),
    ("chatgpt", "ChatGPT"), ("reddit", "Reddit"), ("spotify", "Spotify"), ("twitch", "Twitch"), ("linkedin", "LinkedIn"),
    ("google docs", "Google Docs"), ("- google sheets", "Google Sheets"), ("amazon", "Amazon"), ("disney+", "Disney+"),
    ("prime video", "Prime Video"), (" / x", "X"), ("snapchat", "Snapchat"), ("pinterest", "Pinterest"), ("discord", "Discord"),
];

const APPS: &[(&str, &str)] = &[
    ("chrome", "Chrome"), ("msedge", "Edge"), ("firefox", "Firefox"), ("brave", "Brave"), ("winword", "Word"), ("excel", "Excel"),
    ("powerpnt", "PowerPoint"), ("code", "VS Code"), ("explorer", "File Explorer"), ("spotify", "Spotify"), ("discord", "Discord"),
    ("whatsapp", "WhatsApp"), ("teams", "Teams"), ("ms-teams", "Teams"), ("zoom", "Zoom"), ("steam", "Steam"), ("notepad", "Notepad"),
    ("onenote", "OneNote"), ("outlook", "Outlook"), ("olk", "Outlook"), ("vlc", "VLC"), ("photoshop", "Photoshop"), ("telegram", "Telegram"),
];

/// What to count the window in front as: a known site, else the app.
pub fn name_for(app: &str, title: &str) -> Option<String> {
    let a = app.to_lowercase();
    let a = a.trim_end_matches(".exe");
    if a.is_empty() || a.contains("izuki") || a == "lockapp" || a == "searchhost" || a == "shellexperiencehost" {
        return None;
    }
    let browser = ["chrome", "msedge", "firefox", "brave", "opera", "vivaldi", "arc"].contains(&a);
    if browser {
        let t = title.to_lowercase();
        if let Some((_, site)) = SITES.iter().find(|(k, _)| t.contains(k)) {
            return Some(site.to_string());
        }
    }
    Some(APPS.iter().find(|(k, _)| a == *k).map(|(_, n)| n.to_string()).unwrap_or_else(|| {
        let mut c = a.chars();
        c.next().map(|f| f.to_uppercase().collect::<String>() + c.as_str()).unwrap_or_default()
    }))
}

pub fn spawn() {
    std::thread::spawn(|| {
        let mut since_save = 0u64;
        loop {
            std::thread::sleep(Duration::from_secs(TICK));
            let Some(store) = crate::state::try_store() else { continue };
            if !store.settings().screen_time_enabled || crate::buddy::idle_secs() > 120 {
                continue;
            }
            let Some(name) = name_for(&crate::uia::foreground_app(), &crate::uia::foreground_title()) else { continue };
            let day = today();
            with(|d| {
                *d.entry(day).or_default().entry(name).or_insert(0) += TICK;
                while d.len() > 14 {
                    let first = d.keys().next().cloned().unwrap_or_default();
                    d.remove(&first);
                }
            });
            since_save += TICK;
            if since_save >= 60 {
                since_save = 0;
                with(|d| {
                    if let Ok(s) = serde_json::to_string(d) {
                        let _ = std::fs::write(path(), s);
                    }
                });
            }
        }
    });
}

/// Today's top things, (name, minutes), most first.
pub fn top_today(n: usize) -> Vec<(String, u64)> {
    let day = today();
    with(|d| {
        let mut v: Vec<(String, u64)> = d.get(&day).map(|m| m.iter().map(|(k, s)| (k.clone(), s / 60)).collect()).unwrap_or_default();
        v.sort_by(|a, b| b.1.cmp(&a.1));
        v.retain(|(_, m)| *m > 0);
        v.truncate(n);
        v
    })
}

/// The question is about time at the PC: an app or site ("on YouTube"), the
/// PC or screen itself. "How long is a week" or "my commute yesterday" is not.
fn on_screen(s: &str) -> bool {
    on_screen_words(s) || with(|d| d.values().flat_map(|day| day.keys()).any(|k| in_use(s, k)))
}

/// The app or site is named as something used: "on Netflix", "watching
/// Netflix", "using Word". A bare name is not ("a zoom call", "a steam engine
/// using coal").
fn in_use(s: &str, name: &str) -> bool {
    let cues = ["on", "in", "using", "use", "used", "watching", "watch", "playing", "browsing"];
    // "on Google Chrome", "using Microsoft Word": the brand may sit between.
    cues.iter().any(|cue| ["", "google ", "microsoft "].iter().any(|brand| mentions(s, &format!("{cue} {brand}{name}"))))
}

/// The words alone (no counted apps): what the tests can check without data.
fn on_screen_words(s: &str) -> bool {
    let words = ["my pc", "my computer", "my laptop", "the pc", "the computer", "my screen", "on screen", "on the screen", "apps", "app ", "online", "on youtube", "on my phone", "playing games", "video games", "gaming", "browsing", "on the internet", "on social media", "on the web"];
    words.iter().any(|w| s.contains(w)) || SITES.iter().chain(APPS).any(|(_, n)| in_use(s, n))
}

pub fn is_question(said: &str) -> bool {
    let s = said.to_lowercase();
    s.contains("screen time")
        || (s.contains("how long") || s.contains("how much time")) && on_screen(&s) && !s.contains("timer") && !s.contains("left")
        || s.contains("what did i spend") || s.contains("spend most time") || s.contains("spent most time")
}

pub fn answer(said: &str) -> String {
    if !crate::state::try_store().is_some_and(|s| s.settings().screen_time_enabled) {
        return "Screen time is off — turn it on under Talk to Izuki → Screen time, and I'll start counting.".into();
    }
    let s = said.to_lowercase();
    let (days, when) = span(&s, chrono::Local::now().date_naive());
    let totals: BTreeMap<String, u64> = with(|d| {
        let mut t = BTreeMap::new();
        for day in &days {
            for (k, secs) in d.get(day).into_iter().flatten() {
                *t.entry(k.clone()).or_insert(0) += secs;
            }
        }
        t
    });
    answer_from(&totals, &s, when)
}

/// Which days the question means: today, yesterday, this week (Monday to
/// today), last week (the Monday to Sunday before) or the last 7 days.
fn span(s: &str, now: chrono::NaiveDate) -> (Vec<String>, &'static str) {
    use chrono::Datelike;
    let day = |d: chrono::NaiveDate| d.format("%Y-%m-%d").to_string();
    let monday = now - chrono::Duration::days(now.weekday().num_days_from_monday() as i64);
    if s.contains("past week") || s.contains("last 7 days") || s.contains("last seven days") {
        return ((0..7).rev().map(|i| day(now - chrono::Duration::days(i))).collect(), "in the last 7 days");
    }
    if s.contains("last week") {
        let start = monday - chrono::Duration::days(7);
        return ((0..7).map(|i| day(start + chrono::Duration::days(i))).collect(), "last week");
    }
    if s.contains("this week") {
        return ((0..=(now - monday).num_days()).map(|i| day(monday + chrono::Duration::days(i))).collect(), "this week");
    }
    if s.contains("yesterday") {
        return (vec![day(now - chrono::Duration::days(1))], "yesterday");
    }
    (vec![day(now)], "today")
}

fn answer_from(totals: &BTreeMap<String, u64>, s: &str, when: &str) -> String {
    if totals.is_empty() {
        return format!("I don't have any screen time counted {when} yet.");
    }
    let pretty = |secs: u64| {
        let m = secs / 60;
        if m >= 60 { format!("{} h {} min", m / 60, m % 60) } else { format!("{} min", m.max(1)) }
    };
    // One thing asked about: "on YouTube".
    if let Some((name, secs)) = totals.iter().find(|(k, _)| mentions(s, k)) {
        return format!("You've spent {} on {name} {when}.", pretty(*secs));
    }
    // A known app or site was asked about, with no time counted for it.
    if let Some(name) = SITES.iter().map(|(_, n)| *n).chain(APPS.iter().map(|(_, n)| *n)).find(|n| mentions(s, n)) {
        return format!("You haven't spent any time on {name} {when}.");
    }
    let total: u64 = totals.values().sum();
    let mut v: Vec<(&String, &u64)> = totals.iter().collect();
    v.sort_by(|a, b| b.1.cmp(a.1));
    let top: Vec<String> = v.iter().take(3).map(|(k, secs)| format!("{k} {}", pretty(**secs))).collect();
    format!("{} on the PC {when} — most of it on {}.", pretty(total).replace("min", "minutes"), top.join(", "))
}

/// Does the question name this app or site as its own word, not inside
/// another word? "X" must not match "texting"; "Word" must not match "wordle".
fn mentions(s: &str, name: &str) -> bool {
    let needle = name.to_lowercase();
    if needle.is_empty() { return false; }
    s.match_indices(&needle).any(|(at, m)| {
        let before = s[..at].chars().next_back();
        let after = s[at + m.len()..].chars().next();
        let edge = |c: Option<char>| c.is_none_or(|ch| !ch.is_alphanumeric());
        edge(before) && edge(after)
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn counts_apps_and_big_sites() {
        assert_eq!(name_for("chrome.exe", "Burna Boy - Last Last - YouTube - Google Chrome").as_deref(), Some("YouTube"));
        assert_eq!(name_for("msedge.exe", "Some article - Microsoft Edge").as_deref(), Some("Edge"));
        assert_eq!(name_for("WINWORD.EXE", "Essay.docx - Word").as_deref(), Some("Word"));
        assert_eq!(name_for("izuki.exe", "Izuki"), None);
        assert!(is_question("how long was I on youtube today"));
        assert!(is_question("what's my screen time"));
        assert!(!is_question("how long is left on the timer"));
        // Time that isn't at the PC is not screen time (the app names come
        // from the counted data, which unit tests never read).
        assert!(!on_screen_words("how long is a week"));
        assert!(!on_screen_words("how much time did i spend on my commute yesterday"));
        assert!(on_screen_words("how long have i been on my pc today"));
        assert!(on_screen_words("how long was i on netflix today"));
        assert!(!on_screen_words("how long is a zoom call"));
        assert!(on_screen_words("how long was i watching netflix today"));
        assert!(on_screen_words("how much time did i spend on discord"));
        assert!(on_screen_words("how long was i on google chrome yesterday"));
        assert!(on_screen_words("how long have i been using microsoft word"));
        assert!(!on_screen_words("how long does a steam engine run using coal"));
        assert!(!on_screen_words("how long did i spend playing football"));
        assert!(on_screen_words("how long have i been playing games today"));
        assert!(in_use("how long was i in zoom today", "Zoom") && !in_use("how long is a zoom call", "Zoom"), "recorded names need the same cue");
        let mut t = BTreeMap::new();
        t.insert("YouTube".to_string(), 5400);
        t.insert("Word".to_string(), 1800);
        assert_eq!(answer_from(&t, "how long was i on youtube today", "today"), "You've spent 1 h 30 min on YouTube today.");
        assert!(answer_from(&t, "screen time", "today").starts_with("2 h 0 minutes on the PC today — most of it on YouTube"));
    }

    #[test]
    fn names_match_only_as_whole_words() {
        let mut t = BTreeMap::new();
        t.insert("X".to_string(), 600);
        t.insert("Word".to_string(), 1800);
        assert_eq!(answer_from(&t, "how long was i on x today", "today"), "You've spent 10 min on X today.");
        let texting = answer_from(&t, "how long was i on texting today", "today");
        assert!(texting.contains("on the PC today"), "{texting}");
        assert!(!texting.starts_with("You've spent"), "{texting}");
        let wordle = answer_from(&t, "how long did i spend on wordle today", "today");
        assert!(wordle.contains("on the PC today"), "{wordle}");
        assert!(!wordle.starts_with("You've spent"), "{wordle}");
        assert_eq!(answer_from(&t, "how long was i on youtube today", "today"), "You haven't spent any time on YouTube today.");
    }

    #[test]
    fn weeks_mean_monday_to_now_and_the_week_before() {
        let wed = chrono::NaiveDate::from_ymd_opt(2026, 12, 23).unwrap(); // a Wednesday
        assert_eq!(span("screen time this week", wed), (vec!["2026-12-21".into(), "2026-12-22".into(), "2026-12-23".into()], "this week"));
        let (last, when) = span("how long was i on youtube last week", wed);
        assert_eq!((last.first().unwrap().as_str(), last.last().unwrap().as_str(), last.len(), when), ("2026-12-14", "2026-12-20", 7, "last week"));
        let (past, when) = span("screen time for the past week", wed);
        assert_eq!((past[0].as_str(), past[6].as_str(), when), ("2026-12-17", "2026-12-23", "in the last 7 days"));
        assert_eq!(span("screen time yesterday", wed), (vec!["2026-12-22".into()], "yesterday"));
        assert_eq!(span("what's my screen time", wed).1, "today");
        assert!(is_question("how long was i on youtube this week"));
    }
}

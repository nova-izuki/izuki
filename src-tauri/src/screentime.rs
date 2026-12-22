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

pub fn is_question(said: &str) -> bool {
    let s = said.to_lowercase();
    s.contains("screen time")
        || (s.contains("how long") || s.contains("how much time")) && (s.contains(" on ") || s.contains("spent") || s.contains("today") || s.contains("yesterday")) && !s.contains("timer") && !s.contains("left")
        || s.contains("what did i spend") || s.contains("spend most time") || s.contains("spent most time")
}

pub fn answer(said: &str) -> String {
    if !crate::state::try_store().is_some_and(|s| s.settings().screen_time_enabled) {
        return "Screen time is off — turn it on under Talk to Izuki → Screen time, and I'll start counting.".into();
    }
    let s = said.to_lowercase();
    let day = if s.contains("yesterday") {
        (chrono::Local::now() - chrono::Duration::days(1)).format("%Y-%m-%d").to_string()
    } else {
        today()
    };
    let when = if s.contains("yesterday") { "yesterday" } else { "today" };
    let totals: BTreeMap<String, u64> = with(|d| d.get(&day).cloned().unwrap_or_default());
    answer_from(&totals, &s, when)
}

fn answer_from(totals: &BTreeMap<String, u64>, s: &str, when: &str) -> String {
    if totals.is_empty() {
        return format!("I don't have any screen time counted for {when} yet.");
    }
    let pretty = |secs: u64| {
        let m = secs / 60;
        if m >= 60 { format!("{} h {} min", m / 60, m % 60) } else { format!("{} min", m.max(1)) }
    };
    // One thing asked about: "on YouTube".
    if let Some((name, secs)) = totals.iter().find(|(k, _)| mentions(s, k)) {
        return format!("You've spent {} on {name} {when}.", pretty(*secs));
    }
    let no_time = |name: &str| format!("You haven't spent any time on {name} {when}.");
    // A known app or site was asked about, with no time counted for it.
    if let Some(name) = SITES.iter().map(|(_, n)| *n).chain(APPS.iter().map(|(_, n)| *n)).find(|n| mentions(s, n)) {
        return no_time(name);
    }
    // Any other app or site named after "on", "using", "use" or "in", with
    // no time counted for it: say so plainly instead of giving the day's total.
    if let Some(name) = asked_name(s) {
        return no_time(&name);
    }
    let total: u64 = totals.values().sum();
    let mut v: Vec<(&String, &u64)> = totals.iter().collect();
    v.sort_by(|a, b| b.1.cmp(a.1));
    let top: Vec<String> = v.iter().take(3).map(|(k, secs)| format!("{k} {}", pretty(**secs))).collect();
    format!("{} on the PC {when} — most of it on {}.", pretty(total).replace("min", "minutes"), top.join(", "))
}

/// The app or site the question asks about: "how long was I on Notion today?"
/// → "Notion". None when it asks about the PC in general ("on my computer",
/// "on the PC on Monday"), a time ("in the morning") or a thing that is not
/// an app ("in the meeting", "on a call with mom").
fn asked_name(s: &str) -> Option<String> {
    const MARKERS: &[&str] = &[" on ", " in ", " using ", " use "];
    // Every marker, latest first, so "on Notion in the morning" and "on my PC
    // on Monday" still find the one that names something.
    let mut spots: Vec<usize> = Vec::new();
    for m in MARKERS {
        for (at, _) in s.match_indices(m) {
            spots.push(at + m.len());
        }
    }
    spots.sort_unstable_by(|a, b| b.cmp(a));
    spots.into_iter().find_map(|from| name_in(&s[from..]))
}

/// The app or site named at the start of `rest`, if it looks like one.
fn name_in(rest: &str) -> Option<String> {
    const AFTER: &[&str] = &[
        "today", "yesterday", "tomorrow", "tonight", "now", "right", "so", "far", "this", "last", "week",
        "weekend", "weekday", "month", "year", "morning", "afternoon", "evening", "night", "noon",
        "midnight", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
        "currently", "lately", "recently", "total", "overall", "most", "please",
    ];
    const BEFORE: &[&str] = &["the", "my", "a", "an", "your", "our"];
    const CUT: &[&str] = &[
        "on", "in", "at", "to", "for", "with", "and", "or", "while", "watching", "during", "before",
        "after", "by", "about", "from", "of", "when", "where", "that", "which", "but", "as", "since",
        "until", "using", "use",
    ];
    const NOUNS: &[&str] = &[
        "app", "apps", "application", "site", "sites", "website", "websites", "web", "tab", "page",
        "program", "software", "browser", "window", "pc", "computer",
    ];
    const GENERAL: &[&str] = &[
        "pc", "computer", "laptop", "desktop", "phone", "device", "screen", "chromebook", "tablet",
        "ipad", "internet", "online", "web", "it", "that", "something", "anything", "stuff", "things",
        "meeting", "meetings", "call", "calls", "break", "class", "classes", "work", "school", "bed",
        "church", "gym", "lunch", "dinner", "breakfast", "vacation", "holiday", "trip", "commute",
        "reading", "studying", "writing",
    ];
    let clean = |raw: &str| -> String {
        let w = raw
            .trim_matches(|c: char| !c.is_alphanumeric() && c != '+' && c != '#')
            .to_lowercase();
        let w = w.strip_suffix("'s").or_else(|| w.strip_suffix("’s")).unwrap_or(&w);
        w.trim_matches(|c: char| matches!(c, '\u{27}' | '\u{2019}')).to_string()
    };
    let mut words: Vec<String> = rest.split_whitespace().map(clean).filter(|w| !w.is_empty()).collect();
    while words.last().is_some_and(|w| AFTER.contains(&w.as_str())) { words.pop(); }
    while words.first().is_some_and(|w| BEFORE.contains(&w.as_str())) { words.remove(0); }
    if let Some(at) = words.iter().position(|w| CUT.contains(&w.as_str())) { words.truncate(at); }
    while words.last().is_some_and(|w| NOUNS.contains(&w.as_str())) { words.pop(); }
    if words.is_empty() || words.len() > 4 || words.iter().all(|w| GENERAL.contains(&w.as_str())) {
        return None;
    }
    Some(words.iter().map(|w| {
        let mut c = w.chars();
        c.next().map(|first| first.to_uppercase().collect::<String>() + c.as_str()).unwrap_or_default()
    }).collect::<Vec<_>>().join(" "))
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
        assert!(is_question("how long did i use figma today"));
        assert!(!is_question("how long is left on the timer"));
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
        assert_eq!(texting, "You haven't spent any time on Texting today.");
        let wordle = answer_from(&t, "how long did i spend on wordle today", "today");
        assert_eq!(wordle, "You haven't spent any time on Wordle today.");
        assert_eq!(answer_from(&t, "how long was i on youtube today", "today"), "You haven't spent any time on YouTube today.");
    }

    #[test]
    fn says_plainly_when_an_asked_app_or_site_has_no_time() {
        let mut t = BTreeMap::new();
        t.insert("YouTube".to_string(), 5400);
        t.insert("Word".to_string(), 1800);
        assert_eq!(answer_from(&t, "how long was i on notion today", "today"), "You haven't spent any time on Notion today.");
        assert_eq!(answer_from(&t, "how long did i use figma today", "today"), "You haven't spent any time on Figma today.");
        assert_eq!(answer_from(&t, "how much time did i spend using google docs yesterday", "yesterday"), "You haven't spent any time on Google Docs yesterday.");
        // The PC itself, or no name at all, still gets the day's total.
        assert!(answer_from(&t, "how long was i on the pc today", "today").starts_with("2 h 0 minutes on the PC today"));
        assert!(answer_from(&t, "how long was i on my computer today", "today").starts_with("2 h 0 minutes on the PC today"));
        assert!(answer_from(&t, "what did i spend most time on?", "today").starts_with("2 h 0 minutes on the PC today"));
        // A possessive and a time phrase after the name still find the name.
        assert_eq!(answer_from(&t, "how long was i on notion's website today", "today"), "You haven't spent any time on Notion today.");
        assert_eq!(answer_from(&t, "how long was i on notion in the morning", "today"), "You haven't spent any time on Notion today.");
        assert_eq!(answer_from(&t, "how long was i on notion on my phone today", "today"), "You haven't spent any time on Notion today.");
        // Ordinary questions that are not about an app keep the total.
        assert!(answer_from(&t, "how long was i on my pc on monday", "today").starts_with("2 h 0 minutes on the PC today"));
        assert!(answer_from(&t, "how long was i in the meeting today", "today").starts_with("2 h 0 minutes on the PC today"));
        assert!(answer_from(&t, "how long was i on the phone with mom today", "today").starts_with("2 h 0 minutes on the PC today"));
        assert!(answer_from(&t, "how long was i on a call with mom today", "today").starts_with("2 h 0 minutes on the PC today"));
        assert!(answer_from(&t, "how long was i on break today", "today").starts_with("2 h 0 minutes on the PC today"));
        // A name with time counted still gets its own time.
        assert_eq!(answer_from(&t, "how long was i on youtube today", "today"), "You've spent 1 h 30 min on YouTube today.");
    }
}

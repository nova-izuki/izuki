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
fn on_screen(s: &str, check_recorded: impl FnOnce(&str, Option<&str>) -> bool) -> bool {
    if let Some(name) = asked_name(s) {
        // A named target takes precedence over incidental app words later in
        // the request ("in Houston using Chrome" is not Chrome time).
        return known_name(&name) || explicit_screen_cue(s, &name) ||
            check_recorded(s, Some(&name));
    }
    on_screen_words(s) || check_recorded(s, None)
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
    let words = ["my pc", "my computer", "my laptop", "the pc", "the computer", "my screen", "on screen", "on the screen", "online", "on youtube", "on my phone", "playing games", "video games", "gaming", "on the internet", "on social media", "on the web"];
    words.iter().any(|w| s.contains(w)) || SITES.iter().chain(APPS).any(|(_, n)| in_use(s, n)) || APP_HINTS.iter().any(|n| in_use(s, n))
}

/// Names people commonly ask about even before we have counted them. These
/// are routing hints, NOT additional sites that the sampler claims to track.
const APP_HINTS: &[&str] = &["Notion", "Figma", "Wordle", "FL Studio", "Cakewalk", "REAPER", "Ableton Live", "Blender", "Obsidian", "PowerToys"];

fn explicit_screen_cue(s: &str, name: &str) -> bool {
    s.contains("screen time") ||
        ["app", "application", "site", "website", "browser", "program"].iter().any(|kind| mentions(s, &format!("{name} {kind}")) || mentions(s, &format!("{name}'s {kind}"))) ||
        (!name.contains(' ') && name.rsplit_once('.').is_some_and(|(host, suffix)| !host.is_empty() && (2..=6).contains(&suffix.len()) && suffix.chars().all(|c| c.is_ascii_alphabetic())))
}

fn recorded_match(recorded: &str, asked: &str) -> bool {
    let plain = asked.strip_prefix("google ").or_else(|| asked.strip_prefix("microsoft ")).unwrap_or(asked);
    recorded.eq_ignore_ascii_case(asked) || recorded.eq_ignore_ascii_case(plain)
}

fn known_name(name: &str) -> bool {
    SITES.iter().chain(APPS).map(|(_, n)| *n).chain(APP_HINTS.iter().copied())
        .any(|n| recorded_match(n, name))
}

/// Extract a candidate from explicit usage/duration wording; routing separately requires screen context.
/// Only explicit first-person usage/duration questions can name an unknown
/// app. Do not interpret every "on" or "in" (travel, meetings, shifts, etc.)
/// as a screen-time question. Known/recorded apps also have their own cues.
fn asked_name(s: &str) -> Option<String> {
    const PREFIXES: &[&str] = &[
        "how long was i on ", "how long was i in ", "how long was i using ", "how long was i watching ",
        "how long have i been on ", "how long have i been in ", "how long have i been using ", "how long did i use ", "how long did i watch ",
        "how long did i spend on ", "how long did i spend in ", "how long did i spend using ", "how much time did i spend on ",
        "how much time did i spend using ", "how much time did i spend in ", "how much time have i spent on ", "how much time have i spent using ",
        "how much time was i on ", "screen time on ", "screen time in ", "what's my screen time on ", "what is my screen time on ", "show my screen time on ", "my screen time on ", "screen time for ", "what was my screen time on ", "how much screen time on ", "how much screen time did i have on ",
    ];
    const STOP: &[&str] = &[
        "today", "yesterday", "tomorrow", "tonight", "now", "right", "this", "last", "past", "week",
        "morning", "afternoon", "evening", "night", "monday", "tuesday", "wednesday", "thursday",
        "friday", "saturday", "sunday", "on", "in", "at", "with", "for", "and", "or", "before",
        "after", "since", "during", "please", "currently", "lately", "total", "overall",
    ];
    const GENERAL: &[&str] = &[
        "pc", "computer", "laptop", "desktop", "phone", "tablet", "device", "screen", "internet", "web",
        "online", "social", "media", "games", "gaming", "meeting", "meetings", "call", "calls", "break",
        "shift", "work", "job", "school", "class", "classes", "commute", "trip", "bus", "train", "plane",
        "road", "gym", "foot", "vacation", "holiday", "lunch", "dinner", "breakfast", "texting", "reading",
        "medication", "medicine", "antibiotics", "antibiotic", "treatment", "hold", "leave", "diet", "probation",
        "studying", "writing", "it", "that", "anything", "something", "stuff", "things",
    ];
    let s = s.trim().trim_start_matches("hey nova").trim_start_matches([',', ' ']);
    let rest = PREFIXES.iter().find_map(|p| s.strip_prefix(p))?;
    let words = rest.split_whitespace().map(|w| {
        let w = w.trim_matches(|c: char| !c.is_alphanumeric() && c != '+' && c != '#');
        w.strip_suffix("'s").or_else(|| w.strip_suffix("’s")).unwrap_or(w)
    });
    let mut words: Vec<&str> = words.skip_while(|w| ["my", "the", "a", "an", "your"].contains(w))
        .take_while(|w| !STOP.contains(w)).filter(|w| !w.is_empty()).collect();
    while words.last().is_some_and(|w| ["app", "application", "site", "website", "tab", "browser", "program"].contains(w)) { words.pop(); }
    if words.is_empty() || words.len() > 4 || GENERAL.contains(&words[0]) || words[0].chars().all(|c| c.is_ascii_digit()) {
        return None;
    }
    Some(words.join(" "))
}

fn other_device(s: &str) -> bool {
    const DEVICES: &[&str] = &["phone", "cell phone", "mobile phone", "mobile", "tablet", "ipad", "iphone", "android", "android phone",
        "another pc", "another computer", "other pc", "other computer", "other laptop", "second pc", "second computer"];
    ["on", "in", "using", "use", "used", "for"].iter().any(|cue|
        ["", "my ", "the ", "a ", "an ", "your "].iter().any(|article|
            DEVICES.iter().any(|device| mentions(s, &format!("{cue} {article}{device}")))))
}

/// The sampler stores dates, not hours; the existing span selector supports
/// only these named windows. Reject another precision before aggregating, so
/// a request for last night, Monday or an exact date cannot become today's sum.
fn coverage_limit(s: &str) -> Option<&'static str> {
    const DAYPARTS: &[&str] = &["morning", "afternoon", "evening", "night", "tonight", "noon", "midnight"];
    const WEEKDAYS: &[&str] = &["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
        "mon", "tue", "wed", "thu", "fri", "sat", "sun"];
    const MONTHS: &[&str] = &["january", "february", "march", "april", "may", "june", "july", "august",
        "september", "october", "november", "december", "jan", "feb", "mar", "apr", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
    let words: Vec<&str> = s.split_whitespace().map(|w| w.trim_matches(|c: char| !c.is_alphanumeric() && c != ':' && c != '/' && c != '-')).filter(|w| !w.is_empty()).collect();
    let numeric = |w: &str| w.chars().next().is_some_and(|c| c.is_ascii_digit());
    let time_number = |w: &str| numeric(w) || ["one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve"].contains(&w);
    if words.iter().any(|w| DAYPARTS.contains(w) || *w == "am" || *w == "pm" ||
        (numeric(w) && (w.ends_with("am") || w.ends_with("pm") || w.contains(':')))) ||
        words.windows(2).any(|p| p[0] == "at" && time_number(p[1])) {
        return Some("I count daily screen-time totals, not a time-of-day breakdown.");
    }
    // Month tokens only imply a date with a number beside them, or a date
    // preposition ("in July"); avoid treating ordinary "may" as a month.
    let date = words.iter().any(|w| WEEKDAYS.contains(w) ||
        (numeric(w) && (w.contains('/') || w.contains('-') || w.contains('.') || w.ends_with("st") || w.ends_with("nd") || w.ends_with("rd") || w.ends_with("th") || w.parse::<u16>().is_ok_and(|year| (1900..=2100).contains(&year))))) ||
        words.windows(2).any(|p| (MONTHS.contains(&p[0]) && numeric(p[1])) ||
            (numeric(p[0]) && MONTHS.contains(&p[1])) ||
            (["in","on","last","this"].contains(&p[0]) && MONTHS.contains(&p[1])));
    let rolling = ["past week", "last 7 days", "last seven days", "past 7 days", "past seven days"].iter().any(|p| s.contains(p));
    let named_spans = usize::from(mentions(s, "today")) + usize::from(mentions(s, "yesterday")) +
        usize::from(mentions(s, "this week")) + usize::from(mentions(s, "last week")) + usize::from(rolling);
    // Drop recognized rolling/day spans before checking for an additional
    // unsupported range ("last 7 days and the past 2 days" is not one span).
    let mut remainder = s.to_string();
    for span in ["past week", "last 7 days", "last seven days", "past 7 days", "past seven days", "this week", "last week", "today", "yesterday"] {
        remainder = remainder.replace(span, "");
    }
    let extra: Vec<&str> = remainder.split_whitespace().map(|w| w.trim_matches(|c: char| !c.is_alphanumeric())).collect();
    let units = extra.iter().any(|w| ["months","month","years","year","weekend","weekends","weeks","days","week","fortnight"].contains(w)) ||
        extra.windows(2).any(|p| (time_number(p[0]) || ["last","past","previous"].contains(&p[0])) && ["hours","hour","minutes","minute","seconds","second"].contains(&p[1]));
    let relative = words.iter().any(|w| ["ago","between","since","until","tomorrow","ever"].contains(w)) ||
        words.windows(2).any(|p| ["from","before","after"].contains(&p[0]) &&
            (time_number(p[1]) || WEEKDAYS.contains(&p[1]) || MONTHS.contains(&p[1]) || ["today","yesterday","last","this"].contains(&p[1])));
    if date || relative || named_spans > 1 || units || s.contains("all time") {
        return Some("I can report today, yesterday, this week, last week, or the last 7 days, not that exact date or range.");
    }
    None
}

pub fn is_question(said: &str) -> bool {
    question_with(said, |s, target| with(|d| d.values().flat_map(|day| day.keys()).any(|k| {
        target.map_or_else(|| in_use(s, k), |name| recorded_match(k, name))
    })))
}

// The routing decision can be tested with synthetic counted names without
// opening the user's real screen-time store.
fn question_with(said: &str, check_recorded: impl FnOnce(&str, Option<&str>) -> bool) -> bool {
    let s = said.to_lowercase().replace('\u{2019}', "'");
    s.contains("screen time")
        || (s.contains("how long") || s.contains("how much time")) && !s.contains("timer") && !s.contains("left") && on_screen(&s, check_recorded)
        || s.contains("what did i spend most time") || s.contains("what did i spend time on") || s.contains("spend most time") || s.contains("spent most time")
}

pub fn answer(said: &str) -> String {
    if !crate::state::try_store().is_some_and(|s| s.settings().screen_time_enabled) {
        return "Screen time is off — turn it on under Talk to Izuki → Screen time, and I'll start counting.".into();
    }
    let s = said.to_lowercase().replace('\u{2019}', "'");
    // A report about another device or unsupported window needs no log read.
    if other_device(&s) || coverage_limit(&s).is_some() { return answer_from(&BTreeMap::new(), &s, "today"); }
    let (days, when) = span(&s, chrono::Local::now().date_naive());
    let asked = asked_name(&s);
    let (totals, historical_name): (BTreeMap<String, u64>, Option<String>) = with(|d| {
        let historical_name = asked.as_ref().and_then(|name| d.values().flat_map(|day| day.keys()).find(|k| recorded_match(k, name)).cloned());
        let mut t = BTreeMap::new();
        for day in &days {
            for (k, secs) in d.get(day).into_iter().flatten() {
                *t.entry(k.clone()).or_insert(0) += secs;
            }
        }
        (t, historical_name)
    });
    answer_from_known(&totals, &s, when, historical_name.as_deref())
}

/// Which days the question means: today, yesterday, this week (Monday to
/// today), last week (the Monday to Sunday before) or the last 7 days.
fn span(s: &str, now: chrono::NaiveDate) -> (Vec<String>, &'static str) {
    use chrono::Datelike;
    let day = |d: chrono::NaiveDate| d.format("%Y-%m-%d").to_string();
    let monday = now - chrono::Duration::days(now.weekday().num_days_from_monday() as i64);
    if s.contains("past week") || s.contains("last 7 days") || s.contains("last seven days") || s.contains("past 7 days") || s.contains("past seven days") {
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
    answer_from_known(totals, s, when, None)
}

fn answer_from_known(totals: &BTreeMap<String, u64>, s: &str, when: &str, historical_name: Option<&str>) -> String {
    if other_device(s) {
        return "I only count screen time on this PC, not on your phone, tablet or another PC.".into();
    }
    if let Some(limit) = coverage_limit(s) { return limit.into(); }
    let pretty = |secs: u64| {
        let m = secs / 60;
        if m >= 60 { format!("{} h {} min", m / 60, m % 60) }
        else if m == 0 && secs > 0 { "less than 1 min".into() }
        else { format!("{} min", m) }
    };
    // Resolve the explicit target before consulting totals. A different app
    // mentioned in the sentence must not stand in for the requested one.
    let known = SITES.iter().chain(APPS).map(|(_, n)| *n);
    let target = if let Some(asked) = asked_name(s) {
        if !known_name(&asked) && !explicit_screen_cue(s, &asked) && !totals.keys().any(|k| recorded_match(k, &asked)) && !historical_name.is_some_and(|k| recorded_match(k, &asked)) {
            return "I only have recorded time for PC apps and sites. Which app or site did you mean?".into();
        }
        totals.keys().map(String::as_str).chain(known.clone()).chain(historical_name)
            .find(|n| recorded_match(n, &asked))
            .map(str::to_string)
            .or_else(|| Some(asked.split_whitespace().map(|w| {
                let mut chars = w.chars();
                chars.next().map(|c| c.to_uppercase().collect::<String>() + chars.as_str()).unwrap_or_default()
            }).collect::<Vec<_>>().join(" ")))
    } else {
        totals.keys().map(String::as_str).chain(known).find(|n| in_use(s, n)).map(str::to_string)
    };
    if let Some(name) = target {
        let secs = totals.iter().find(|(n, _)| n.eq_ignore_ascii_case(&name)).map(|(_, secs)| *secs).unwrap_or(0);
        return if secs == 0 {
            format!("I have no recorded time for {name} {when} on this PC.")
        } else {
            format!("I've recorded {} on {name} {when} on this PC.", pretty(secs))
        };
    }
    if !s.contains("screen time") && !on_screen_words(s) && !s.contains("spend most time") && !s.contains("spent most time") && !s.contains("what did i spend time on") {
        return "I only have recorded time for PC apps and sites. Which app or site did you mean?".into();
    }
    let total: u64 = totals.values().sum();
    if total == 0 {
        return format!("I don't have any screen time counted {when} yet.");
    }
    let mut v: Vec<(&String, &u64)> = totals.iter().filter(|(_, secs)| **secs > 0).collect();
    v.sort_by(|a, b| b.1.cmp(a.1));
    let top: Vec<String> = v.iter().take(3).map(|(k, secs)| format!("{k} {}", pretty(**secs))).collect();
    format!("{} recorded on the PC {when} — most of it on {}.", pretty(total).replace("min", "minutes"), top.join(", "))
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

    fn test_question(s: &str) -> bool { question_with(s, |_, _| false) }

    #[test]
    fn counts_apps_and_big_sites() {
        assert_eq!(name_for("chrome.exe", "Burna Boy - Last Last - YouTube - Google Chrome").as_deref(), Some("YouTube"));
        assert_eq!(name_for("msedge.exe", "Some article - Microsoft Edge").as_deref(), Some("Edge"));
        assert_eq!(name_for("WINWORD.EXE", "Essay.docx - Word").as_deref(), Some("Word"));
        assert_eq!(name_for("izuki.exe", "Izuki"), None);
        assert!(test_question("how long was I on youtube today"));
        assert!(test_question("what's my screen time"));
        assert!(!test_question("how long is left on the timer"));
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
        assert_eq!(answer_from(&t, "how long was i on youtube today", "today"), "I've recorded 1 h 30 min on YouTube today on this PC.");
        assert!(answer_from(&t, "screen time", "today").starts_with("2 h 0 minutes recorded on the PC today — most of it on YouTube"));
    }

    #[test]
    fn names_match_only_as_whole_words() {
        let mut t = BTreeMap::new();
        t.insert("X".to_string(), 600);
        t.insert("Word".to_string(), 1800);
        assert_eq!(answer_from(&t, "how long was i on x today", "today"), "I've recorded 10 min on X today on this PC.");
        let texting = answer_from(&t, "how long was i on texting today", "today");
        assert!(texting.contains("Which app or site"), "{texting}");
        assert!(!texting.starts_with("You've spent"), "{texting}");
        let wordle = answer_from(&t, "how long did i spend on wordle today", "today");
        assert_eq!(wordle, "I have no recorded time for Wordle today on this PC.");
        assert!(!wordle.starts_with("You've spent"), "{wordle}");
        assert_eq!(answer_from(&t, "how long was i on youtube today", "today"), "I have no recorded time for YouTube today on this PC.");
    }

    #[test]
    fn untracked_target_is_not_the_pc_total() {
        let t = BTreeMap::from([("YouTube".to_string(), 5400), ("Word".to_string(), 1800)]);
        assert!(test_question("how long was i on notion today"), "unknown app requests must reach the screen-time route");
        assert!(test_question("how long did i use figma today"));
        assert!(!on_screen_words("how long did i spend on my commute yesterday"));
        assert!(asked_name("how long did i spend on my commute yesterday").is_none());
        assert!(asked_name("how long is a zoom call").is_none());
        assert!(asked_name("how long was i on my shift today").is_none());
        assert!(asked_name("how long was i on medication today").is_none());
        assert_eq!(answer_from(&t, "what's my screen time on figma today", "today"), "I have no recorded time for Figma today on this PC.");
        assert_eq!(answer_from(&t, "how long was i on youtube this morning", "today"), "I count daily screen-time totals, not a time-of-day breakdown.");
        assert_eq!(answer_from(&t, "how long was i on notion on my phone today", "today"), "I only count screen time on this PC, not on your phone, tablet or another PC.");
        assert_eq!(answer_from(&t, "how long was i on notion with youtube open today", "today"), "I have no recorded time for Notion today on this PC.");
        assert_eq!(answer_from(&t, "how long was i using microsoft word", "today"), "I've recorded 30 min on Word today on this PC.");
        for q in ["how long was i on notion today", "how long did i use figma today", "how long was i on youtube yesterday"] {
            let data = if q.contains("youtube") { BTreeMap::new() } else { t.clone() };
            let result = answer_from(&data, q, "today");
            assert!(result.contains("no recorded time"), "{result}");
            assert!(!result.contains("2 h 0 minutes"), "{result}");
        }
    }

    #[test]
    fn route_requires_screen_context_and_respects_coverage() {
        let t = BTreeMap::from([("YouTube".to_string(), 5400), ("Word".to_string(), 1800)]);
        for q in ["how long was i in houston today", "how long was i in houston using chrome today", "how long was i in hospital yesterday", "how long was i in the meeting today", "how long did i use medication today", "how much time did i spend on my commute yesterday"] {
            assert!(!test_question(q), "non-screen question routed: {q}");
        }
        for q in ["how long was i on notion today", "how long did i use figma today", "how long was i on zorb app today", "what's my screen time on zorb today"] {
            assert!(test_question(q), "screen question missed: {q}");
            assert!(answer_from(&t, q, "today").contains("no recorded time"), "{q}");
        }
        assert_eq!(answer_from_known(&t, "how long was i on customtool today", "today", Some("CustomTool")), "I have no recorded time for CustomTool today on this PC.");
        assert!(question_with("how long was i on customtool today", |_, name| name.is_some_and(|n| recorded_match("CustomTool", n))));
        for q in ["what's my screen time on phone today", "how long was i on youtube on phone today", "screen time on my other laptop", "screen time on ipad"] {
            assert!(test_question(q), "{q}");
            assert!(answer_from(&t, q, "today").contains("only count screen time on this PC"), "{q}");
        }
        for q in ["how long was i on youtube yesterday morning", "screen time on youtube last night", "how long was i on youtube monday", "screen time on youtube on december 23", "screen time on youtube 12/23", "screen time on youtube 2026-12-23", "screen time on youtube between 1 and 3", "screen time on youtube two days ago", "screen time on youtube at 3pm", "screen time on youtube last month", "screen time today and yesterday", "screen time on youtube in may", "screen time on youtube in 2025", "screen time on youtube 12.23", "screen time on youtube last 7 days and past 2 days", "screen time on youtube all time"] {
            assert!(test_question(q), "{q}");
            let reply = answer_from(&t, q, "today");
            assert!(reply.contains("daily") || reply.contains("today, yesterday"), "{q}: {reply}");
            assert!(!reply.contains("1 h 30 min") && !reply.contains("2 h 0 minutes"), "{q}: {reply}");
        }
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
        assert!(test_question("how long was i on youtube this week"));
    }
}

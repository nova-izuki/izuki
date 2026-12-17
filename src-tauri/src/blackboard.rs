//! Blackboard beyond due dates: grades, announcements and course materials.
//!
//! Blackboard's own REST API is read through the Izuki browser extension,
//! from the browser where you're already signed in to Blackboard, or else
//! through the Izuki browser's own sign-in — so Izuki never sees or types a
//! password, and reads only what you could see yourself. "Save my biology
//! materials to my notes" keeps each item's own words in Izuki Notes, even
//! when the page won't let you copy or download; what your teacher has
//! locked stays locked and is named. Read only: nothing is submitted or changed. The school's address
//! comes from the calendar link you already gave (campus.rs).
//!
//! Every answer says what it could and couldn't read: a course whose grades
//! Blackboard wouldn't show is named, never silently left out.

use std::time::Duration;

use anyhow::{anyhow, bail, Result};
use serde_json::Value;

#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Want {
    Grades,
    Announcements,
    Materials,
    /// Keep a course's materials, word for word, in Izuki Notes.
    SaveToNotes,
}

#[derive(Debug, Clone, PartialEq)]
pub struct Ask {
    pub want: Want,
    /// A course named in the ask ("biology"), lower-case; empty: all.
    pub course: String,
}

/// "What are my grades?", "my grade in biology", "any new announcements on
/// Blackboard", "course materials for chem".
pub fn parse(said: &str) -> Option<Ask> {
    let s = format!(" {} ", said.to_lowercase().replace(['?', '!', ',', '.'], " "));
    let s = s.split_whitespace().collect::<Vec<_>>().join(" ");
    let s = format!(" {s} ");
    let school = [" blackboard", " class", " course", " my grade", " my grades", " announcement", " materials", " lecture slides", " syllabus"].iter().any(|w| s.contains(w));
    if !school {
        return None;
    }
    // Announcements and materials could be anyone's (Slack, an email, a
    // recipe): only with Blackboard or a class/course named.
    let schooly = [" blackboard", " my class", " my classes", " my course", " my courses", " course ", " class ", " syllabus", " lecture slides", " course materials", " course content"].iter().any(|w| s.contains(w));
    let grade_lookup = s.contains(" my grades") || s.contains(" my grade in ") || s.contains(" my grade for ");
    let saving = [" save", " keep", " put", " add", " copy"].iter().any(|w| s.contains(w)) && s.contains(" notes");
    let course_stuff = [" materials", " content", " slides", " readings", " lectures", " everything", " blackboard", " modules"].iter().any(|w| s.contains(w));
    let want = if saving && course_stuff && schooly {
        Want::SaveToNotes
    } else if grade_lookup || ((s.contains(" grade") || s.contains(" marks ") || s.contains(" gpa ")) && schooly) {
        Want::Grades
    } else if schooly && (s.contains(" announcement") || s.contains(" news from") || s.contains(" any updates")) {
        Want::Announcements
    } else if schooly && (s.contains(" materials") || s.contains(" slides") || s.contains(" syllabus") || s.contains(" course content") || s.contains(" readings") || s.contains(" files in")) {
        Want::Materials
    } else {
        return None;
    };
    let course = [" in ", " for ", " from "]
        .iter()
        .find_map(|w| {
            let at = s.find(w)? + w.len();
            let rest = &s[at..];
            let cut = [" on blackboard", " class", " course", " this week", " today", " please", " to my notes", " into my notes", " to notes", " materials", " slides", " content"].iter().filter_map(|x| rest.find(x)).min().unwrap_or(rest.len());
            let c = rest[..cut].trim().trim_start_matches("my ").trim_start_matches("the ").to_string();
            (c.len() >= 3 && !["blackboard", "school", "all", "my classes", "my courses", "classes", "courses"].contains(&c.as_str())).then_some(c)
        })
        .or_else(|| {
            // "save my biology materials to my notes": the course is named before them.
            let at = [" materials", " slides", " readings", " lectures", " content", " modules"].iter().filter_map(|w| s.find(w)).min()?;
            let head = s[..at].trim_end().trim_end_matches(" course").trim_end_matches(" class");
            let c = head.rsplit([' ']).take_while(|w| !["my", "the", "all", "save", "keep", "copy", "put", "add", "of", "from"].contains(w)).collect::<Vec<_>>();
            let c = c.into_iter().rev().collect::<Vec<_>>().join(" ");
            (c.len() >= 3 && !["blackboard", "course", "class"].contains(&c.as_str())).then_some(c)
        })
        .unwrap_or_default();
    Some(Ask { want, course })
}

/// "https://host" of an address.
fn base_of(url: &str) -> Option<String> {
    let rest = url.trim().strip_prefix("https://").or_else(|| url.trim().strip_prefix("http://"))?;
    let host = rest.split(['/', '?', '#']).next()?.to_lowercase();
    (host.contains('.') && !host.is_empty()).then(|| format!("https://{host}"))
}

/// Blackboard's own website (not a school's).
fn vendor(base: &str) -> bool {
    ["https://blackboard.com", "https://www.blackboard.com", "https://help.blackboard.com"].contains(&base)
}

/// The school's Blackboard address: from the linked calendar feed, else a
/// Blackboard site Izuki opened for you before, else a Blackboard tab open in
/// your browser (remembered once found, so it works after that too).
pub fn host() -> Option<String> {
    let feeds = crate::state::store().settings().school_feeds;
    let from_feed = feeds.iter().find_map(|f| {
        let f = f.trim();
        let base = base_of(f)?;
        (f.contains("/webapps/calendar") || base.contains("blackboard")).then_some(base)
    });
    if from_feed.is_some() {
        return from_feed;
    }
    // Found in a tab before (remembered as "blackboard", whatever its address).
    if let Some(base) = crate::sites::list().into_iter().find(|s| s.name == "blackboard").and_then(|s| base_of(&s.url)).filter(|b| !vendor(b)) {
        return Some(base);
    }
    if let Some(base) = crate::sites::school_site().and_then(|u| base_of(&u)).filter(|b| b.contains("blackboard") && !vendor(b)) {
        return Some(base);
    }
    // A bookmark called Blackboard, or a Blackboard open in the Izuki browser.
    let here = base_of(&crate::browser::current_url()).filter(|b| b.contains("blackboard"));
    let mine = [crate::bookmarks::find("blackboard").and_then(|u| base_of(&u)), here];
    if let Some(base) = mine.into_iter().flatten().find(|b| !vendor(b)) {
        crate::sites::remember("blackboard", &base);
        return Some(base);
    }
    if !crate::ext::connected() {
        return None;
    }
    let tabs = crate::ext::request("lmstabs", serde_json::json!({}), Duration::from_secs(4)).ok()?;
    let mut candidates: Vec<String> = tabs
        .as_array()?
        .iter()
        .filter_map(|t| {
            let url = t["url"].as_str()?;
            let base = base_of(url)?;
            (looks_like_blackboard(url, t["title"].as_str().unwrap_or("")) && !vendor(&base)).then_some(base)
        })
        .collect();
    candidates.dedup();
    // Only a site that answers Blackboard's own API, signed in, is remembered.
    let base = candidates.into_iter().take(3).find(|b| get(b, "/learn/api/public/v1/users/me").is_ok())?;
    eprintln!("[blackboard] found your school's Blackboard in an open tab: {base}");
    crate::sites::remember("blackboard", &base);
    Some(base)
}

/// A page of a school's Blackboard, by its address or title.
fn looks_like_blackboard(url: &str, title: &str) -> bool {
    let Some(base) = base_of(url) else { return false };
    let path = url.trim().strip_prefix(&base).unwrap_or("").to_lowercase();
    base.contains("blackboard") || title.contains("Blackboard") || ["/ultra", "/webapps/", "/learn/"].iter().any(|p| path.starts_with(p))
}

/// Where to read due dates from when no school calendar is linked: a known
/// Blackboard, through the browser extension or the Izuki browser.
pub fn can_read_due() -> bool {
    host().is_some_and(|base| crate::ext::connected() || crate::browser::cookie_header(&base, false).is_ok_and(|c| !c.is_empty()))
}

/// One thing due, and whether Blackboard shows it handed in: Some(true) when
/// it's graded, waiting to be graded or excused; Some(false) when nothing is
/// handed in; None when Blackboard won't say (no gradebook entry to check).
#[derive(Debug, Clone, PartialEq)]
pub struct DueItem {
    pub id: String,
    /// "title — course"
    pub title: String,
    pub at: chrono::DateTime<chrono::Local>,
    pub done: Option<bool>,
}

/// A grade record that means the work is handed in: graded, submitted and
/// waiting to be graded, or excused. Work done on another site (uCertify, a
/// publisher's lab) only counts once that site has sent its result back.
pub fn handed_in(r: &Value) -> bool {
    let status = r["status"].as_str().unwrap_or("").to_lowercase().replace(['_', ' '], "");
    matches!(status.as_str(), "graded" | "needsgrading" | "completed")
        || r["exempt"].as_bool() == Some(true)
        || r["score"].is_number()
        || r["displayGrade"]["score"].is_number()
}

/// A course's grade records for this student, by gradebook column: handed
/// in or not. None when Blackboard won't show them.
fn handed_in_columns(base: &str, user: &str, course: &str) -> Option<std::collections::HashMap<String, bool>> {
    let v = get(base, &format!("/learn/api/public/v2/courses/{course}/gradebook/users/{user}")).ok()?;
    Some(results(&v).iter().filter_map(|r| Some((r["columnId"].as_str()?.to_string(), handed_in(r)))).collect())
}

/// Whether one item is handed in, from its course's records. None when
/// there's no way to tell — including a column with no record at all (it may
/// be hidden from students), which isn't proof that nothing was handed in.
fn done_of(records: Option<&std::collections::HashMap<String, bool>>, column: Option<&str>) -> Option<bool> {
    records?.get(column?).copied()
}

/// Everything due from `back` days ago to `ahead` days ahead, read from
/// Blackboard itself, with whether each is handed in. Blackboard's calendar
/// first; if it won't say, each course's gradebook due dates.
pub fn due_items(back: i64, ahead: i64) -> Result<Vec<DueItem>> {
    use chrono::{Local, Utc};
    let Some(base) = host() else {
        bail!("open your school's Blackboard in your browser (signed in), then ask again — I'll remember where it is");
    };
    let since = Utc::now() - chrono::Duration::days(back.max(0));
    let until = Utc::now() + chrono::Duration::days(ahead.max(0));
    let iso = |t: chrono::DateTime<Utc>| t.format("%Y-%m-%dT%H:%M:%S%.3fZ").to_string();
    let when = |v: &Value| v.as_str().and_then(|d| chrono::DateTime::parse_from_rfc3339(d).ok()).map(|d| d.with_timezone(&Local));
    let in_range = |t: &chrono::DateTime<Local>| t.with_timezone(&Utc) >= since && t.with_timezone(&Utc) <= until;
    DEADLINE.with(|d| d.set(Some(std::time::Instant::now() + Duration::from_secs(45))));
    // (id, title, when, course, gradebook column)
    type Found = (String, String, chrono::DateTime<Local>, Option<String>, Option<String>);
    let out = (|| -> Result<Vec<Found>> {
        let mut out: Vec<Found> = Vec::new();
        if let Ok(v) = get(&base, &format!("/learn/api/public/v1/calendars/items?type=GradebookColumn&since={}&until={}&limit=200", iso(since), iso(until))) {
            for x in results(&v) {
                let Some(at) = when(&x["end"]).or_else(|| when(&x["start"])) else { continue };
                let title = x["title"].as_str().unwrap_or("Something").trim();
                let course = course_name(x["calendarName"].as_str().unwrap_or(""));
                let id = x["id"].as_str().unwrap_or(title).to_string();
                if in_range(&at) {
                    // A gradebook item's own id is its column's (itemSourceId
                    // when Blackboard gives it separately).
                    let column = x["itemSourceId"].as_str().or(x["id"].as_str()).map(String::from);
                    let course_id = x["calendarId"].as_str().map(String::from);
                    out.push((id, if course.is_empty() { title.to_string() } else { format!("{title} — {course}") }, at, course_id, column));
                }
            }
            if !out.is_empty() {
                return Ok(out);
            }
        }
        // The calendar wouldn't say: the due dates on each course's work.
        let user = me(&base)?;
        for c in courses(&base, &user)?.iter().take(12) {
            let Ok(v) = get(&base, &format!("/learn/api/public/v2/courses/{}/gradebook/columns?limit=200", c.id)) else { continue };
            for col in results(&v) {
                let Some(at) = when(&col["grading"]["due"]) else { continue };
                let title = col["name"].as_str().unwrap_or("Something").trim();
                let id = col["id"].as_str().map(|i| format!("{}:{i}", c.id)).unwrap_or_else(|| title.to_string());
                if in_range(&at) {
                    out.push((id, format!("{title} — {}", c.name), at, Some(c.id.clone()), col["id"].as_str().map(String::from)));
                }
            }
        }
        Ok(out)
    })();
    // Handed in or not: one look at each course's grade records (the same
    // ones "what are my grades?" reads), within the same time budget.
    let found = match out {
        Ok(found) => found,
        Err(e) => {
            DEADLINE.with(|d| d.set(None));
            return Err(e);
        }
    };
    let user = if found.iter().any(|f| f.3.is_some()) { me(&base).ok() } else { None };
    let mut records: std::collections::HashMap<String, Option<std::collections::HashMap<String, bool>>> = std::collections::HashMap::new();
    if let Some(user) = &user {
        for course in found.iter().filter_map(|f| f.3.clone()) {
            records.entry(course.clone()).or_insert_with(|| handed_in_columns(&base, user, &course));
        }
    }
    DEADLINE.with(|d| d.set(None));
    Ok(found
        .into_iter()
        .map(|(id, title, at, course, column)| {
            let done = done_of(course.as_ref().and_then(|c| records.get(c)).and_then(|r| r.as_ref()), column.as_deref());
            DueItem { id, title, at, done }
        })
        .collect())
}

// Per thread: the heads-ups and a question asked meanwhile each keep their own
// budget (one shared value let one clear the other's).
thread_local! {
    /// The whole answer's time budget: one slow course can't hold it up forever.
    static DEADLINE: std::cell::Cell<Option<std::time::Instant>> = const { std::cell::Cell::new(None) };
    /// The person asked (not a background heads-up): may open the Izuki browser to sign in.
    static ASKED: std::cell::Cell<bool> = const { std::cell::Cell::new(false) };
}

fn get(base: &str, path: &str) -> Result<Value> {
    let url = format!("{base}{path}");
    let left = DEADLINE.with(|d| d.get()).map(|d| d.saturating_duration_since(std::time::Instant::now())).unwrap_or(Duration::from_secs(20));
    if left < Duration::from_secs(1) {
        bail!("out of time");
    }
    let wait = left.min(Duration::from_secs(20));
    let v = if crate::ext::connected() {
        crate::ext::request("bbfetch", serde_json::json!({ "url": url }), wait).map_err(|e| {
            if e.to_string().contains("unknown request") {
                anyhow!("your Izuki browser extension is an older version — update it (Settings → Browser extension → Download) and reload it")
            } else {
                e
            }
        })?
    } else {
        in_izuki_browser(base, &url, wait)?
    };
    let status = v["status"].as_u64().unwrap_or(0);
    match status {
        200..=299 => Ok(v["json"].clone()),
        401 | 403 => bail!("Blackboard said no ({status}) — sign in to Blackboard (say “open my Blackboard” and sign in in the Izuki browser), then ask again"),
        404 => bail!("not found (404)"),
        0 => bail!("Blackboard didn't answer"),
        s => bail!("Blackboard answered {s}"),
    }
}

/// The same read through the Izuki browser's sign-in: its cookies for this
/// Blackboard, sent only to this Blackboard. Answers like the extension does.
fn in_izuki_browser(base: &str, url: &str, wait: Duration) -> Result<Value> {
    debug_assert!(url.starts_with(base));
    let cookies = crate::browser::cookie_header(base, ASKED.with(|a| a.get())).unwrap_or_default();
    if cookies.is_empty() {
        return Err(sign_in_here(base));
    }
    let r = reqwest::blocking::Client::builder()
        .timeout(wait)
        .redirect(reqwest::redirect::Policy::none())
        .build()?
        .get(url)
        .header(reqwest::header::COOKIE, cookies)
        .header(reqwest::header::ACCEPT, "application/json")
        .send()?;
    let status = r.status().as_u16();
    // A redirect or a no is the sign-in page: never signed in here, or it ran out.
    if (300..400).contains(&status) || status == 401 {
        return Err(sign_in_here(base));
    }
    let json = if r.status().is_success() { r.json::<Value>().unwrap_or(Value::Null) } else { Value::Null };
    Ok(serde_json::json!({ "status": status, "json": json }))
}

/// Open the school's Blackboard in the Izuki browser so the person can sign
/// in once, the normal way (Izuki never types a password).
fn sign_in_here(base: &str) -> anyhow::Error {
    let shown = ASKED.with(|a| a.get()) && crate::browser::show(Some(base)).is_ok();
    eprintln!("[blackboard] not signed in to {base} in the Izuki browser{}", if shown { " — opened it to sign in" } else { "" });
    if shown {
        anyhow!("I opened your Blackboard in the Izuki browser. Sign in there once, the normal way, then ask me again. I'll remember it from then on")
    } else {
        anyhow!("I'm not signed in to your Blackboard. Open the Izuki browser (Apps tab), sign in to Blackboard there, then ask me again")
    }
}

fn results(v: &Value) -> Vec<Value> {
    v["results"].as_array().cloned().unwrap_or_default()
}

struct Course {
    id: String,
    /// As people say it: "Security Management Practices (ITSY-2341)".
    name: String,
    /// As Blackboard has it, codes and all, so "section 372" still finds it.
    raw: String,
}

/// A course name a person would say. Blackboard's carry the whole catalogue
/// code twice — "ITSY-2341-372-202710-14278: 202710:14278 Security Management
/// Practices (ITSY-2341-372)" — and that went into every heads-up and answer.
/// Names without codes are left as they are.
pub fn course_name(raw: &str) -> String {
    let raw = raw.trim();
    let code_like = |t: &str| t.chars().any(|c| c.is_ascii_digit()) && !t.chars().any(|c| c.is_lowercase());
    let mut rest = raw;
    let mut coded = false;
    // "ITSY-2341-372-202710-14278: …" — a code with no spaces, then the name
    // ("CS50: Introduction…" has no dashes: that's part of the name).
    if let Some((head, tail)) = rest.split_once(": ") {
        if !head.contains(' ') && head.contains('-') && code_like(head) {
            rest = tail;
            coded = true;
        }
    }
    // Term and section numbers after the code: "202710:14278". (Only
    // there, or with a colon — "2020 Vision Seminar" keeps its year.)
    let mut words: Vec<&str> = rest.split_whitespace().collect();
    while words.first().is_some_and(|w| !w.chars().any(char::is_alphabetic) && (coded || w.contains(':'))) {
        words.remove(0);
    }
    // "(ITSY-2341-372)" → "(ITSY-2341)": subject and number, no section.
    if let Some(last) = words.last_mut() {
        if let Some(code) = last.strip_prefix('(').and_then(|w| w.strip_suffix(')')) {
            let parts: Vec<&str> = code.split('-').collect();
            if parts.len() > 2 && code_like(code) && !code.contains(' ') {
                let short = format!("({}-{})", parts[0], parts[1]);
                let name = words[..words.len() - 1].join(" ");
                return if name.is_empty() { raw.to_string() } else { format!("{name} {short}") };
            }
        }
    }
    let name = words.join(" ");
    if name.is_empty() { raw.to_string() } else { name }
}

fn me(base: &str) -> Result<String> {
    let v = get(base, "/learn/api/public/v1/users/me")?;
    v["id"].as_str().map(String::from).ok_or_else(|| anyhow!("Blackboard didn't say who you are"))
}

fn courses(base: &str, user: &str) -> Result<Vec<Course>> {
    let v = get(base, &format!("/learn/api/public/v1/users/{user}/courses?expand=course&limit=100"))?;
    let mut out = Vec::new();
    for m in results(&v) {
        let c = &m["course"];
        let open = c["availability"]["available"].as_str().is_none_or(|a| a != "No") && m["availability"]["available"].as_str().is_none_or(|a| a != "No");
        let (Some(id), Some(name)) = (c["id"].as_str().or(m["courseId"].as_str()), c["name"].as_str()) else { continue };
        if open {
            out.push(Course { id: id.to_string(), name: course_name(name), raw: name.trim().to_string() });
        }
    }
    Ok(out)
}

/// A grade as words: "18/20 (90%)", "A-", "not graded yet".
pub fn grade_words(result: &Value, possible: Option<f64>) -> Option<String> {
    let shown = result["displayGrade"]["text"].as_str().or(result["text"].as_str()).map(str::trim).filter(|t| !t.is_empty());
    let score = result["displayGrade"]["score"].as_f64().or(result["score"].as_f64());
    match (score, possible, shown) {
        (Some(s), Some(p), _) if p > 0.0 => Some(format!("{}/{} ({:.0}%)", trim_num(s), trim_num(p), s / p * 100.0)),
        (_, _, Some(t)) => Some(t.to_string()),
        (Some(s), _, _) => Some(trim_num(s)),
        _ => None,
    }
}

fn trim_num(n: f64) -> String {
    if (n - n.round()).abs() < 0.005 { format!("{}", n.round() as i64) } else { format!("{n:.1}") }
}

/// Plain text from Blackboard's HTML bodies.
pub fn plain(html: &str) -> String {
    let mut out = String::new();
    let mut tag = false;
    for c in html.replace("<br", "\n<br").replace("</p>", "</p>\n").chars() {
        match c {
            '<' => tag = true,
            '>' => tag = false,
            c if !tag => out.push(c),
            _ => {}
        }
    }
    let out = out.replace("&nbsp;", " ").replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">").replace("&#39;", "'").replace("&quot;", "\"");
    out.lines().map(str::trim).filter(|l| !l.is_empty()).collect::<Vec<_>>().join(" ")
}

fn pick<'a>(all: &'a [Course], named: &str) -> Vec<&'a Course> {
    if named.is_empty() {
        return all.iter().collect();
    }
    // ("section 372" names it by the number; "section" is in no course name.)
    let named = named.to_lowercase();
    let words: Vec<&str> = named.split_whitespace().filter(|w| w.len() > 2 && !["section", "sec"].contains(w)).collect();
    all.iter()
        .filter(|c| {
            let n = format!("{} {}", c.name, c.raw).to_lowercase();
            // Nothing left to search by ("section", "cs"): the whole phrase,
            // never every course.
            if words.is_empty() { n.contains(named.trim()) } else { words.iter().all(|w| n.contains(w)) }
        })
        .collect()
}

pub fn answer(ask: &Ask) -> Result<String> {
    let Some(base) = host() else {
        bail!("I don't know where your school's Blackboard is yet. Open it in your browser (signed in) and ask again — I'll remember it. Or say “connect my Blackboard” to link its calendar.");
    };
    let user = me(&base)?;
    let all = courses(&base, &user)?;
    if all.is_empty() {
        return Ok("Blackboard shows no open courses for you right now.".into());
    }
    let chosen = pick(&all, &ask.course);
    if ask.want == Want::SaveToNotes && ask.course.is_empty() && all.len() > 1 {
        let names: Vec<&str> = all.iter().map(|c| c.name.as_str()).collect();
        return Ok(format!("Which course should I save to your notes? Say “save my … materials to my notes” with one of: {}.", names.join(", ")));
    }
    if chosen.is_empty() {
        let names: Vec<&str> = all.iter().map(|c| c.name.as_str()).collect();
        return Ok(format!("I couldn't find a course called “{}”. Your courses: {}.", ask.course, names.join(", ")));
    }
    let mut lines = Vec::new();
    let mut missed = Vec::new();
    let deadline = std::time::Instant::now() + Duration::from_secs(if ask.want == Want::SaveToNotes { 240 } else { 60 });
    DEADLINE.with(|d| d.set(Some(deadline)));
    for c in chosen.iter().take(12) {
        if std::time::Instant::now() >= deadline {
            missed.push(format!("{} (out of time)", c.name));
            continue;
        }
        let got = match ask.want {
            Want::Grades => grades(&base, &user, c),
            Want::Announcements => announcements(&base, c),
            Want::Materials => materials(&base, c),
            Want::SaveToNotes => save_to_notes(&base, c),
        };
        match got {
            Ok(Some(text)) => lines.push(text),
            Ok(None) => {}
            Err(e) => missed.push(format!("{} ({e})", c.name)),
        }
    }
    DEADLINE.with(|d| d.set(None));
    let head = match ask.want {
        Want::Grades => "🎓 Your grades on Blackboard",
        Want::Announcements => "📣 Latest announcements",
        Want::Materials => "📚 Course materials",
        Want::SaveToNotes => "📒 Saved to your Izuki Notes",
    };
    let mut out = if lines.is_empty() { format!("{head}: nothing to show yet.") } else { format!("{head}:\n\n{}", lines.join("\n\n")) };
    if !missed.is_empty() {
        out.push_str(&format!("\n\nCouldn't read: {}.", missed.join("; ")));
    }
    out.push_str(if ask.want == Want::SaveToNotes {
        "\n\n(Read from Blackboard just now, signed in as you, and kept word for word. Nothing on Blackboard was changed. Ask me for flashcards, a quiz or a summary of any of them.)"
    } else {
        "\n\n(Read from Blackboard just now, signed in as you. Nothing was changed.)"
    });
    Ok(out)
}

fn grades(base: &str, user: &str, c: &Course) -> Result<Option<String>> {
    let v = get(base, &format!("/learn/api/public/v2/courses/{}/gradebook/users/{user}", c.id))?;
    // Column names and points (students may not be allowed: then ids only).
    let cols = get(base, &format!("/learn/api/public/v2/courses/{}/gradebook/columns?limit=200", c.id)).map(|v| results(&v)).unwrap_or_default();
    let mut rows = Vec::new();
    for r in results(&v) {
        let col_id = r["columnId"].as_str().unwrap_or("");
        let col = cols.iter().find(|x| x["id"].as_str() == Some(col_id));
        let name = col.and_then(|x| x["name"].as_str()).unwrap_or("A grade");
        let possible = col.and_then(|x| x["score"]["possible"].as_f64());
        if let Some(g) = grade_words(&r, possible) {
            let total = name.to_lowercase().contains("total") || name.to_lowercase().contains("weighted");
            rows.push((total, format!("• {name}: {g}")));
        }
    }
    if rows.is_empty() {
        return Ok(Some(format!("{} — no grades posted yet.", c.name)));
    }
    // Totals first, then the newest few.
    rows.sort_by_key(|(total, _)| !*total);
    let shown: Vec<String> = rows.into_iter().take(8).map(|(_, l)| l).collect();
    Ok(Some(format!("{}\n{}", c.name, shown.join("\n"))))
}

fn announcements(base: &str, c: &Course) -> Result<Option<String>> {
    let v = get(base, &format!("/learn/api/public/v1/courses/{}/announcements?limit=3&sort=modified(desc)", c.id))?;
    let items: Vec<String> = results(&v)
        .iter()
        .take(3)
        .map(|a| {
            let title = a["title"].as_str().unwrap_or("Announcement").trim();
            let body: String = plain(a["body"].as_str().unwrap_or("")).chars().take(220).collect();
            let when = a["modified"].as_str().or(a["created"].as_str()).and_then(|d| chrono::DateTime::parse_from_rfc3339(d).ok()).map(|d| d.with_timezone(&chrono::Local).format("%a %-d %b").to_string()).unwrap_or_default();
            format!("• {title}{}{}", if when.is_empty() { String::new() } else { format!(" ({when})") }, if body.is_empty() { String::new() } else { format!(" — {body}") })
        })
        .collect();
    Ok((!items.is_empty()).then(|| format!("{}\n{}", c.name, items.join("\n"))))
}

fn materials(base: &str, c: &Course) -> Result<Option<String>> {
    let v = get(base, &format!("/learn/api/public/v1/courses/{}/contents?limit=50", c.id))?;
    let mut items = Vec::new();
    for x in results(&v).iter().take(20) {
        let title = x["title"].as_str().unwrap_or("").trim();
        if title.is_empty() || title.starts_with("ultraDocumentBody") {
            continue;
        }
        let folder = x["hasChildren"].as_bool().unwrap_or(false);
        let kind = x["contentHandler"]["id"].as_str().unwrap_or("");
        let icon = if folder { "📁" } else if kind.contains("assignment") { "📝" } else if kind.contains("file") || kind.contains("document") { "📄" } else if kind.contains("link") { "🔗" } else { "•" };
        items.push(format!("{icon} {title}"));
    }
    Ok((!items.is_empty()).then(|| format!("{}\n{}", c.name, items.join("\n"))))
}

/// One course item to keep: where it sits, its name, its own words.
#[derive(Debug, PartialEq)]
struct Item {
    folder: String,
    title: String,
    text: String,
    id: String,
    /// PDFs attached to it: (attachment id, file name), for Textbooks.
    pdfs: Vec<(String, String)>,
}

/// What's in a course, folder by folder, as Blackboard gives it to you.
/// `fetch` is Blackboard's API (a path in, its JSON out). Locked items (not
/// released to you yet) are named in `locked`, never opened.
fn walk(fetch: &dyn Fn(&str) -> Result<Value>, course: &str, parent: Option<&str>, folder: &str, depth: u8, out: &mut Vec<Item>, locked: &mut Vec<String>, outside: &mut Vec<String>) -> Result<()> {
    let path = match parent {
        None => format!("/learn/api/public/v1/courses/{course}/contents?limit=200"),
        Some(id) => format!("/learn/api/public/v1/courses/{course}/contents/{id}/children?limit=200"),
    };
    let list = match fetch(&path) {
        Ok(v) => results(&v),
        // A folder you're not let into yet: locked, not an error for the rest.
        Err(e) if parent.is_some() && e.to_string().contains("said no") => {
            locked.push(folder.to_string());
            return Ok(());
        }
        Err(e) => return Err(e),
    };
    for x in list {
        if out.len() >= 300 {
            break;
        }
        let title = x["title"].as_str().unwrap_or("").trim().to_string();
        let id = x["id"].as_str().unwrap_or("").to_string();
        if x["availability"]["available"].as_str() == Some("No") {
            if !title.is_empty() {
                locked.push(title);
            }
            continue;
        }
        let handler = x["contentHandler"]["id"].as_str().unwrap_or("");
        // An outside tool (LTI: uCertify, Pearson, McGraw-Hill …) opens its own
        // site; Blackboard holds only a launch link, nothing to read.
        let mut text = plain(x["body"].as_str().unwrap_or(""));
        if handler.contains("blti") || handler.contains("lti-") {
            if !title.is_empty() {
                outside.push(title.clone());
            }
            // Its launch link works only from inside Blackboard: no note of that alone.
            if text.trim().is_empty() {
                continue;
            }
        }
        // An Ultra document keeps its words in a hidden child, "ultraDocumentBody".
        let mut inner = Vec::new();
        if x["hasChildren"].as_bool().unwrap_or(false) && depth < 4 && !id.is_empty() {
            let here = if handler.contains("folder") || handler.contains("lesson") { title.clone() } else { folder.to_string() };
            walk(fetch, course, Some(&id), &here, depth + 1, &mut inner, locked, outside)?;
        }
        let (body, rest): (Vec<Item>, Vec<Item>) = inner.into_iter().partition(|i| i.title.starts_with("ultraDocumentBody"));
        for b in body {
            text = [text, b.text].iter().filter(|t| !t.is_empty()).cloned().collect::<Vec<_>>().join("\n\n");
        }
        let mut pdfs = Vec::new();
        if handler.contains("file") || handler.contains("document") {
            if let Ok(files) = fetch(&format!("/learn/api/public/v1/courses/{course}/contents/{id}/attachments")) {
                let files = results(&files);
                pdfs = files.iter().filter(|f| f["mimeType"].as_str() == Some("application/pdf") || f["fileName"].as_str().is_some_and(|n| n.to_lowercase().ends_with(".pdf")))
                    .filter_map(|f| Some((f["id"].as_str()?.to_string(), f["fileName"].as_str()?.to_string()))).collect();
                let names: Vec<String> = files.iter().filter_map(|f| f["fileName"].as_str().map(String::from)).collect();
                if !names.is_empty() {
                    text.push_str(&format!("{}Files on Blackboard: {}", if text.is_empty() { "" } else { "\n\n" }, names.join(", ")));
                }
            }
        }
        if let Some(link) = x["contentHandler"]["url"].as_str().filter(|_| handler.contains("link")) {
            text.push_str(&format!("{}Link: {link}", if text.is_empty() { "" } else { "\n\n" }));
        }
        if !title.is_empty() && !text.trim().is_empty() {
            out.push(Item { folder: folder.to_string(), title, text: text.trim().to_string(), id, pdfs });
        }
        out.extend(rest);
    }
    Ok(())
}

/// "Save my biology materials to my notes": every item you can open, kept
/// word for word, one note per item, filed under the course and its folder.
fn save_to_notes(base: &str, c: &Course) -> Result<Option<String>> {
    let mut items = Vec::new();
    let (mut locked, mut outside) = (Vec::new(), Vec::new());
    walk(&|p| get(base, p), &c.id, None, "", 0, &mut items, &mut locked, &mut outside)?;
    let mut saved = Vec::new();
    let mut new = 0;
    for i in &items {
        let chapter = crate::notes::Context::infer(&i.folder, "").chapter;
        let context = crate::notes::Context { subject: c.name.clone(), chapter, topic: i.title.clone() };
        let text = if i.folder.is_empty() { i.text.clone() } else { format!("{} › {}\n\n{}", i.folder, i.title, i.text) };
        let (note, added) = crate::notes::keep_page(context, &format!("{base}/ultra/courses/{}/outline#{}", c.id, i.id), &text)?;
        new += usize::from(added);
        if !saved.contains(&note.title) {
            saved.push(note.title);
        }
    }
    if let Some(app) = crate::state::app() {
        use tauri::Emitter;
        let _ = app.emit("izuki://notes-changed", ());
    }
    let books = pdfs_to_textbooks(base, c, &items);
    eprintln!("[blackboard] saved {} item(s) of a course to notes ({new} new), {} locked", items.len(), locked.len());
    let mut line = if items.is_empty() {
        format!("{}: nothing I could open to save.", c.name)
    } else {
        let shown: Vec<&str> = saved.iter().take(8).map(String::as_str).collect();
        let more = if saved.len() > 8 { format!(" and {} more", saved.len() - 8) } else { String::new() };
        format!("{}: {} item(s) kept{} — {}{more}.", c.name, items.len(), if new < items.len() { format!(" ({new} new, the rest were already in your notes)") } else { String::new() }, shown.join(", "))
    };
    if !books.is_empty() {
        line.push_str(&format!("\n{books}"));
    }
    if !locked.is_empty() {
        let shown: Vec<&str> = locked.iter().take(6).map(String::as_str).collect();
        line.push_str(&format!("\nStill locked by your teacher (not released to you yet), so not saved: {}{}.", shown.join(", "), if locked.len() > 6 { format!(" and {} more", locked.len() - 6) } else { String::new() }));
    }
    if !outside.is_empty() {
        let shown: Vec<&str> = outside.iter().take(6).map(String::as_str).collect();
        line.push_str(&format!("\nThese open in an outside tool, so Blackboard can't hand them to me: {}{}. Open one and say \u{201c}save this to my notes\u{201d} while it's on screen.", shown.join(", "), if outside.len() > 6 { format!(" and {} more", outside.len() - 6) } else { String::new() }));
    }
    Ok(Some(line))
}

/// Cookies go to this Blackboard only: a file it redirects elsewhere (a
/// storage server) is fetched without them.
fn same_host(base: &str, url: &str) -> bool {
    base_of(url).is_some_and(|b| b == base)
}

/// One attached file, through the Izuki browser's sign-in (≤ 80 MB).
fn download(base: &str, path: &str, cookies: &str) -> Result<Vec<u8>> {
    const MAX: u64 = 80 * 1024 * 1024;
    let client = reqwest::blocking::Client::builder().timeout(Duration::from_secs(90)).redirect(reqwest::redirect::Policy::none()).build()?;
    let mut url = format!("{base}{path}");
    for _ in 0..4 {
        let mut req = client.get(&url);
        if same_host(base, &url) {
            req = req.header(reqwest::header::COOKIE, cookies);
        }
        let r = req.send()?;
        if r.status().is_redirection() {
            let to = r.headers().get(reqwest::header::LOCATION).and_then(|l| l.to_str().ok()).ok_or_else(|| anyhow!("Blackboard sent the file nowhere"))?;
            url = r.url().join(to)?.to_string();
            if !url.starts_with("https://") {
                bail!("Blackboard sent the file to an unsafe address");
            }
            continue;
        }
        if !r.status().is_success() {
            bail!("Blackboard answered {}", r.status().as_u16());
        }
        if r.content_length().is_some_and(|n| n > MAX) {
            bail!("too big (over 80 MB)");
        }
        let mut bytes = Vec::new();
        std::io::Read::read_to_end(&mut std::io::Read::take(r, MAX + 1), &mut bytes)?;
        if bytes.len() as u64 > MAX {
            bail!("too big (over 80 MB)");
        }
        if !bytes.starts_with(b"%PDF") {
            bail!("not a PDF");
        }
        return Ok(bytes);
    }
    bail!("Blackboard kept redirecting the file")
}

/// The course's PDFs (slides, readings) onto the Textbooks shelf, so "what
/// does page 12 of the week 3 slides say?" works. At most 15 a run; one
/// already on the shelf is skipped. Needs the Izuki browser's sign-in.
fn pdfs_to_textbooks(base: &str, c: &Course, items: &[Item]) -> String {
    let all: Vec<(&Item, &(String, String))> = items.iter().flat_map(|i| i.pdfs.iter().map(move |p| (i, p))).collect();
    if all.is_empty() {
        return String::new();
    }
    let cookies = crate::browser::cookie_header(base, ASKED.with(|a| a.get())).unwrap_or_default();
    if cookies.is_empty() {
        return format!("{} PDF(s) are attached. To add them to your Textbooks too, sign in to Blackboard once in the Izuki browser and ask again.", all.len());
    }
    let dir = crate::store::data_dir().join("blackboard-files");
    let _ = std::fs::create_dir_all(&dir);
    let shelf: Vec<String> = crate::textbook::shelf().into_iter().map(|s| s.title.to_lowercase()).collect();
    let (mut added, mut had, mut failed) = (Vec::new(), 0, Vec::new());
    for (item, (att, name)) in all.iter().take(15) {
        let safe: String = format!("{} - {name}", c.name).chars().map(|ch| if r#"<>:"/\|?*"#.contains(ch) || ch.is_control() { ' ' } else { ch }).collect();
        let file = dir.join(safe.trim());
        if shelf.contains(&crate::textbook::title_from(&file).to_lowercase()) {
            had += 1;
            continue;
        }
        let got = download(base, &format!("/learn/api/public/v1/courses/{}/contents/{}/attachments/{att}/download", c.id, item.id), &cookies)
            .and_then(|bytes| Ok(std::fs::write(&file, bytes)?))
            .and_then(|_| crate::textbook::add(&file.to_string_lossy()));
        match got {
            Ok(_) => added.push(name.clone()),
            Err(e) => failed.push(format!("{name} ({e})")),
        }
    }
    let mut out = Vec::new();
    if !added.is_empty() {
        out.push(format!("Added {} PDF(s) to your Textbooks, reading them now: {}.", added.len(), added.join(", ")));
    }
    if had > 0 {
        out.push(format!("{had} PDF(s) were already in your Textbooks."));
    }
    if all.len() > 15 {
        out.push(format!("{} more PDF(s) left: ask again to add the next ones.", all.len() - 15));
    }
    if !failed.is_empty() {
        out.push(format!("Couldn't get: {}.", failed.join("; ")));
    }
    out.join(" ")
}

pub fn handle(ask: Ask) -> String {
    ASKED.with(|a| a.set(true));
    let said = answer(&ask);
    ASKED.with(|a| a.set(false));
    said.unwrap_or_else(|e| {
        eprintln!("[blackboard] {e}");
        e.to_string()
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    /// "Which assignments are done and not done?" — from the grade records.
    #[test]
    fn knows_what_is_handed_in() {
        assert!(handed_in(&json!({"columnId": "_1_1", "status": "Graded", "score": 18.0})));
        assert!(handed_in(&json!({"columnId": "_2_1", "status": "NeedsGrading"})), "submitted, not graded yet: done");
        assert!(handed_in(&json!({"columnId": "_3_1", "exempt": true})), "excused: nothing to do");
        assert!(handed_in(&json!({"columnId": "_4_1", "displayGrade": {"score": 9.0}})));
        assert!(!handed_in(&json!({"columnId": "_5_1"})), "a record with nothing in it");
        assert!(!handed_in(&json!({"columnId": "_6_1", "status": ""})));
        let mut records = std::collections::HashMap::new();
        records.insert("_1_1".to_string(), true);
        records.insert("_5_1".to_string(), false);
        assert_eq!(done_of(Some(&records), Some("_1_1")), Some(true));
        assert_eq!(done_of(Some(&records), Some("_5_1")), Some(false));
        assert_eq!(done_of(Some(&records), Some("_9_1")), None, "no record at all: can't tell");
        assert_eq!(done_of(None, Some("_1_1")), None, "Blackboard wouldn't show the records");
        assert_eq!(done_of(Some(&records), None), None, "a calendar item with no gradebook column");
    }

    /// From the user's log: eight heads-ups at once, each carrying the
    /// catalogue code twice.
    #[test]
    fn course_names_read_like_people_say_them() {
        let cases = [
            ("ITSY-2341-372-202710-14278: 202710:14278 Security Management Practices (ITSY-2341-372)", "Security Management Practices (ITSY-2341)"),
            ("ITSY-2342-371-202710-14280: 202710:14280 Incident Response and Handling (ITSY-2342-371)", "Incident Response and Handling (ITSY-2342)"),
            ("Biology 101", "Biology 101"),
            ("CS50: Introduction to Computer Science", "CS50: Introduction to Computer Science"),
            ("Intro to Psychology (PSYC-2301-001)", "Intro to Psychology (PSYC-2301)"),
            ("Calculus (MATH-2413)", "Calculus (MATH-2413)"),
            ("202710:14278", "202710:14278"),
            ("  English Composition I  ", "English Composition I"),
            ("2020 Vision Seminar", "2020 Vision Seminar"),
            ("101 Ways to Write", "101 Ways to Write"),
            ("", ""),
        ];
        for (raw, want) in cases {
            assert_eq!(course_name(raw), want, "{raw}");
        }
        // A section number the user says still finds the course.
        let all = [Course { id: "1".into(), name: course_name(cases[0].0), raw: cases[0].0.into() }];
        assert_eq!(pick(&all, "372").len(), 1);
        assert_eq!(pick(&all, "section 372").len(), 1);
        assert_eq!(pick(&all, "Security").len(), 1);
        assert_eq!(pick(&all, "section").len(), 0, "a filler word alone isn't every course");
        assert_eq!(pick(&all, "cs").len(), 0);
        assert_eq!(pick(&all, "security").len(), 1);
    }

    #[test]
    fn hears_school_asks() {
        assert_eq!(parse("what are my grades?"), Some(Ask { want: Want::Grades, course: String::new() }));
        assert_eq!(parse("what's my grade in biology"), Some(Ask { want: Want::Grades, course: "biology".into() }));
        assert_eq!(parse("any new announcements on Blackboard"), Some(Ask { want: Want::Announcements, course: String::new() }));
        assert_eq!(parse("show me the course materials for chem 101"), Some(Ask { want: Want::Materials, course: "chem 101".into() }));
        assert_eq!(parse("what's due this week"), None, "due dates are campus.rs");
        assert_eq!(parse("grade this essay for me"), None, "not about Blackboard");
        assert_eq!(parse("any new announcements in slack"), None);
        assert_eq!(parse("what grade of steel is my knife"), None);
        assert_eq!(parse("my gpa calculator is broken"), None);
        assert_eq!(parse("read the announcement email from my boss"), None);
        assert_eq!(parse("what materials do I need for this recipe"), None);
        assert_eq!(parse("what are the announcements in my biology class"), Some(Ask { want: Want::Announcements, course: "biology".into() }));
    }

    #[test]
    fn hears_save_my_course_to_notes() {
        let save = |c: &str| Some(Ask { want: Want::SaveToNotes, course: c.into() });
        assert_eq!(parse("save my biology materials from blackboard to my notes"), save("biology"));
        assert_eq!(parse("save everything from my security course to my notes"), save("security"));
        assert_eq!(parse("put the lecture slides for chem 101 into my notes"), save("chem 101"));
        assert_eq!(parse("save my blackboard to my notes"), save(""));
        assert_eq!(parse("show me the course materials for chem 101"), Some(Ask { want: Want::Materials, course: "chem 101".into() }), "listing stays listing");
        assert_eq!(parse("save this recipe to my notes"), None, "not Blackboard: selfknow saves the page");
    }

    #[test]
    fn keeps_what_you_can_open_and_names_what_is_locked() {
        let course = "_1_1";
        let fetch = |path: &str| -> Result<Value> {
            let p = path.trim_start_matches("/learn/api/public/v1/courses/_1_1/contents");
            Ok(match p {
                "?limit=200" => serde_json::json!({ "results": [
                    { "id": "w1", "title": "Week 1", "hasChildren": true, "contentHandler": { "id": "resource/x-bb-folder" } },
                    { "id": "q", "title": "Quiz 1", "availability": { "available": "No" }, "contentHandler": { "id": "resource/x-bb-asmt-test-link" } },
                    { "id": "w2", "title": "Week 2", "hasChildren": true, "contentHandler": { "id": "resource/x-bb-folder" } },
                    { "id": "l", "title": "Lab 9.3.11 Configure a Firewall", "contentHandler": { "id": "resource/x-bb-blti-link", "url": "https://tool.example/launch" } },
                ]}),
                "/w1/children?limit=200" => serde_json::json!({ "results": [
                    { "id": "d", "title": "Intro to firewalls", "hasChildren": true, "contentHandler": { "id": "resource/x-bb-document" } },
                    { "id": "f", "title": "Slides", "body": "<p>Read before class.</p>", "contentHandler": { "id": "resource/x-bb-file" } },
                ]}),
                "/d/children?limit=200" => serde_json::json!({ "results": [
                    { "id": "u", "title": "ultraDocumentBody", "body": "<p>A firewall filters traffic.</p>" },
                ]}),
                "/f/attachments" => serde_json::json!({ "results": [ { "id": "a1", "fileName": "week1.pdf", "mimeType": "application/pdf" }, { "id": "a2", "fileName": "notes.docx" } ] }),
                "/d/attachments" => serde_json::json!({ "results": [] }),
                "/w2/children?limit=200" => bail!("Blackboard said no (403)"),
                other => bail!("unexpected {other}"),
            })
        };
        let (mut items, mut locked, mut outside) = (Vec::new(), Vec::new(), Vec::new());
        walk(&fetch, course, None, "", 0, &mut items, &mut locked, &mut outside).unwrap();
        let got: Vec<(&str, &str, &str)> = items.iter().map(|i| (i.folder.as_str(), i.title.as_str(), i.text.as_str())).collect();
        assert_eq!(got, vec![
            ("Week 1", "Intro to firewalls", "A firewall filters traffic."),
            ("Week 1", "Slides", "Read before class.\n\nFiles on Blackboard: week1.pdf, notes.docx"),
        ]);
        assert_eq!(items[1].pdfs, vec![("a1".to_string(), "week1.pdf".to_string())], "only the PDF goes to Textbooks");
        assert!(same_host("https://bb.school.edu", "https://bb.school.edu/bbcswebdav/x.pdf"));
        assert!(!same_host("https://bb.school.edu", "https://files.cdn.example/x.pdf"), "a storage server never gets the sign-in");
        assert_eq!(locked, vec!["Quiz 1", "Week 2"]);
        assert_eq!(outside, vec!["Lab 9.3.11 Configure a Firewall"], "an outside tool's lab is named, not silently skipped");
    }

    #[test]
    fn finds_the_schools_address() {
        assert_eq!(base_of("https://blackboard.sanjac.edu/ultra/course?x=1").as_deref(), Some("https://blackboard.sanjac.edu"));
        assert_eq!(base_of("http://Learn.School.edu"), Some("https://learn.school.edu".into()));
        assert_eq!(base_of("chrome://newtab"), None);
        assert!(vendor("https://www.blackboard.com"));
        assert!(!vendor("https://blackboard.sanjac.edu"));
    }

    #[test]
    fn grades_read_as_words() {
        assert_eq!(grade_words(&json!({ "score": 18.0 }), Some(20.0)).as_deref(), Some("18/20 (90%)"));
        assert_eq!(grade_words(&json!({ "displayGrade": { "text": "A-" } }), None).as_deref(), Some("A-"));
        assert_eq!(grade_words(&json!({ "status": "NeedsGrading" }), Some(10.0)), None);
        assert_eq!(plain("<p>Exam moved&nbsp;to <b>Friday</b></p><p>Room 2</p>"), "Exam moved to Friday Room 2");
    }
}

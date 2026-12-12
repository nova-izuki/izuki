//! "Save this whole book to my notes": Izuki goes through a textbook, course
//! or lab guide in its own browser, page after page with the page's own Next,
//! and keeps every page word for word in Izuki Notes: one note per chapter,
//! each page under its own heading. No AI per page, so a book takes minutes,
//! not hours; summaries, flashcards and quizzes come from the notes later.
//!
//! Nothing goes through the person's mouse or keyboard, and the Izuki browser
//! keeps working hidden or minimised (overlay::BROWSER_ARGS turns background
//! throttling off), so the PC stays theirs while it runs.
use std::collections::HashSet;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Duration;

use anyhow::{bail, Result};
use tauri::{AppHandle, Emitter};

use crate::model::StatusEvent;
use crate::notes::Context;

static RUNNING: AtomicBool = AtomicBool::new(false);
static STOP: AtomicBool = AtomicBool::new(false);
/// Pages this run saved cut short (longer than a page keeps): said at the end.
static CUT: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(0);
/// shortcut: a hard stop at 1,500 pages, so a page whose Next never ends can't run forever; raise it if a real book is longer.
const MAX_PAGES: usize = 1500;
/// Said when the book leads into a graded quiz or test.
const GRADED_STOP: &str = "Stopped at a page that looks like a graded quiz or test, so I didn't save it or press anything there. To go on, open the next chapter in the Izuki browser and press Save the book open now.";

#[derive(Debug, PartialEq)]
pub enum Ask {
    Start,
    Stop,
}

/// "Save the whole book to my notes", "capture every chapter and lab",
/// "go through all the chapters and save them", "stop saving the book".
pub fn parse(said: &str) -> Option<Ask> {
    // Only what was just said (not the conversation added after it), and spoken-length: never a pasted page.
    let said = said.split("

(The conversation just before,").next().unwrap_or(said);
    if said.split_whitespace().count() > 90 {
        return None;
    }
    let s = format!(" {} ", said.to_lowercase().replace(|c: char| !c.is_alphanumeric() && c != '\'', " ").split_whitespace().collect::<Vec<_>>().join(" "));
    let book = [" book ", " textbook ", " chapter ", " chapters ", " page by page ", " every page ", " all the pages ", " all pages ", " lab ", " labs ", " lesson ", " lessons ", " module ", " modules ", " course "]
        .iter()
        .any(|w| s.contains(w));
    if !book {
        return None;
    }
    let stop = [" stop ", " cancel ", " pause "].iter().any(|w| s.contains(w));
    let keeping = [" sav", " captur", " copy", " copie", " keep", " stor", " download", " grab"].iter().any(|w| s.contains(w));
    if stop && keeping {
        return Some(Ask::Stop);
    }
    let whole = [" whole ", " entire ", " every ", " all ", " each ", " rest of ", " chapter by chapter ", " page by page ", " everything "]
        .iter()
        .any(|w| s.contains(w));
    let negated = [" don't ", " dont ", " do not ", " never "].iter().any(|w| s.contains(w));
    (whole && keeping && !negated).then_some(Ask::Start)
}

pub fn stop() -> String {
    if RUNNING.load(Ordering::SeqCst) {
        STOP.store(true, Ordering::SeqCst);
        "Stopping after this page. Everything saved so far stays in your Notes.".into()
    } else {
        "I'm not saving a book right now.".into()
    }
}

/// Start in the background and answer at once. The book is the page open in
/// the browser in front (Chrome, Edge…), else what the Izuki browser has open.
pub fn start(app: AppHandle) -> String {
    if RUNNING.swap(true, Ordering::SeqCst) {
        return "I'm already saving a book. Say “stop saving the book” to stop it.".into();
    }
    STOP.store(false, Ordering::SeqCst);
    let from = crate::uia::foreground_web_address();
    std::thread::spawn(move || {
        CUT.store(0, Ordering::SeqCst);
        let (said, status) = match run(&app, from.as_deref()) {
            Ok(said) => {
                let said = with_cut(said, CUT.load(Ordering::SeqCst));
                (said.clone(), StatusEvent::success(said))
            }
            Err(e) => {
                let said = with_cut(format!("I stopped saving the book: {e}"), CUT.load(Ordering::SeqCst));
                (said.clone(), StatusEvent::error(said, e.to_string()))
            }
        };
        RUNNING.store(false, Ordering::SeqCst);
        let _ = app.emit(crate::events::STATUS, status);
        let _ = app.emit("izuki://notes-changed", ());
        crate::buddy::say(&app, &format!("book-saved-{}", crate::model::now_ms()), &said, crate::buddy::Level::Important);
    });
    "On it. I'm going through the book in the Izuki browser and saving every page to your Notes, chapter by chapter. \
     Your mouse and keyboard stay yours, so keep working. Say “stop saving the book” to stop."
        .into()
}

/// Save the book at `url` (or the page open in the Izuki browser, for None)
/// and wait until it's done: Save my semester, one book after another.
pub fn save_now(app: &AppHandle, url: Option<&str>) -> Result<String> {
    if RUNNING.swap(true, Ordering::SeqCst) {
        bail!("I'm already saving a book. Stop that one first.");
    }
    STOP.store(false, Ordering::SeqCst);
    CUT.store(0, Ordering::SeqCst);
    let out = run(app, url).map(|said| with_cut(said, CUT.load(Ordering::SeqCst)));
    RUNNING.store(false, Ordering::SeqCst);
    let _ = app.emit("izuki://notes-changed", ());
    out
}

fn run(app: &AppHandle, from: Option<&str>) -> Result<String> {
    // The browser as book capture found it, before it opens the book: any
    // other use of it after this (the person, or Izuki doing something
    // else), or the browser being in front, stops the capture before it
    // saves or presses.
    let start = crate::browser::capture_start();
    let mut front = crate::browser::in_front();
    let still_mine = || !STOP.load(Ordering::SeqCst) && !taken_over(start, crate::browser::touched(), crate::browser::in_front());
    // A book open in Chrome opens in the Izuki browser at the same page.
    // Sign-ins are separate there: one sign-in, and it remembers.
    if let Some(url) = from.filter(|u| u.starts_with("http")) {
        if crate::browser::current_url() != url {
            crate::browser::open_quietly(url)?;
        }
    } else if !crate::browser::current_url().starts_with("http") {
        bail!("there's no book open. Open the first page you want saved in Chrome or in the Izuki browser, then ask again");
    }
    let mut book = String::new();
    let mut chapter = String::new();
    let (mut saved, mut pages) = (0usize, 0usize);
    let mut notes: Vec<String> = Vec::new();
    let mut seen = HashSet::new();
    let took_over = "Stopped: you were using the Izuki browser, so I didn't save or press anything on that page. \
                     To let me carry on behind you, click another window (or close the Izuki browser) and ask again.";
    let took_over_after = "Stopped: you were using the Izuki browser, so I didn't go on to the next page (this one is saved). \
                           To let me carry on behind you, click another window (or close the Izuki browser) and ask again.";
    for _ in 0..MAX_PAGES {
        if STOP.load(Ordering::SeqCst) {
            return Ok(summary("Stopped.", &book, saved, &notes));
        }
        let page = crate::browser::book_page()?;
        if taken_over(start, crate::browser::touched(), front || crate::browser::in_front()) {
            return Ok(summary(took_over, &book, saved, &notes));
        }
        if page.sign_in {
            crate::browser::reveal();
            bail!("the book wants you to sign in first. I opened the Izuki browser: sign in there once (I never type passwords), then ask me again");
        }
        // What the page IS, from its own content (any address): a graded quiz
        // or test is never saved, and nothing on it is pressed (not even Next).
        if crate::assess::kind(&page.title, &page.url, &page.text) == crate::assess::Kind::Graded {
            return Ok(summary(GRADED_STOP, &book, saved, &notes));
        }
        let mark = fingerprint(&page);
        if !seen.insert(mark.clone()) {
            break; // Back at a page already saved this run: the end, or a loop.
        }
        pages += 1;
        if book.is_empty() {
            book = book_name(&page.title, &page.heading);
        }
        let heading = if page.heading.is_empty() { crate::notes::tidy_title(&page.title) } else { page.heading.clone() };
        // The lesson frame's chapter first: the outer page may only name the book.
        let found = [&page.lesson, &heading].into_iter().map(|h| Context::infer(h, "").chapter).find(|c| !c.is_empty()).unwrap_or_default();
        if !found.is_empty() {
            chapter = found;
        }
        let context = Context { subject: book.clone(), chapter: chapter.clone(), topic: heading.clone() };
        let (note, new) = crate::notes::keep_page(context, &page.url, &page.text)?;
        if page.cut {
            CUT.fetch_add(1, Ordering::SeqCst);
        }
        if new {
            saved += 1;
        }
        if !notes.contains(&note.title) {
            notes.push(note.title.clone());
        }
        let _ = app.emit(crate::events::STATUS, StatusEvent::info(format!("Saving the book: page {pages}, {heading}")));
        if pages >= MAX_PAGES {
            return Ok(summary(&format!("Stopped at {MAX_PAGES} pages, the most I save in one go. Ask again to carry on from here."), &book, saved, &notes));
        }
        // still_mine() is checked inside book_next, under the browser lock, right before each press.
        match crate::browser::book_next(&page, &still_mine)? {
            crate::browser::Next::Pressed => {}
            crate::browser::Next::End => break,
            crate::browser::Next::Moved if STOP.load(Ordering::SeqCst) => return Ok(summary("Stopped.", &book, saved, &notes)),
            crate::browser::Next::Moved => return Ok(summary(took_over_after, &book, saved, &notes)),
        }
        if !moved_on(&mark, &mut front) {
            return Ok(summary("Stopped: the next page never loaded, so the rest of the book isn't saved yet. Ask again to carry on from here.", &book, saved, &notes));
        }
    }
    Ok(summary("Done.", &book, saved, &notes))
}

/// The person has the Izuki browser: it was moved by something other than
/// capture's own Next since capture began, or it's the window in front now.
fn taken_over(start: u64, now: u64, in_front: bool) -> bool {
    now != start || in_front
}

/// Wait for the next page to show (15 s, plus at most the one page read in
/// progress then): false if it never changed.
fn moved_on(before: &str, front: &mut bool) -> bool {
    *front |= crate::browser::in_front();
    let until = std::time::Instant::now() + Duration::from_secs(15);
    while std::time::Instant::now() < until {
        std::thread::sleep(Duration::from_millis(500));
        *front |= crate::browser::in_front();
        if STOP.load(Ordering::SeqCst) {
            return true; // The loop's top says it stopped.
        }
        if crate::browser::book_page().is_ok_and(|p| fingerprint(&p) != before) {
            return true;
        }
    }
    false
}

fn fingerprint(p: &crate::browser::BookPage) -> String {
    use sha2::{Digest, Sha256};
    format!("{}|{:x}", p.url, Sha256::digest(p.text.as_bytes()))
}

/// The book's name from its first page: the page title without the browser
/// or the lesson's own heading ("Lesson 1 | CompTIA Network+" → "CompTIA Network+").
fn book_name(title: &str, heading: &str) -> String {
    if title.trim().is_empty() {
        return "My book".into();
    }
    let title = crate::notes::tidy_title(title);
    let parts: Vec<&str> = title.split(['|', '\u{2014}', '\u{2013}']).flat_map(|p| p.split(" - ")).map(str::trim).filter(|p| !p.is_empty()).collect();
    let keep: Vec<&str> = parts
        .iter()
        .copied()
        .filter(|p| !p.eq_ignore_ascii_case(heading.trim()) && Context::infer(p, "").chapter.is_empty())
        .collect();
    let name = keep.iter().max_by_key(|p| p.len()).copied().unwrap_or(title.as_str());
    if name.is_empty() { "My book".into() } else { name.to_string() }
}

/// The result, saying plainly when pages were saved cut short.
fn with_cut(said: String, cut: usize) -> String {
    match cut {
        0 => said,
        1 => format!("{said} One very long page was saved cut short (only its first 60,000 characters); open it in the book to read the rest."),
        n => format!("{said} {n} very long pages were saved cut short (only their first 60,000 characters each); open them in the book to read the rest."),
    }
}

fn summary(how: &str, book: &str, saved: usize, notes: &[String]) -> String {
    let book = if book.is_empty() { "the book".to_string() } else { format!("“{book}”") };
    match (saved, notes.len()) {
        (0, 0) => format!("{how} Nothing new to save from {book}."),
        (0, _) => format!("{how} Every page of {book} was already in your Notes."),
        (s, 1) => format!("{how} I saved {s} page{} of {book} into one note in your Notes. Say “quiz me on it” when you're ready.", if s == 1 { "" } else { "s" }),
        (s, n) => format!("{how} I saved {s} pages of {book} into {n} notes, one per chapter, in your Notes. Say “quiz me on chapter 1” when you're ready."),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_person_using_the_browser_stops_the_capture() {
        assert!(!taken_over(3, 3, false), "untouched and behind: carry on");
        assert!(taken_over(3, 4, false), "moved by the bar, a click into it, or another page");
        assert!(taken_over(3, 3, true), "already in front: a link click there can't be told from Next");
    }

    #[test]
    fn whole_book_asks_start_and_stop() {
        for s in [
            "save the whole book to my notes",
            "hey can you capture everything in this textbook and save it to my notes",
            "go through all the chapters and save them",
            "capture every chapter and lab",
            "copy the entire course into Izuki notes",
            "save it chapter by chapter",
            "hey izuki so like can you go through each of my pages for the chapters and capture everything and save it to your izuki notes and everything so i can come back and study it easily later no stress because it's finals week",
        ] {
            assert_eq!(parse(s), Some(Ask::Start), "{s}");
        }
        assert_eq!(parse("stop saving the book"), Some(Ask::Stop));
        assert_eq!(parse("cancel capturing the chapters"), Some(Ask::Stop));
    }

    #[test]
    fn everything_else_is_left_alone() {
        for s in [
            "save this to my notes",
            "explain chapter 4 of my biology book",
            "what's the book about",
            "read the whole page",
            "don't save every chapter",
            "save all my files",
            "stop",
            &"save the whole book to my notes ".repeat(20),
        ] {
            assert_eq!(parse(s), None, "{s}");
        }
    }

    #[test]
    fn book_name_drops_the_lesson_and_chapter() {
        assert_eq!(book_name("Lesson 3: Subnets | CompTIA Network+ - Google Chrome", "Lesson 3: Subnets"), "CompTIA Network+");
        assert_eq!(book_name("Chapter 2 - Biology 101", "Cells"), "Biology 101");
        assert_eq!(book_name("", ""), "My book");
    }

    #[test]
    fn pages_saved_cut_short_are_said() {
        assert_eq!(with_cut("Done.".into(), 0), "Done.");
        assert!(with_cut("Done.".into(), 1).contains("One very long page was saved cut short"));
        assert!(with_cut("Done.".into(), 3).contains("3 very long pages"));
    }

    #[test]
    fn a_graded_page_stops_whatever_its_address() {
        // Unusual addresses: the page's own content decides.
        let quiz = "Week 4 check-in
Question 1 of 10 (2 points)
Which of the following is a mitochondrion?
A. ...
Submit";
        assert_eq!(crate::assess::kind("Week 4 check-in", "https://lms.example.edu/x/9f3a", quiz), crate::assess::Kind::Graded);
        let book = "Chapter 4: Cells
The mitochondrion is the powerhouse of the cell. Cells divide by mitosis.";
        assert_eq!(crate::assess::kind("Chapter 4: Cells", "https://lms.example.edu/x/quizzical", book), crate::assess::Kind::NotAQuiz);
        assert!(GRADED_STOP.contains("didn't save"));
    }

    #[test]
    fn summary_counts() {
        assert!(summary("Done.", "B", 12, &["B — Chapter 1".into(), "B — Chapter 2".into()]).contains("12 pages of “B” into 2 notes"));
        assert!(summary("Done.", "B", 0, &["x".into()]).contains("already"));
    }
}

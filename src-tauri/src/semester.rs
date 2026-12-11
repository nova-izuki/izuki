//! Save my semester: find every textbook and lab linked from the course
//! pages in the Izuki browser (Blackboard, Canvas, Moodle…), so the person
//! ticks the ones to keep and book capture (bookcapture.rs) saves them to
//! Notes one after another, before the course closes.
//!
//! It only reads links and opens course pages. Quizzes, tests, assignments
//! and grades are never collected, opened or pressed.

use anyhow::{bail, Result};
use serde::Serialize;

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Found {
    pub name: String,
    pub url: String,
    /// The course it was found in ("" when it was on the page itself).
    pub course: String,
}

/// Sites whose links are textbooks, e-books or labs.
const BOOK_SITES: &[&str] = &[
    "ucertify.com", "jblearning.com", "mheducation.com", "pearson.com", "pearsoned.com", "cengage.com",
    "vitalsource.com", "redshelf.com", "wileyplus.com", "wiley.com", "zybooks.com", "openstax.org",
    "macmillanlearning.com", "elsevier.com", "perusall.com", "kortext.com", "bookshelf.",
];
/// Words in a link that mean a book or a lab.
const BOOK_WORDS: &[&str] = &[
    "textbook", "e-book", "ebook", "etext", "e-text", "lab manual", "virtual lab", "labs", "ucertify", "navigate 2",
    "course materials", "read online", "online book", "chapter",
];
/// Never a book: things that hand work in, grade it, or leave the site.
const NEVER: &[&str] = &[
    "quiz", "test", "exam", "assignment", "homework", "grade", "submit", "discussion", "attempt", "survey", "sign out", "log out",
    "logout", "email", "calendar", "syllabus", "announcement", "help", "support", "privacy", "terms",
];
/// Most courses looked inside in one go.
const MAX_COURSES: usize = 20;

fn never(text: &str, url: &str) -> bool {
    // Whole words from the start (" test", so "latest" isn't a test).
    let t = format!(" {}", text.to_lowercase().replace(|c: char| !c.is_alphanumeric(), " "));
    // The path only, so "lab.example.edu" isn't an exam.
    let u = url.to_lowercase();
    let path = u.split("//").nth(1).and_then(|r| r.find('/').map(|i| &r[i..])).unwrap_or("");
    NEVER.iter().any(|w| t.contains(&format!(" {w}"))) || ["quiz", "/test", "/exam", "assessment", "assign", "homework", "grade", "submi", "discussion", "logout"].iter().any(|w| path.contains(w))
}

/// A link to a textbook, e-book or lab.
pub fn is_book(text: &str, url: &str) -> bool {
    if never(text, url) {
        return false;
    }
    let host = url.split("//").nth(1).unwrap_or("").split('/').next().unwrap_or("").to_lowercase();
    let t = format!(" {} ", text.to_lowercase());
    BOOK_SITES.iter().any(|s| host.contains(s)) || BOOK_WORDS.iter().any(|w| t.contains(&format!(" {w}")) || t.contains(&format!("{w} ")))
}

/// A link to a course's own page (Blackboard Ultra and Original, Canvas, Moodle).
pub fn is_course(text: &str, url: &str) -> bool {
    if text.trim().len() < 3 || never(text, url) {
        return false;
    }
    let u = url.to_lowercase();
    (u.contains("/ultra/courses/_") && !u.contains("/grades"))
        || u.contains("launcher?type=course")
        || u.contains("course_id=_")
        || u.contains("course/view.php?id=")
        || canvas_course_root(&u)
}

/// Canvas: the course itself (`/courses/4821`), never a page inside it
/// (`/courses/4821/assignments/7`).
fn canvas_course_root(u: &str) -> bool {
    let path: Vec<&str> = u.split(['?', '#']).next().unwrap_or("").trim_end_matches('/').split('/').collect();
    path.len() >= 2 && path[path.len() - 2] == "courses" && path[path.len() - 1].chars().all(|c| c.is_ascii_digit()) && (1..12).contains(&path[path.len() - 1].len())
}

/// The book links in `links`, named by their words (or their site), once each.
pub fn books_in(links: &[(String, String)], course: &str, out: &mut Vec<Found>) {
    for (text, url) in links {
        if is_book(text, url) && !out.iter().any(|f| f.url == *url) {
            let host = url.split("//").nth(1).unwrap_or(url).split('/').next().unwrap_or(url);
            let name = if text.trim().is_empty() { host.to_string() } else { text.trim().to_string() };
            out.push(Found { name, url: url.clone(), course: course.to_string() });
        }
    }
}

/// Look at the page open in the Izuki browser, and inside each course it
/// lists, for books. Goes back to that page at the end.
pub fn find() -> Result<Vec<Found>> {
    let start = crate::browser::current_url();
    if !start.starts_with("http") {
        bail!("Open your school's course page (Blackboard) in the Izuki browser first and sign in there once.");
    }
    let links = crate::browser::page_links()?;
    let mut found = Vec::new();
    books_in(&links, "", &mut found);
    let mut courses: Vec<(String, String)> = Vec::new();
    for (text, url) in &links {
        if is_course(text, url) && *url != start && !courses.iter().any(|(_, u)| u == url) {
            courses.push((text.clone(), url.clone()));
        }
    }
    for (name, url) in courses.iter().take(MAX_COURSES) {
        if crate::browser::open_quietly(url).is_err() {
            continue;
        }
        if let Ok(inside) = crate::browser::page_links() {
            books_in(&inside, name, &mut found);
        }
    }
    if !courses.is_empty() {
        let _ = crate::browser::open_quietly(&start);
    }
    Ok(found)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn textbook_and_lab_links_are_books() {
        assert!(is_book("uCertify: CompTIA Security+", "https://school.blackboard.com/webapps/blackboard/execute/blti/launchLink?id=1"));
        assert!(is_book("", "https://www.ucertify.com/app/?func=load_course"));
        assert!(is_book("Navigate 2 eBook", "https://navigate.jblearning.com/x"));
        assert!(is_book("Virtual Lab: Networking", "https://lab.example.edu/a"));
        assert!(is_book("Course Textbook", "https://school.edu/x"));
        assert!(!is_book("Chapter 3", "https://school.edu/exam/chapter3"), "an exam page isn't a book");
        assert!(is_book("Latest edition textbook", "https://school.edu/y"), "'latest' isn't a test");
    }

    #[test]
    fn quizzes_tests_and_grades_never_are() {
        assert!(!is_book("Chapter 3 Quiz", "https://www.ucertify.com/app/quiz"));
        assert!(!is_book("Practice Test", "https://www.ucertify.com/x"));
        assert!(!is_book("Lab assignment 2", "https://school.edu/x"));
        assert!(!is_book("My Grades", "https://school.edu/gradebook"));
        assert!(!is_book("Home", "https://school.edu/"));
    }

    #[test]
    fn course_pages_are_found_on_each_kind_of_site() {
        assert!(is_course("BIO 101 Intro to Biology", "https://school.blackboard.com/ultra/courses/_12345_1/outline"));
        assert!(is_course("NET 220", "https://bb.school.edu/webapps/blackboard/execute/launcher?type=Course&id=_77_1"));
        assert!(is_course("History", "https://school.instructure.com/courses/4821"));
        assert!(is_course("Chemistry", "https://moodle.school.edu/course/view.php?id=9"));
        assert!(!is_course("Grades", "https://school.blackboard.com/ultra/courses/_12345_1/grades"));
        assert!(!is_course("Courses", "https://school.blackboard.com/ultra/course"));
        assert!(!is_course("Unit 1 Lab", "https://school.instructure.com/courses/4821/assignments/7"), "a page inside a course isn't the course");
        assert!(!is_course("Intro", "https://school.instructure.com/courses/4821/pages/intro"));
        assert!(is_course("History", "https://school.instructure.com/courses/4821/"));
        assert!(!is_book("Unit 1 Lab", "https://school.edu/courses/1/assignments/101"), "an assignment named like a lab");
        assert!(!is_book("Homework chapter 2", "https://school.edu/x"));
    }

    #[test]
    fn each_book_once_named_by_its_words_or_site() {
        let links = vec![
            ("uCertify".to_string(), "https://www.ucertify.com/a".to_string()),
            ("uCertify again".to_string(), "https://www.ucertify.com/a".to_string()),
            ("".to_string(), "https://navigate.jblearning.com/b".to_string()),
        ];
        let mut out = Vec::new();
        books_in(&links, "NET 220", &mut out);
        assert_eq!(out.len(), 2);
        assert_eq!(out[0].name, "uCertify");
        assert_eq!(out[1].name, "navigate.jblearning.com");
        assert_eq!(out[1].course, "NET 220");
    }
}

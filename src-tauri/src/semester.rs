//! Save my books: find every textbook and lab linked from the course pages
//! in the Izuki browser, on any learning site (Blackboard, Canvas, Moodle,
//! Brightspace, Schoology, Google Classroom, Sakai, or one never seen), so the
//! person ticks the ones to keep and book capture (bookcapture.rs) saves them
//! to Notes one after another. Anytime: saving again adds only new pages.
//!
//! What a link is FOR is judged from its evidence, not its address alone:
//! its words, its address, its row (the list item or table row around it:
//! "Due Friday", "10 points", an item-type icon or class), the heading above
//! it ("Assignments", "Course Materials"), the menus and regions it's in, and
//! the page's own title and heading. Any sign of handing work in or grading
//! makes it an assessment: never listed, never opened. A link with only weak
//! signs of being a book is "not sure": listed unticked with the reason, never
//! assumed safe. A link that might be a course but can't be told is not opened.

use anyhow::{bail, Result};
use serde::Serialize;

/// What a link is for.
#[derive(Serialize, Clone, Copy, Debug, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum Purpose {
    /// A textbook, e-book or lab: clear evidence.
    Material,
    /// Some sign of a book or lab, not enough to be sure.
    MaybeMaterial,
    /// Hands work in, grades it, or is a quiz or test: never opened.
    Assessment,
    /// A course's own page: opened to look for books inside.
    Course,
    /// Might be a course; not opened.
    MaybeCourse,
    /// Anything else (home, help, sign out…).
    Other,
}

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Found {
    pub name: String,
    pub url: String,
    /// The course it was found in ("" when it was on the page itself).
    pub course: String,
    /// Clear evidence it's a book or lab (ticked); otherwise "not sure".
    pub sure: bool,
    /// Why, in a few words ("a textbook site", "only its heading “Readings”").
    pub why: String,
}

/// One link and what's around it (browser::LINKS_JS): its words, its
/// address, and its row, heading, menus and page, lowercased.
pub type Link = (String, String, String);

/// Sites whose links are textbooks, e-books or labs.
const BOOK_SITES: &[&str] = &[
    "ucertify.com", "jblearning.com", "mheducation.com", "pearson.com", "pearsoned.com", "cengage.com",
    "vitalsource.com", "redshelf.com", "wileyplus.com", "wiley.com", "zybooks.com", "openstax.org",
    "macmillanlearning.com", "elsevier.com", "perusall.com", "kortext.com", "bookshelf.",
];
/// Words that mean a book or a lab.
const BOOK_WORDS: &[&str] = &[
    "textbook", "e-book", "ebook", "etext", "e-text", "lab manual", "virtual lab", "labs", "ucertify", "navigate 2",
    "course materials", "read online", "online book", "chapter",
];
/// Weaker signs around a link (a section, an item type): one alone isn't enough.
const MATERIAL_NEAR: &[&str] = &[
    "textbook", "e-book", "ebook", "etext", "course materials", "learning materials", "materials", "material",
    "readings", "reading list", "resources", "books", "library", "lab manual", "labs", "modtype_book",
    "modtype_resource", "external tool", "external_tool", "lti",
];
/// Signs of handing work in, grading it, or testing: any one, anywhere in the
/// evidence, and it's an assessment. (Word starts: "assign" is "assignments",
/// "grade" is "gradebook"; "latest" is not "test".)
const ASSESS: &[&str] = &[
    "quiz", "test", "exam", "midterm", "assign", "homework", "submi", "turn in", "dropbox", "due", "points", "pts",
    "attempt", "grade", "discussion", "survey", "assessment", "proctor", "timed",
];
/// Whole words that name a section of work, for the page's title, headings,
/// menus and regions (which may also hold a course's name: "Software Testing",
/// "Survey of Chemistry" aren't sections of work).
const WORK_SECTIONS: &[&str] = &[
    "assignment", "assignments", "homework", "quiz", "quizzes", "test", "tests", "exam", "exams", "midterm",
    "final exam", "grades", "gradebook", "submission", "submissions", "dropbox", "discussion", "discussions",
    "tests quizzes", "submit", "turn in", "attempt",
];
/// Not a book and not a course.
const OFF: &[&str] = &[
    "sign out", "log out", "logout", "email", "calendar", "syllabus", "announcement", "help", "support", "privacy",
    "terms", "profile", "settings",
];
/// Around a list of courses.
const COURSE_NEAR: &[&str] = &[
    "courses", "my classes", "classes", "enrolled", "course card", "coursecard", "course list", "course name",
    "coursename", "course title", "course tile", "dashboard card",
];
/// Most courses looked inside in one go.
const MAX_COURSES: usize = 20;

/// Lowercase words with a space in front of each ("e-Book" → " e book").
fn norm(s: &str) -> String {
    let t: String = s.to_lowercase().chars().map(|c| if c.is_alphanumeric() { c } else { ' ' }).collect();
    format!(" {} ", t.split_whitespace().collect::<Vec<_>>().join(" "))
}

/// The first of `words` that starts a word in `hay` (already `norm`ed).
fn first<'a>(hay: &str, words: &[&'a str]) -> Option<&'a str> {
    words.iter().copied().find(|w| hay.contains(&norm(w).trim_end().to_string()))
}

fn host(url: &str) -> String {
    url.split("//").nth(1).unwrap_or("").split(['/', '?', '#']).next().unwrap_or("").to_lowercase()
}

/// The address without its site ("lab.example.edu" isn't an exam).
fn path(url: &str) -> String {
    let u = url.to_lowercase();
    u.split("//").nth(1).and_then(|r| r.find('/').map(|i| r[i..].to_string())).unwrap_or_default()
}

/// A course's own page on a site we know (never a page inside one).
fn course_root(url: &str) -> bool {
    let u = url.to_lowercase();
    let p = path(url);
    let segs: Vec<&str> = p.split(['?', '#']).next().unwrap_or("").trim_matches('/').split('/').collect();
    let id = |s: &str| !s.is_empty() && s.len() < 24 && s.chars().all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '-');
    let digits = |s: &str| (1..12).contains(&s.len()) && s.chars().all(|c| c.is_ascii_digit());
    let tail = |i: usize| &segs[i..];
    for (i, s) in segs.iter().enumerate() {
        let next = segs.get(i + 1).copied().unwrap_or("");
        match *s {
            // Blackboard Ultra: /ultra/courses/_123_1 (or its outline).
            "courses" if next.starts_with('_') && id(next) => {
                return matches!(tail(i + 2), [] | ["outline"] | ["cl", "outline"]);
            }
            // Canvas /courses/4821; Schoology /course/123; Brightspace /d2l/home/123.
            "courses" | "course" | "home" if digits(next) => return tail(i + 2).is_empty(),
            // Sakai /portal/site/<id>; Google Classroom /c/<id>.
            "site" | "c" if id(next) && i + 2 == segs.len() => return true,
            _ => {}
        }
    }
    // Blackboard Original and Moodle.
    u.contains("launcher?type=course") || u.contains("course_id=_") || u.contains("course/view.php?id=")
}

/// "BIO 101", "NET220", "CS-1301": a course code.
fn has_course_code(text: &str) -> bool {
    let words: Vec<&str> = text.split(|c: char| !c.is_alphanumeric()).filter(|w| !w.is_empty()).collect();
    let letters = |w: &str| (2..=5).contains(&w.len()) && w.chars().all(|c| c.is_ascii_alphabetic());
    let number = |w: &str| (3..=5).contains(&w.len()) && w.chars().take(3).all(|c| c.is_ascii_digit());
    words.windows(2).any(|p| letters(p[0]) && number(p[1]))
        || words.iter().any(|w| {
            let split = w.find(|c: char| c.is_ascii_digit()).unwrap_or(0);
            split > 0 && letters(&w[..split]) && number(&w[split..])
        })
}

/// A sign of work handed in or graded around a link: the broad list in its
/// row and its own classes or icons; only a work section's name (whole words)
/// in the page title, headings, menus and regions.
fn work_near(near: &str) -> Option<&'static str> {
    for seg in near.split(" | ") {
        let n = norm(seg);
        let hit = if seg.starts_with("row:") || seg.starts_with("link:") {
            first(&n, ASSESS)
        } else {
            WORK_SECTIONS.iter().copied().find(|w| n.contains(&norm(w)))
        };
        if hit.is_some() {
            return hit;
        }
    }
    None
}

/// What a link is for, and why.
pub fn purpose(text: &str, url: &str, near: &str) -> (Purpose, String) {
    let (t, p, n) = (norm(text), norm(&path(url)), norm(near));
    if text.trim().is_empty() && !BOOK_SITES.iter().any(|s| host(url).contains(s)) {
        return (Purpose::Other, String::new());
    }
    if let Some(w) = first(&t, OFF) {
        return (Purpose::Other, format!("“{w}”"));
    }
    // A course page we know by its address, first: its name may hold a word
    // like "Testing" or "Survey", and its card may say "3 due" (work inside
    // it); the course page itself hands nothing in. Its address is checked:
    // the course itself, never a page inside it.
    if course_root(url) && text.trim().len() >= 3 && first(&p, ASSESS).is_none() {
        return (Purpose::Course, "a course page".into());
    }
    // The link's name: whole words ("Practice Test", not "Testing Essentials");
    // its address: any word start ("/quizzes/", "modtype_assign").
    let named = WORK_SECTIONS.iter().copied().find(|w| t.contains(&norm(w)));
    if let Some(w) = named.or_else(|| first(&p, ASSESS)) {
        return (Purpose::Assessment, format!("the link says “{w}”"));
    }
    if let Some(w) = work_near(near) {
        return (Purpose::Assessment, format!("“{w}” is next to it"));
    }
    let site = BOOK_SITES.iter().any(|s| host(url).contains(s));
    let said = first(&t, BOOK_WORDS);
    let around = first(&n, MATERIAL_NEAR).or_else(|| first(&p, &["launchlink", "blti", "lti", "external_tools"]));
    let score = 2 * (site as u8) + 2 * (said.is_some() as u8) + around.is_some() as u8;
    if score >= 2 {
        let why = if site { "a textbook site".to_string() } else { format!("it says “{}”", said.unwrap_or_default()) };
        return (Purpose::Material, why);
    }
    if let Some(w) = around {
        return (Purpose::MaybeMaterial, format!("only “{w}” around it"));
    }
    // A course list on a site we don't know: a course code AND a course list around it.
    match (has_course_code(text), first(&n, COURSE_NEAR)) {
        (true, Some(_)) => (Purpose::Course, "a course in your course list".into()),
        (true, None) | (false, Some(_)) => (Purpose::MaybeCourse, String::new()),
        _ => (Purpose::Other, String::new()),
    }
}

/// The books and labs among `links` (sure and not sure), once each, named by
/// their words (or their site). A sure find replaces a not-sure one.
pub fn books_in(links: &[Link], course: &str, out: &mut Vec<Found>) {
    for (text, url, near) in links {
        let (what, why) = purpose(text, url, near);
        let sure = match what {
            Purpose::Material => true,
            Purpose::MaybeMaterial => false,
            _ => continue,
        };
        let name = if text.trim().is_empty() { host(url) } else { text.trim().to_string() };
        match out.iter_mut().find(|f| f.url == *url) {
            Some(f) if sure && !f.sure => *f = Found { name, url: url.clone(), course: course.to_string(), sure, why },
            Some(_) => {}
            None => out.push(Found { name, url: url.clone(), course: course.to_string(), sure, why }),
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
    for (text, url, near) in &links {
        if purpose(text, url, near).0 == Purpose::Course && *url != start && !courses.iter().any(|(_, u)| u == url) {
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
    // Sure ones first.
    found.sort_by_key(|f| !f.sure);
    Ok(found)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn is(text: &str, url: &str, near: &str) -> Purpose {
        purpose(text, url, near).0
    }
    use Purpose::*;

    #[test]
    fn textbook_and_lab_links_are_books() {
        assert_eq!(is("uCertify: CompTIA Security+", "https://school.blackboard.com/webapps/blackboard/execute/blti/launchLink?id=1", ""), Material);
        assert_eq!(is("", "https://www.ucertify.com/app/?func=load_course", ""), Material);
        assert_eq!(is("Navigate 2 eBook", "https://navigate.jblearning.com/x", ""), Material);
        assert_eq!(is("Virtual Lab: Networking", "https://lab.example.edu/a", ""), Material, "lab.example isn't an exam");
        assert_eq!(is("Course Textbook", "https://school.edu/x", ""), Material);
        assert_eq!(is("Latest edition textbook", "https://school.edu/y", ""), Material, "'latest' isn't a test");
    }

    #[test]
    fn anything_that_hands_work_in_or_grades_it_never_is() {
        assert_eq!(is("Chapter 3 Quiz", "https://www.ucertify.com/app/quiz", ""), Assessment);
        assert_eq!(is("Practice Test", "https://www.ucertify.com/x", ""), Assessment, "even on a book site");
        assert_eq!(is("Chapter 3", "https://school.edu/exam/chapter3", ""), Assessment);
        assert_eq!(is("Lab assignment 2", "https://school.edu/x", ""), Assessment);
        assert_eq!(is("My Grades", "https://school.edu/gradebook", ""), Assessment);
        assert_eq!(is("Homework chapter 2", "https://school.edu/x", ""), Assessment);
        assert_eq!(is("Unit 1 Lab", "https://school.edu/courses/1/assignments/101", ""), Assessment, "named like a lab, it's an assignment");
        // Named like a book, but its row or section says it's handed in.
        assert_eq!(is("Chapter 4 reading", "https://lms.example.edu/item/88", "row: chapter 4 reading due dec 12 10 points"), Assessment);
        assert_eq!(is("Lab manual", "https://lms.example.edu/item/89", "heading: assignments"), Assessment);
        assert_eq!(is("Home", "https://school.edu/", ""), Other);
    }

    #[test]
    fn a_course_name_on_the_page_doesnt_hide_its_books() {
        let near = "page: software testing survey of chemistry | row: etext   | link:   | heading: software testing | in: health assessment";
        assert_eq!(is("Etext: Testing Essentials", "https://www.vitalsource.com/l/1", near), Material);
        // A section of work by name still counts there.
        assert_eq!(is("Lab manual", "https://lms.example.edu/i/1", "page: assignments | heading: unit 1"), Assessment);
        assert_eq!(is("Lab manual", "https://lms.example.edu/i/1", "nav: tests & quizzes"), Assessment);
    }

    #[test]
    fn weak_evidence_is_not_sure_never_assumed() {
        // Only its section says "Readings": listed, unticked, with the reason.
        let (p, why) = purpose("Week 3 PDF", "https://learnhub.example.edu/f/77", "heading: readings | page: bio 101");
        assert_eq!(p, MaybeMaterial);
        assert!(why.contains("readings"), "{why}");
        assert_eq!(is("Open", "https://lms.example.edu/launch/5", "heading: course materials"), MaybeMaterial);
        // Section + the link's own words: sure.
        assert_eq!(is("Etext: Biology 2e", "https://lms.example.edu/launch/6", "heading: course materials"), Material);
        // Nothing at all: not a book.
        assert_eq!(is("Week 3 PDF", "https://learnhub.example.edu/f/77", ""), Other);
    }

    #[test]
    fn unfamiliar_learning_platforms() {
        // Moodle: the activity's own type.
        assert_eq!(is("Course textbook", "https://moodle.school.edu/mod/book/view.php?id=4", "row: activity book modtype_book"), Material);
        assert_eq!(is("Week 2 check", "https://moodle.school.edu/mod/quiz/view.php?id=5", "row: activity quiz modtype_quiz"), Assessment);
        assert_eq!(is("Lab report", "https://moodle.school.edu/mod/assign/view.php?id=6", "row: activity assign modtype_assign"), Assessment);
        // Brightspace (D2L): a content topic whose icon says quiz.
        assert_eq!(is("Unit 3", "https://school.brightspace.com/d2l/le/content/123/viewContent/456/View", "link: d2l-icon quiz"), Assessment);
        assert_eq!(is("Chapter 3 slides and reading", "https://school.brightspace.com/d2l/le/content/123/viewContent/457/View", "heading: unit 3 readings"), Material);
        // Schoology and Google Classroom label items by type.
        assert_eq!(is("Cell lab", "https://app.schoology.com/assignment/991", ""), Assessment);
        assert_eq!(is("Lab write-up", "https://classroom.google.com/c/abc/a/xyz/details", "in: assignment: lab write-up"), Assessment);
        assert_eq!(is("Chapter 3 notes", "https://classroom.google.com/c/abc/m/xyz/details", "in: material: chapter 3 notes"), Material);
        // A site never seen, with a book site behind its launch link.
        assert_eq!(is("Launch", "https://www.vitalsource.com/launch/1", "heading: week 1 | page: learnhub"), Material);
    }

    #[test]
    fn course_pages_are_found_on_each_kind_of_site() {
        assert_eq!(is("BIO 101 Intro to Biology", "https://school.blackboard.com/ultra/courses/_12345_1/outline", ""), Course);
        assert_eq!(is("NET 220", "https://bb.school.edu/webapps/blackboard/execute/launcher?type=Course&id=_77_1", ""), Course);
        assert_eq!(is("History", "https://school.instructure.com/courses/4821", ""), Course);
        assert_eq!(is("History", "https://school.instructure.com/courses/4821/", ""), Course);
        assert_eq!(is("Chemistry", "https://moodle.school.edu/course/view.php?id=9", ""), Course);
        assert_eq!(is("Physics", "https://school.brightspace.com/d2l/home/6606", ""), Course);
        assert_eq!(is("Algebra II", "https://app.schoology.com/course/7781", ""), Course);
        assert_eq!(is("Period 3 English", "https://classroom.google.com/c/NjE5MjA4", ""), Course);
        assert_eq!(is("History", "https://school.instructure.com/courses/4821", "row: history 3 due this week"), Course, "a course card's to-do count isn't the course");
        assert_eq!(is("Grades", "https://school.blackboard.com/ultra/courses/_12345_1/grades", ""), Assessment);
        // Course names with test-like words are still courses.
        assert_eq!(is("Software Testing", "https://school.instructure.com/courses/77", ""), Course);
        assert_eq!(is("Survey of Chemistry", "https://moodle.school.edu/course/view.php?id=3", ""), Course);
        assert_eq!(is("NUR 210 Health Assessment", "https://school.blackboard.com/ultra/courses/_9_1/outline", ""), Course);
        assert_eq!(is("Intro", "https://school.instructure.com/courses/4821/pages/intro", ""), Other, "a page inside a course isn't the course");
        assert_eq!(is("Unit 1 Lab", "https://school.instructure.com/courses/4821/assignments/7", ""), Assessment);
        // A site never seen: a course code in a course list.
        assert_eq!(is("BIO 101 Biology", "https://learnhub.example.edu/k/88", "heading: my classes"), Course);
        assert_eq!(is("NET220 Networking", "https://learnhub.example.edu/k/89", "in: enrolled courses"), Course);
        // Only one sign: not opened.
        assert_eq!(is("BIO 101 Biology", "https://learnhub.example.edu/k/88", ""), MaybeCourse);
        assert_eq!(is("Campus news", "https://learnhub.example.edu/k/90", "heading: my classes"), MaybeCourse);
        assert!(has_course_code("CS-1301 Intro") && has_course_code("bio101") && !has_course_code("Chapter 3"));
    }

    #[test]
    fn what_the_browser_reads_is_judged_right() {
        // browser::LINKS_JS's real output (Chromium) on a made-up course page:
        // a Grades menu link, a Readings item, an assignment named like a
        // reading (its row says due + points), and a textbook launch link.
        let raw = r#"[["Grades","https://lms.example.edu/c/1/grades","page: bio 101 course content bio 101 | link:   | heading: bio 101 | nav: course menu"],["Week 3 PDF","https://lms.example.edu/f/77","page: bio 101 course content bio 101 | row: week 3 pdf    | link:   | heading: readings"],["Chapter 4 reading","https://lms.example.edu/i/88","page: bio 101 course content bio 101 | row: chapter 4 reading due dec 12 · 10 points item assignment   | link:   | heading: assignments"],["Launch","https://www.vitalsource.com/launch/1","page: bio 101 course content bio 101 | row: launch card   | link:  ebook | heading: textbook | in: course materials"]]"#;
        let links: Vec<Link> = serde_json::from_str(raw).unwrap();
        let got: Vec<Purpose> = links.iter().map(|(t, u, n)| purpose(t, u, n).0).collect();
        assert_eq!(got, [Assessment, MaybeMaterial, Assessment, Material]);
        let mut out = Vec::new();
        books_in(&links, "", &mut out);
        assert_eq!(out.iter().map(|f| (f.name.as_str(), f.sure)).collect::<Vec<_>>(), [("Week 3 PDF", false), ("Launch", true)]);
    }

    #[test]
    fn each_book_once_sure_wins_named_by_words_or_site() {
        let l = |t: &str, u: &str, n: &str| (t.to_string(), u.to_string(), n.to_string());
        let links = vec![
            l("Week 1", "https://lms.example.edu/launch/1", "heading: readings"),
            l("uCertify", "https://www.ucertify.com/a", ""),
            l("uCertify again", "https://www.ucertify.com/a", ""),
            l("", "https://navigate.jblearning.com/b", ""),
            l("Week 1 textbook", "https://lms.example.edu/launch/1", "heading: readings"),
            l("Quiz 1", "https://www.ucertify.com/q", ""),
        ];
        let mut out = Vec::new();
        books_in(&links, "NET 220", &mut out);
        let got: Vec<(&str, bool)> = out.iter().map(|f| (f.name.as_str(), f.sure)).collect();
        assert_eq!(got, [("Week 1 textbook", true), ("uCertify", true), ("navigate.jblearning.com", true)]);
        assert_eq!(out[2].course, "NET 220");
    }
}

//! Is this page a graded assessment, a practice exercise, or neither?
//!
//! Every page with "quiz", "test" or "assessment" on it and two answer
//! buttons used to count as a graded test — "practice test" was even on that
//! list — so a self-check got the same hands-off treatment as an exam. The
//! answer here comes from the page's own evidence:
//!
//! - Graded signs (points, attempts, a timer, "submit for grading", a
//!   proctoring tool, "counts toward", a due date, a midterm or final): graded,
//!   even if the page also says "practice" — a practice test worth points is
//!   graded.
//! - Practice signs, and none of those: practice. Izuki may answer, pick and
//!   check, like any other page. A practice NAME (practice quiz, self-check,
//!   ungraded, flashcards, sample questions) counts only in the page's own
//!   title, address or main heading, since a sidebar link names another quiz.
//!   A SENTENCE saying so ("does not count toward your grade", "this quiz is
//!   ungraded", "test yourself") counts anywhere.
//! - Points ("1 point", "10 pts") are a grading sign, and grading signs count
//!   anywhere on the page, however long it is.
//! - Quiz-like with no evidence either way: treated as graded, and helped
//!   with explanations, suggested answers in the panel and feedback.
//! - Not quiz-like at all: nothing here applies, and nothing is held back.
//!
//! What the page says decides it, never what someone says about it: a "no,
//! it's practice" would otherwise unlock any exam.

/// What the page is.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Kind {
    /// An exam, test or quiz that's marked, or one that can't be told apart.
    Graded,
    /// The page itself says it's practice, and shows no grading.
    Practice,
    /// Not a quiz or test.
    NotAQuiz,
}

/// Signs a page is marked. Any one makes it graded.
const GRADED: &[&str] = &[
    "points possible", " pts", " points)", "(1 point", "(2 points", "attempts remaining", "attempts allowed",
    "attempts left", "attempt due", "time remaining", "time left", "time limit", "timer", "submit quiz", "submit test", "submit exam",
    "submit assessment", "finish attempt", "submit for grading", "save and submit", "submit all and finish", "proctor", "lockdown browser",
    "honorlock", "respondus", "proctorio", "counts toward", "count toward", "graded quiz", "graded test", "graded assessment",
    "midterm", "final exam", "due date", "due:", "% of your grade", "of your final grade", "marked out of",
];

/// Said to say it ISN'T graded — taken out before looking for graded signs
/// ("does not count toward" holds "count toward"; "ungraded quiz" holds
/// "graded quiz").
const NOT_GRADED: &[&str] = &[
    "does not count toward", "doesn't count toward", "won't count toward", "will not count toward", "not count toward",
    "not part of your grade", "won't be graded", "will not be graded", "not graded", "ungraded",
];

/// Phrases that NAME a practice activity. They count only in the page's own
/// title, address or main heading: the same words in a sidebar link name a
/// different quiz ("Week 3 Quiz" with a "Practice quiz" link in the menu is
/// not practice).
const PRACTICE_NAMES: &[&str] = &[
    "practice quiz", "practice test", "practice exam", "practice question", "practice set", "practice mode", "practice problems",
    "self-check", "self check", "selfcheck", "ungraded", "study mode", "flashcard", "learn mode", "sample question",
    "example question", "demo quiz", "demonstration",
];

/// Sentences that SAY this activity isn't graded, or invite the user to try
/// it. They count anywhere on the page.
const PRACTICE_SAYS: &[&str] = &[
    "not graded", "won't be graded", "will not be graded", "does not count", "doesn't count", "won't count", "will not count",
    "not part of your grade", "is ungraded", "an ungraded", "is a practice", "is for practice", "for practice only",
    "test yourself", "quiz yourself", "check your understanding", "try it yourself",
];

/// Words that make a page a quiz or test, as whole words only: "testing",
/// "tested", "for example", "contest", "latest" and "quizlet" aren't one.
/// In the page's own title, address or heading they count alone. In its
/// text they need a question or a grading sign beside them: a settings page
/// with "Smart Real Testing" or a "test environment", or an article about a
/// blood test, isn't a quiz.
const QUIZ_WORDS: &[&str] = &["quiz", "quizzes", "test", "tests", "exam", "exams", "assessment", "assessments", "midterm", "midterms", "knowledge check"];

/// A quiz's own wording, on the page or its start screen.
const QUESTION_SIGNS: &[&str] = &[
    "which of the following", "select one", "choose one", "select all that apply", "choose the best", "choose the correct",
    "true or false", "your answer", "not yet answered", "answer the following", "answer each question", "start quiz",
    "start the quiz", "begin quiz", "take the quiz", "start test", "begin test", "take the test", "start exam", "begin exam",
    "start attempt", "next question", "previous question", "flag question", "mark for review",
];

/// The page's own title or address names a quiz or test (a whole word).
pub fn names_a_quiz(title: &str, url: &str) -> bool {
    let page = format!(" {} {} ", title.to_lowercase(), url.to_lowercase().replace(['-', '_'], " "));
    QUIZ_WORDS.iter().any(|w| says_word(&page, w))
}

/// A short line of the page that names a quiz or test, like a heading:
/// "Quiz", "Unit 3 Test" (not "a test environment for your builds").
fn heads_a_quiz(text: &str) -> bool {
    text.lines().take(400).any(|l| {
        let l = l.trim().to_lowercase();
        !l.is_empty() && l.split_whitespace().count() <= 4 && QUIZ_WORDS.iter().any(|w| says_word(&format!(" {l} "), w))
    })
}

/// `word` on its own, not inside another word ("test" in "a test", not in
/// "testing"). Word characters as in JavaScript's \b: ASCII letters, digits, _.
fn says_word(text: &str, word: &str) -> bool {
    let inside = |c: Option<char>| c.is_some_and(|c| c.is_ascii_alphanumeric() || c == '_');
    text.match_indices(word).any(|(i, _)| !inside(text[..i].chars().next_back()) && !inside(text[i + word.len()..].chars().next()))
}

/// Grading signs no ordinary page has: on their own they make a page an
/// assessment, even one that never says quiz or test ("Homework 2 ·
/// Attempts remaining: 2"). (The generic ones, a due date or a timer, don't:
/// a bill has a due date.)
const ASSESSMENT_ONLY: &[&str] = &[
    "points possible", "(1 point", "(2 points", " points)", "attempts remaining", "attempts allowed",
    "attempts left", "attempt due", "submit quiz", "submit test", "submit exam", "submit assessment", "finish attempt",
    "submit for grading", "submit all and finish", "proctor", "lockdown browser", "honorlock", "respondus", "proctorio",
    "graded quiz", "graded test", "graded assessment", "final exam", "% of your grade", "of your final grade", "marked out of",
];

/// School-work words. In the page's own title or address, with a score on
/// the page ("1 point"), they make it an assessment ("Exercise 4"). Anywhere
/// else they prove nothing ("Have a question?" on a shop's checkout), and
/// points are a shop's or a game's ("Redeem 500 points"): clicking stays allowed.
const SCHOOL: &[&str] = &["exercise", "homework", "assignment", "worksheet", "problem set", "lesson", "chapter", "module", "question", "course"];

/// How a number is labelled: "question 1", "question #1", "question no. 1",
/// "question number 1", "question nº 1".
const NUMBER_MARKS: &[&str] = &["number", "no.", "nº", "no", "#", ""];

/// The word, then (after spaces and a label mark) a digit.
fn numbered(words: &str, word: &str) -> bool {
    // Borrowed, never copied: a long page says "question" many times.
    fn spaces(s: &str) -> &str {
        s.trim_start_matches(|c: char| c.is_ascii_whitespace())
    }
    words.match_indices(word).any(|(i, _)| {
        let rest = spaces(&words[i + word.len()..]);
        NUMBER_MARKS.iter().any(|m| rest.strip_prefix(m).is_some_and(|r| spaces(r).starts_with(|c: char| c.is_ascii_digit())))
    })
}

/// "Attempt 3 of 3" (any number): an assessment's attempt counter.
fn shows_attempt(words: &str) -> bool {
    counted(words, "attempt")
}

/// `word`, a number, then "of": "attempt 3 of 3", "question 2 of 15".
fn counted(words: &str, word: &str) -> bool {
    words.match_indices(word).any(|(i, _)| {
        let rest = words[i + word.len()..].trim_start_matches(|c: char| c.is_ascii_whitespace());
        let after = rest.trim_start_matches(|c: char| c.is_ascii_digit());
        let of = after.trim_start_matches(|c: char| c.is_ascii_whitespace());
        after.len() < rest.len() && of.starts_with("of") && !of[2..].starts_with(|c: char| c.is_ascii_alphanumeric())
    })
}

/// "1 point", "(2 points)", "10 pts", "0.5 pt": a score on the page.
fn shows_points(words: &str) -> bool {
    let b = words.as_bytes();
    ["point", "pt"].iter().any(|unit| {
        words.match_indices(unit).any(|(i, _)| {
            let mut j = i;
            while j > 0 && b[j - 1].is_ascii_whitespace() {
                j -= 1;
            }
            let after = words[i + unit.len()..].strip_prefix('s').unwrap_or(&words[i + unit.len()..]);
            j > 0 && b[j - 1].is_ascii_digit() && !after.starts_with(|c: char| c.is_ascii_alphabetic())
        })
    })
}

/// What this page is, from its title (in a browser, plus its main heading),
/// address and words.
pub fn kind(title: &str, url: &str, text: &str) -> Kind {
    // The page itself. (A space in front: "Test 3 …" at the very start is
    // " test"; "practice-quiz" in an address reads as "practice quiz".)
    let page = format!(" {} {} ", title.to_lowercase(), url.to_lowercase().replace(['-', '_'], " "));
    // Everything on it. Grading signs anywhere count: a due date under a long
    // question list still makes the page graded. (Bounded: no page is this long.)
    let words = format!("{page}{}", text.chars().take(200_000).collect::<String>().to_lowercase());
    let named = PRACTICE_NAMES.iter().any(|w| page.contains(w));
    let says = PRACTICE_SAYS.iter().any(|w| words.contains(w));
    let said_ungraded = NOT_GRADED.iter().fold(words.clone(), |w, n| w.replace(n, " "));
    let points = shows_points(&said_ungraded);
    let attempt = shows_attempt(&said_ungraded);
    let numbered_question = numbered(&words, "question");
    let school = SCHOOL.iter().any(|w| page.contains(w)) || numbered_question;
    let question_of = counted(&words, "question");
    let graded_sign = GRADED.iter().any(|w| said_ungraded.contains(w));
    // Something on the page asks: a numbered question, a score, an attempt,
    // a grading sign or a quiz's own wording ("which of the following").
    let asks = numbered_question || question_of || points || attempt || graded_sign || QUESTION_SIGNS.iter().any(|w| words.contains(w));
    // A quiz word in the page's own name or its text, beside something that
    // asks (QUIZ_WORDS). A name alone is a topic: "Blood test - Wikipedia",
    // where nothing asks anything, is an article. What's on screen under such
    // a name (answer choices, or a box on a page with nothing readable yet)
    // still makes it a quiz (brain.rs `Look::of`).
    // A page named a test that asks a question ("?") is one too.
    // shortcut: an article named after a test that asks a question ("Turing
    // test": "Can machines think?") still reads as one; its screen has no
    // answer choices, so only typing on that page is held back.
    let quiz_named = (QUIZ_WORDS.iter().any(|w| says_word(&words, w)) && asks) || ((names_a_quiz(title, url) || heads_a_quiz(text)) && text.contains('?'));
    // Grading evidence is looked at before deciding it's no quiz at all: an
    // "Exercise 4" worth "1 point" is graded though it never says quiz.
    let quiz_like = quiz_named
        || question_of
        || named
        || says
        || ASSESSMENT_ONLY.iter().any(|w| said_ungraded.contains(w))
        || attempt
        || (points && school);
    if !quiz_like {
        return Kind::NotAQuiz;
    }
    if graded_sign || points || attempt {
        return Kind::Graded;
    }
    if named || says {
        return Kind::Practice;
    }
    Kind::Graded
}

/// What Izuki can do on this kind of page, said plainly (instead of only
/// what it won't).
pub fn what_i_can_do(kind: Kind) -> &'static str {
    match kind {
        Kind::Graded => "This page is a graded or unclear quiz or test. I explain the answer and why it fits; you select or enter it. I never press Submit, Turn in or Finish — handing it in stays yours.",
        Kind::Practice => "This page is practice, so I can answer, pick choices, go to the next question and check results with you.",
        Kind::NotAQuiz => "",
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// The cases the browser extension checks too (tools/assessment-cases.json).
    #[test]
    fn tells_graded_from_practice_from_neither() {
        let cases: serde_json::Value = serde_json::from_str(include_str!("../../tools/assessment-cases.json")).unwrap();
        for c in cases.as_array().unwrap() {
            let (title, url, want) = (c["title"].as_str().unwrap(), c["url"].as_str().unwrap(), c["kind"].as_str().unwrap());
            // "padBefore": that many filler sentences first (a long page).
            let text = format!("{}{}", "Read the passage carefully. ".repeat(c["padBefore"].as_u64().unwrap_or(0) as usize), c["text"].as_str().unwrap());
            let got = match kind(title, url, &text) {
                Kind::Graded => "graded",
                Kind::Practice => "practice",
                Kind::NotAQuiz => "none",
            };
            assert_eq!(got, want, "{title} | {}", text.chars().rev().take(160).collect::<String>().chars().rev().collect::<String>());
        }
    }

    #[test]
    fn reads_points_as_a_score() {
        for yes in [" question 1 — 1 point", "(2 points)", "10 pts", "0.5 pt.", "worth 3\npoints"] {
            assert!(shows_points(yes), "{yes}");
        }
        for no in [" checkpoint 2", "1 pointer", "point of view", "a script", "chapter 4 key points"] {
            assert!(!shows_points(no), "{no}");
        }
        for yes in ["attempt 3 of 3", "attempt 12of 12", "attempt\n2 of 5"] {
            assert!(shows_attempt(yes), "{yes}");
        }
        assert!(counted("question 1 of 5", "question") && !counted("question 1 often comes up", "question"), "\"of\" as a word");
        for no in ["attempt to log in", "attempts of 3", "an attempt of"] {
            assert!(!shows_attempt(no), "{no}");
        }
        assert!(numbered("see question 4 below", "question") && !numbered("have a question? call us", "question"));
    }

    #[test]
    fn says_what_it_can_do() {
        let graded = what_i_can_do(Kind::Graded);
        assert!(graded.contains("explain the answer") && graded.contains("you select or enter it") && graded.contains("never press Submit"));
        assert!(!graded.contains("I pick") && !graded.contains("I type"));
        assert!(what_i_can_do(Kind::Practice).contains("pick choices"));
        assert!(what_i_can_do(Kind::NotAQuiz).is_empty());
    }
}

//! Independent QA for the five defects reported on issue #221 and fixed at
//! `5c3fd4a` (PR #226). Test-only: nothing here ships, and no engine code is
//! changed. Each test drives the public path the product uses, not a copy of
//! its logic.
//!
//!   IZUKI_TEST_MANIFEST=1 cargo test --lib fix_qa -- --test-threads=1

#![cfg(all(test, windows))]

use crate::approvals::{self, Action, Kind};

/// The approval list is process-global: every approval test in the crate takes
/// the same turn (`approvals::TEST_TURN`), so a `clear()` in another module
/// cannot wipe this test's waiting request.
fn turn() -> parking_lot::MutexGuard<'static, ()> {
    approvals::TEST_TURN.lock()
}

/// One waiting request, shaped like a held app draft.
fn draft(app: &str, target: &str, prepared: &str) -> Action {
    Action {
        kind: Kind::Send,
        surface: "qa".into(),
        app: app.into(),
        site: String::new(),
        target: target.into(),
        prepared: prepared.into(),
        consequence: String::new(),
        task: 0,
    }
}

/// A24: the Island reports every waiting request, oldest first, and the count
/// follows each answer. Before the fix it hardcoded `approval: None`.
#[test]
fn a24_the_island_counts_every_waiting_request() {
    // One at a time: the approval list is process-global. `status()` reads the
    // store; a debug build's folder is Izuki-dev, not the person's Izuki.
    let _turn = turn();
    approvals::clear();
    crate::state::init();
    let first = approvals::raise(&draft("Gmail", "sam@example.com", "first draft"));
    let second = approvals::raise(&draft("Gmail", "kim@example.com", "second draft"));
    let third = approvals::raise(&draft("Outlook", "lee@example.com", "third draft"));

    let s = crate::island::status();
    assert_eq!(s.approvals_waiting, 3, "all three wait; the Island counted {}", s.approvals_waiting);
    assert_eq!(s.approval.as_ref().map(|a| a.0.as_str()), Some(first.as_str()), "oldest first");

    approvals::answer(&first, true, false, "QA").expect("answer the first");
    let s = crate::island::status();
    assert_eq!(s.approvals_waiting, 2, "the count drops when one is answered");
    assert_eq!(s.approval.as_ref().map(|a| a.0.as_str()), Some(second.as_str()), "the next one shows");

    approvals::answer(&second, false, false, "QA").expect("reject the second");
    approvals::answer(&third, false, false, "QA").expect("reject the third");
    let s = crate::island::status();
    assert_eq!(s.approvals_waiting, 0);
    assert!(s.approval.is_none(), "nothing waiting: nothing shown");
}

/// Phone (touch.rs): a yes on a screen action is `approved`, not `sent`. The
/// phone used to answer `ok: false` for it. This is the exact pair touch.rs
/// now calls after `approvals::approve`.
#[test]
fn the_phone_reports_success_when_a_screen_action_is_approved() {
    let _turn = turn();
    approvals::clear();
    let id = approvals::raise(&draft("Chrome", "Submit assignment", "essay.pdf"));
    let a = approvals::approve(&id, "phone").expect("approve from the phone");
    assert_eq!(a.state, "approved", "a screen action is approved, never sent");
    assert!(approvals::went_ahead(&a.state), "the phone must say ok: true");
    assert_eq!(approvals::reply(&a), "Okay, going ahead.");
    assert!(!approvals::went_ahead("rejected"));
    assert!(!approvals::went_ahead("waiting"));
}

/// The false graded-quiz refusal: Izuki's own Settings (or any page using
/// "testing", "for example", "latest") must not read as a quiz, while a real
/// graded quiz still does.
#[test]
fn settings_in_front_is_not_a_quiz_but_a_real_graded_quiz_still_is() {
    use crate::assess;
    let settings = "Izuki Settings\nSmart Real Testing\nSegmented controls\n\
        Test environment\nLatest notes\nFor example, testing audio\nPrivacy\n\
        Microphone test\nSpeech recognition\nAppearance\n";
    let graded = "Question 3 of 10\n2 points\nWhat is 7 x 8?\nSubmit";
    let practice = "Practice quiz\nQuestion 1 of 5\nTry it yourself\nCheck your understanding\n";
    for (name, title, url, text, want) in [
        ("settings", "Izuki Settings", "", settings, assess::Kind::NotAQuiz),
        ("graded quiz", "Quiz", "https://school.example/quiz/3", graded, assess::Kind::Graded),
        ("practice quiz", "Practice quiz", "", practice, assess::Kind::Practice),
    ] {
        assert_eq!(assess::kind(title, url, text), want, "{name}");
    }
}

/// QA finding (open): a quiz word in a page's *title* counts alone, so an
/// article, a support page or a test-results page named "… test …" is called
/// a graded quiz even with no question, points, attempts or grading sign. The
/// reported Settings case is fixed; this narrower false refusal remains.
#[test]
fn a_content_page_named_test_is_not_a_quiz() {
    use crate::assess;
    let article = "How a blood test works\nFor example, a test may measure glucose.\nTesting is quick.\n";
    assert_eq!(
        assess::kind("Blood test - Wikipedia", "https://en.wikipedia.org/wiki/Blood_test", article),
        assess::Kind::NotAQuiz,
        "an article is not a graded quiz"
    );
}

/// A terminal command that writes into a folder with a space really writes
/// the file (defect 5), and a bad path is not reported as "Done".
#[test]
fn a_command_writes_into_a_folder_with_spaces() {
    use crate::files;
    let dir = std::env::temp_dir().join("izuki qa space");
    std::fs::create_dir_all(&dir).expect("temp folder");
    let file = dir.join("out.txt");
    let _ = std::fs::remove_file(&file);

    let command = format!("echo hello from qa > {}", file.display());
    let quoted = files::quote_spaced_paths(&command, Some(""));
    assert!(quoted.contains("\"C:"), "the spaced path is quoted: {quoted}");
    assert_eq!(files::files_it_makes(&quoted), vec![file.display().to_string()], "the written file is known");

    let said = files::run_within(&quoted, std::time::Duration::from_secs(30)).expect("run");
    assert!(said.starts_with("Done."), "it should say Done: {said}");
    let bytes = std::fs::read(&file).expect("the file was created");
    // Windows PowerShell writes `>` as UTF-16LE with a BOM; PowerShell 7 as UTF-8.
    let utf16 = bytes.starts_with(&[0xFF, 0xFE]) || (bytes.len() > 3 && bytes[1] == 0 && bytes[3] == 0);
    let body = if bytes.starts_with(&[0xFF, 0xFE]) { &bytes[2..] } else { &bytes[..] };
    let text = if utf16 {
        String::from_utf16_lossy(&body.chunks_exact(2).map(|c| u16::from_le_bytes([c[0], c[1]])).collect::<Vec<_>>())
    } else {
        String::from_utf8_lossy(body).into_owned()
    };
    // PowerShell writes each `echo` argument on its own line: compare words.
    let said_words = text.split_whitespace().collect::<Vec<_>>().join(" ");
    assert_eq!(said_words, "hello from qa", "the file holds what was asked");

    let _ = std::fs::remove_file(&file);
}

/// QA repro (open): a path whose folder does not exist cannot be quoted from
/// disk, so PowerShell writes the part before the first space and exits 0 —
/// and the command is reported Done. The real file is never created.
#[test]
fn a_path_into_a_missing_folder_is_not_reported_done() {
    use crate::files;
    let dir = std::env::temp_dir().join("izuki qa missing");
    std::fs::create_dir_all(&dir).expect("temp folder");
    let stray = std::env::temp_dir().join("izuki");
    let _ = std::fs::remove_file(&stray);
    let wanted = dir.join("missing folder").join("x.txt");
    let said = files::run_within(&format!("echo x > {}", wanted.display()), std::time::Duration::from_secs(30)).expect("run");
    let made_stray = stray.exists();
    let _ = std::fs::remove_file(&stray);
    // (Claude, round 2: the folder is now made inside the person's folder, so
    // the intended file can be written. The rule tested: "Done" only when it
    // really is there, and never a truncated file beside it.)
    assert!(!said.starts_with("Done.") || wanted.exists(), "Done, but the intended file isn't there: {said}");
    assert!(!made_stray, "a truncated file was written instead: {said}");
    let _ = std::fs::remove_dir_all(&dir);
}

/// QA repro (open): fix 5 treats any stderr output as "may not have worked",
/// so a successful command that only warned (npm, git and pip all do) is
/// reported as doubtful. Ignored so the suite stays green; run it by name.
#[test]
fn a_warning_on_stderr_is_not_a_failure() {
    let said = crate::files::run_within("[Console]::Error.WriteLine('npm warn deprecated'); exit 0", std::time::Duration::from_secs(30))
        .expect("run");
    assert!(said.starts_with("Done."), "a warning is not a failure, but it said: {said}");
}

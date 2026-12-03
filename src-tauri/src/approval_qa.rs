//! Independent QA for the approval engine (issue #221) — Freebuff.
//!
//! These tests state what #221 requires, not what today's code does. Each is
//! `#[ignore]`d with its finding so a normal `cargo test` stays green; run
//! them to see the gaps:
//!
//!     cargo test --lib -- approval_qa -- --ignored
//!
//! When Claude's engine lands, delete the matching `#[ignore]` and keep the
//! test. The only shared file is one test-only line in `lib.rs`.

use serde_json::json;

use crate::approvals;

/// A real-shaped Gmail send, so `hold` behaves as it does in the app.
fn hold(body: &str, to: &str) -> String {
    approvals::hold(
        "GMAIL_SEND_EMAIL",
        &json!({ "to": to, "subject": "QA", "body": body }),
        None,
        "Gmail",
        "QA draft",
    )
}

fn state(id: &str) -> String {
    approvals::list()
        .into_iter()
        .find(|a| a.id == id)
        .map(|a| a.state)
        .unwrap_or_else(|| "gone".into())
}

/// QA-1 (#221: "The emergency stop cancels a waiting approval").
#[test]
#[ignore = "QA-1 red until #221: the emergency stop must cancel a waiting approval"]
fn the_emergency_stop_cancels_a_waiting_approval() {
    let id = hold("stop me", "qa-stop@example.com");
    assert_eq!(state(&id), "waiting", "precondition");
    crate::composio::stop();
    crate::brain::cancel_task();
    assert_ne!(
        state(&id),
        "waiting",
        "the emergency stop left a draft approvable for the rest of its 30 minutes"
    );
}

/// QA-2 (#221: "No answer within the time limit means no"). One deadline must
/// govern both the chat's "yes" and the card, or a card still shown at minute
/// 20 invites an approval the chat path refuses (today: 15 vs 30).
#[test]
#[ignore = "QA-2 red until #221: the chat yes and the card must share one deadline"]
fn the_chat_yes_and_the_approval_card_share_one_deadline() {
    let composio = include_str!("composio.rs");
    assert!(
        !composio.contains("from_secs(15 * 60)"),
        "composio.rs still has its own 15-minute yes window while the card uses approvals::EXPIRES ({} s)",
        approvals::EXPIRES.as_secs()
    );
}

/// QA-3 (#221: "An approval belongs to one exact action"). Spacing is not a
/// different action: the send guard already tidies it (`action_key`), but
/// `hold` compares raw args, so a retry that only re-spaces the body makes a
/// second card for the same send.
#[test]
#[ignore = "QA-3 red until #221: a spacing-only change must not make a second card"]
fn one_action_makes_one_card_even_if_spacing_changes() {
    let a = hold("hello  world", "qa-space@example.com");
    let b = hold("hello world", "qa-space@example.com");
    let cards = approvals::list()
        .into_iter()
        .filter(|x| x.id == a || x.id == b)
        .filter(|x| x.state == "waiting")
        .count();
    assert_eq!(cards, 1, "the same action was held twice ({a} and {b})");
}

/// QA-3, second half: the chat's approval must settle the card it belongs to,
/// not leave it waiting until it expires.
#[test]
#[ignore = "QA-3 red until #221: a chat approval must settle its card for the same action"]
fn a_chat_approval_settles_its_card_even_if_spacing_changes() {
    let held = json!({ "to": "qa-settle@example.com", "subject": "QA", "body": "hello  world" });
    let id = approvals::hold("GMAIL_SEND_EMAIL", &held, None, "Gmail", "QA draft");
    let sent = json!({ "to": "qa-settle@example.com", "subject": "QA", "body": "hello world" });
    approvals::settled_in_chat("GMAIL_SEND_EMAIL", &sent, None, true);
    assert_eq!(
        state(&id),
        "sent",
        "the card stayed waiting after the chat approved the same action"
    );
}

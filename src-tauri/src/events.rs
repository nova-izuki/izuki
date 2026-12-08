//! Event names shared with the frontend. Mirrors the EV map in src/lib/ipc.ts.

pub const OVERLAY_OPEN: &str = "izuki://overlay-open";
pub const OVERLAY_CLOSE: &str = "izuki://overlay-close";
/// Gemini-style pointing: regions a reply explains, normalised 0–1000
/// (brain.rs `extract_callouts`), drawn as chips by the overlay until the
/// next look or the task's end.
pub const CALLOUTS: &str = "izuki://callouts";
pub const FROZEN_FRAME: &str = "izuki://frozen-frame";
pub const HAND: &str = "izuki://hand";
pub const STATUS: &str = "izuki://status";
pub const FLOWS_CHANGED: &str = "izuki://flows-changed";
pub const WATCHERS_CHANGED: &str = "izuki://watchers-changed";
pub const NAVIGATE: &str = "izuki://navigate";
pub const CURSOR: &str = "izuki://cursor";
pub const PUSH_TO_TALK: &str = "izuki://push-to-talk";
/// Quick Touch opened, released or was cancelled: `{ phase: "press" |
/// "release" | "cancel", source, x, y }`. The capsule lives in the overlay,
/// so Rust opens it before the first press reaches the frontend.
pub const QUICK_TOUCH: &str = "izuki://quick-touch";
/// The push-to-talk key came back up — ends a held-down recording.
pub const PUSH_TO_TALK_RELEASE: &str = "izuki://push-to-talk-release";
/// Hold-to-dictate: talk and it's typed into whatever box you're already in.
pub const DICTATE: &str = "izuki://dictate";
/// Alt+Space: open (or close) the ask bar in the overlay (AskBar.tsx).
pub const ASK_BAR: &str = "izuki://ask-bar";
pub const DICTATE_RELEASE: &str = "izuki://dictate-release";
/// Fired when the quickdraw hotkey is released — tells the overlay to
/// submit whatever's been sketched (or just quietly close if nothing was).
pub const QUICKDRAW_COMMIT: &str = "izuki://quickdraw-commit";
/// Cut Izuki's voice off mid-sentence (the frontend owns the voice).
pub const STOP_SPEAKING: &str = "izuki://stop-speaking";
/// Izuki is stuck and asks the user to show it (payload: the question).
pub const HELP_ASK: &str = "izuki://help-ask";
/// The question was answered, skipped or timed out.
pub const HELP_DONE: &str = "izuki://help-done";
/// A new email in the primary inbox, for the Island's 📧 tile: `{ from, subject }`.
pub const ISLAND_MAIL: &str = "izuki://island-mail";
/// Air/Eye control's safety state changed (airsafe.rs): stopped, paused, ready.
pub const AIR_SAFETY: &str = "izuki://air-safety";
/// Eye Control was told "click" or a choice's number (airsafe::voice).
pub const AIR_EYE_SAY: &str = "izuki://air-eye-say";

//! Show me once: the person does a task while Izuki watches, and the steps
//! become a recipe (recipes.rs), so the next time Izuki does it the same way.
//!
//! Only while the person turned it on, with "Izuki is watching" on screen.
//! A click is kept as the name of the control it pressed, never a picture.
//! What's in a text box is read once, when the person moves on from it, and
//! never from a password box. Keys aren't recorded. Nothing is kept until the
//! person reads the steps and presses Save.

use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};
use std::sync::mpsc::{channel, Sender};

use parking_lot::Mutex;
use tauri::{AppHandle, Emitter};

static ON: AtomicBool = AtomicBool::new(false);
static HOOK_THREAD: AtomicU32 = AtomicU32::new(0);
static TX: Mutex<Option<Sender<Msg>>> = Mutex::new(None);
static DONE: Mutex<Option<std::sync::mpsc::Receiver<Vec<String>>>> = Mutex::new(None);

/// Most steps one demonstration keeps; a longer job is better shown in parts.
const MAX_STEPS: usize = 40;
/// Most characters kept from one text box.
const MAX_TEXT: usize = 200;

enum Msg {
    Click(i32, i32),
    Stop,
}

/// What a press on a control of this kind and name reads as, in a recipe.
/// None for things that aren't worth a step (an unnamed pane, plain text).
pub fn click_step(kind: &str, name: &str) -> Option<String> {
    let name = name.trim();
    if name.is_empty() || name.chars().count() > 80 {
        return None;
    }
    let what = match kind {
        "Button" | "SplitButton" => "button",
        "Hyperlink" => "link",
        "MenuItem" => "menu item",
        "TabItem" => "tab",
        "ListItem" | "TreeItem" | "DataItem" => "item",
        "CheckBox" => "checkbox",
        "RadioButton" => "option",
        "ComboBox" => "drop-down",
        _ => return None,
    };
    Some(format!("click the \"{name}\" {what}"))
}

/// What filling a box reads as. Never for a password box or an empty one.
pub fn typed_step(field: &str, value: &str, password: bool) -> Option<String> {
    let value = value.trim();
    if password || value.is_empty() {
        return None;
    }
    let value: String = value.chars().take(MAX_TEXT).collect();
    let field = field.trim();
    Some(if field.is_empty() { format!("type \"{value}\"") } else { format!("type \"{value}\" into \"{field}\"") })
}

pub fn watching() -> bool {
    ON.load(Ordering::SeqCst)
}

/// Start watching. Errors if it already is.
pub fn start(app: AppHandle) -> anyhow::Result<()> {
    if ON.swap(true, Ordering::SeqCst) {
        anyhow::bail!("Izuki is already watching.");
    }
    let (tx, rx) = channel::<Msg>();
    let (done_tx, done_rx) = channel::<Vec<String>>();
    *TX.lock() = Some(tx);
    *DONE.lock() = Some(done_rx);
    let _ = app.emit(crate::events::STATUS, crate::model::StatusEvent::info("Izuki is watching. Do the task, then come back and press Done."));
    std::thread::spawn(move || {
        let steps = worker(rx, &app);
        let _ = done_tx.send(steps);
    });
    #[cfg(windows)]
    std::thread::spawn(|| unsafe { hook_loop() });
    Ok(())
}

/// Stop watching and hand back the steps, for the person to read before saving.
pub fn stop() -> Vec<String> {
    if !ON.swap(false, Ordering::SeqCst) {
        return Vec::new();
    }
    #[cfg(windows)]
    unsafe {
        use windows::Win32::Foundation::{LPARAM, WPARAM};
        use windows::Win32::UI::WindowsAndMessaging::{PostThreadMessageW, WM_QUIT};
        let id = HOOK_THREAD.swap(0, Ordering::SeqCst);
        if id != 0 {
            let _ = PostThreadMessageW(id, WM_QUIT, WPARAM(0), LPARAM(0));
        }
    }
    if let Some(tx) = TX.lock().take() {
        let _ = tx.send(Msg::Stop);
    }
    let mut steps: Vec<String> = DONE.lock().take().and_then(|rx| rx.recv_timeout(std::time::Duration::from_secs(5)).ok()).unwrap_or_default();
    // Where it ended up is how a replay can tell it worked; the person can delete the line.
    if steps.iter().any(|s| !s.starts_with("in ")) {
        steps.extend(check_step(&crate::uia::foreground_title()));
    }
    steps
}

/// The window's title when the person pressed Done, as the skill's check
/// (replay.rs `plan`). None for no title, Izuki's own, or one with a quote.
pub fn check_step(title: &str) -> Option<String> {
    let t = title.trim();
    (!t.is_empty() && t.chars().count() <= 120 && !t.contains('"') && !t.to_lowercase().contains("izuki")).then(|| format!("then the window says \"{t}\""))
}

/// Keep the steps the person read, as a recipe for this task.
pub fn save(task: &str, app: &str, steps: &[String]) -> anyhow::Result<()> {
    let task = task.trim();
    if task.is_empty() || steps.is_empty() {
        anyhow::bail!("Say what the task is and keep at least one step.");
    }
    crate::recipes::teach(task, app, steps);
    Ok(())
}

/// Turns clicks into steps, on its own thread (UI Automation is slow; the
/// hook must answer at once).
fn worker(rx: std::sync::mpsc::Receiver<Msg>, app: &AppHandle) -> Vec<String> {
    let mut steps: Vec<String> = Vec::new();
    #[cfg(windows)]
    {
        let mut box_open: Option<uiautomation::UIElement> = None;
        let mut last_app = String::new();
        let push = |steps: &mut Vec<String>, s: String| {
            if steps.len() < MAX_STEPS && steps.last() != Some(&s) {
                let _ = app.emit(crate::events::STATUS, crate::model::StatusEvent::info(format!("Watching: {s}")));
                steps.push(s);
            }
        };
        while let Ok(msg) = rx.recv() {
            // The box the person was in: read it now they've moved on.
            if let Some(el) = box_open.take() {
                if let Some(s) = read_box(&el) {
                    push(&mut steps, s);
                }
            }
            let Msg::Click(x, y) = msg else { break };
            let now = crate::uia::foreground_app();
            // Izuki's own window (the Done button) is never a step.
            if now.to_lowercase().contains("izuki") {
                continue;
            }
            if !now.is_empty() && now != last_app {
                push(&mut steps, format!("in {now}"));
                last_app = now;
            }
            match control_at(x, y) {
                Some((el, kind, _)) if kind == "Edit" || kind == "Document" => box_open = Some(el),
                Some((_, kind, name)) => {
                    if let Some(s) = click_step(&kind, &name) {
                        push(&mut steps, s);
                    }
                }
                None => {}
            }
        }
    }
    #[cfg(not(windows))]
    {
        let _ = (rx, app);
    }
    steps
}

#[cfg(windows)]
fn read_box(el: &uiautomation::UIElement) -> Option<String> {
    use uiautomation::patterns::UIValuePattern;
    let password = el.is_password().unwrap_or(true);
    let value = el.get_pattern::<UIValuePattern>().ok()?.get_value().ok()?;
    typed_step(&el.get_name().unwrap_or_default(), &value, password)
}

/// The control under (x, y), walking up from a label to what it belongs to.
#[cfg(windows)]
fn control_at(x: i32, y: i32) -> Option<(uiautomation::UIElement, String, String)> {
    use uiautomation::types::{ControlType as C, Point};
    use uiautomation::UIAutomation;
    let a = UIAutomation::new().or_else(|_| UIAutomation::new_direct()).ok()?;
    let walker = a.get_control_view_walker().ok()?;
    let mut el = a.element_from_point(Point::new(x, y)).ok()?;
    for _ in 0..5 {
        let ct = el.get_control_type().ok()?;
        let kind = match ct {
            C::Button => "Button",
            C::SplitButton => "SplitButton",
            C::Hyperlink => "Hyperlink",
            C::MenuItem => "MenuItem",
            C::TabItem => "TabItem",
            C::ListItem => "ListItem",
            C::TreeItem => "TreeItem",
            C::DataItem => "DataItem",
            C::CheckBox => "CheckBox",
            C::RadioButton => "RadioButton",
            C::ComboBox => "ComboBox",
            C::Edit => "Edit",
            C::Document => "Document",
            _ => "",
        };
        if !kind.is_empty() {
            let name = el.get_name().unwrap_or_default();
            return Some((el, kind.to_string(), name));
        }
        el = walker.get_parent(&el).ok()?;
    }
    None
}

#[cfg(windows)]
unsafe fn hook_loop() {
    use windows::Win32::System::Threading::GetCurrentThreadId;
    use windows::Win32::UI::WindowsAndMessaging::{GetMessageW, SetTimer, SetWindowsHookExW, UnhookWindowsHookEx, MSG, WH_MOUSE_LL};
    HOOK_THREAD.store(GetCurrentThreadId(), Ordering::SeqCst);
    // A tick each second, so a stop that came before this thread was ready still ends it.
    SetTimer(None, 0, 1000, None);
    let Ok(hook) = SetWindowsHookExW(WH_MOUSE_LL, Some(mouse_hook), None, 0) else {
        eprintln!("[watch] couldn't watch the pointer");
        return;
    };
    let mut msg = MSG::default();
    while ON.load(Ordering::SeqCst) && GetMessageW(&mut msg, None, 0, 0).as_bool() {}
    let _ = UnhookWindowsHookEx(hook);
}

#[cfg(windows)]
unsafe extern "system" fn mouse_hook(
    code: i32,
    wparam: windows::Win32::Foundation::WPARAM,
    lparam: windows::Win32::Foundation::LPARAM,
) -> windows::Win32::Foundation::LRESULT {
    use windows::Win32::UI::WindowsAndMessaging::{CallNextHookEx, MSLLHOOKSTRUCT, WM_LBUTTONUP};
    if code >= 0 && wparam.0 as u32 == WM_LBUTTONUP && ON.load(Ordering::SeqCst) {
        let info = &*(lparam.0 as *const MSLLHOOKSTRUCT);
        if let Some(tx) = TX.lock().as_ref() {
            let _ = tx.send(Msg::Click(info.pt.x, info.pt.y));
        }
    }
    CallNextHookEx(None, code, wparam, lparam)
}

#[cfg(test)]
mod tests {
    #[test]
    fn the_end_window_becomes_a_check() {
        assert_eq!(super::check_step(" list - Notepad ").as_deref(), Some("then the window says \"list - Notepad\""));
        assert!(super::check_step("").is_none());
        assert!(super::check_step("Izuki").is_none());
        assert!(super::check_step("a \"quoted\" name").is_none());
    }

    use super::*;

    #[test]
    fn a_click_reads_as_the_control_it_pressed() {
        assert_eq!(click_step("Button", "Save").as_deref(), Some("click the \"Save\" button"));
        assert_eq!(click_step("Hyperlink", " Sign in ").as_deref(), Some("click the \"Sign in\" link"));
        assert_eq!(click_step("TabItem", "Design").as_deref(), Some("click the \"Design\" tab"));
        assert_eq!(click_step("Button", ""), None, "an unnamed button isn't a step");
        assert_eq!(click_step("Pane", "Main"), None, "a pane isn't a step");
    }

    #[test]
    fn a_box_is_kept_by_its_words_but_never_a_password() {
        assert_eq!(typed_step("Search", "weekly report", false).as_deref(), Some("type \"weekly report\" into \"Search\""));
        assert_eq!(typed_step("", "hello", false).as_deref(), Some("type \"hello\""));
        assert_eq!(typed_step("Password", "hunter2", true), None);
        assert_eq!(typed_step("Search", "   ", false), None);
        let long = "a".repeat(500);
        assert_eq!(typed_step("Notes", &long, false).unwrap().matches('a').count(), MAX_TEXT, "a long box is cut");
    }

    #[test]
    fn stop_without_start_keeps_nothing() {
        assert!(stop().is_empty());
        assert!(!watching());
    }
}

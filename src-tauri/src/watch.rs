//! Show me once: the person does a task while Izuki watches, and the steps
//! become a recipe (recipes.rs), so the next time Izuki does it the same way.
//!
//! Only while the person turned it on, with "Izuki is watching" on screen,
//! and only in the one window they picked. That window is pinned by its
//! handle, process and UI thread. A click counts only if, at the moment it
//! happened, the window under it was that window, a dialog it owns, or one of
//! its menus. Clicks on Izuki are dropped. Clicks anywhere else are counted as
//! left out and never read, so a chat app or a pop-up beside the demo never
//! becomes a step.
//!
//! A click is kept as the name of the control it pressed, never a picture.
//! A box is read once, when the person moves on from it, and only a named
//! one-line box that isn't for a password, card, code or the like (free text
//! is left out). Keys aren't recorded. The status line shows a step count,
//! never what was typed. Nothing is kept until the person reads the steps and
//! presses Save.

use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};
use std::sync::mpsc::{channel, Receiver, Sender};

use parking_lot::Mutex;
use serde::Serialize;
use tauri::{AppHandle, Emitter};

static ON: AtomicBool = AtomicBool::new(false);
static HOOK_THREAD: AtomicU32 = AtomicU32::new(0);
static TX: Mutex<Option<Sender<Msg>>> = Mutex::new(None);
static DONE: Mutex<Option<Receiver<Shown>>> = Mutex::new(None);

/// Most steps one demonstration keeps; a longer job is better shown in parts.
const MAX_STEPS: usize = 40;
/// Most characters kept from one text box.
const MAX_TEXT: usize = 200;

/// Only positions: the hook must return at once (see `mouse_hook`).
enum Msg {
    Down { x: i32, y: i32 },
    Up { x: i32, y: i32 },
    Stop,
}

/// A window the person can show a task in (the picker before Watch me).
#[derive(Debug, Clone, Serialize)]
pub struct Window {
    pub id: isize,
    pub app: String,
    pub title: String,
}

/// What the person showed, for them to read before saving.
#[derive(Debug, Default, Serialize)]
pub struct Shown {
    pub steps: Vec<String>,
    /// The app it was shown in, for the recipe (kept even if its step is removed).
    pub app: String,
    /// Clicks outside the picked window, left out and never read.
    pub ignored: u32,
}

/// The picked window: its handle, with the process and UI thread that own
/// it, so a reused handle or another app's window never counts.
#[derive(Debug, Clone, Copy, PartialEq)]
struct Pin {
    root: isize,
    pid: u32,
    thread: u32,
}

/// The top-level window a click landed in, read from the click's own window.
#[derive(Debug, Default)]
struct Landed {
    root: isize,
    pid: u32,
    thread: u32,
    /// Its owner, the owner's owner… (a dialog is owned by its app's window).
    owners: Vec<isize>,
    /// No title bar of its own: a menu, a drop-down list, a tooltip.
    popup: bool,
}

#[derive(Debug, Clone, Copy, PartialEq)]
enum Whose {
    Izuki,
    Target,
    /// A dialog, menu or pop-up of the picked window.
    Dialog,
    Other,
}

fn whose(pin: &Pin, w: &Landed, me: u32) -> Whose {
    if w.pid == 0 || w.root == 0 {
        Whose::Other
    } else if w.pid == me {
        Whose::Izuki
    } else if w.pid != pin.pid {
        Whose::Other
    } else if w.root == pin.root {
        Whose::Target
    } else if w.owners.contains(&pin.root) || (w.thread == pin.thread && w.popup) {
        Whose::Dialog
    } else {
        // The same app's other window (a second Notepad), or another Store
        // app sharing its host process: not what is being shown.
        Whose::Other
    }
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

/// Field names a demonstration never keeps the contents of.
const SENSITIVE: &[&str] = &[
    "password", "passcode", "pin", "card", "cvv", "cvc", "expiry", "security code", "verification", "one time",
    "otp", "2fa", "ssn", "social security", "account number", "routing", "iban", "sort code", "secret", "token",
    "api key", "private key", "recovery",
];

/// What filling a box reads as in a demonstration. Stricter than `typed_step`:
/// only a named one-line box that isn't sensitive. Free text (a message, a
/// document, an unnamed box) is left out; the person can add it as a step.
pub fn shown_box(field: &str, value: &str, password: bool, multiline: bool) -> Option<String> {
    let words: Vec<String> = field.to_lowercase().split(|c: char| !c.is_alphanumeric()).filter(|w| !w.is_empty()).map(str::to_owned).collect();
    let padded = format!(" {} ", words.join(" "));
    if words.is_empty() || multiline || value.contains(['\n', '\r']) || SENSITIVE.iter().any(|w| padded.contains(&format!(" {w} "))) {
        return None;
    }
    typed_step(field, value, password)
}

/// A release this close to its press is a click, not a drag (Windows' own
/// drag distance is 4 px; a little more for a shaky hand or a touchpad).
fn is_click(down: (i32, i32), up: (i32, i32)) -> bool {
    (down.0 - up.0).abs() <= 8 && (down.1 - up.1).abs() <= 8
}

/// The status line while watching: where, and how many steps. Never a step's words.
fn progress(title: &str, steps: usize) -> String {
    format!("Watching \u{201C}{title}\u{201D}: {steps} {} so far", if steps == 1 { "step" } else { "steps" })
}

fn short(title: &str) -> String {
    let t = title.trim();
    if t.chars().count() > 60 { format!("{}\u{2026}", t.chars().take(59).collect::<String>()) } else { t.to_string() }
}

pub fn watching() -> bool {
    ON.load(Ordering::SeqCst)
}

/// The windows the person can pick to show a task in.
pub fn windows() -> Vec<Window> {
    #[cfg(windows)]
    {
        crate::arrange::win::app_windows(false)
            .into_iter()
            .filter_map(|id| {
                let pin = pin_of(id)?;
                Some(Window { id, app: crate::uia::process_name(pin.pid), title: crate::arrange::win::title(id) })
            })
            .collect()
    }
    #[cfg(not(windows))]
    Vec::new()
}

/// Start watching the picked window. Errors if it already is, or the window
/// is gone or Izuki's own.
pub fn start(app: AppHandle, target: isize) -> anyhow::Result<()> {
    #[cfg(not(windows))]
    {
        let _ = (app, target);
        anyhow::bail!("Show me once works on Windows.");
    }
    #[cfg(windows)]
    {
        let Some(pin) = pin_of(target) else { anyhow::bail!("That window has closed. Pick it again.") };
        if pin.pid == std::process::id() {
            anyhow::bail!("Pick the app you'll do the task in, not Izuki.");
        }
        if ON.swap(true, Ordering::SeqCst) {
            anyhow::bail!("Izuki is already watching.");
        }
        let before = crate::arrange::win::title(target);
        let (tx, rx) = channel::<Msg>();
        let (done_tx, done_rx) = channel::<Shown>();
        *TX.lock() = Some(tx);
        *DONE.lock() = Some(done_rx);
        let _ = app.emit(
            crate::events::STATUS,
            crate::model::StatusEvent::info(format!("Izuki is watching \u{201C}{}\u{201D} only. Do the task there, then come back and press Done.", short(&before))),
        );
        std::thread::spawn(move || {
            let shown = worker(rx, &app, pin, &before);
            let _ = done_tx.send(shown);
        });
        std::thread::spawn(|| unsafe { hook_loop() });
        Ok(())
    }
}

/// Stop watching and hand back the steps, for the person to read before saving.
pub fn stop() -> Shown {
    if !ON.swap(false, Ordering::SeqCst) {
        return Shown::default();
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
    DONE.lock().take().and_then(|rx| rx.recv_timeout(std::time::Duration::from_secs(5)).ok()).unwrap_or_default()
}

/// The picked window's title at Done, as the skill's check (replay.rs
/// `plan`), only when the demonstration changed it: a title that was already
/// there proves nothing. None for no title, Izuki's own, or one with a quote.
pub fn check_step(before: &str, after: &str) -> Option<String> {
    let t = after.trim();
    (t != before.trim() && !t.is_empty() && t.chars().count() <= 120 && !t.contains('"') && !t.to_lowercase().contains("izuki"))
        .then(|| format!("then the window says \"{t}\""))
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

/// Turns clicks in the picked window into steps, on its own thread (UI
/// Automation is slow; the hook must answer at once).
#[cfg(windows)]
fn worker(rx: Receiver<Msg>, app: &AppHandle, pin: Pin, before: &str) -> Shown {
    let me = std::process::id();
    let name = crate::uia::process_name(pin.pid);
    let title = short(before);
    let mut shown = Shown::default();
    let mut box_open: Option<uiautomation::UIElement> = None;
    // The control under a press, read at the press: a menu closes on release.
    let mut pressed: Option<((i32, i32), Option<(uiautomation::UIElement, String, String)>)> = None;
    let push = |shown: &mut Shown, s: String| {
        if shown.steps.len() < MAX_STEPS {
            if shown.steps.is_empty() {
                shown.steps.push(format!("in {name}"));
            }
            shown.steps.push(s);
            let _ = app.emit(crate::events::STATUS, crate::model::StatusEvent::info(progress(&title, shown.steps.len() - 1)));
        }
    };
    while let Ok(msg) = rx.recv() {
        // The window under the pointer, looked up first thing: the worker is
        // idle between presses, so this is within milliseconds of the press.
        let (x, y, root) = match msg {
            Msg::Stop => break,
            // A click is a press and a release where it was pressed; a drag
            // is no step. (Positions only: a menu is closing as it's released.)
            Msg::Up { x, y } => {
                match pressed.take() {
                    Some((at, _)) if !is_click(at, (x, y)) => shown.ignored += 1,
                    Some((_, Some((el, kind, _)))) if kind == "Edit" => box_open = Some(el),
                    Some((_, Some((_, kind, label)))) => {
                        if let Some(s) = click_step(&kind, &label) {
                            push(&mut shown, s);
                        }
                    }
                    _ => {}
                }
                continue;
            }
            Msg::Down { x, y } => (x, y, root_at(x, y)),
        };
        // Only a box in the picked window is ever kept open, so this reads
        // that window, never the one just pressed: read it now they've moved on.
        if let Some(el) = box_open.take() {
            if pin_of(pin.root) == Some(pin) {
                if let Some(s) = read_box(&el) {
                    push(&mut shown, s);
                }
            }
        }
        let started = std::time::Instant::now();
        match whose(&pin, &landed(root), me) {
            Whose::Izuki => continue,
            Whose::Other => {
                shown.ignored += 1;
                continue;
            }
            Whose::Target | Whose::Dialog => {}
        }
        let control = control_at(x, y);
        // Still the window that was pressed (it didn't close or move away while it was read).
        if root_at(x, y) != root {
            shown.ignored += 1;
            continue;
        }
        pressed = Some(((x, y), control));
        eprintln!("[watch] press read in {} ms", started.elapsed().as_millis());
    }
    if let Some(el) = box_open.take().filter(|_| pin_of(pin.root) == Some(pin)) {
        if let Some(s) = read_box(&el) {
            push(&mut shown, s);
        }
    }
    if shown.steps.len() > 1 && pin_of(pin.root) == Some(pin) {
        shown.steps.extend(check_step(before, &crate::arrange::win::title(pin.root)));
    }
    shown.app = name;
    let _ = app.emit(crate::events::STATUS, crate::model::StatusEvent::info("Stopped watching."));
    shown
}

#[cfg(not(windows))]
fn worker(_rx: Receiver<Msg>, _app: &AppHandle, _pin: Pin, _before: &str) -> Shown {
    Shown::default()
}

/// The window's owning process and thread, None when it's gone.
#[cfg(windows)]
fn pin_of(raw: isize) -> Option<Pin> {
    use windows::Win32::UI::WindowsAndMessaging::{GetWindowThreadProcessId, IsWindow};
    let h = windows::Win32::Foundation::HWND(raw as *mut core::ffi::c_void);
    unsafe {
        if raw == 0 || !IsWindow(Some(h)).as_bool() {
            return None;
        }
        let mut pid = 0u32;
        let thread = GetWindowThreadProcessId(h, Some(&mut pid));
        (pid != 0).then_some(Pin { root: raw, pid, thread })
    }
}

#[cfg(windows)]
fn landed(root: isize) -> Landed {
    use windows::Win32::UI::WindowsAndMessaging::{GetWindow, GetWindowLongW, GWL_STYLE, GW_OWNER, WS_CAPTION};
    let Some(p) = pin_of(root) else { return Landed::default() };
    let mut owners = Vec::new();
    let mut at = windows::Win32::Foundation::HWND(root as *mut core::ffi::c_void);
    unsafe {
        for _ in 0..8 {
            match GetWindow(at, GW_OWNER) {
                Ok(o) if !o.0.is_null() => {
                    owners.push(o.0 as isize);
                    at = o;
                }
                _ => break,
            }
        }
        let style = GetWindowLongW(windows::Win32::Foundation::HWND(root as *mut core::ffi::c_void), GWL_STYLE) as u32;
        Landed { root, pid: p.pid, thread: p.thread, owners, popup: style & WS_CAPTION.0 != WS_CAPTION.0 }
    }
}

/// The top-level window under (x, y).
#[cfg(windows)]
fn root_at(x: i32, y: i32) -> isize {
    use windows::Win32::Foundation::POINT;
    use windows::Win32::UI::WindowsAndMessaging::{GetAncestor, WindowFromPoint, GA_ROOT};
    unsafe {
        let h = WindowFromPoint(POINT { x, y });
        if h.0.is_null() {
            return 0;
        }
        let root = GetAncestor(h, GA_ROOT);
        if root.0.is_null() { h.0 as isize } else { root.0 as isize }
    }
}

#[cfg(windows)]
fn read_box(el: &uiautomation::UIElement) -> Option<String> {
    use uiautomation::patterns::UIValuePattern;
    use windows::Win32::UI::WindowsAndMessaging::{GetWindowLongW, GWL_STYLE};
    let password = el.is_password().unwrap_or(true);
    // ES_MULTILINE: a Win32 box for free text, even while it holds one line.
    let multiline = el.get_native_window_handle().ok().map(|h| -> isize { h.into() }).is_some_and(|raw| {
        raw != 0 && unsafe { GetWindowLongW(windows::Win32::Foundation::HWND(raw as *mut core::ffi::c_void), GWL_STYLE) } & 0x0004 != 0
    });
    let value = el.get_pattern::<UIValuePattern>().ok()?.get_value().ok()?;
    shown_box(&el.get_name().unwrap_or_default(), &value, password, multiline)
}

/// The control under (x, y), walking up from a label to what it belongs to.
/// A document (a page, a chat, a text area) stops the walk and is no step.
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
    use windows::Win32::UI::WindowsAndMessaging::{CallNextHookEx, MSLLHOOKSTRUCT, WM_LBUTTONDOWN, WM_LBUTTONUP};
    let what = wparam.0 as u32;
    if code >= 0 && (what == WM_LBUTTONDOWN || what == WM_LBUTTONUP) && ON.load(Ordering::SeqCst) {
        let info = &*(lparam.0 as *const MSLLHOOKSTRUCT);
        // Nothing here may wait on another window: Windows holds every click
        // until this returns, and WindowFromPoint asks the app under the
        // pointer (a busy app then loses clicks). The worker looks it up.
        let (x, y) = (info.pt.x, info.pt.y);
        let msg = if what == WM_LBUTTONDOWN { Msg::Down { x, y } } else { Msg::Up { x, y } };
        if let Some(tx) = TX.lock().as_ref() {
            let _ = tx.send(msg);
        }
    }
    CallNextHookEx(None, code, wparam, lparam)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_end_window_becomes_a_check_only_when_the_demo_changed_it() {
        assert_eq!(check_step("Untitled - Notepad", " list - Notepad ").as_deref(), Some("then the window says \"list - Notepad\""));
        assert!(check_step("Calculator", "Calculator").is_none(), "a title that was already there proves nothing");
        assert!(check_step("x", "").is_none());
        assert!(check_step("x", "Izuki").is_none());
        assert!(check_step("x", "a \"quoted\" name").is_none());
    }

    #[test]
    fn a_click_reads_as_the_control_it_pressed() {
        assert_eq!(click_step("Button", "Save").as_deref(), Some("click the \"Save\" button"));
        assert_eq!(click_step("Hyperlink", " Sign in ").as_deref(), Some("click the \"Sign in\" link"));
        assert_eq!(click_step("TabItem", "Design").as_deref(), Some("click the \"Design\" tab"));
        assert_eq!(click_step("Button", ""), None, "an unnamed button isn't a step");
        assert_eq!(click_step("Pane", "Main"), None, "a pane isn't a step");
        assert_eq!(click_step("Document", "Message ChatGPT"), None, "free text isn't a step");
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
    fn a_demo_keeps_only_named_one_line_boxes_that_arent_sensitive() {
        assert_eq!(shown_box("Item", "milk", false, false).as_deref(), Some("type \"milk\" into \"Item\""));
        assert_eq!(shown_box("Shipping address", "1 Test St", false, false).as_deref(), Some("type \"1 Test St\" into \"Shipping address\""), "“pin” inside a word isn't sensitive");
        assert_eq!(shown_box("", "hello there", false, false), None, "an unnamed box is free text");
        assert_eq!(shown_box("Message", "hi", false, true), None, "a multi-line box is free text");
        assert_eq!(shown_box("Note", "line one\nline two", false, false), None);
        for field in ["Password", "Card number", "CVV", "Security code", "Verification code", "PIN", "API key", "One-time code"] {
            assert_eq!(shown_box(field, "1234", false, false), None, "{field}");
        }
        assert_eq!(shown_box("Login", "x", true, false), None, "a password box by its kind");
    }

    #[test]
    fn the_status_line_never_carries_what_was_typed() {
        assert_eq!(progress("Calculator", 3), "Watching \u{201C}Calculator\u{201D}: 3 steps so far");
        assert_eq!(progress("Calculator", 1), "Watching \u{201C}Calculator\u{201D}: 1 step so far");
        assert!(short(&"a".repeat(100)).chars().count() <= 60);
    }

    fn pin() -> Pin {
        Pin { root: 100, pid: 7, thread: 70 }
    }

    #[test]
    fn only_the_picked_window_and_what_it_owns_count() {
        let me = 1;
        let land = |root, pid, thread, owners: &[isize], popup| Landed { root, pid, thread, owners: owners.to_vec(), popup };
        assert_eq!(whose(&pin(), &land(100, 7, 70, &[], false), me), Whose::Target);
        assert_eq!(whose(&pin(), &land(200, 7, 70, &[100], false), me), Whose::Dialog, "Save as, owned by it");
        assert_eq!(whose(&pin(), &land(201, 7, 70, &[], true), me), Whose::Dialog, "its menu, on its UI thread");
        assert_eq!(whose(&pin(), &land(5, 1, 10, &[], false), me), Whose::Izuki, "the Done button");
        assert_eq!(whose(&pin(), &land(300, 9, 90, &[], false), me), Whose::Other, "a chat app beside it");
        assert_eq!(whose(&pin(), &land(301, 9, 90, &[100], false), me), Whose::Other, "another app's window, even if owned");
        assert_eq!(whose(&pin(), &land(100, 9, 90, &[], false), me), Whose::Other, "the handle now belongs to another process");
        assert_eq!(whose(&pin(), &land(400, 7, 71, &[], false), me), Whose::Other, "the same app's second window");
        assert_eq!(whose(&pin(), &land(401, 7, 70, &[], false), me), Whose::Other, "a titled window on its thread isn't a pop-up");
        assert_eq!(whose(&pin(), &land(0, 0, 0, &[], false), me), Whose::Other, "gone");
    }

    #[test]
    fn a_release_near_the_press_is_a_click_and_a_drag_is_not() {
        assert!(is_click((100, 100), (100, 100)));
        assert!(is_click((100, 100), (106, 95)));
        assert!(!is_click((100, 100), (140, 100)));
    }

    #[test]
    fn stop_without_start_keeps_nothing() {
        let shown = stop();
        assert!(shown.steps.is_empty() && shown.ignored == 0);
        assert!(!watching());
    }
}

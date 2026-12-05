//! Air control — your hand in front of the camera drives the PC, Meta-Quest
//! style: the fingertip is the pointer, a pinch is a click (hold it to drag),
//! other pinches right-click, copy and paste, two fingers scroll. The camera
//! and the hand tracking live in the overlay (AirControl.tsx); this is the
//! PC side: the real pointer and buttons, and the box around whatever is
//! under your finger — sized to that thing exactly, from a whole window down
//! to one of FL Studio's tiny step buttons — so you see what a pinch will hit.

use anyhow::Result;
use serde::Serialize;

use crate::model::Rect;

/// Move the real pointer (physical pixels, any monitor).
pub fn pointer(x: i32, y: i32) {
    crate::automation::pointer_to(x, y);
}

/// A double-click where the pointer is — two pinches in a row. A hand can't
/// click twice inside Windows' double-click time and spot, so the second
/// pinch is turned into a real double-click: one more click when the first
/// was recent enough for Windows to pair them, otherwise two fast clicks.
/// Either way Windows sees exactly one double-click (Chrome opens once).
pub fn double_click(since_first_ms: u64) -> Result<()> {
    let window = double_click_ms();
    let clicks = if since_first_ms + 80 < window { 1 } else { 2 };
    for i in 0..clicks {
        if i > 0 {
            std::thread::sleep(std::time::Duration::from_millis(60));
        }
        crate::automation::mouse_button(false, true)?;
        crate::automation::mouse_button(false, false)?;
    }
    Ok(())
}

fn double_click_ms() -> u64 {
    #[cfg(windows)]
    {
        u64::from(unsafe { windows::Win32::UI::Input::KeyboardAndMouse::GetDoubleClickTime() })
    }
    #[cfg(not(windows))]
    {
        500
    }
}

/// Press or let go of a mouse button where the pointer is (a pinch held is a drag).
/// Letting go of the left button also lets go of a 3D grip — every way a
/// pinch can end (hand gone, paused, lowered) comes through here.
pub fn button(right: bool, down: bool) -> Result<()> {
    if !right && !down {
        let _ = grip_3d(false);
    }
    crate::automation::mouse_button(right, down)
}

// ---------------------------------------------------------------------------
// The app in front: Windows doesn't let an ordinary app click or type into an
// app running as administrator, so Air control says so instead of silently
// doing nothing there.
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, serde::Serialize)]
pub struct Front {
    pub app: String,
    /// Runs as administrator while Izuki doesn't: Windows blocks Izuki's clicks and keys there.
    pub blocked: bool,
    /// Windows wouldn't let Izuki look at that app at all (so `blocked` is a guess).
    pub unknown: bool,
}

/// Some(true) elevated, Some(false) not, None = Windows wouldn't say.
#[cfg(windows)]
fn elevated(process: windows::Win32::Foundation::HANDLE) -> Option<bool> {
    use windows::Win32::Foundation::{CloseHandle, HANDLE};
    use windows::Win32::Security::{GetTokenInformation, TokenElevation, TOKEN_ELEVATION, TOKEN_QUERY};
    use windows::Win32::System::Threading::OpenProcessToken;
    unsafe {
        let mut token = HANDLE::default();
        OpenProcessToken(process, TOKEN_QUERY, &mut token).ok()?;
        let mut e = TOKEN_ELEVATION::default();
        let mut len = 0u32;
        let ok = GetTokenInformation(token, TokenElevation, Some(&mut e as *mut _ as *mut _), std::mem::size_of::<TOKEN_ELEVATION>() as u32, &mut len).is_ok();
        let _ = CloseHandle(token);
        ok.then_some(e.TokenIsElevated != 0)
    }
}

/// Whether Windows blocks Izuki's clicks and keys in this process: Some(true)
/// when it runs as administrator and Izuki doesn't; None when Windows wouldn't say.
#[cfg(windows)]
fn blocked_pid(pid: u32) -> Option<bool> {
    use windows::Win32::Foundation::CloseHandle;
    use windows::Win32::System::Threading::{GetCurrentProcess, OpenProcess, PROCESS_QUERY_LIMITED_INFORMATION};
    if pid == 0 || pid == std::process::id() {
        return Some(false);
    }
    unsafe {
        if elevated(GetCurrentProcess()).unwrap_or(false) {
            // Izuki itself runs as administrator: nothing is out of reach.
            return Some(false);
        }
        let h = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid).ok()?;
        // An ordinary app can't even read an administrator app's token.
        let blocked = elevated(h).unwrap_or(true);
        let _ = CloseHandle(h);
        Some(blocked)
    }
}

pub fn front() -> Front {
    #[cfg(windows)]
    unsafe {
        use windows::Win32::UI::WindowsAndMessaging::{GetForegroundWindow, GetWindowThreadProcessId};
        let hwnd = GetForegroundWindow();
        let mut pid = 0u32;
        GetWindowThreadProcessId(hwnd, Some(&mut pid));
        let app = crate::uia::foreground_app();
        match blocked_pid(pid) {
            Some(blocked) => Front { app, blocked, unknown: false },
            None => Front { app, blocked: false, unknown: true },
        }
    }
    #[cfg(not(windows))]
    Front { app: String::new(), blocked: false, unknown: false }
}

/// The window that would get Izuki's input — the one under `at` for a click,
/// else the one in front — when Windows will drop Izuki's clicks and keys
/// there (it runs as administrator): that app's name. None when it's fine
/// or Windows wouldn't say (then it's tried as usual).
pub fn blocked_target(at: Option<(i32, i32)>) -> Option<String> {
    #[cfg(windows)]
    unsafe {
        use windows::Win32::Foundation::POINT;
        use windows::Win32::UI::WindowsAndMessaging::{GetAncestor, GetForegroundWindow, GetWindowThreadProcessId, WindowFromPoint, GA_ROOT};
        let hwnd = match at {
            Some((x, y)) => GetAncestor(WindowFromPoint(POINT { x, y }), GA_ROOT),
            None => GetForegroundWindow(),
        };
        let mut pid = 0u32;
        GetWindowThreadProcessId(hwnd, Some(&mut pid));
        if blocked_pid(pid) != Some(true) {
            return None;
        }
        let exe = crate::uia::process_name(pid);
        let name = exe.strip_suffix(".exe").or_else(|| exe.strip_suffix(".EXE")).unwrap_or(&exe).to_string();
        Some(if name.is_empty() { "That window".into() } else { name })
    }
    #[cfg(not(windows))]
    {
        let _ = at;
        None
    }
}

// ---------------------------------------------------------------------------
// 3D apps: a pinch dragged turns the model (orbit), the way each app wants
// it — Blender orbits with the middle button, Unity with Alt + left… A quick
// pinch is still a click (the frontend decides), and ✌️ zooms (scroll).
// ---------------------------------------------------------------------------

/// How a 3D app orbits: (exe name, shown name, mouse button, keys held).
const APPS_3D: &[(&str, &str, Btn, &[&str])] = &[
    ("blender", "Blender", Btn::Middle, &[]),
    ("sketchup", "SketchUp", Btn::Middle, &[]),
    ("fusion360", "Fusion 360", Btn::Middle, &["shift"]),
    ("unity", "Unity", Btn::Left, &["alt"]),
    ("maya", "Maya", Btn::Left, &["alt"]),
    ("3dsmax", "3ds Max", Btn::Middle, &["alt"]),
    ("cinema 4d", "Cinema 4D", Btn::Left, &["alt"]),
    ("3dviewer", "3D Viewer", Btn::Left, &[]),
    ("paintstudio.view", "Paint 3D", Btn::Left, &[]),
    ("freecad", "FreeCAD", Btn::Middle, &[]),
];

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Btn {
    Left,
    Middle,
}

/// The 3D app in front, if Air's 3D controls are on and it's one we know.
pub fn app_3d() -> Option<(&'static str, Btn, &'static [&'static str])> {
    let on = crate::state::try_store().is_some_and(|s| s.settings().air_3d);
    if !on {
        return None;
    }
    profile(&crate::uia::foreground_app())
}

fn profile(app: &str) -> Option<(&'static str, Btn, &'static [&'static str])> {
    let a = app.to_lowercase();
    let a = a.trim_end_matches(".exe");
    APPS_3D.iter().find(|(exe, _, _, _)| a == *exe).map(|(_, name, b, keys)| (*name, *b, *keys))
}

/// What's held for a 3D grip right now (to let go of exactly that). The lock
/// is held for a whole start or end, so a "let go" can never slip in while a
/// grip is still being pressed and leave it stuck down.
static GRIP: parking_lot::Mutex<Option<(Btn, &'static [&'static str])>> = parking_lot::Mutex::new(None);

fn let_go(held: &mut Option<(Btn, &'static [&'static str])>) -> bool {
    match held.take() {
        Some((b, keys)) => {
            let _ = press(b, false);
            for k in keys.iter().rev() {
                let _ = crate::automation::key_hold(k, false);
            }
            true
        }
        None => false,
    }
}

/// Start (down) or end a 3D grip. `Ok(false)` when there's no 3D app in front.
pub fn grip_3d(down: bool) -> Result<bool> {
    let mut held = GRIP.lock();
    if !down {
        return Ok(let_go(&mut held));
    }
    let Some((name, b, keys)) = app_3d() else { return Ok(false) };
    // Never two grips at once.
    let_go(&mut held);
    // Keys pressed so far: if one fails, the earlier ones are let go too.
    for (i, k) in keys.iter().enumerate() {
        if let Err(e) = crate::automation::key_hold(k, true) {
            for done in keys[..i].iter().rev() {
                let _ = crate::automation::key_hold(done, false);
            }
            return Err(e);
        }
    }
    if let Err(e) = press(b, true) {
        for k in keys.iter().rev() {
            let _ = crate::automation::key_hold(k, false);
        }
        return Err(e);
    }
    *held = Some((b, keys));
    eprintln!("[air] 3D: orbiting in {name}");
    Ok(true)
}

fn press(b: Btn, down: bool) -> Result<()> {
    match b {
        Btn::Left => crate::automation::mouse_button(false, down),
        Btn::Middle => crate::automation::middle_button(down),
    }
}

/// Scroll whatever is under the pointer: notches, down when positive.
pub fn scroll(amount: i32) -> Result<()> {
    crate::automation::scroll_here(amount)
}

/// Scroll sideways (carousels, wide pages, timelines): right when positive.
pub fn scroll_sideways(amount: i32) -> Result<()> {
    crate::automation::scroll_sideways_here(amount)
}

/// A key or combination ("ctrl+c", "alt+left").
pub fn keys(combo: &str) -> Result<()> {
    if !crate::automation::key_is_known(combo) {
        anyhow::bail!("unknown keys: {combo}");
    }
    crate::automation::press_key(combo)
}

#[derive(Debug, Clone, Copy, Serialize, PartialEq)]
pub struct Hit {
    pub x: i32,
    pub y: i32,
    pub w: i32,
    pub h: i32,
    /// "control" (Windows told us its edges) or "seen" (found in the picture).
    pub kind: &'static str,
    /// A box you can type into (point at it and talk).
    pub field: bool,
}

/// Normalized (0..1 over every monitor) → physical pixels.
pub fn to_screen(nx: f64, ny: f64) -> (i32, i32) {
    let b = crate::capture::virtual_bounds();
    let x = b.x + (nx.clamp(0.0, 1.0) * (b.w - 1).max(0) as f64).round() as i32;
    let y = b.y + (ny.clamp(0.0, 1.0) * (b.h - 1).max(0) as f64).round() as i32;
    (x, y)
}

/// A box, normalized like the pointer (what the overlay draws).
#[derive(Debug, Clone, Copy, Serialize)]
pub struct Seen {
    pub nx: f64,
    pub ny: f64,
    pub nw: f64,
    pub nh: f64,
    pub kind: &'static str,
    pub field: bool,
}

/// The box under a normalized point, normalized back for drawing.
/// `overlay` is the overlay window, kept out of the picture (its cursor ring
/// and box would otherwise be "the shape under the finger").
pub fn target_norm(nx: f64, ny: f64, overlay: Option<isize>) -> Option<Seen> {
    let (x, y) = to_screen(nx, ny);
    let b = crate::capture::virtual_bounds();
    let t = unseen(overlay, || target(x, y))?;
    let (w, h) = (b.w.max(1) as f64, b.h.max(1) as f64);
    Some(Seen { nx: (t.x - b.x) as f64 / w, ny: (t.y - b.y) as f64 / h, nw: t.w as f64 / w, nh: t.h as f64 / h, kind: t.kind, field: t.field })
}

/// Eye Control: what a steady look most likely means. Even a good gaze map
/// lands a few percent off, so a look *near* a button usually means that
/// button: the control under the gaze (distance 0) or the nearest one in the
/// window in front within `reach` (a share of the screen's width). Only
/// things you press, pick or type into count, so a look at a toolbar's empty
/// space settles on its nearest button, never on the toolbar. Normalized
/// like the pointer. Only aims the eye cursor; whether the mouse may follow
/// is still decided by `airsafe`.
pub fn eye_target(nx: f64, ny: f64, reach: f64) -> Option<Seen> {
    let b = crate::capture::virtual_bounds();
    let (w, h) = (b.w.max(1) as f64, b.h.max(1) as f64);
    let (x, y) = to_screen(nx, ny);
    let (r, field) = nearest(&eye_controls(), x, y, (reach.clamp(0.0, 0.2) * w) as i32, b.w)?;
    Some(Seen { nx: (r.x - b.x) as f64 / w, ny: (r.y - b.y) as f64 / h, nw: r.w as f64 / w, nh: r.h as f64 / h, kind: "control", field })
}

/// One control a steady look may mean (Eye Control's choices), normalized like the pointer.
#[derive(Debug, Clone, Serialize)]
pub struct Near {
    pub nx: f64,
    pub ny: f64,
    pub nw: f64,
    pub nh: f64,
    pub name: String,
    pub field: bool,
    /// How far the look is from its edge, a share of the screen's width (0: on it).
    pub d: f64,
}

/// Eye Control: every control a steady look may mean, nearest first (at most
/// four), so the overlay can offer a choice instead of guessing when a
/// webcam's look lands between two. Same rules as [`eye_target`].
pub fn eye_targets(nx: f64, ny: f64, reach: f64) -> Vec<Near> {
    let b = crate::capture::virtual_bounds();
    let (w, h) = (b.w.max(1) as f64, b.h.max(1) as f64);
    let (x, y) = to_screen(nx, ny);
    near(&eye_controls(), x, y, (reach.clamp(0.0, 0.2) * w) as i32, b.w)
        .into_iter()
        .take(4)
        .map(|(d, c)| {
            let r = c.rect;
            Near { nx: (r.x - b.x) as f64 / w, ny: (r.y - b.y) as f64 / h, nw: r.w as f64 / w, nh: r.h as f64 / h, name: c.name.trim().chars().take(40).collect(), field: takes_typing(&c), d: d as f64 / w }
        })
        .collect()
}

fn takes_typing(c: &crate::uia::Control) -> bool {
    matches!(c.kind.as_str(), "Edit" | "ComboBox" | "Document")
}

/// What a look can settle on: things you press, pick or type into. Panes,
/// toolbars and lists are only the space around them.
const AIMABLE: &[&str] = &[
    "Button", "SplitButton", "Hyperlink", "MenuItem", "TabItem", "ListItem", "TreeItem", "CheckBox", "RadioButton",
    "ComboBox", "Edit", "Slider", "Spinner", "DataItem", "Document", "HeaderItem",
];

/// The controls within `radius` pixels of (x, y), with how far each one's
/// edge is: closest first, a smaller one first in a tie. Hidden,
/// scrolled-away and pane-sized ones, and containers, don't count, and of
/// two in the same box (a row and its link) only one does.
fn near(controls: &[crate::uia::Control], x: i32, y: i32, radius: i32, screen_w: i32) -> Vec<(i64, crate::uia::Control)> {
    let mut found: Vec<(i64, i64, crate::uia::Control)> = Vec::new();
    for c in controls {
        let r = c.rect;
        if c.hidden || c.below || r.w < 6 || r.h < 6 || r.w >= screen_w / 2 || !AIMABLE.contains(&c.kind.as_str()) {
            continue;
        }
        let dx = (r.x - x).max(0).max(x - (r.x + r.w));
        let dy = (r.y - y).max(0).max(y - (r.y + r.h));
        let d = ((dx as f64).hypot(dy as f64)) as i64;
        if d > radius as i64 {
            continue;
        }
        found.push((d * 4096 + (r.area() / 64).min(4095), d, c.clone()));
    }
    found.sort_by_key(|(score, ..)| *score);
    let mut kept: Vec<(i64, crate::uia::Control)> = Vec::new();
    for (_, d, c) in found {
        if !kept.iter().any(|(_, k)| k.rect == c.rect) {
            kept.push((d, c));
        }
    }
    kept
}

/// The nearest of [`near`], and whether it takes typing.
fn nearest(controls: &[crate::uia::Control], x: i32, y: i32, radius: i32, screen_w: i32) -> Option<(Rect, bool)> {
    near(controls, x, y, radius, screen_w).into_iter().next().map(|(_, c)| (c.rect, takes_typing(&c)))
}

/// The window in front's controls, walked at most every 2.5 s while it stays
/// in front: a look settles every second or so, a walk can take longer. One
/// walk at a time: a look that lands mid-walk uses the last list.
fn eye_controls() -> Vec<crate::uia::Control> {
    use std::sync::atomic::{AtomicBool, Ordering};
    use std::time::{Duration, Instant};
    static SEEN: parking_lot::Mutex<Option<(Instant, Option<isize>, Vec<crate::uia::Control>)>> = parking_lot::Mutex::new(None);
    static WALKING: AtomicBool = AtomicBool::new(false);
    let window = crate::uia::target_window();
    if let Some((at, w, list)) = SEEN.lock().as_ref() {
        if *w == window && at.elapsed() < Duration::from_millis(2500) {
            return list.clone();
        }
    }
    if WALKING.swap(true, Ordering::AcqRel) {
        return SEEN.lock().as_ref().filter(|(_, w, _)| *w == window).map(|(.., list)| list.clone()).unwrap_or_default();
    }
    let list = crate::uia::list_controls(300);
    *SEEN.lock() = Some((Instant::now(), window, list.clone()));
    WALKING.store(false, Ordering::Release);
    list
}

/// Run `f` with the overlay hidden from screen grabs (still on screen for you).
#[cfg(windows)]
fn unseen<T>(overlay: Option<isize>, f: impl FnOnce() -> T) -> T {
    use windows::Win32::Foundation::HWND;
    use windows::Win32::UI::WindowsAndMessaging::{SetWindowDisplayAffinity, WDA_EXCLUDEFROMCAPTURE, WDA_NONE};
    // One look at a time, so one can't put the overlay back mid-grab of another.
    static ONE: parking_lot::Mutex<()> = parking_lot::Mutex::new(());
    let Some(h) = overlay else { return f() };
    let _one = ONE.lock();
    let hwnd = HWND(h as *mut _);
    let hidden = unsafe { SetWindowDisplayAffinity(hwnd, WDA_EXCLUDEFROMCAPTURE) }.is_ok();
    let out = f();
    if hidden {
        let _ = unsafe { SetWindowDisplayAffinity(hwnd, WDA_NONE) };
    }
    out
}

#[cfg(not(windows))]
fn unseen<T>(_overlay: Option<isize>, f: impl FnOnce() -> T) -> T {
    f()
}

/// The thing under (x, y), boxed: the control Windows knows is there when it
/// is a sensible size, otherwise the shape seen in the picture around the
/// point (custom-drawn apps like FL Studio, games, canvases).
pub fn target(x: i32, y: i32) -> Option<Hit> {
    let screen = crate::capture::virtual_bounds();
    let big = (screen.w as i64 * screen.h as i64) / 6;
    let control = control_at(x, y);
    let field = control.is_some_and(|(_, f)| f);
    if let Some((r, _)) = control {
        let area = r.w as i64 * r.h as i64;
        // A whole pane or window says nothing about what's under the finger.
        if r.w >= 6 && r.h >= 6 && area < big && r.w < screen.w / 2 {
            return Some(Hit { x: r.x, y: r.y, w: r.w, h: r.h, kind: "control", field });
        }
    }
    seen_at(x, y).map(|h| Hit { field, ..h })
}

/// The control Windows knows is at (x, y), and whether it takes typing.
#[cfg(windows)]
fn control_at(x: i32, y: i32) -> Option<(Rect, bool)> {
    use uiautomation::types::{ControlType, Point};
    use uiautomation::UIAutomation;
    let a = UIAutomation::new().or_else(|_| UIAutomation::new_direct()).ok()?;
    let el = a.element_from_point(Point::new(x, y)).ok()?;
    let r = el.get_bounding_rectangle().ok()?;
    let rect = Rect { x: r.get_left(), y: r.get_top(), w: r.get_right() - r.get_left(), h: r.get_bottom() - r.get_top() };
    let field = matches!(el.get_control_type(), Ok(ControlType::Edit | ControlType::ComboBox));
    (rect.w > 0 && rect.h > 0 && x >= rect.x && y >= rect.y && x <= rect.x + rect.w && y <= rect.y + rect.h).then_some((rect, field))
}

#[cfg(not(windows))]
fn control_at(_x: i32, _y: i32) -> Option<(Rect, bool)> {
    None
}

/// The shape under the point, found in the picture: grow outwards from the
/// point over pixels that look alike until the edges stop it.
fn seen_at(x: i32, y: i32) -> Option<Hit> {
    const R: i32 = 110;
    let frame = crate::capture::capture(Rect { x: x - R, y: y - R, w: R * 2, h: R * 2 }).ok()?;
    let (w, h) = (frame.width as usize, frame.height as usize);
    if w < 8 || h < 8 {
        return None;
    }
    let lum = |i: usize| -> i32 {
        let p = &frame.bgra[i * 4..i * 4 + 3];
        (p[0] as i32 * 29 + p[1] as i32 * 150 + p[2] as i32 * 77) >> 8
    };
    let (cx, cy) = ((x - frame.origin.0).clamp(0, w as i32 - 1) as usize, (y - frame.origin.1).clamp(0, h as i32 - 1) as usize);
    let seed = lum(cy * w + cx);
    let mut seen = vec![false; w * h];
    let mut stack = vec![(cx, cy)];
    let (mut x0, mut y0, mut x1, mut y1) = (cx, cy, cx, cy);
    let mut count = 0usize;
    while let Some((px, py)) = stack.pop() {
        let i = py * w + px;
        if seen[i] || (lum(i) - seed).abs() > 18 {
            continue;
        }
        seen[i] = true;
        count += 1;
        if count > w * h / 2 {
            return None; // flat background all round: nothing in particular here
        }
        x0 = x0.min(px);
        y0 = y0.min(py);
        x1 = x1.max(px);
        y1 = y1.max(py);
        if px > 0 { stack.push((px - 1, py)); }
        if py > 0 { stack.push((px, py - 1)); }
        if px + 1 < w { stack.push((px + 1, py)); }
        if py + 1 < h { stack.push((px, py + 1)); }
    }
    let (bw, bh) = ((x1 - x0 + 1) as i32, (y1 - y0 + 1) as i32);
    // Reaching the edge of what we looked at means it's bigger than a target.
    if x0 == 0 || y0 == 0 || x1 + 1 == w || y1 + 1 == h || bw < 4 || bh < 4 {
        return None;
    }
    Some(Hit { x: frame.origin.0 + x0 as i32, y: frame.origin.1 + y0 as i32, w: bw, h: bh, kind: "seen", field: false })
}

/// What people call an app → the start of its program's name.
fn app_alias(name: &str) -> String {
    let n = name.trim().to_lowercase();
    let n = n.trim_start_matches("my ").trim_start_matches("the ").trim_end_matches(" window").trim_end_matches(" app").trim();
    match n {
        "google chrome" | "chrome" | "browser" => "chrome",
        "edge" | "microsoft edge" => "msedge",
        "word" | "microsoft word" => "winword",
        "excel" | "microsoft excel" => "excel",
        "powerpoint" => "powerpnt",
        "file explorer" | "files" | "explorer" | "folder" => "explorer",
        "fl studio" | "fl" => "fl64",
        "vs code" | "vscode" | "code" => "code",
        other => other,
    }
    .to_string()
}

/// Where an app's window is on screen (the middle of its title bar), for
/// "walk to my Chrome" — the window nearest the front that matches by its
/// program name or its title. None if it isn't open (or is minimised).
#[cfg(windows)]
pub fn app_spot(name: &str) -> Option<(i32, i32)> {
    use windows::Win32::Foundation::{CloseHandle, HWND, LPARAM, RECT};
    use windows::Win32::System::Threading::{OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_WIN32, PROCESS_QUERY_LIMITED_INFORMATION};
    use windows::Win32::UI::WindowsAndMessaging::{EnumWindows, GetWindowRect, GetWindowTextW, GetWindowThreadProcessId, IsIconic, IsWindowVisible};
    use windows_core::{BOOL, PWSTR};

    let want = app_alias(name);
    if want.len() < 2 {
        return None;
    }
    unsafe extern "system" fn each(h: HWND, l: LPARAM) -> BOOL {
        let v = &mut *(l.0 as *mut Vec<isize>);
        if IsWindowVisible(h).as_bool() && !IsIconic(h).as_bool() {
            v.push(h.0 as isize);
        }
        BOOL(1)
    }
    let mut hs: Vec<isize> = Vec::new();
    unsafe {
        let _ = EnumWindows(Some(each), LPARAM(&mut hs as *mut _ as isize));
    }
    let me = std::process::id();
    for raw in hs {
        let h = HWND(raw as *mut core::ffi::c_void);
        let mut buf = [0u16; 256];
        let n = unsafe { GetWindowTextW(h, &mut buf) };
        if n <= 0 {
            continue;
        }
        let title = String::from_utf16_lossy(&buf[..n as usize]).to_lowercase();
        let mut pid = 0u32;
        unsafe { GetWindowThreadProcessId(h, Some(&mut pid)) };
        if pid == me {
            continue;
        }
        let exe = unsafe {
            match OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid) {
                Ok(p) => {
                    let mut path = [0u16; 520];
                    let mut len = path.len() as u32;
                    let ok = QueryFullProcessImageNameW(p, PROCESS_NAME_WIN32, PWSTR(path.as_mut_ptr()), &mut len).is_ok();
                    let _ = CloseHandle(p);
                    if ok {
                        let full = String::from_utf16_lossy(&path[..len as usize]).to_lowercase();
                        full.rsplit('\\').next().unwrap_or("").trim_end_matches(".exe").to_string()
                    } else {
                        String::new()
                    }
                }
                Err(_) => String::new(),
            }
        };
        if !(exe.starts_with(&want) || title.contains(&want)) {
            continue;
        }
        let mut r = RECT::default();
        if unsafe { GetWindowRect(h, &mut r) }.is_err() || r.right - r.left < 120 || r.bottom - r.top < 80 {
            continue;
        }
        return Some(((r.left + r.right) / 2, r.top + 18));
    }
    None
}

#[cfg(not(windows))]
pub fn app_spot(_name: &str) -> Option<(i32, i32)> {
    None
}

/// That spot as a share of the whole desktop (what the overlay draws in).
pub fn app_spot_norm(name: &str) -> Option<(f64, f64)> {
    let (x, y) = app_spot(name)?;
    let b = crate::capture::virtual_bounds();
    Some(((x - b.x) as f64 / b.w.max(1) as f64, (y - b.y) as f64 / b.h.max(1) as f64))
}

#[cfg(test)]
mod tests {
    #[test]
    fn a_steady_look_settles_on_the_nearest_control() {
        use super::nearest;
        use crate::model::Rect;
        let c = |kind: &str, x, y, w, h| crate::uia::Control {
            id: 0,
            kind: kind.into(),
            name: String::new(),
            rect: Rect { x, y, w, h },
            hidden: false,
            value: String::new(),
            focused: false,
            below: false,
            section: String::new(),
            identity: None,
        };
        let send = c("Button", 500, 400, 80, 30);
        let field = c("Edit", 100, 400, 300, 30);
        let toolbar = c("ToolBar", 480, 380, 400, 70);
        let controls = vec![toolbar.clone(), send.clone(), field.clone()];
        // A look 40 px right of the button, still inside the toolbar: the
        // button, never the toolbar around it.
        let (r, typing) = nearest(&controls, 620, 415, 100, 1920).unwrap();
        assert_eq!((r, typing), (send.rect, false));
        // Just left of the box: the box, and it takes typing.
        assert_eq!(nearest(&controls, 90, 410, 100, 1920).map(|(r, f)| (r, f)), Some((field.rect, true)));
        // Too far from everything: nothing, the cursor stays where the eyes are.
        assert!(nearest(&controls, 1500, 900, 100, 1920).is_none());
        // Hidden, scrolled away or pane-sized controls are never the answer.
        let mut gone = send.clone();
        gone.hidden = true;
        let mut away = send.clone();
        away.below = true;
        let pane = c("Pane", 0, 0, 1900, 1000);
        assert!(nearest(&[gone, away, pane], 540, 415, 100, 1920).is_none());
    }

    #[test]
    #[cfg(windows)]
    fn ordinary_windows_are_never_blocked() {
        use super::blocked_pid;
        // A false "running as administrator" would stop a task that works.
        assert_eq!(blocked_pid(std::process::id()), Some(false));
        assert_eq!(blocked_pid(0), Some(false));
        let mut child = std::process::Command::new("cmd").args(["/c", "ping -n 3 127.0.0.1 >nul"]).spawn().unwrap();
        let r = blocked_pid(child.id());
        let _ = child.kill();
        assert_eq!(r, Some(false), "a plain process this test started");
    }

    #[test]
    fn knows_how_each_3d_app_orbits() {
        use super::{profile, Btn};
        assert_eq!(profile("blender.exe").map(|p| p.1), Some(Btn::Middle));
        assert_eq!(profile("Unity.exe").map(|p| (p.1, p.2.to_vec())), Some((Btn::Left, vec!["alt"])));
        assert_eq!(profile("Fusion360.exe").map(|p| p.2.to_vec()), Some(vec!["shift"]));
        assert!(profile("chrome.exe").is_none());
        assert!(profile("notepad.exe").is_none());
    }

    #[test]
    fn corners_map_inside_the_screen() {
        let b = crate::capture::virtual_bounds();
        assert_eq!(super::to_screen(0.0, 0.0), (b.x, b.y));
        assert_eq!(super::to_screen(1.0, 1.0), (b.x + b.w - 1, b.y + b.h - 1));
        assert_eq!(super::to_screen(-3.0, 9.0), (b.x, b.y + b.h - 1));
    }

    #[test]
    fn app_names_people_use() {
        assert_eq!(super::app_alias("my Chrome"), "chrome");
        assert_eq!(super::app_alias("the Word window"), "winword");
        assert_eq!(super::app_alias("FL Studio"), "fl64");
        assert_eq!(super::app_alias("Spotify"), "spotify");
    }

    #[test]
    fn keys_must_be_known() {
        assert!(super::keys("definitely-not-a-key").is_err());
    }
}

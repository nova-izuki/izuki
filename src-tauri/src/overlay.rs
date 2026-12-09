//! Window plumbing: the drawing overlay, and the Windows 11 glass treatment
//! applied to the config panel.

use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};

use anyhow::{anyhow, Result};
use tauri::{AppHandle, Emitter, LogicalSize, Manager, PhysicalPosition, PhysicalSize, WebviewUrl,
            WebviewWindow, WebviewWindowBuilder};

use crate::capture;
use crate::settings::BackdropMode;

pub const CONFIG_LABEL: &str = "main";
pub const OVERLAY_LABEL: &str = "overlay";

/// Hand a window's click-through state to its WebView2 child tree as well.
///
/// `set_ignore_cursor_events` only styles the Tauri window. The mouse is
/// actually taken by WebView2's own `Chrome_RenderWidgetHostHWND`, which is
/// created with `WS_EX_TRANSPARENT` already set — so a widget that looks
/// clickable still lets every click fall through to the app behind it. Keep
/// that bit on the whole child tree in step with the window's state.
pub fn ignore_cursor(w: &WebviewWindow, ignore: bool) -> Result<()> {
    w.set_ignore_cursor_events(ignore)?;
    #[cfg(windows)]
    if let Ok(hwnd) = w.hwnd() {
        apply_click_through(hwnd.0 as isize, ignore);
    }
    Ok(())
}

#[cfg(windows)]
fn apply_click_through(root: isize, ignore: bool) {
    use windows::Win32::Foundation::{HWND, LPARAM};
    use windows_core::BOOL;
    use windows::Win32::UI::WindowsAndMessaging::{
        EnumChildWindows, GetWindowLongPtrW, SetWindowLongPtrW, GWL_EXSTYLE, WS_EX_TRANSPARENT,
    };

    unsafe extern "system" fn child(hwnd: HWND, lparam: LPARAM) -> BOOL {
        let ignore = lparam.0 != 0;
        let ex = GetWindowLongPtrW(hwnd, GWL_EXSTYLE);
        let bit = WS_EX_TRANSPARENT.0 as isize;
        let next = if ignore { ex | bit } else { ex & !bit };
        if next != ex {
            SetWindowLongPtrW(hwnd, GWL_EXSTYLE, next);
        }
        BOOL(1)
    }

    unsafe {
        let _ = EnumChildWindows(
            Some(HWND(root as *mut core::ffi::c_void)),
            Some(child),
            LPARAM(ignore as isize),
        );
    }
}

/// Whether the overlay window is currently up, in any mode. The follow
/// thread keeps streaming cursor positions while this is set — not just in
/// follow mode — because that's what lets the overlay hit-test its floating
/// widgets (chat bubble, caption box) while the window is click-through.
static OVERLAY_SHOWN: AtomicBool = AtomicBool::new(false);
/// The overlay is taking the mouse right now (the pointer is over one of its
/// widgets, or the Island opened). The wheel hook (wheel.rs) only acts then.
static OVERLAY_CLICKABLE: AtomicBool = AtomicBool::new(false);
/// The voice orb is up (a conversation, or Izuki answering). It lives in the
/// overlay window, so while it's up the window must never be hidden — only
/// dropped back to its click-through "follow" state. Kept in step with the
/// webview's `izuki://orb` events by [`track_orb`].
static ORB_UP: AtomicBool = AtomicBool::new(false);
static RESCUE: crate::rescue_core::Latch = crate::rescue_core::Latch::new();

/// Stop late task/orb/follow events from raising a rescued overlay again.
pub fn suppress_for_rescue() {
    RESCUE.hide();
    OVERLAY_SHOWN.store(false, Ordering::SeqCst);
    OVERLAY_CLICKABLE.store(false, Ordering::SeqCst);
    ORB_UP.store(false, Ordering::SeqCst);
}
pub fn rescue_epoch()->usize {RESCUE.epoch()}
pub fn resume_after_rescue(epoch:usize)->Result<()> {
    if RESCUE.resume(epoch) {Ok(())}else{Err(anyhow!("A newer emergency stop cancelled this restore."))}
}
pub fn rescue_check() -> Result<()> {
    if RESCUE.hidden() { Err(anyhow!("Izuki's overlay is hidden after emergency recovery. Use Restore overlay in the tray.")) } else { Ok(()) }
}
fn checked_show(window:&WebviewWindow)->Result<()> {
    rescue_check()?;
    // A test copy's overlay stays hidden: the person's own Izuki owns the
    // screen (instance.rs). Its page still runs, for a test to drive.
    if window.label() == OVERLAY_LABEL && !crate::instance::owns_desktop() {
        return Ok(());
    }
    window.show()?;
    // A main-thread dispatch may have waited while emergency hiding ran.
    if let Err(error)=rescue_check() { let _=window.hide(); return Err(error); }
    Ok(())
}

/// Follow the orb's state, so hiding the overlay never takes the orb with it
/// (it used to vanish the moment a task finished).
pub fn track_orb(app: &AppHandle) {
    use tauri::Listener;
    app.listen_any("izuki://orb", |e| {
        ORB_UP.store(!e.payload().contains("hidden"), Ordering::Relaxed);
    });
    // Keep the last task-shaped status for an overlay that mounts a moment
    // after "Task Stage is ready". Without this, the start event was lost
    // while the follow overlay was still loading.
    app.listen_any(crate::events::STATUS, |e| {
        let payload = e.payload().to_string();
        if task_shaped_status(&payload) {
            *LAST_TASK_STATUS.lock() = Some(payload);
        }
    });
    // The last "show yourself like this", kept for an overlay that wasn't
    // listening yet: at start-up it's told to show before its page has
    // loaded, and used to stay blank until the hand was toggled off and on.
    app.listen_any(crate::events::OVERLAY_OPEN, |e| {
        *LAST_OPEN.lock() = Some(e.payload().to_string());
    });
}

static LAST_OPEN: parking_lot::Mutex<Option<String>> = parking_lot::Mutex::new(None);
static LAST_TASK_STATUS: parking_lot::Mutex<Option<String>> = parking_lot::Mutex::new(None);

/// Only the task-shaped lines are replayed to a newly mounted Task Stage;
/// ordinary chatty statuses must not overwrite the last real step progress.
fn task_shaped_status(payload: &str) -> bool {
    let Ok(value) = serde_json::from_str::<serde_json::Value>(payload) else { return false };
    let kind = value.get("kind").and_then(|v| v.as_str()).unwrap_or_default();
    let message = value.get("message").and_then(|v| v.as_str()).unwrap_or_default().trim();
    kind == "success"
        || kind == "error"
        || message.starts_with("Task Stage")
        || message.starts_with("Step ")
        || message.starts_with("Pausing")
        || message.starts_with("Paused")
        || message.starts_with("Continuing")
        || message.starts_with("Resuming")
        || message.starts_with("Stopped")
}

/// The latest task status, for a Task Stage that mounted after it was sent.
pub fn last_task_status() -> Option<String> {
    LAST_TASK_STATUS.lock().clone()
}

/// What the overlay should be showing right now (the last open request, as
/// JSON), if it's up — asked by the overlay page once it has loaded.
pub fn current_open() -> Option<String> {
    overlay_shown().then(|| LAST_OPEN.lock().clone()).flatten()
}

/// A stop closes the orb. Said here first, because the webview's own
/// "hidden" arrives a moment later — hiding the overlay in between would see
/// the orb still "up" and bring the window straight back.
pub fn orb_closed() {
    ORB_UP.store(false, Ordering::Relaxed);
}

pub fn overlay_shown() -> bool {
    OVERLAY_SHOWN.load(Ordering::Relaxed) && !RESCUE.hidden()
}

/// WebView2 flags for *both* windows — they share one browser environment,
/// and WebView2 refuses to create a second webview whose flags differ.
/// Tauri's own defaults are kept; autoplay is opened up because Izuki's
/// voice plays from the config panel while it's hidden in the tray, where
/// nobody has clicked to "allow" audio.
///
/// No throttling: Chromium decided the see-through, click-through overlay
/// was "occluded" and slowed its screen refresh, video and timers to about
/// once a second (logged as "screen refresh paused") — Air control's hand
/// dots lagged a second behind the hand. `CalculateNativeWinOcclusion` off
/// (in the one --disable-features list: a second one would replace it) and
/// the background/occlusion throttles off keep it at full speed.
pub const BROWSER_ARGS: &str = "--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection,CalculateNativeWinOcclusion \
                            --autoplay-policy=no-user-gesture-required \
                            --disable-background-timer-throttling \
                            --disable-backgrounding-occluded-windows \
                            --disable-renderer-backgrounding";

/// Let Izuki's own pages use the microphone and the camera without a
/// permission prompt.
///
/// WebView2 otherwise asks with a dialog on the requesting window — and the
/// config panel usually listens while it's hidden in the tray, where that
/// dialog can never be seen or answered, so the mic just hangs forever. The
/// camera had the same problem in the overlay (Air control, the Island's
/// camera): the "allow camera?" box sat on the invisible overlay and the
/// camera never turned on — no light, no error.
/// Both windows only ever load Izuki's own UI, so there's nobody else to ask
/// on behalf of.
fn grant_media(w: &WebviewWindow) {
    #[cfg(windows)]
    let _ = w.with_webview(|pw| unsafe {
        use webview2_com::Microsoft::Web::WebView2::Win32::{
            COREWEBVIEW2_PERMISSION_KIND, COREWEBVIEW2_PERMISSION_KIND_CAMERA, COREWEBVIEW2_PERMISSION_KIND_MICROPHONE,
            COREWEBVIEW2_PERMISSION_STATE_ALLOW, COREWEBVIEW2_PERMISSION_STATE_DENY,
        };
        use webview2_com::PermissionRequestedEventHandler;

        let Ok(core) = pw.controller().CoreWebView2() else { return };
        let mut token = 0i64;
        // A test copy never hears the room or sees the person unless it was given the desktop (instance.rs).
        let state = if crate::instance::owns_desktop() { COREWEBVIEW2_PERMISSION_STATE_ALLOW } else { COREWEBVIEW2_PERMISSION_STATE_DENY };
        let _ = core.add_PermissionRequested(
            &PermissionRequestedEventHandler::create(Box::new(move |_, args| {
                let Some(args) = args else { return Ok(()) };
                let mut kind = COREWEBVIEW2_PERMISSION_KIND::default();
                args.PermissionKind(&mut kind)?;
                if kind == COREWEBVIEW2_PERMISSION_KIND_MICROPHONE || kind == COREWEBVIEW2_PERMISSION_KIND_CAMERA {
                    args.SetState(state)?;
                }
                Ok(())
            })),
            &mut token,
        );
    });
}

// ---------------------------------------------------------------------------
// Config panel
// ---------------------------------------------------------------------------

/// The main monitor's free area (no taskbar) in logical pixels, with that
/// monitor's own scaling, so the panel opens whole on one screen even when
/// the monitors are scaled differently (a 2560 px screen at 150% is 1707 wide).
fn main_work_area() -> (f64, f64, f64, f64) {
    #[cfg(windows)]
    // SAFETY: plain queries; `info` and the DPI outputs are local and sized as the API expects.
    unsafe {
        use windows::Win32::Foundation::POINT;
        use windows::Win32::Graphics::Gdi::{GetMonitorInfoW, MonitorFromPoint, MONITORINFO, MONITOR_DEFAULTTOPRIMARY};
        use windows::Win32::UI::HiDpi::{GetDpiForMonitor, MDT_EFFECTIVE_DPI};
        let mon = MonitorFromPoint(POINT { x: 0, y: 0 }, MONITOR_DEFAULTTOPRIMARY);
        let mut info = MONITORINFO { cbSize: std::mem::size_of::<MONITORINFO>() as u32, ..Default::default() };
        let (mut dpi, mut _y) = (96u32, 96u32);
        if GetMonitorInfoW(mon, &mut info).as_bool() {
            let _ = GetDpiForMonitor(mon, MDT_EFFECTIVE_DPI, &mut dpi, &mut _y);
            let s = f64::from(dpi.max(96)) / 96.0;
            let r = info.rcWork;
            return (r.left as f64 / s, r.top as f64 / s, (r.right - r.left) as f64 / s, (r.bottom - r.top) as f64 / s);
        }
    }
    let b = capture::virtual_bounds();
    (b.x as f64, b.y as f64, b.w as f64, b.h as f64)
}

pub fn ensure_config(app: &AppHandle) -> Result<WebviewWindow> {
    if let Some(w) = app.get_webview_window(CONFIG_LABEL) {
        return Ok(w);
    }

    // Centred by hand off GetSystemMetrics rather than the builder's own
    // `.center()`, which needs live monitor geometry from the windowing event
    // loop — not available this early, before `.run()` starts pumping it.
    let (dx, dy, dw, dh) = main_work_area();
    // Wide enough for NOVA Stage's conversation and stage side by side
    // (the page switches at 980 px), where the screen has the room.
    let w_px = if dw >= 1366.0 { 1040.0_f64 } else { 560.0_f64 };
    let h_px = 720.0_f64;
    let x = dx + ((dw - w_px) / 2.0).max(0.0);
    let y = dy + ((dh - h_px) / 2.0).max(0.0);

    let w = WebviewWindowBuilder::new(app, CONFIG_LABEL, WebviewUrl::App("index.html".into()))
        .additional_browser_args(BROWSER_ARGS)
        .title(crate::instance::title("Izuki"))
        .inner_size(w_px, h_px)
        .min_inner_size(460.0, 560.0)
        .position(x, y)
        .decorations(false)
        .transparent(true)
        .resizable(true)
        .shadow(false)
        .visible(false)
        // Load-bearing: a transparent, undecorated, initially-hidden window
        // that also requests focus at creation (the default) never properly
        // materialises on some Windows/DWM configurations — Tauri reports
        // success throughout, but the native handle silently never comes up,
        // so nothing about the window works afterwards (show, focus, even
        // querying it). Deferring focus to the explicit `set_focus()` call
        // once the panel is actually shown avoids the whole failure mode.
        .focused(false)
        .build()?;

    grant_media(&w);
    Ok(w)
}

pub fn show_config(app: &AppHandle) -> Result<()> {
    let w = ensure_config(app)?;
    w.show()?;
    w.unminimize().ok();
    w.set_focus()?;
    repaint(&w);
    // The first show had no drag to trigger this, so a wide panel could open past an edge.
    keep_on_screen_later(&w.as_ref().window());
    Ok(())
}

/// Coming back from the tray, the see-through panel sometimes showed only
/// Windows' frosted backdrop — the page underneath was all there, but the
/// web view hadn't drawn it again yet. A one-pixel size nudge and back makes
/// it redraw at once (too quick to see).
pub fn repaint(w: &WebviewWindow) {
    let w = w.clone();
    std::thread::spawn(move || {
        std::thread::sleep(std::time::Duration::from_millis(60));
        let Ok(size) = w.inner_size() else { return };
        let _ = w.set_size(tauri::PhysicalSize::new(size.width, size.height + 1));
        std::thread::sleep(std::time::Duration::from_millis(40));
        let _ = w.set_size(size);
    });
}

/// Apply the Windows 11 backdrop, dark title colours and rounded corners.
///
/// A DWM system backdrop fills the whole window rectangle, so when one is
/// enabled the page switches to a flush layout whose CSS radius matches the
/// corners DWM draws. With `None` the window stays fully transparent and the
/// page draws its own floating, deeply rounded sheet instead.
pub fn apply_backdrop(window: &WebviewWindow, mode: BackdropMode) {
    #[cfg(windows)]
    {
        use windows::Win32::Foundation::HWND;
        use windows::Win32::Graphics::Dwm::{
            DwmSetWindowAttribute, DWMSBT_MAINWINDOW, DWMSBT_NONE, DWMSBT_TABBEDWINDOW,
            DWMSBT_TRANSIENTWINDOW, DWMWA_SYSTEMBACKDROP_TYPE, DWMWA_USE_IMMERSIVE_DARK_MODE,
            DWMWA_WINDOW_CORNER_PREFERENCE, DWMWCP_ROUND, DWM_SYSTEMBACKDROP_TYPE,
            DWM_WINDOW_CORNER_PREFERENCE,
        };

        let Ok(raw) = window.hwnd() else { return };
        // Tauri may be built against a different windows-rs release, so go via
        // the raw pointer rather than passing its HWND type straight through.
        let hwnd = HWND(raw.0 as *mut core::ffi::c_void);

        unsafe {
            let dark: i32 = 1;
            let _ = DwmSetWindowAttribute(
                hwnd,
                DWMWA_USE_IMMERSIVE_DARK_MODE,
                (&dark as *const i32).cast(),
                std::mem::size_of::<i32>() as u32,
            );

            let corner: DWM_WINDOW_CORNER_PREFERENCE = DWMWCP_ROUND;
            let _ = DwmSetWindowAttribute(
                hwnd,
                DWMWA_WINDOW_CORNER_PREFERENCE,
                (&corner as *const DWM_WINDOW_CORNER_PREFERENCE).cast(),
                std::mem::size_of::<DWM_WINDOW_CORNER_PREFERENCE>() as u32,
            );

            let backdrop: DWM_SYSTEMBACKDROP_TYPE = match mode {
                BackdropMode::Acrylic => DWMSBT_TRANSIENTWINDOW,
                BackdropMode::Mica => DWMSBT_MAINWINDOW,
                BackdropMode::Tabbed => DWMSBT_TABBEDWINDOW,
                BackdropMode::None => DWMSBT_NONE,
            };
            let _ = DwmSetWindowAttribute(
                hwnd,
                DWMWA_SYSTEMBACKDROP_TYPE,
                (&backdrop as *const DWM_SYSTEMBACKDROP_TYPE).cast(),
                std::mem::size_of::<DWM_SYSTEMBACKDROP_TYPE>() as u32,
            );
        }
    }

    #[cfg(not(windows))]
    {
        let _ = (window, mode);
    }
}

// ---------------------------------------------------------------------------
// Drawing overlay
// ---------------------------------------------------------------------------

/// Create the overlay if it does not exist, sized to span every monitor.
pub fn ensure_overlay(app: &AppHandle) -> Result<WebviewWindow> {
    if let Some(w) = app.get_webview_window(OVERLAY_LABEL) {
        fit_to_desktop(&w)?;
        return Ok(w);
    }

    let bounds = capture::virtual_bounds();

    let w = WebviewWindowBuilder::new(app, OVERLAY_LABEL, WebviewUrl::App("overlay.html".into()))
        .additional_browser_args(BROWSER_ARGS)
        .title(crate::instance::title("Izuki Overlay"))
        .decorations(false)
        .transparent(true)
        .always_on_top(true)
        .skip_taskbar(true)
        .resizable(false)
        .shadow(false)
        .focused(false)
        .visible(false)
        // A logical size here is replaced by the physical fit below; it only
        // stops the window being created at some default size first.
        .inner_size(bounds.w as f64, bounds.h as f64)
        .build()?;

    fit_to_desktop(&w)?;
    grant_media(&w);
    #[cfg(windows)]
    if !crate::rescue_native::register(w.hwnd()?.0 as isize) {
        let _=w.destroy();
        return Err(anyhow!("Windows could not register the overlay's native emergency escape."));
    }
    // Idle overlays must not eat clicks meant for the app underneath.
    let _ = ignore_cursor(&w, true);
    Ok(w)
}

/// Move and size the overlay to the bounding box of every monitor, in physical
/// pixels, so a drawn point maps 1:1 onto a screen coordinate.
pub fn fit_to_desktop(window: &WebviewWindow) -> Result<()> {
    let b = capture::virtual_bounds();
    window.set_position(PhysicalPosition::new(b.x, b.y))?;
    window.set_size(PhysicalSize::new(b.w.max(1) as u32, b.h.max(1) as u32))?;
    Ok(())
}

pub fn show_overlay(app: &AppHandle, interactive: bool) -> Result<WebviewWindow> {
    rescue_check()?;
    let w = ensure_overlay(app)?;
    fit_to_desktop(&w)?;
    let _ = ignore_cursor(&w, !interactive);
    w.set_always_on_top(true).ok();
    checked_show(&w)?;
    OVERLAY_SHOWN.store(true, Ordering::Relaxed);
    if interactive {
        w.set_focus().ok();
    }
    Ok(w)
}

/// Drop the overlay out of whatever it was doing (drawing, previewing a
/// voice command…) back to idle. If follow mode is on, "idle" is not hidden
/// at all — it's the minimal always-on hand, so this hands off to
/// [`show_follow`] instead of actually hiding the window.
pub fn hide_overlay(app: &AppHandle) -> Result<()> {
    if RESCUE.hidden() { return Ok(()); }
    // The orb is up: back to the plain click-through state, orb and all.
    let follow = stays_up(&crate::state::store().settings()) || ORB_UP.load(Ordering::Relaxed);
    if let Some(w) = app.get_webview_window(OVERLAY_LABEL) {
        let _ = ignore_cursor(&w, true);
        if follow {
            drop(w);
            return show_follow(app);
        }
        w.hide()?;
        OVERLAY_SHOWN.store(false, Ordering::Relaxed);
    }
    Ok(())
}

/// The overlay stays on screen (click-through) for the always-on hand or the
/// Island; otherwise it's put away when there's nothing to show.
pub fn stays_up(s: &crate::settings::Settings) -> bool {
    s.follow_mode_enabled
        || s.island_enabled
        || s.air_enabled
        || (s.quick_touch_floating && s.quick_touch_activation != "hey")
}

/// Show just the glowing hand, click-through, tracking the real cursor,
/// with no toolbar or prompt bar — the "you don't need the app open" mode.
/// Safe to call whether or not the overlay already exists or is visible.
pub fn show_follow(app: &AppHandle) -> Result<()> {
    rescue_check()?;
    let w = ensure_overlay(app)?;
    fit_to_desktop(&w)?;
    let _ = ignore_cursor(&w, true);
    w.set_always_on_top(true).ok();
    checked_show(&w)?;
    OVERLAY_SHOWN.store(true, Ordering::Relaxed);

    let b = capture::virtual_bounds();
    let _ = app.emit(
        crate::events::OVERLAY_OPEN,
        crate::model::OverlayOpenPayload {
            desktop: crate::model::DesktopBounds { x: b.x, y: b.y, w: b.w, h: b.h, scale: 1.0 },
            freeze: false,
            mode: "follow",
            shape: None,
        },
    );
    Ok(())
}

/// Hold-to-draw, from anywhere — no toolbar, no config panel, not even
/// follow mode needs to be on. The overlay flips from click-through to
/// interactive for as long as the quickdraw hotkey is held, so the one drag
/// you make lands as a single mark using the configured default shape.
/// [`end_quickdraw`] (fired on key-up) hands it to the exact same commit
/// path the full draw overlay uses, which already reverts the window
/// afterward — nothing extra to clean up here.
pub fn begin_quickdraw(app: &AppHandle) -> Result<()> {
    rescue_check()?;
    let w = ensure_overlay(app)?;
    fit_to_desktop(&w)?;
    let _ = ignore_cursor(&w, false);
    w.set_always_on_top(true).ok();
    checked_show(&w)?;
    OVERLAY_SHOWN.store(true, Ordering::Relaxed);
    w.set_focus().ok();

    let shape = crate::state::store().settings().default_draw_shape;
    let b = capture::virtual_bounds();
    let _ = app.emit(
        crate::events::OVERLAY_OPEN,
        crate::model::OverlayOpenPayload {
            desktop: crate::model::DesktopBounds { x: b.x, y: b.y, w: b.w, h: b.h, scale: 1.0 },
            freeze: false,
            mode: "quickdraw",
            shape: Some(shape),
        },
    );
    Ok(())
}

/// Izuki asks "which one? circle it for me": the quickdraw surface, opened
/// without a hotkey held — draw with the mouse, then type/say and Enter
/// (the overlay sends the answer back with `answer_help`).
pub fn begin_help(app: &AppHandle, question: &str) -> Result<()> {
    begin_quickdraw(app)?;
    let _ = app.emit(crate::events::HELP_ASK, question.to_string());
    Ok(())
}

pub fn end_quickdraw(app: &AppHandle) {
    let _ = app.emit(crate::events::QUICKDRAW_COMMIT, ());
}

/// A click is being injected by Izuki's own hand right now. The Task Stage
/// is normally reachable while a task runs, but never while that click is in
/// flight — otherwise Izuki could press its own Pause/Stop buttons.
static POINTER_SHIELDED: AtomicUsize = AtomicUsize::new(0);

/// Whether this hit-test result may take the pointer from the app behind.
/// Acting makes every ordinary widget click-through; the Task Stage is the
/// deliberate human-intervention hole, except during an injected click.
fn may_take_pointer(hit: bool, task: bool, acting: bool, shielded: bool) -> bool {
    // Releasing the pointer is always safe. Taking it is not: a shield blocks
    // every acquisition, including clicks made without an Acting guard (the
    // YouTube ad skip does its own click).
    !hit || (!shielded && (!acting || task))
}

/// Per-widget click-through. In follow/preview mode the overlay ignores the
/// mouse so you can use your PC underneath it — but that also means its own
/// chat bubble and caption box can't be clicked. The overlay hit-tests the
/// real cursor against those widgets and flips this on only while you're
/// over one. Deliberately never takes focus: hovering the bubble must not
/// yank the keyboard away from whatever you're typing in.
pub fn set_overlay_hit(app: &AppHandle, hit: bool, task: bool) -> Result<()> {
    if RESCUE.hidden() {OVERLAY_CLICKABLE.store(false,Ordering::SeqCst);return Ok(());}
    // While Izuki's own hands are working, its orb and bubbles never catch
    // the click it's making — see `Acting`. The Task Stage is the exception:
    // it must stay reachable so a person can Pause or Stop. It is shielded
    // again below for the instant an automated click is actually injected.
    if !may_take_pointer(
        hit,
        task,
        ACTING.load(Ordering::SeqCst),
        POINTER_SHIELDED.load(Ordering::SeqCst) > 0,
    ) {
        OVERLAY_CLICKABLE.store(false, Ordering::Relaxed);
        if let Some(w) = app.get_webview_window(OVERLAY_LABEL) {
            ignore_cursor(&w, true)?;
        }
        return Ok(());
    }
    if let Some(w) = app.get_webview_window(OVERLAY_LABEL) {
        ignore_cursor(&w, !hit)?;
    }
    OVERLAY_CLICKABLE.store(hit, Ordering::Relaxed);
    Ok(())
}

/// Keep the overlay from catching the click Izuki's hand is about to inject.
/// The guard lasts for the whole press/drag/click, then the next cursor frame
/// (or the overlay's safety reassert) makes the Task Stage hole available
/// again. Air control and the person's own mouse never take this guard.
pub struct PointerShield;

pub fn shield_pointer() -> PointerShield {
    POINTER_SHIELDED.fetch_add(1, Ordering::SeqCst);
    OVERLAY_CLICKABLE.store(false, Ordering::Relaxed);
    if let Some(app) = crate::state::app() {
        if let Some(w) = app.get_webview_window(OVERLAY_LABEL) {
            let _ = ignore_cursor(&w, true);
        }
    }
    PointerShield
}

impl Drop for PointerShield {
    fn drop(&mut self) {
        // The browser's cursor stream (or its 1.5 s safety reassert) restores
        // the Task Stage hole as soon as the injected input is over.
        POINTER_SHIELDED.fetch_sub(1, Ordering::SeqCst);
    }
}

/// Set by the overlay as the pointer moves: is it over something that really
/// scrolls (an answer long enough to overflow, the open Island's list)?
static WHEEL_TARGET: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

/// The overlay reports this from its own hit-test — it is the only side that
/// can see what is under the pointer.
pub fn set_wheel_target(on: bool) {
    if WHEEL_TARGET.swap(on, Ordering::Relaxed) == on {
        return;
    }
    // The hook is put in only while there's something to scroll, and taken
    // straight back out: it sees every mouse move on the PC while it's there.
    crate::wheel::watching(on);
}

/// Whether the mouse wheel should scroll an Izuki widget right now: the
/// overlay is up, the pointer is over one of its widgets, that widget can
/// actually scroll, and Izuki isn't in the middle of its own clicks.
///
/// Without the "can actually scroll" part the wheel was taken from the app
/// behind even when there was nothing to scroll here, so nothing moved at all.
pub fn wheel_wanted() -> bool {
    overlay_shown()
        && OVERLAY_CLICKABLE.load(Ordering::Relaxed)
        && WHEEL_TARGET.load(Ordering::Relaxed)
        && !ACTING.load(std::sync::atomic::Ordering::SeqCst)
}

static ACTING: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

/// While this lives, Izuki's own floating orb, chat bubble and caption let
/// every click through to the app underneath. They catch clicks when the
/// pointer is over them (so you can drag or close them) — and when Izuki's
/// hand moved there to click something they happened to sit on, the click
/// landed on Izuki's own orb instead.
pub struct Acting(AppHandle);

pub fn acting(app: &AppHandle) -> Acting {
    ACTING.store(true, std::sync::atomic::Ordering::SeqCst);
    OVERLAY_CLICKABLE.store(false, Ordering::Relaxed);
    if let Some(w) = app.get_webview_window(OVERLAY_LABEL) {
        let _ = ignore_cursor(&w, true);
    }
    Acting(app.clone())
}

impl Drop for Acting {
    fn drop(&mut self) {
        ACTING.store(false, std::sync::atomic::Ordering::SeqCst);
        let _ = &self.0; // the overlay's hit-testing takes over again on the next pointer move
    }
}

/// A step that's the person's in the middle of a task (practical.rs): while
/// it lasts Izuki's own widgets take clicks again (the Task Stage's "I did
/// it", Stop), and when it ends they let clicks through as before.
pub struct Yours {
    app: AppHandle,
    was: bool,
}

pub fn yours(app: &AppHandle) -> Yours {
    let was = ACTING.swap(false, std::sync::atomic::Ordering::SeqCst);
    Yours { app: app.clone(), was }
}

impl Drop for Yours {
    fn drop(&mut self) {
        if self.was {
            ACTING.store(true, std::sync::atomic::Ordering::SeqCst);
            OVERLAY_CLICKABLE.store(false, Ordering::Relaxed);
            if let Some(w) = self.app.get_webview_window(OVERLAY_LABEL) {
                let _ = ignore_cursor(&w, true);
            }
        }
    }
}

/// A caption needs somewhere to render even when nothing else has the
/// overlay up (follow mode off, background execution). Brings it up in the
/// plain click-through state if it's hidden; leaves it alone if a draw or
/// preview session already owns it.
pub fn ensure_caption_visible(app: &AppHandle) -> Result<()> {
    if overlay_shown() {
        return Ok(());
    }
    show_follow(app)
}

pub fn set_overlay_interactive(app: &AppHandle, interactive: bool) -> Result<()> {
    rescue_check()?;
    let w = app
        .get_webview_window(OVERLAY_LABEL)
        .ok_or_else(|| anyhow!("the overlay is not open"))?;
    ignore_cursor(&w, !interactive)?;
    OVERLAY_CLICKABLE.store(interactive, Ordering::Relaxed);
    if interactive {
        w.set_focus().ok();
    }
    Ok(())
}

/// Keep the config panel's logical size sane if the user drags it between
/// monitors with different scaling.
pub fn normalise_config_size(window: &WebviewWindow) {
    let _ = window.set_min_size(Some(LogicalSize::new(460.0, 560.0)));
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn task_stage_is_the_only_pointer_hole_while_acting() {
        assert!(!may_take_pointer(true, false, true, false), "ordinary widgets stay click-through");
        assert!(may_take_pointer(true, true, true, false), "Pause/Stop must be reachable");
        assert!(!may_take_pointer(true, true, true, true), "never during an injected click");
        assert!(may_take_pointer(true, false, false, false), "normal follow-mode widgets work");
        assert!(may_take_pointer(false, false, true, true), "releasing the pointer always works");
        assert!(!may_take_pointer(true, true, false, true), "a shield also covers clicks outside Acting");
    }
}

/// When a drag ends with the panel partly off its screen (its chat box hidden
/// under the taskbar or past an edge), slide it back so all of it shows. Moves
/// arrive many times a second while dragging: act once they've stopped.
pub fn keep_on_screen_later(window: &tauri::Window) {
    use std::sync::atomic::AtomicU64;
    static LAST_MOVE: AtomicU64 = AtomicU64::new(0);
    static WAITING: AtomicBool = AtomicBool::new(false);
    let now = crate::model::now_ms() as u64;
    LAST_MOVE.store(now, Ordering::Relaxed);
    if WAITING.swap(true, Ordering::Relaxed) {
        return;
    }
    let window = window.clone();
    std::thread::spawn(move || {
        while crate::model::now_ms() as u64 - LAST_MOVE.load(Ordering::Relaxed) < 450 {
            std::thread::sleep(std::time::Duration::from_millis(120));
        }
        WAITING.store(false, Ordering::Relaxed);
        if window.is_minimized().unwrap_or(false) || window.is_maximized().unwrap_or(false) || !window.is_visible().unwrap_or(false) {
            return;
        }
        let (Ok(pos), Ok(size), Ok(Some(mon))) = (window.outer_position(), window.outer_size(), window.current_monitor()) else { return };
        let area = mon.work_area();
        let (ax, ay, aw, ah) = (area.position.x, area.position.y, area.size.width as i32, area.size.height as i32);
        let (mut w, mut h) = (size.width as i32, size.height as i32);
        // Taller or wider than the screen's free area: shrink to fit first.
        if h > ah || w > aw {
            w = w.min(aw);
            h = h.min(ah);
            let _ = window.set_size(PhysicalSize::new(w as u32, h as u32));
        }
        let x = pos.x.clamp(ax, ax + aw - w);
        let y = pos.y.clamp(ay, ay + ah - h);
        if x != pos.x || y != pos.y {
            let _ = window.set_position(PhysicalPosition::new(x, y));
        }
    });
}

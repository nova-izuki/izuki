//! Quick Touch: one small contextual capsule, reachable without opening the
//! main window.
//!
//! The gesture watcher is deliberately a low-level mouse hook with a very
//! small surface: plain right-click is never intercepted. Only the gesture
//! the person chose is captured, so Explorer, browsers and every other app
//! keep their normal menus and middle-click behaviour.
//!
//! The capsule itself lives in the overlay webview. Rust only wakes the
//! overlay and emits `izuki://quick-touch`; one listener switches between
//! click-to-record, hold-to-talk and continuous conversation.

use std::sync::atomic::{AtomicBool, AtomicU8, AtomicU64, Ordering};
use std::sync::OnceLock;
use std::time::Instant;

use tauri::{AppHandle, Emitter};

use crate::events;
use crate::settings::Settings;

/// Quick Touch can be opened by a manual gesture. False in "Hey Nova only".
static MANUAL: AtomicBool = AtomicBool::new(true);
/// 0 = off, 1 = Ctrl+right, 2 = middle hold, 3 = side button 1, 4 = side 2,
/// 5 = plain right-button hold.
static GESTURE: AtomicU8 = AtomicU8::new(1);
/// 0 = click to finish, 1 = hold to talk, 2 = continuous.
static RECORDING: AtomicU8 = AtomicU8::new(0);
/// The overlay emits its first press only once per gesture.
static RIGHT_DOWN: AtomicBool = AtomicBool::new(false);
static RIGHT_STARTED: AtomicBool = AtomicBool::new(false);
static MIDDLE_DOWN: AtomicBool = AtomicBool::new(false);
static MIDDLE_STARTED: AtomicBool = AtomicBool::new(false);
static SIDE_DOWN: AtomicBool = AtomicBool::new(false);
/// One generation per press: a hold timer only claims the press it was
/// started for, never a later press that reused the same flags.
static RIGHT_GEN: AtomicU64 = AtomicU64::new(0);
static MIDDLE_GEN: AtomicU64 = AtomicU64::new(0);
static RIGHT_AT: parking_lot::Mutex<Option<(u64, Instant, (i32, i32))>> = parking_lot::Mutex::new(None);
/// A hold timer's check, claim and press, and a button's release, one at a
/// time: a release can't land between a timer's check and its press (which
/// would open a recording that never gets its release). Held only while an
/// event is queued (microseconds), so the mouse hook never waits long.
static HOLD: parking_lot::Mutex<()> = parking_lot::Mutex::new(());
static APP: OnceLock<AppHandle> = OnceLock::new();

fn gesture_code(value: &str) -> u8 {
    match value {
        "ctrl_right" => 1,
        "middle_hold" => 2,
        "side1" => 3,
        "side2" => 4,
        "right_hold" => 5,
        _ => 0,
    }
}

/// XBUTTON1/XBUTTON2 live in the high word of MSLLHOOKSTRUCT.mouseData.
#[cfg(windows)]
fn side_button(mouse_data: u32) -> u16 {
    ((mouse_data >> 16) & 0xFFFF) as u16
}

fn recording_code(value: &str) -> u8 {
    match value {
        "hold" => 1,
        "continuous" => 2,
        _ => 0,
    }
}

/// Manual routes (pointer, keyboard, hand, floating control) are allowed in
/// "manual" and "manual_hey"; "hey" deliberately leaves them quiet. An
/// unreadable value stays allowed (safe for the person: it never silently
/// disables a route); Settings::heal repairs it before this normally runs.
fn manual_enabled_for(activation: &str) -> bool {
    activation != "hey"
}

/// Izuki's own synthetic pointer events carry enigo's marker. Air/Eye clicks
/// and automated actions must never be mistaken for the person's gesture; an
/// assistive tool's injected click has no marker and still gets through.
#[cfg(windows)]
fn izuki_injected(flags: u32, extra: usize) -> bool {
    flags & windows::Win32::UI::WindowsAndMessaging::LLMHF_INJECTED != 0
        && extra == enigo::EVENT_MARKER as usize
}

/// Keep the hot-path flags in step with saved settings. Called at startup and
/// after every settings save, so a change takes effect without a restart.
pub fn apply(settings: &Settings) {
    MANUAL.store(
        manual_enabled_for(&settings.quick_touch_activation),
        Ordering::SeqCst,
    );
    GESTURE.store(
        gesture_code(&settings.quick_touch_gesture),
        Ordering::SeqCst,
    );
    RECORDING.store(
        recording_code(&settings.quick_touch_recording),
        Ordering::SeqCst,
    );
}

/// A shortcut or pointer gesture reached Quick Touch. `press` opens the
/// capsule and begins the interaction; `release` ends a held recording. In
/// click mode the frontend treats the release as a no-op, so the recording
/// keeps going while the person uses the rest of the PC.
pub fn activate(app: &AppHandle, source: &str, phase: &str) {
    emit_activation(app, source, phase, false);
}

/// The wake word is its own manual route: Hey-only deliberately disables
/// pointer gestures but still allows the phrase the person just said.
pub fn wake(app: &AppHandle) {
    emit_activation(app, "wake", "press", true);
}

/// An explicit click in Settings: manual-only gestures do not apply, because
/// the person just asked for it.
pub fn explicit(app: &AppHandle) {
    emit_activation(app, "command", "press", true);
}

/// Close an open capsule from the global Escape/Stop path. Escape would
/// otherwise only reach Izuki while a task was busy, and the capsule is a
/// listening surface, not a task — its wake pause would stay held until the
/// three-minute backstop.
pub fn cancel(app: &AppHandle) {
    let app = app.clone();
    let _ = app.clone().run_on_main_thread(move || {
        let _ = app.emit(
            events::QUICK_TOUCH,
            serde_json::json!({ "phase": "cancel", "source": "escape" }),
        );
    });
}

fn emit_activation(app: &AppHandle, source: &str, phase: &str, force: bool) {
    if !force && !MANUAL.load(Ordering::SeqCst) {
        return;
    }
    let (x, y) = crate::capture::cursor_pos();
    // Every phase goes through the same main-thread queue as the window work,
    // so a quick release or cancel can never overtake its press.
    let app = app.clone();
    let source = source.to_string();
    let phase = phase.to_string();
    let _ = app.clone().run_on_main_thread(move || {
        if phase == "press" {
            // The overlay must exist before the frontend can show the capsule.
            // show_follow does not focus the app, so this is safe while typing
            // in another window.
            let _ = crate::overlay::show_follow(&app);
        }
        let _ = app.emit(
            events::QUICK_TOUCH,
            serde_json::json!({ "phase": phase, "source": source, "x": x, "y": y }),
        );
    });
}

/// True when a manual gesture may open Quick Touch. Used by the shortcut path
/// (the pointer hook checks the same flag before it intercepts anything).
pub fn manual_enabled() -> bool {
    MANUAL.load(Ordering::SeqCst)
}

#[cfg(windows)]
pub fn install(app: &AppHandle, settings: &Settings) {
    apply(settings);
    if APP.set(app.clone()).is_err() {
        return;
    }
    std::thread::Builder::new()
        .name("izuki-quick-touch-mouse".into())
        .spawn(|| unsafe { watch_mouse() })
        .ok();
}

#[cfg(not(windows))]
pub fn install(_app: &AppHandle, _settings: &Settings) {}

#[cfg(windows)]
unsafe fn watch_mouse() {
    use windows::Win32::System::Threading::{
        GetCurrentThread, SetThreadPriority, THREAD_PRIORITY_TIME_CRITICAL,
    };
    use windows::Win32::UI::WindowsAndMessaging::{
        GetMessageW, SetTimer, SetWindowsHookExW, UnhookWindowsHookEx, MSG, WH_MOUSE_LL, WM_TIMER,
    };
    let _ = SetThreadPriority(GetCurrentThread(), THREAD_PRIORITY_TIME_CRITICAL);
    let mut hook = match SetWindowsHookExW(WH_MOUSE_LL, Some(mouse_hook), None, 0) {
        Ok(h) => h,
        Err(_) => {
            eprintln!("[quick-touch] couldn't watch for the pointer gesture");
            return;
        }
    };
    // Low-level hooks can be silently dropped after a lock screen or a busy
    // moment. Re-register on a timer, as the Esc watcher does.
    SetTimer(None, 0, 30_000, None);
    let mut msg = MSG::default();
    while GetMessageW(&mut msg, None, 0, 0).as_bool() {
        if msg.message == WM_TIMER {
            if let Ok(fresh) = SetWindowsHookExW(WH_MOUSE_LL, Some(mouse_hook), None, 0) {
                let _ = UnhookWindowsHookEx(hook);
                hook = fresh;
            }
        }
    }
}

#[cfg(windows)]
unsafe extern "system" fn mouse_hook(
    code: i32,
    wparam: windows::Win32::Foundation::WPARAM,
    lparam: windows::Win32::Foundation::LPARAM,
) -> windows::Win32::Foundation::LRESULT {
    use windows::Win32::Foundation::LRESULT;
    use windows::Win32::UI::Input::KeyboardAndMouse::{
        GetAsyncKeyState, VK_CONTROL, VK_LCONTROL, VK_RCONTROL,
    };
    use windows::Win32::UI::WindowsAndMessaging::{
        CallNextHookEx, MSLLHOOKSTRUCT, WM_MBUTTONDOWN, WM_MBUTTONUP, WM_RBUTTONDOWN, WM_RBUTTONUP,
        WM_XBUTTONDOWN, WM_XBUTTONUP,
    };

    let call_next = || CallNextHookEx(None, code, wparam, lparam);
    if code < 0 || !MANUAL.load(Ordering::SeqCst) {
        return call_next();
    }
    let msg = wparam.0 as u32;
    let gesture = GESTURE.load(Ordering::SeqCst);
    let recording = RECORDING.load(Ordering::SeqCst);
    let mouse = &*(lparam.0 as *const MSLLHOOKSTRUCT);
    // Air Control, Eye Control and every automated action inject clicks with
    // Izuki's marker. Ignore only those; a physical click and another
    // accessibility tool's click remain usable.
    if izuki_injected(mouse.flags, mouse.dwExtraInfo) {
        return call_next();
    }
    let ctrl = || {
        (GetAsyncKeyState(VK_CONTROL.0 as i32) as u16 & 0x8000) != 0
            || (GetAsyncKeyState(VK_LCONTROL.0 as i32) as u16 & 0x8000) != 0
            || (GetAsyncKeyState(VK_RCONTROL.0 as i32) as u16 & 0x8000) != 0
    };

    // A release whose gesture changed under it (settings switched mid-click,
    // or Ctrl let go before the button) must still end the press it belongs
    // to. Otherwise RIGHT_DOWN stays set and the next click looks like this
    // click's release. The same goes for a plain right-button press starting
    // while an older press is unaccounted for.
    // (The right-button hold, gesture 5, ends its own press below.) A press
    // that already opened Quick Touch still gets its release, swallowed as it
    // would have been, so a recording never stays open.
    if msg == WM_RBUTTONUP && gesture != 1 && gesture != 5 && RIGHT_DOWN.swap(false, Ordering::SeqCst) {
        let _held = HOLD.lock();
        RIGHT_GEN.fetch_add(1, Ordering::SeqCst);
        let started = RIGHT_STARTED.swap(false, Ordering::SeqCst);
        *RIGHT_AT.lock() = None;
        if started {
            if let Some(app) = APP.get() {
                activate(app, "ctrl_right", "release");
            }
            return LRESULT(1);
        }
        return call_next();
    }
    if msg == WM_RBUTTONDOWN && !ctrl() && RIGHT_DOWN.swap(false, Ordering::SeqCst) {
        RIGHT_GEN.fetch_add(1, Ordering::SeqCst);
        RIGHT_STARTED.store(false, Ordering::SeqCst);
        *RIGHT_AT.lock() = None;
        return call_next();
    }

    // Ctrl + right-click. A plain right-click is always passed through.
    if gesture == 1 {
        if msg == WM_RBUTTONDOWN && ctrl() {
            let generation = RIGHT_GEN.fetch_add(1, Ordering::SeqCst) + 1;
            RIGHT_DOWN.store(true, Ordering::SeqCst);
            RIGHT_STARTED.store(false, Ordering::SeqCst);
            *RIGHT_AT.lock() = Some((generation, Instant::now(), (mouse.pt.x, mouse.pt.y)));
            if recording == 1 {
                std::thread::spawn(move || {
                    std::thread::sleep(std::time::Duration::from_millis(320));
                    let _held = HOLD.lock();
                    // The same press must still be down, at the same place: a
                    // later press must not inherit this timer, and a drag is
                    // never a hold.
                    let still = RIGHT_GEN.load(Ordering::SeqCst) == generation
                        && RIGHT_DOWN.load(Ordering::SeqCst)
                        && RIGHT_AT.lock().as_ref().is_some_and(|(g, _, (sx, sy))| {
                            if *g != generation {
                                return false;
                            }
                            let (nx, ny) = crate::capture::cursor_pos();
                            (nx - sx).abs() <= 8 && (ny - sy).abs() <= 8
                        });
                    if still
                        && MANUAL.load(Ordering::SeqCst)
                        && !RIGHT_STARTED.swap(true, Ordering::SeqCst)
                    {
                        if let Some(app) = APP.get() {
                            activate(app, "ctrl_right", "press");
                        }
                    }
                });
            }
            // Let the button-down through. The menu appears on release; only
            // the release that actually opened Quick Touch is swallowed.
            return call_next();
        }
        if msg == WM_RBUTTONUP && RIGHT_DOWN.swap(false, Ordering::SeqCst) {
            let _held = HOLD.lock();
            RIGHT_GEN.fetch_add(1, Ordering::SeqCst);
            let start = RIGHT_AT.lock().take();
            let deliberate = start.is_some_and(|(_, at, (sx, sy))| {
                let dx = (mouse.pt.x - sx).abs();
                let dy = (mouse.pt.y - sy).abs();
                at.elapsed().as_millis() <= 900 && dx <= 8 && dy <= 8
            });
            let started = RIGHT_STARTED.swap(false, Ordering::SeqCst);
            if started {
                if let Some(app) = APP.get() {
                    activate(app, "ctrl_right", "release");
                }
            } else if deliberate && recording != 1 {
                // A quick, deliberate Ctrl+right click: open in click mode.
                // In hold mode a release before the threshold is not a hold.
                // A Ctrl+right drag is not a request; its release passes.
                if let Some(app) = APP.get() {
                    activate(app, "ctrl_right", "press");
                }
            }
            return if started || (deliberate && recording != 1) {
                LRESULT(1)
            } else {
                call_next()
            };
        }
    }

    // Plain right-button hold. A normal short right-click still reaches the
    // application and opens its menu; only a 550 ms stationary hold is
    // captured. This is the one gesture that intentionally uses the right
    // button, so it is opt-in and off by default.
    if gesture == 5 {
        if msg == WM_RBUTTONDOWN {
            let generation = RIGHT_GEN.fetch_add(1, Ordering::SeqCst) + 1;
            RIGHT_DOWN.store(true, Ordering::SeqCst);
            RIGHT_STARTED.store(false, Ordering::SeqCst);
            *RIGHT_AT.lock() = Some((generation, Instant::now(), (mouse.pt.x, mouse.pt.y)));
            std::thread::spawn(move || {
                std::thread::sleep(std::time::Duration::from_millis(550));
                let _held = HOLD.lock();
                let still = RIGHT_GEN.load(Ordering::SeqCst) == generation
                    && RIGHT_AT.lock().as_ref().is_some_and(|(g, _, (x, y))| {
                        if *g != generation {
                            return false;
                        }
                        let (nx, ny) = crate::capture::cursor_pos();
                        (nx - x).abs() <= 8 && (ny - y).abs() <= 8
                    });
                if still
                    && RIGHT_DOWN.load(Ordering::SeqCst)
                    && MANUAL.load(Ordering::SeqCst)
                    && !RIGHT_STARTED.swap(true, Ordering::SeqCst)
                {
                    if let Some(app) = APP.get() {
                        activate(app, "right_hold", "press");
                    }
                }
            });
            return call_next();
        }
        if msg == WM_RBUTTONUP && RIGHT_DOWN.swap(false, Ordering::SeqCst) {
            let _held = HOLD.lock();
            RIGHT_GEN.fetch_add(1, Ordering::SeqCst);
            *RIGHT_AT.lock() = None;
            if RIGHT_STARTED.swap(false, Ordering::SeqCst) {
                if let Some(app) = APP.get() {
                    activate(app, "right_hold", "release");
                }
                return LRESULT(1);
            }
            return call_next();
        }
    }

    // Middle-button hold. It only observes: a short middle-click keeps its
    // normal paste/autoscroll behaviour, and a 320 ms hold opens the capsule.
    if gesture == 2 {
        if msg == WM_MBUTTONDOWN {
            let generation = MIDDLE_GEN.fetch_add(1, Ordering::SeqCst) + 1;
            MIDDLE_DOWN.store(true, Ordering::SeqCst);
            MIDDLE_STARTED.store(false, Ordering::SeqCst);
            std::thread::spawn(move || {
                std::thread::sleep(std::time::Duration::from_millis(320));
                let _held = HOLD.lock();
                if MIDDLE_GEN.load(Ordering::SeqCst) == generation
                    && MIDDLE_DOWN.load(Ordering::SeqCst)
                    && MANUAL.load(Ordering::SeqCst)
                    && !MIDDLE_STARTED.swap(true, Ordering::SeqCst)
                {
                    if let Some(app) = APP.get() {
                        activate(app, "middle_hold", "press");
                    }
                }
            });
            // Observe only: a short middle-click still pastes/autoscrolls.
            return call_next();
        }
        if msg == WM_MBUTTONUP && MIDDLE_DOWN.swap(false, Ordering::SeqCst) {
            let _held = HOLD.lock();
            MIDDLE_GEN.fetch_add(1, Ordering::SeqCst);
            if MIDDLE_STARTED.swap(false, Ordering::SeqCst) {
                if let Some(app) = APP.get() {
                    activate(app, "middle_hold", "release");
                }
            }
            return call_next();
        }
    }

    // Mouse side buttons. `mouseData` carries XBUTTON1/XBUTTON2 in its high
    // word. Swallow only the configured one: the other keeps browsing back
    // and forward exactly as before.
    if gesture == 3 || gesture == 4 {
        let want = if gesture == 3 { 1 } else { 2 };
        let button = side_button(mouse.mouseData);
        if matches!(msg, WM_XBUTTONDOWN | WM_XBUTTONUP) && button == want {
            if msg == WM_XBUTTONDOWN {
                SIDE_DOWN.store(true, Ordering::SeqCst);
                if let Some(app) = APP.get() {
                    activate(app, if want == 1 { "side1" } else { "side2" }, "press");
                }
            } else if SIDE_DOWN.swap(false, Ordering::SeqCst) {
                if let Some(app) = APP.get() {
                    activate(app, if want == 1 { "side1" } else { "side2" }, "release");
                }
            }
            return LRESULT(1);
        }
    }

    call_next()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[cfg(windows)]
    #[test]
    fn side_buttons_use_the_high_word() {
        assert_eq!(side_button(1 << 16), 1);
        assert_eq!(side_button(2 << 16), 2);
        assert_eq!(side_button(0), 0);
    }

    #[test]
    fn gestures_and_recording_are_stable_ids() {
        assert_eq!(gesture_code("ctrl_right"), 1);
        assert_eq!(gesture_code("middle_hold"), 2);
        assert_eq!(gesture_code("side1"), 3);
        assert_eq!(gesture_code("side2"), 4);
        assert_eq!(gesture_code("right_hold"), 5);
        assert_eq!(gesture_code("off"), 0);
        assert_eq!(gesture_code("nonsense"), 0);
        assert_eq!(recording_code("click"), 0);
        assert_eq!(recording_code("hold"), 1);
        assert_eq!(recording_code("continuous"), 2);
    }

    #[cfg(windows)]
    #[test]
    fn ignores_only_izukis_own_injected_clicks() {
        use windows::Win32::UI::WindowsAndMessaging::LLMHF_INJECTED;
        let injected = LLMHF_INJECTED;
        assert!(izuki_injected(injected, enigo::EVENT_MARKER as usize));
        assert!(
            !izuki_injected(injected, 0),
            "an assistive tool's click stays usable"
        );
        assert!(
            !izuki_injected(0, enigo::EVENT_MARKER as usize),
            "a physical click has no marker"
        );
    }

    #[test]
    fn manual_routes_are_quiet_only_in_hey_only() {
        assert!(manual_enabled_for("manual"));
        assert!(manual_enabled_for("manual_hey"));
        assert!(
            !manual_enabled_for("hey"),
            "Hey-only leaves pointer, keyboard and hand routes quiet"
        );
        assert!(
            manual_enabled_for("nonsense"),
            "an unreadable value must not disable every route"
        );
    }
}

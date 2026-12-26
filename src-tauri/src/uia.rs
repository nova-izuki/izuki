//! Magnetic hand.
//!
//! A mark drawn by hand is never pixel-exact, so before clicking we ask
//! Windows UI Automation what is actually under (and around) the point, then
//! move to the centre of the nearest interactive control. Chrome, Excel, the
//! Settings app and most games' launchers all expose this tree.
//!
//! Every call is time-boxed and failure is always survivable: if UIA is slow,
//! unavailable, or the app is a raw canvas, we just click the raw pixel.

use crate::model::Rect;

pub struct Snap {
    pub x: i32,
    pub y: i32,
    pub name: String,
    pub rect: Rect,
}

/// Controls worth snapping to, roughly in order of how much a user means them.
#[cfg(windows)]
fn interactive_score(ct: uiautomation::types::ControlType) -> Option<i32> {
    use uiautomation::types::ControlType as C;
    Some(match ct {
        C::Button => 100,
        C::Hyperlink => 95,
        C::MenuItem => 92,
        C::ListItem => 88,
        C::TabItem => 88,
        C::CheckBox => 86,
        C::RadioButton => 86,
        C::ComboBox => 84,
        C::Edit => 82,
        C::Slider => 70,
        C::SplitButton => 90,
        C::TreeItem => 78,
        C::DataItem => 74,
        C::Image => 40,
        C::Text => 20,
        _ => return None,
    })
}

#[cfg(windows)]
fn to_rect(r: &uiautomation::types::Rect) -> Rect {
    Rect {
        x: r.get_left(),
        y: r.get_top(),
        w: r.get_right() - r.get_left(),
        h: r.get_bottom() - r.get_top(),
    }
}

/// Find the best interactive control near (x, y).
///
/// `radius` is how far out we are willing to look; a mark is usually within a
/// few dozen pixels of what the user meant.
#[cfg(windows)]
pub fn snap_to_control(x: i32, y: i32, radius: i32) -> Option<Snap> {
    use uiautomation::types::Point;
    use uiautomation::UIAutomation;

    let automation = UIAutomation::new().or_else(|_| UIAutomation::new_direct()).ok()?;
    let hit = automation.element_from_point(Point::new(x, y)).ok()?;

    let walker = automation.create_tree_walker().ok();

    // Walk from the hit element up through its ancestors. The deepest
    // interactive node wins; a label inside a button should click the button.
    let mut best: Option<(i32, Snap)> = None;
    let mut current = hit;

    for depth in 0..6 {
        let bounds = current
            .get_bounding_rectangle()
            .ok()
            .map(|r| to_rect(&r))
            .unwrap_or_default();

        // Ignore absurd rects: a full-window "pane" is not what was meant.
        let sane = bounds.w > 4 && bounds.h > 4 && bounds.area() < 2_000_000;

        if sane && !current.is_offscreen().unwrap_or(false) {
            if let Ok(ct) = current.get_control_type() {
                if let Some(mut score) = interactive_score(ct) {
                    // Prefer controls we actually landed inside, and prefer
                    // shallower walks (closer to what the cursor touched).
                    if bounds.contains(x, y) {
                        score += 30;
                    }
                    score -= depth * 6;
                    if current.is_enabled().unwrap_or(true) {
                        score += 10;
                    }

                    let (cx, cy) = bounds.center();
                    let drift = (((cx - x).pow(2) + (cy - y).pow(2)) as f64).sqrt() as i32;
                    if drift <= radius.max(8) {
                        let name = current
                            .get_name()
                            .ok()
                            .filter(|n| !n.trim().is_empty())
                            .unwrap_or_else(|| format!("{ct:?}"));

                        if best.as_ref().map_or(true, |(b, _)| score > *b) {
                            best = Some((
                                score,
                                Snap {
                                    x: cx,
                                    y: cy,
                                    name,
                                    rect: bounds,
                                },
                            ));
                        }
                    }
                }
            }
        }

        let Some(w) = walker.as_ref() else { break };
        match w.get_parent(&current) {
            Ok(parent) => current = parent,
            Err(_) => break,
        }
    }

    best.map(|(_, s)| s)
}

#[cfg(not(windows))]
pub fn snap_to_control(_x: i32, _y: i32, _radius: i32) -> Option<Snap> {
    None
}

// ---------------------------------------------------------------------------
// Izuki's "hands": the real controls on screen, by number
// ---------------------------------------------------------------------------

/// One real, on-screen control the model can act on by id instead of
/// guessing pixel coordinates.
#[derive(Debug, Clone)]
pub struct Control {
    pub id: u32,
    pub kind: String,
    pub name: String,
    pub rect: Rect,
    /// In the app but not drawn until the mouse is over it — the ✕ on a
    /// browser tab or a notification, a row's "…" menu. Izuki hovers there
    /// first and gives it a moment to appear before clicking.
    pub hidden: bool,
    /// What's in it now, for text fields and drop-downs — the address in
    /// the browser's address bar, what's already typed in a search box. The
    /// model reads the app itself here instead of squinting at pixels.
    /// Never read from password fields.
    pub value: String,
    /// Where typing goes right now (the field with the keyboard focus).
    pub focused: bool,
    /// Further down the page (scrolled out of view). Acting on it has the
    /// app scroll it into view first — see [`scroll_into_view`].
    pub below: bool,
    /// The named part of the app it sits in ("Course menu", "Quiz",
    /// "Toolbar"), so a model can tell a sidebar link from a question.
    pub section: String,
    pub identity: Option<ControlIdentity>,
}

/// Runtime IDs distinguish duplicate names and unnamed radio buttons. The
/// window and clipped bounds keep an old plan tied to the surface it saw.
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct ControlIdentity {
    pub runtime_id: Vec<i32>,
    pub window: isize,
    pub rect: Rect,
    pub kind: String,
    pub name: String,
}

fn matches_identity(expected: &ControlIdentity, runtime_id: &[i32], kind: &str, name: &str) -> bool {
    !expected.runtime_id.is_empty() && expected.runtime_id == runtime_id && expected.kind == kind && expected.name == name
}

/// The step's own control, found at its spot, is there and greyed out (or its state can't be read). Not
/// found (a title bar an app draws itself shows no buttons) is not "disabled".
#[cfg(windows)]
pub fn grounded_disabled(identity: &ControlIdentity) -> bool {
    use uiautomation::{UIAutomation, types::Point};
    let Ok(a) = UIAutomation::new().or_else(|_| UIAutomation::new_direct()) else { return false };
    let Ok(walker) = a.get_control_view_walker() else { return false };
    let (x, y) = identity.rect.center();
    let mut current = a.element_from_point(Point::new(x, y)).ok();
    for _ in 0..8 {
        let Some(el) = current else { return false };
        let kind = el.get_control_type().map(|c| format!("{c:?}")).unwrap_or_default();
        if matches_identity(identity, &el.get_runtime_id().unwrap_or_default(), &kind, &el.get_name().unwrap_or_default()) {
            return !el.is_enabled().unwrap_or(false); // unreadable counts as greyed out, as grounded_element does
        }
        current = walker.get_parent(&el).ok();
    }
    false
}

#[cfg(not(windows))]
pub fn grounded_disabled(_identity: &ControlIdentity) -> bool {
    false
}

/// Resolve the same control again, never a neighbouring control with the same
/// label. Bound the relocation walk; failure asks the planner for a fresh look.
#[cfg(windows)]
fn grounded_element(identity: &ControlIdentity) -> anyhow::Result<(uiautomation::UIElement, i32, i32)> {
    use anyhow::anyhow;
    use uiautomation::{UIAutomation, types::Point};
    if identity.runtime_id.is_empty() || (target_window() != Some(identity.window) && taskbar_window() != Some(identity.window)) {
        return Err(anyhow!("target_changed: the target window or control identity changed; parse the screen again"));
    }
    let a = UIAutomation::new().or_else(|_| UIAutomation::new_direct())?;
    let walker = a.get_control_view_walker()?;
    let root = a.element_from_handle(identity.window.into())?;
    let is_target = |el: &uiautomation::UIElement| {
        matches_identity(identity, &el.get_runtime_id().unwrap_or_default(), &el.get_control_type().map(|c| format!("{c:?}")).unwrap_or_default(), &el.get_name().unwrap_or_default())
    };
    let at_point = |x, y| {
        let mut current = a.element_from_point(Point::new(x, y)).ok();
        for _ in 0..8 {
            let el = current?;
            if is_target(&el) { return Some(el); }
            current = walker.get_parent(&el).ok();
        }
        None
    };
    let (x, y) = identity.rect.center();
    // Every element in the window, in order, until `want` says stop (bounded:
    // a long web page — a lab guide, a PDF — has thousands).
    // `true` when the whole window was seen (or `want` stopped it on purpose),
    // `false` when the time or size limit cut it short.
    let walk = |ms: u64, nodes: usize, want: &mut dyn FnMut(&uiautomation::UIElement) -> bool| -> bool {
        let deadline = std::time::Instant::now() + std::time::Duration::from_millis(ms);
        let mut stack = vec![root.clone()];
        let mut visited = 0;
        while let Some(el) = stack.pop() {
            visited += 1;
            if visited > nodes || std::time::Instant::now() > deadline { return false; }
            if want(&el) { return true; }
            let mut child = walker.get_first_child(&el).ok();
            let mut children = Vec::new();
            while let Some(el) = child {
                if children.len() >= 400 || std::time::Instant::now() > deadline { return false; }
                child = walker.get_next_sibling(&el).ok();
                children.push(el);
            }
            stack.extend(children.into_iter().rev());
        }
        true
    };
    let mut found = at_point(x, y);
    if found.is_none() {
        walk(700, 4000, &mut |el| {
            if is_target(el) { found = Some(el.clone()); true } else { false }
        });
    }
    // The page drew it again (a web page re-renders, and the element gets a
    // new id): the same name and kind, and the ONLY one in the window, is the
    // same control. Two or more and it's a guess — then the planner looks again.
    if found.is_none() && identity.name.trim().len() >= 2 {
        let mut same: Vec<uiautomation::UIElement> = Vec::new();
        let complete = walk(1200, 8000, &mut |el| {
            let hit = el.get_name().unwrap_or_default() == identity.name && el.get_control_type().map(|c| format!("{c:?}")).unwrap_or_default() == identity.kind;
            if hit { same.push(el.clone()); }
            same.len() > 1
        });
        // Only when the whole window was seen (so there really is just one),
        // and it's still about where it was.
        let near = |e: &uiautomation::UIElement| {
            e.get_bounding_rectangle().ok().is_some_and(|r| {
                let (ax, ay) = to_rect(&r).center();
                let (bx, by) = identity.rect.center();
                (ax - bx).abs() <= 400 && (ay - by).abs() <= 400
            })
        };
        if complete && same.len() == 1 && near(&same[0]) {
            eprintln!("[uia] the control was redrawn; found it again by its name");
            found = same.pop();
        }
    }
    let el = found.ok_or_else(|| anyhow!("target_changed: the detected control is no longer present; parse the screen again"))?;
    // What's under the point must be THIS element (by its id now).
    let el_id = el.get_runtime_id().unwrap_or_default();
    let is_found = |e: &uiautomation::UIElement| !el_id.is_empty() && e.get_runtime_id().unwrap_or_default() == el_id;
    let under = |x, y| {
        let mut current = a.element_from_point(Point::new(x, y)).ok();
        for _ in 0..8 {
            let Some(e) = current else { return false };
            if is_found(&e) { return true; }
            current = walker.get_parent(&e).ok();
        }
        false
    };
    if !el.is_enabled().unwrap_or(false) { return Err(anyhow!("disabled: the detected control is disabled")); }
    if el.is_offscreen().unwrap_or(true) { return Err(anyhow!("target_changed: the detected control is not visible")); }
    let mut visible = to_rect(&el.get_bounding_rectangle()?).intersect(&to_rect(&root.get_bounding_rectangle()?));
    let mut parent = walker.get_parent(&el).ok();
    for _ in 0..30 {
        let Some(p) = parent else { break };
        if p.get_control_type().ok() == Some(uiautomation::types::ControlType::Document) {
            visible = visible.and_then(|r| p.get_bounding_rectangle().ok().and_then(|bounds| r.intersect(&to_rect(&bounds))));
        }
        parent = walker.get_parent(&p).ok();
    }
    let rect = visible.filter(|r| r.w > 2 && r.h > 2).ok_or_else(|| anyhow!("target_changed: control is clipped out of view"))?;
    let (cx, cy) = rect.center();
    if !under(cx, cy) {
        return Err(anyhow!("target_changed: another element covers the detected control; parse the screen again"));
    }
    Ok((el, cx, cy))
}

#[cfg(windows)]
pub fn grounded_point(identity: &ControlIdentity) -> anyhow::Result<(i32, i32)> {
    grounded_element(identity).map(|(_, x, y)| (x, y))
}

#[cfg(not(windows))]
pub fn grounded_point(_identity: &ControlIdentity) -> anyhow::Result<(i32, i32)> {
    Err(anyhow::anyhow!("target_changed: Windows controls are unavailable"))
}

#[cfg(windows)]
pub fn invoke_grounded(identity: &ControlIdentity) -> anyhow::Result<bool> {
    use uiautomation::patterns::{UIInvokePattern, UISelectionItemPattern, UITogglePattern};
    let (el, _, _) = grounded_element(identity)?;
    if let Ok(p) = el.get_pattern::<UIInvokePattern>() { p.invoke()?; return Ok(true); }
    if let Ok(p) = el.get_pattern::<UISelectionItemPattern>() { p.select()?; return Ok(true); }
    if let Ok(p) = el.get_pattern::<UITogglePattern>() { p.toggle()?; return Ok(true); }
    Ok(false)
}

#[cfg(not(windows))]
pub fn invoke_grounded(_identity: &ControlIdentity) -> anyhow::Result<bool> { Ok(false) }

/// A box Izuki fills directly through Windows: one line (a search box, a
/// name, an address — not a document, where filling it would replace the
/// whole text), takes text, isn't a password box, and isn't in a web
/// browser (the browser extension types inside the page; a page's own
/// scripts may not notice a box filled from outside).
#[cfg(windows)]
fn fills_directly(el: &uiautomation::UIElement) -> bool {
    use uiautomation::patterns::UIValuePattern;
    if el.is_password().unwrap_or(true) || !el.is_enabled().unwrap_or(false) {
        return false;
    }
    let kind = el.get_control_type().map(|c| format!("{c:?}")).unwrap_or_default();
    if !matches!(kind.as_str(), "Edit" | "ComboBox") {
        return false;
    }
    if !one_line_box(el) {
        return false;
    }
    let in_browser = el.get_process_id().map_or(true, |pid| {
        let n = process_name(pid as u32).to_lowercase();
        let n = n.rsplit(['\\', '/']).next().unwrap_or(&n).to_string();
        ["chrome", "msedge", "firefox", "brave", "opera", "vivaldi", "arc"].iter().any(|b| n.starts_with(b))
    });
    !in_browser && el.get_pattern::<UIValuePattern>().is_ok_and(|p| !p.is_readonly().unwrap_or(true))
}

/// One line, not a multi-line editor: a classic Windows box says so in its
/// own style (ES_MULTILINE); any other is judged by its height.
#[cfg(windows)]
fn one_line_box(el: &uiautomation::UIElement) -> bool {
    use windows::Win32::Foundation::HWND;
    use windows::Win32::UI::WindowsAndMessaging::{GetWindowLongW, GWL_STYLE};
    const ES_MULTILINE: u32 = 0x0004;
    if let Ok(h) = el.get_native_window_handle() {
        let raw: isize = h.into();
        if raw != 0 {
            let class = el.get_classname().unwrap_or_default().to_lowercase();
            if class == "edit" || class.starts_with("richedit") {
                let style = unsafe { GetWindowLongW(HWND(raw as *mut core::ffi::c_void), GWL_STYLE) } as u32;
                return style & ES_MULTILINE == 0;
            }
        }
    }
    el.get_bounding_rectangle().is_ok_and(|r| {
        let h = r.get_bottom() - r.get_top();
        h > 0 && h <= 64
    })
}

/// Fill one box with `text` through Windows and read it back. It gets the
/// keyboard focus first, so an Enter after it lands in it. Once the text
/// was set, an error never means "type it again" (it may be in already).
#[cfg(windows)]
fn fill(el: &uiautomation::UIElement, text: &str) -> anyhow::Result<bool> {
    fill_with(el, text, true)
}

/// `fill`, `focus` saying whether the box must take the keyboard focus
/// first (always, for real; a test window can't take it from you).
#[cfg(windows)]
fn fill_with(el: &uiautomation::UIElement, text: &str, focus: bool) -> anyhow::Result<bool> {
    use uiautomation::patterns::UIValuePattern;
    let Ok(p) = el.get_pattern::<UIValuePattern>() else { return Ok(false) };
    // Setting replaces what's there. Only into an empty box, or when the
    // new text is the whole of it (it starts with what's there) — a box
    // with other text gets clicked and typed into, which adds to it.
    // (What's there can't be read: nothing done yet — the usual way.)
    let Ok(now) = p.get_value() else { return Ok(false) };
    if !now.is_empty() && !text.starts_with(&now) {
        return Ok(false);
    }
    // The cursor in the box first (an Enter after it must land there);
    // if it won't take it, nothing was done yet — the usual way then.
    if focus && (el.set_focus().is_err() || !el.has_keyboard_focus().unwrap_or(false)) {
        return Ok(false);
    }
    p.set_value(text).map_err(|e| {
        anyhow::anyhow!("{}filling the box directly may have worked ({e}) — take a fresh look before typing it again", crate::ext::UNCONFIRMED)
    })?;
    match p.get_value() {
        Ok(shown) if shown == text => Ok(true),
        Ok(shown) => Err(anyhow::anyhow!(
            "typed_mismatch: the box shows \"{shown}\" instead of \"{text}\" — do not report this as typed; take another look and try the field again"
        )),
        Err(e) => Err(anyhow::anyhow!(
            "{}the box was filled but couldn't be read back ({e}) — take a fresh look before typing it again",
            crate::ext::UNCONFIRMED
        )),
    }
}

/// Fill the one-line box under (x, y) with `text` through Windows — no keys
/// pressed, the mouse stays put. Ok(false): not a box Izuki fills directly
/// (it's then clicked and typed into as usual).
#[cfg(windows)]
pub fn fill_at(x: i32, y: i32, text: &str) -> anyhow::Result<bool> {
    use uiautomation::types::Point;
    use uiautomation::UIAutomation;
    if covered_at(x, y).is_some() {
        return Ok(false);
    }
    let Ok(a) = UIAutomation::new().or_else(|_| UIAutomation::new_direct()) else { return Ok(false) };
    let walker = a.get_control_view_walker().ok();
    let mut current = a.element_from_point(Point::new(x, y)).ok();
    for _ in 0..3 {
        let Some(el) = current else { break };
        if fills_directly(&el) {
            return fill(&el, text);
        }
        current = walker.as_ref().and_then(|w| w.get_parent(&el).ok());
    }
    Ok(false)
}

#[cfg(not(windows))]
pub fn fill_at(_x: i32, _y: i32, _text: &str) -> anyhow::Result<bool> {
    Ok(false)
}

/// `fill_at` for a numbered box from the screen list.
#[cfg(windows)]
pub fn fill_grounded(identity: &ControlIdentity, text: &str) -> anyhow::Result<bool> {
    let (el, _, _) = grounded_element(identity)?;
    if !fills_directly(&el) {
        return Ok(false);
    }
    fill(&el, text)
}

#[cfg(not(windows))]
pub fn fill_grounded(_identity: &ControlIdentity, _text: &str) -> anyhow::Result<bool> {
    Ok(false)
}

/// Scroll the pane under (x, y) through Windows (its scroll pattern) —
/// no wheel, the mouse stays put. `amount` in wheel notches (three lines
/// each; down/right when positive). Ok(false) when nothing there scrolls
/// that way or it didn't move — then the wheel does it (a scroll that
/// didn't happen is safe to do again).
#[cfg(windows)]
pub fn scroll_direct(x: i32, y: i32, amount: i32, horizontal: bool) -> anyhow::Result<bool> {
    use uiautomation::patterns::UIScrollPattern;
    use uiautomation::types::{Point, ScrollAmount};
    use uiautomation::UIAutomation;
    if amount == 0 || covered_at(x, y).is_some() {
        return Ok(false);
    }
    let Ok(a) = UIAutomation::new().or_else(|_| UIAutomation::new_direct()) else { return Ok(false) };
    let walker = a.get_control_view_walker().ok();
    let mut current = a.element_from_point(Point::new(x, y)).ok();
    for _ in 0..8 {
        let Some(el) = current else { break };
        if let Ok(p) = el.get_pattern::<UIScrollPattern>() {
            let can = if horizontal { p.is_horizontally_scrollable() } else { p.is_vertically_scrollable() };
            if can.unwrap_or(false) {
                let at = |p: &UIScrollPattern| if horizontal { p.get_horizontal_scroll_percent() } else { p.get_vertical_scroll_percent() };
                let before = at(&p).ok();
                let step = if amount < 0 { ScrollAmount::SmallDecrement } else { ScrollAmount::SmallIncrement };
                let mut ran = 0;
                for _ in 0..(amount.unsigned_abs() * 3).clamp(1, 45) {
                    let r = if horizontal { p.scroll(step, ScrollAmount::NoAmount) } else { p.scroll(ScrollAmount::NoAmount, step) };
                    if r.is_err() {
                        break;
                    }
                    ran += 1;
                }
                let after = at(&p).ok();
                return Ok(scrolled(ran, before, after));
            }
        }
        current = walker.as_ref().and_then(|w| w.get_parent(&el).ok());
    }
    Ok(false)
}

/// Did a direct scroll happen? Nothing ran: no. It ran and the position
/// moved: yes. It ran but the position couldn't be read: counted as done —
/// scrolling again with the wheel could scroll twice.
pub fn scrolled(ran: u32, before: Option<f64>, after: Option<f64>) -> bool {
    match (ran, before, after) {
        (0, _, _) => false,
        (_, Some(b), Some(a)) => (a - b).abs() > 0.001,
        _ => true,
    }
}

#[cfg(not(windows))]
pub fn scroll_direct(_x: i32, _y: i32, _amount: i32, _horizontal: bool) -> anyhow::Result<bool> {
    Ok(false)
}

/// Control kinds where pressing through Windows is exactly a click: buttons,
/// links, menu items, tabs, tick boxes and option buttons. Not list or tree
/// items (pressing opens them; a click only picks them), nor anything drawn
/// by the app itself.
pub fn presses_like_a_click(kind: &str) -> bool {
    matches!(kind, "Button" | "Hyperlink" | "MenuItem" | "SplitButton" | "TabItem" | "CheckBox" | "RadioButton")
}

/// What a numbered text box holds now (None: it has no readable value).
#[cfg(windows)]
pub fn grounded_value(identity: &ControlIdentity) -> Option<String> {
    use uiautomation::patterns::UIValuePattern;
    let (el, _, _) = grounded_element(identity).ok()?;
    el.get_pattern::<UIValuePattern>().ok()?.get_value().ok()
}

#[cfg(not(windows))]
pub fn grounded_value(_identity: &ControlIdentity) -> Option<String> {
    None
}

/// Type into a text box without the mouse: give it the keyboard focus and
/// set its text through Windows (the box's Value pattern). `false` when the
/// box won't take it that way — then the caller clicks and types as usual.
/// Never for password boxes.
#[cfg(windows)]
pub fn set_text_grounded(identity: &ControlIdentity, text: &str) -> anyhow::Result<bool> {
    use uiautomation::patterns::UIValuePattern;
    let (el, _, _) = grounded_element(identity)?;
    if el.is_password().unwrap_or(true) || !el.is_enabled().unwrap_or(false) {
        return Ok(false);
    }
    let Ok(p) = el.get_pattern::<UIValuePattern>() else { return Ok(false) };
    if p.is_readonly().unwrap_or(true) {
        return Ok(false);
    }
    // Focus would pull a window Izuki works in from behind to the front.
    if working_behind().is_none() {
        let _ = el.set_focus();
    }
    p.set_value(text)?;
    Ok(true)
}

#[cfg(not(windows))]
pub fn set_text_grounded(_identity: &ControlIdentity, _text: &str) -> anyhow::Result<bool> { Ok(false) }

/// The window the user is actually working in. Normally the foreground
/// window — but clicking Izuki's own chat bubble or panel makes *that*
/// foreground, so Izuki's windows (and invisible, minimised, tool and
/// cloaked UWP windows) are skipped, walking down the z-order to the first
/// real app window under them.
#[cfg(windows)]
pub fn target_window() -> Option<isize> {
    held_window().or_else(natural_target_window)
}

// ---------------------------------------------------------------------------
// Working behind you: while a task runs, Izuki holds on to the window it is
// working in. Switch to another app and it carries on in that window through
// Windows itself (no mouse, no keyboard), seeing it as if it were in front.
// ---------------------------------------------------------------------------

/// The held window and its app's process id: a handle Windows hands to a
/// new window after the first closed belongs to another app, and isn't held.
static HELD: parking_lot::Mutex<Option<(isize, u32)>> = parking_lot::Mutex::new(None);
/// The held window Izuki brought back from the taskbar (to put back there when it lets go).
static TUCKED: parking_lot::Mutex<Option<isize>> = parking_lot::Mutex::new(None);
/// Tests that hold a window take this first: one at a time, so none finds
/// nothing held and looks at the real window in front.
#[cfg(test)]
pub static HOLD_TEST: parking_lot::Mutex<()> = parking_lot::Mutex::new(());

/// Hold this window for the task (None lets go). A window Izuki brought back
/// from the taskbar goes back there, the way the person left it.
pub fn hold_window(hwnd: Option<isize>) {
    let before = std::mem::replace(&mut *HELD.lock(), hwnd.map(|h| (h, window_pid(h)))).map(|(h, _)| h);
    CAME_FROM.lock().clear();
    *LAUNCH.lock() = None;
    *KNOWN.lock() = hwnd.map(|_| top_windows());
    let tucked = TUCKED.lock().take();
    #[cfg(windows)]
    if let Some(t) = tucked.filter(|&t| Some(t) != hwnd && Some(t) == before) {
        use windows::Win32::UI::WindowsAndMessaging::{IsIconic, IsWindow, ShowWindow, SW_SHOWMINNOACTIVE};
        let h = windows::Win32::Foundation::HWND(t as *mut core::ffi::c_void);
        unsafe {
            if IsWindow(Some(h)).as_bool() && !IsIconic(h).as_bool() {
                let _ = ShowWindow(h, SW_SHOWMINNOACTIVE);
            }
        }
    }
    #[cfg(not(windows))]
    let _ = (before, tucked);
}

/// The window in front right now, Izuki's own included (0: none).
#[cfg(windows)]
pub fn front_window() -> isize {
    unsafe { windows::Win32::UI::WindowsAndMessaging::GetForegroundWindow().0 as isize }
}

#[cfg(not(windows))]
pub fn front_window() -> isize {
    0
}

/// The held window, while it still exists. Minimised, it draws nothing, so
/// Izuki quietly brings it back behind every other window (no focus taken)
/// and keeps working; minimised a second time, the person means it: let go.
#[cfg(windows)]
pub fn held_window() -> Option<isize> {
    use windows::Win32::Foundation::HWND;
    use windows::Win32::UI::WindowsAndMessaging::{
        IsIconic, IsWindow, IsWindowVisible, SetWindowPos, ShowWindow, HWND_BOTTOM, SWP_NOACTIVATE, SWP_NOMOVE, SWP_NOSIZE, SW_SHOWNOACTIVATE,
    };
    let (raw, pid) = (*HELD.lock())?;
    let h = HWND(raw as *mut core::ffi::c_void);
    if !unsafe { IsWindow(Some(h)).as_bool() && IsWindowVisible(h).as_bool() } || !same_app(pid, window_pid(raw)) {
        return None;
    }
    if unsafe { IsIconic(h).as_bool() } {
        let mut tucked = TUCKED.lock();
        if *tucked == Some(raw) {
            return None;
        }
        // shortcut: a window that was maximised comes back at its normal size; keep its placement if that matters.
        unsafe {
            let _ = ShowWindow(h, SW_SHOWNOACTIVATE);
            let _ = SetWindowPos(h, Some(HWND_BOTTOM), 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE);
        }
        if unsafe { IsIconic(h).as_bool() } {
            return None;
        }
        *tucked = Some(raw);
    }
    Some(raw)
}

#[cfg(not(windows))]
pub fn held_window() -> Option<isize> {
    HELD.lock().filter(|&h| h != UNBOUND).map(|(h, _)| h)
}

/// The process that owns a window (0: none, or it's gone).
#[cfg(windows)]
fn window_pid(raw: isize) -> u32 {
    use windows::Win32::UI::WindowsAndMessaging::GetWindowThreadProcessId;
    let mut pid = 0u32;
    unsafe { GetWindowThreadProcessId(windows::Win32::Foundation::HWND(raw as *mut core::ffi::c_void), Some(&mut pid)) };
    pid
}

#[cfg(not(windows))]
fn window_pid(_raw: isize) -> u32 {
    0
}

/// Still the window of the app Izuki started holding.
#[cfg_attr(not(windows), allow(dead_code))]
fn same_app(held_pid: u32, now_pid: u32) -> bool {
    held_pid == now_pid && (now_pid != 0 || cfg!(not(windows)))
}

/// Why a Background step didn't act: the held window is gone (a hard stop,
/// never worked around in another window).
pub const TARGET_LOST: &str = "target_lost: the window I was working in closed, was minimised again or now belongs to another app, so I stopped instead of acting in a different window. Open it again and ask me once more.";

/// Why a Background or Automatic step after opening an app didn't act.
pub const LAUNCH_UNBOUND: &str = "target_lost: I opened the app, but couldn't be sure which window is the one I opened (it may have been open already, or something else came to the front), so I stopped instead of acting in the wrong window. Bring it to the front and ask me again.";

/// Held after an app was opened whose window couldn't be told apart: no
/// window, so every Background or Automatic step stops (never the old one).
const UNBOUND: (isize, u32) = (0, 0);

/// The window a Background or Automatic step may act in. Once Izuki holds a
/// window, only that same window of the same app; never the one in front
/// instead. Nothing held yet: the window in front now (the task's first look).
pub fn background_target() -> anyhow::Result<isize> {
    if *HELD.lock() == Some(UNBOUND) {
        return Err(anyhow::anyhow!("{LAUNCH_UNBOUND}"));
    }
    let holding = HELD.lock().is_some();
    background_pick(holding, held_window(), natural_target_window)
}

/// Is a held window lost (held, but no longer valid)?
pub fn held_lost() -> bool {
    // (The lock is let go first: held_window takes it again.)
    let holding = HELD.lock().is_some();
    holding && held_window().is_none()
}

fn background_pick(holding: bool, held: Option<isize>, front: impl FnOnce() -> Option<isize>) -> anyhow::Result<isize> {
    match (holding, held) {
        (true, Some(w)) => Ok(w),
        (true, None) => Err(anyhow::anyhow!("{TARGET_LOST}")),
        (false, _) => front().ok_or_else(|| anyhow::anyhow!("needs_front: there's no window to work in without the mouse")),
    }
}

/// The window the person is using right now, if it isn't the one Izuki is
/// working in: then Izuki works behind them.
pub fn working_behind() -> Option<isize> {
    let held = held_window()?;
    let front = natural_target_window()?;
    (front != held).then_some(held)
}

/// The windows Izuki held before following a new one (a dialog it opened):
/// when that one closes, the window it came from is held again.
static CAME_FROM: parking_lot::Mutex<Vec<(isize, u32)>> = parking_lot::Mutex::new(Vec::new());
/// Every top-level window at the last look: one in front that isn't in it
/// was opened since, by Izuki's own steps if the person didn't touch anything.
static KNOWN: parking_lot::Mutex<Option<std::collections::HashSet<isize>>> = parking_lot::Mutex::new(None);

/// Is window `w` owned (directly, or through its owner's owner) by `by`?
#[cfg(windows)]
fn owned_by(w: isize, by: isize) -> bool {
    use windows::Win32::Foundation::HWND;
    use windows::Win32::UI::WindowsAndMessaging::{GetWindow, GW_OWNER};
    let mut h = HWND(w as *mut core::ffi::c_void);
    for _ in 0..8 {
        match unsafe { GetWindow(h, GW_OWNER) } {
            Ok(o) if !o.0.is_null() => {
                if o.0 as isize == by {
                    return true;
                }
                h = o;
            }
            _ => return false,
        }
    }
    false
}

#[cfg(not(windows))]
fn owned_by(_w: isize, _by: isize) -> bool {
    false
}

/// Every top-level window there is right now.
#[cfg(windows)]
fn top_windows() -> std::collections::HashSet<isize> {
    use windows::Win32::Foundation::{HWND, LPARAM};
    use windows::Win32::UI::WindowsAndMessaging::EnumWindows;
    use windows_core::BOOL;
    unsafe extern "system" fn each(h: HWND, l: LPARAM) -> BOOL {
        let set = &mut *(l.0 as *mut std::collections::HashSet<isize>);
        set.insert(h.0 as isize);
        BOOL(1)
    }
    let mut set = std::collections::HashSet::new();
    unsafe {
        let _ = EnumWindows(Some(each), LPARAM(&mut set as *mut _ as isize));
    }
    set
}

#[cfg(not(windows))]
fn top_windows() -> std::collections::HashSet<isize> {
    Default::default()
}

/// What the hold does after a look.
#[derive(Debug, PartialEq)]
enum Follow {
    Keep,
    /// Take this window (the first look of a task).
    Take(isize),
    /// A window Izuki's own step opened: hold it, and remember where it came from.
    Into(isize),
    /// The held window is gone: back to the window it came from.
    Back,
}

/// Background and Automatic (`strict`) follow only a window Izuki's own step
/// caused (`caused`: new since the last look and owned by the held window,
/// like the dialog its button opened), while the person touched nothing. Any
/// other window in front (the person's own, a notification, another window
/// of the same app like a second browser window) never is. A lost hold goes
/// back only to the window it came from, when that's still there; otherwise
/// it stays lost and Background or Automatic steps stop (TARGET_LOST), in
/// every mode. In front of you (Focus), a window change you didn't make is
/// still followed: Izuki switched apps where you could see it.
fn follow_pick(strict: bool, held: Option<isize>, lost: bool, front: Option<isize>, person_moved: bool, caused: bool, back_ok: bool) -> Follow {
    match (held, front) {
        (None, Some(f)) => Follow::Take(f),
        (None, None) => Follow::Keep,
        // Lost: back where it came from, or stay lost (never the window in front).
        (Some(_), _) if lost => if back_ok { Follow::Back } else { Follow::Keep },
        (Some(h), Some(f)) if h != f && !person_moved && (caused || !strict) => Follow::Into(f),
        _ => Follow::Keep,
    }
}

/// The apps (process ids) that had a window when Izuki started opening an
/// app in Background or Automatic; None when no opening is waiting.
static LAUNCH: parking_lot::Mutex<Option<std::collections::HashSet<u32>>> = parking_lot::Mutex::new(None);

/// An app is being opened by Izuki's own step: remember what's open now.
pub fn launching() {
    if !(crate::automation::background_mode() || crate::automation::auto_mode()) {
        return;
    }
    let now = top_windows();
    *LAUNCH.lock() = Some(now.iter().map(|&w| window_pid(w)).collect());
    *KNOWN.lock() = Some(now);
}

/// The window an app Izuki just opened shows: new since the opening, from
/// an app that had no window before it, with nothing touched meanwhile. An
/// app that was already open, the person's window, a notification: None.
fn launched_window(known: &std::collections::HashSet<isize>, apps_before: &std::collections::HashSet<u32>, front: Option<(isize, u32)>, person_moved: bool) -> Option<(isize, u32)> {
    front.filter(|&(w, pid)| !person_moved && pid != 0 && !known.contains(&w) && !apps_before.contains(&pid))
}

/// After an opening: hold the opened app's window, or nothing at all.
fn settle_launch(found: Option<(isize, u32)>) {
    let mut held = HELD.lock();
    match found {
        Some(w) => {
            if let Some(h) = held.filter(|&h| h != UNBOUND) {
                CAME_FROM.lock().push(h);
            }
            *held = Some(w);
        }
        None => {
            // Nothing to go back to either: an older window is not the opened app.
            CAME_FROM.lock().clear();
            *held = Some(UNBOUND);
        }
    }
}

/// Why a held window counts as lost (see [`held_lost`]).
pub fn lost_reason() -> &'static str {
    if *HELD.lock() == Some(UNBOUND) { LAUNCH_UNBOUND } else { TARGET_LOST }
}

/// Keep holding the window, or follow one Izuki's own step opened (see [`follow_pick`]).
pub fn follow_or_hold(person_moved: bool) {
    let front = natural_target_window();
    let now = top_windows();
    // An app Izuki opened: its own new window, or stop (never the old window, never any in front).
    if let Some(apps_before) = LAUNCH.lock().take() {
        let known = KNOWN.lock().replace(now).unwrap_or_default();
        settle_launch(launched_window(&known, &apps_before, front.map(|f| (f, window_pid(f))), person_moved));
        return;
    }
    let lost = held_lost();
    let known = KNOWN.lock().replace(now.clone());
    let current_held = HELD.lock().map(|(h, _)| h);
    // Caused by Izuki's own step: a window that wasn't there at the last look
    // AND is owned by the held window (its dialog or pop-up). A window that
    // merely appeared (a notification, another app) proves nothing.
    let caused = match (&known, front, current_held) {
        (Some(k), Some(f), Some(h)) => !k.contains(&f) && owned_by(f, h),
        _ => false,
    };
    let back = CAME_FROM.lock().last().copied().filter(|&(w, pid)| now.contains(&w) && same_app(pid, window_pid(w)));
    let strict = crate::automation::background_mode() || crate::automation::auto_mode();
    match follow_pick(strict, current_held, lost, front, person_moved, caused, back.is_some()) {
        Follow::Keep => {}
        Follow::Take(f) => *HELD.lock() = Some((f, window_pid(f))),
        Follow::Into(f) => {
            if let Some(h) = *HELD.lock() {
                CAME_FROM.lock().push(h);
            }
            *HELD.lock() = Some((f, window_pid(f)));
        }
        Follow::Back => {
            CAME_FROM.lock().pop();
            *HELD.lock() = back;
        }
    }
}

/// Bring the held window back in front (only once the person has paused).
#[cfg(windows)]
pub fn front_held_window() {
    use windows::Win32::Foundation::HWND;
    use windows::Win32::UI::WindowsAndMessaging::SetForegroundWindow;
    if let Some(raw) = held_window() {
        unsafe {
            let _ = SetForegroundWindow(HWND(raw as *mut core::ffi::c_void));
        }
    }
}

#[cfg(not(windows))]
pub fn front_held_window() {}

/// What Izuki does in a window behind you.
pub enum Behind<'a> {
    Press { name: Option<&'a str>, identity: Option<&'a ControlIdentity>, x: i32, y: i32 },
    Type { name: Option<&'a str>, identity: Option<&'a ControlIdentity>, x: i32, y: i32, text: &'a str },
    Scroll { x: i32, y: i32, amount: i32, horizontal: bool },
}

/// A fingerprint of what window `root` shows (its title, its controls' kinds
/// and names, read for at most ~300 ms) and how many windows its app (`pid`)
/// has open, so a dialog it opened counts. None once the window is gone.
#[cfg(windows)]
fn window_print(a: &uiautomation::UIAutomation, walker: &uiautomation::UITreeWalker, root: &uiautomation::UIElement, pid: u32) -> Option<u64> {
    use std::hash::{Hash, Hasher};
    let mut h = std::collections::hash_map::DefaultHasher::new();
    root.get_name().ok()?.hash(&mut h);
    let deadline = std::time::Instant::now() + std::time::Duration::from_millis(300);
    let mut stack = vec![root.clone()];
    let mut seen = 0;
    while let Some(el) = stack.pop() {
        seen += 1;
        if seen > 1500 || std::time::Instant::now() > deadline {
            break;
        }
        el.get_control_type().map(|c| format!("{c:?}")).unwrap_or_default().hash(&mut h);
        el.get_name().unwrap_or_default().hash(&mut h);
        let mut child = walker.get_first_child(&el).ok();
        while let Some(c) = child {
            child = walker.get_next_sibling(&c).ok();
            stack.push(c);
        }
    }
    let mut windows = 0;
    let mut top = a.get_root_element().ok().and_then(|desk| walker.get_first_child(&desk).ok());
    while let Some(w) = top {
        windows += usize::from(w.get_process_id().is_ok_and(|p| p == pid));
        top = walker.get_next_sibling(&w).ok();
    }
    windows.hash(&mut h);
    Some(h.finish())
}

/// The one control a name means, from every control found with that name
/// (and whether each sits at the planned spot). Two of them is a guess (a
/// decoy "Send" in a sidebar): only the one at the spot counts, else none. So
/// does a search cut short, which may have missed a second one.
#[cfg_attr(not(windows), allow(dead_code))]
fn pick_named<T>(mut hits: Vec<(T, bool)>, complete: bool) -> Option<T> {
    if complete && hits.len() == 1 {
        return hits.pop().map(|(t, _)| t);
    }
    let mut here: Vec<T> = hits.into_iter().filter(|(_, at)| *at).map(|(t, _)| t).collect();
    if here.len() == 1 { here.pop() } else { None }
}

/// How a background press was made (each proves something different).
#[derive(Clone, Copy, Debug, PartialEq)]
enum Pressed {
    Invoke,
    Toggle,
    Select,
    Expand,
    Legacy,
}

/// The pattern a press goes through, first that the control offers. A switch
/// is flipped through its own Toggle even when it also offers Invoke, so its
/// state can show the press worked (through Invoke nothing could).
const PRESS_ORDER: [Pressed; 5] = [Pressed::Toggle, Pressed::Invoke, Pressed::Select, Pressed::Expand, Pressed::Legacy];

/// The press shows it worked on the control itself, read through the same
/// pattern before and after: a switch moved to another state, an option now
/// chosen, a list opened when it was shut (or shut when it was open). A state
/// that couldn't be read either time confirms nothing. A button or default
/// action has nothing of its own to show, so it's never confirmed here.
#[cfg_attr(not(windows), allow(dead_code))]
fn press_confirmed(how: Pressed, before: Option<&str>, after: Option<&str>) -> bool {
    match (how, before, after) {
        (Pressed::Toggle, Some(b), Some(a)) => a != b,
        // Chosen only by this press: it read "not chosen" before.
        (Pressed::Select, Some("false"), Some("true")) => true,
        (Pressed::Expand, Some(b), Some(a)) => a == if b == "Expanded" { "Collapsed" } else { "Expanded" },
        _ => false,
    }
}

#[cfg_attr(not(windows), allow(dead_code))]
fn press_unconfirmed(label: &str, something_changed: bool) -> String {
    if something_changed {
        format!("pressed \"{label}\" in the background and the window changed, but nothing shows it was this press — take a fresh look to check before going on")
    } else {
        format!("pressed \"{label}\" in the background, but nothing in the app changed, so it may not have worked — take a fresh look before trying it again")
    }
}

/// Said done only once the scroll position moved and every step went
/// through; moved but a later step failed is part way, not done.
#[cfg_attr(not(windows), allow(dead_code))]
fn scroll_outcome(before: Option<f64>, after: Option<f64>, failed: Option<String>) -> Result<&'static str, String> {
    let moved = matches!((before, after), (Some(b), Some(a)) if (a - b).abs() > f64::EPSILON);
    match (moved, failed) {
        (true, None) => Ok("scrolled in the background, and it moved"),
        (true, Some(e)) => Err(format!("scrolled part of the way in the background, then a step failed ({e}) — take a fresh look")),
        (false, Some(e)) => Err(format!("scrolling in the background didn't go through ({e}) — take a fresh look")),
        (false, None) if before.is_none() || after.is_none() => Err("scrolled in the background, but its position couldn't be read — take a fresh look".into()),
        (false, None) => Err("scrolled in the background, but it didn't move (it may be at the end) — take a fresh look".into()),
    }
}

/// A box set to `text` shows exactly that.
#[cfg_attr(not(windows), allow(dead_code))]
fn shows_exactly(shown: &str, text: &str) -> bool {
    shown == text
}

/// Do it in window `win` without the mouse or keyboard. Ok(None) when it
/// can't be done that way (the step needs the real mouse or keys).
#[cfg(windows)]
pub fn act_behind(win: isize, what: Behind) -> anyhow::Result<Option<String>> {
    use uiautomation::patterns::{
        UIExpandCollapsePattern, UIInvokePattern, UILegacyIAccessiblePattern, UIScrollPattern, UISelectionItemPattern,
        UITogglePattern, UIValuePattern,
    };
    use uiautomation::types::ScrollAmount;
    use uiautomation::UIAutomation;
    let a = UIAutomation::new().or_else(|_| UIAutomation::new_direct())?;
    let walker = a.get_control_view_walker()?;
    let root = a.element_from_handle(win.into())?;
    // Find a control in the window by its identity, its name, or where it is
    // (hit-testing the screen would find your window on top, so walk the tree).
    let find = |identity: Option<&ControlIdentity>, name: Option<&str>, x: i32, y: i32, want: &dyn Fn(&uiautomation::UIElement) -> bool| {
        let deadline = std::time::Instant::now() + std::time::Duration::from_millis(400);
        let mut best: Option<(i64, uiautomation::UIElement)> = None;
        let at_spot = |el: &uiautomation::UIElement| {
            el.get_bounding_rectangle().is_ok_and(|r| {
                let r = to_rect(&r);
                r.w > 0 && r.h > 0 && x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h
            })
        };
        let mut named = Vec::new();
        let mut complete = true;
        let mut stack = vec![root.clone()];
        let mut seen = 0;
        while let Some(el) = stack.pop() {
            seen += 1;
            if seen > 2500 || std::time::Instant::now() > deadline {
                complete = false;
                break;
            }
            let kind = el.get_control_type().map(|c| format!("{c:?}")).unwrap_or_default();
            let label = el.get_name().unwrap_or_default();
            if let Some(id) = identity {
                if matches_identity(id, &el.get_runtime_id().unwrap_or_default(), &kind, &label) {
                    return Some(el);
                }
            } else if let Some(n) = name.filter(|n| n.trim().chars().count() >= 2) {
                if same_name(&label, n) && want(&el) {
                    let here = at_spot(&el);
                    named.push((el.clone(), here));
                }
            } else if let Ok(r) = el.get_bounding_rectangle() {
                let r = to_rect(&r);
                if r.w > 0 && r.h > 0 && x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h && want(&el) {
                    let area = r.w as i64 * r.h as i64;
                    if best.as_ref().is_none_or(|(b, _)| area < *b) {
                        best = Some((area, el.clone()));
                    }
                }
            }
            let mut child = walker.get_first_child(&el).ok();
            while let Some(c) = child {
                child = walker.get_next_sibling(&c).ok();
                stack.push(c);
            }
        }
        if identity.is_none() && name.is_some_and(|n| n.trim().chars().count() >= 2) {
            return pick_named(named, complete);
        }
        best.map(|(_, e)| e)
    };
    let pressable = |el: &uiautomation::UIElement| {
        el.get_pattern::<UIInvokePattern>().is_ok()
            || el.get_pattern::<UITogglePattern>().is_ok()
            || el.get_pattern::<UISelectionItemPattern>().is_ok()
            || el.get_pattern::<UIExpandCollapsePattern>().is_ok()
    };
    match what {
        Behind::Press { name, identity, x, y } => {
            let Some(el) = find(identity, name, x, y, &pressable) else { return Ok(None) };
            if !el.is_enabled().unwrap_or(false) {
                return Err(anyhow::anyhow!("disabled: \"{}\" is greyed out, so clicking it does nothing yet", el.get_name().unwrap_or_default()));
            }
            let label = el.get_name().unwrap_or_default();
            // A press that errors may still have acted: say so, never treat it
            // as untouched (the brain keeps a Send remembered, and nothing
            // presses it again another way).
            let unsure = |e: uiautomation::Error| anyhow::anyhow!("{}pressing \"{label}\" in the background may have worked ({e}) — take a fresh look before trying it again", crate::ext::UNCONFIRMED);
            // How it's pressed, and that pattern's own state, read before and
            // after through the same pattern (None: it couldn't be read).
            let offers = |how: &Pressed| match how {
                Pressed::Toggle => el.get_pattern::<UITogglePattern>().is_ok(),
                Pressed::Invoke => el.get_pattern::<UIInvokePattern>().is_ok(),
                Pressed::Select => el.get_pattern::<UISelectionItemPattern>().is_ok(),
                Pressed::Expand => el.get_pattern::<UIExpandCollapsePattern>().is_ok(),
                Pressed::Legacy => el.get_pattern::<UILegacyIAccessiblePattern>().is_ok(),
            };
            let Some(how) = PRESS_ORDER.into_iter().find(offers) else { return Ok(None) };
            let state_of = |el: &uiautomation::UIElement| -> Option<String> {
                match how {
                    Pressed::Toggle => el.get_pattern::<UITogglePattern>().ok()?.get_toggle_state().ok().map(|s| format!("{s:?}")),
                    Pressed::Select => el.get_pattern::<UISelectionItemPattern>().ok()?.is_selected().ok().map(|s| s.to_string()),
                    Pressed::Expand => el.get_pattern::<UIExpandCollapsePattern>().ok()?.get_state().ok().map(|s| format!("{s:?}")),
                    Pressed::Invoke | Pressed::Legacy => None,
                }
            };
            let pid = el.get_process_id().unwrap_or(0);
            let print = || window_print(&a, &walker, &root, pid);
            let (state_before, before) = (state_of(&el), print());
            // Every press that errors may still have acted (`unsure`): never
            // tried again another way.
            match how {
                Pressed::Invoke => el.get_pattern::<UIInvokePattern>().map_err(unsure)?.invoke().map_err(unsure)?,
                Pressed::Toggle => el.get_pattern::<UITogglePattern>().map_err(unsure)?.toggle().map_err(unsure)?,
                Pressed::Select => el.get_pattern::<UISelectionItemPattern>().map_err(unsure)?.select().map_err(unsure)?,
                Pressed::Expand => {
                    let p = el.get_pattern::<UIExpandCollapsePattern>().map_err(unsure)?;
                    (if state_before.as_deref() == Some("Expanded") { p.collapse() } else { p.expand() }).map_err(unsure)?
                }
                Pressed::Legacy => el.get_pattern::<UILegacyIAccessiblePattern>().map_err(unsure)?.do_default_action().map_err(unsure)?,
            }
            let mut app_changed = false;
            for ms in [300u64, 700, 1500] {
                std::thread::sleep(std::time::Duration::from_millis(ms));
                app_changed = app_changed || print() != before;
                if press_confirmed(how, state_before.as_deref(), state_of(&el).as_deref()) {
                    return Ok(Some(format!("pressed \"{label}\" in the background, and it shows the change")));
                }
            }
            // A button (Invoke) or a default action says nothing of its own;
            // something else in the window changing (a clock, a feed) proves
            // nothing either, nor does a state that can't be read. The next
            // look decides, and it's never pressed twice.
            Err(anyhow::anyhow!("{}{}", crate::ext::UNCONFIRMED, press_unconfirmed(&label, app_changed)))
        }
        Behind::Type { name, identity, x, y, text } => {
            let takes_text = |el: &uiautomation::UIElement| el.get_pattern::<UIValuePattern>().is_ok_and(|p| !p.is_readonly().unwrap_or(true));
            let Some(el) = find(identity, name, x, y, &takes_text) else { return Ok(None) };
            if el.is_password().unwrap_or(true) {
                return Err(anyhow::anyhow!("Izuki never types into password boxes"));
            }
            let Ok(p) = el.get_pattern::<UIValuePattern>() else { return Ok(None) };
            if p.is_readonly().unwrap_or(true) {
                return Ok(None);
            }
            // It may have gone in even when it errors: never typed again another way.
            let into = el.get_name().unwrap_or_default();
            p.set_value(text).map_err(|e| anyhow::anyhow!("{}setting \"{into}\" in the background may have worked ({e}) — take a fresh look", crate::ext::UNCONFIRMED))?;
            // Read back: the box itself says what it holds now, and it must be
            // exactly that (set_value replaces the whole box). Unreadable is unknown.
            let shown = p
                .get_value()
                .map_err(|e| anyhow::anyhow!("{}set \"{into}\" in the background, but couldn't read it back ({e}) — take a fresh look", crate::ext::UNCONFIRMED))?;
            if !shows_exactly(&shown, text) {
                return Err(anyhow::anyhow!(
                    "typed_mismatch: typed into \"{}\" in the background, but it shows \"{}\"",
                    el.get_name().unwrap_or_default(),
                    shown.chars().take(80).collect::<String>()
                ));
            }
            Ok(Some(format!("typed into \"{}\" in the background, and it shows it", el.get_name().unwrap_or_default())))
        }
        Behind::Scroll { x, y, amount, horizontal } => {
            let scrolls = |el: &uiautomation::UIElement| el.get_pattern::<UIScrollPattern>().is_ok();
            // The area at the planned spot; with no spot, the window itself.
            // Never "the first thing in the window that scrolls": that can be
            // a sidebar or a list nobody meant.
            let at = if x != 0 || y != 0 { find(None, None, x, y, &scrolls) } else { Some(root.clone()).filter(|r| scrolls(r)) };
            let Some(el) = at else { return Ok(None) };
            let Ok(p) = el.get_pattern::<UIScrollPattern>() else { return Ok(None) };
            let place = || if horizontal { p.get_horizontal_scroll_percent().ok() } else { p.get_vertical_scroll_percent().ok() };
            let before = place();
            let step = if amount < 0 { ScrollAmount::SmallDecrement } else { ScrollAmount::SmallIncrement };
            let mut failed = None;
            for _ in 0..amount.unsigned_abs().clamp(1, 15) {
                let r = if horizontal { p.scroll(step, ScrollAmount::NoAmount) } else { p.scroll(ScrollAmount::NoAmount, step) };
                if let Err(e) = r {
                    failed = Some(e);
                    break;
                }
            }
            match scroll_outcome(before, place(), failed.map(|e| e.to_string())) {
                Ok(done) => Ok(Some(done.into())),
                Err(why) => Err(anyhow::anyhow!("{}{why}", crate::ext::UNCONFIRMED)),
            }
        }
    }
}

#[cfg(not(windows))]
pub fn act_behind(_win: isize, _what: Behind) -> anyhow::Result<Option<String>> {
    Ok(None)
}

#[cfg(windows)]
fn natural_target_window() -> Option<isize> {
    use windows::Win32::Foundation::HWND;
    use windows::Win32::Graphics::Dwm::{DwmGetWindowAttribute, DWMWA_CLOAKED};
    use windows::Win32::UI::WindowsAndMessaging::{
        GetForegroundWindow, GetWindow, GetWindowLongW, GetWindowTextLengthW,
        GetWindowThreadProcessId, IsIconic, IsWindowVisible, GWL_EXSTYLE, GW_HWNDNEXT,
        WS_EX_TOOLWINDOW,
    };

    let me = std::process::id();
    let browser = crate::browser::native_window();
    unsafe {
        let mut hwnd: HWND = GetForegroundWindow();
        for _ in 0..300 {
            if hwnd.0.is_null() {
                return None;
            }
            let mut pid: u32 = 0;
            GetWindowThreadProcessId(hwnd, Some(&mut pid));
            let ex = GetWindowLongW(hwnd, GWL_EXSTYLE) as u32;
            let mut cloaked: u32 = 0;
            let _ = DwmGetWindowAttribute(
                hwnd,
                DWMWA_CLOAKED,
                (&mut cloaked as *mut u32).cast(),
                std::mem::size_of::<u32>() as u32,
            );
            let usable = pid != 0
                && (pid != me || browser == Some(hwnd.0 as isize))
                && IsWindowVisible(hwnd).as_bool()
                && !IsIconic(hwnd).as_bool()
                && ex & WS_EX_TOOLWINDOW.0 == 0
                && cloaked == 0
                && GetWindowTextLengthW(hwnd) > 0;
            if usable {
                return Some(hwnd.0 as isize);
            }
            hwnd = match GetWindow(hwnd, GW_HWNDNEXT) {
                Ok(next) => next,
                Err(_) => return None,
            };
        }
    }
    None
}

#[cfg(not(windows))]
pub fn target_window() -> Option<isize> {
    held_window()
}

#[cfg(not(windows))]
fn natural_target_window() -> Option<isize> {
    None
}

/// Walk the target window's accessibility tree and list its visible,
/// actionable controls — buttons, links, fields, menu/list/tab items —
/// numbered in reading order (top-to-bottom, left-to-right).
///
/// This is what lets *any* model drive the screen reliably, even a fast,
/// text-only chat model: it answers "click #7" and Izuki clicks the exact
/// centre of control 7. No coordinate guessing, so nothing to hallucinate.
/// Time- and node-boxed, because some trees (a busy Chrome tab) are huge.
#[cfg(windows)]
pub fn list_controls(max: usize) -> Vec<Control> {
    use std::time::{Duration, Instant};
    use uiautomation::UIAutomation;

    let Ok(automation) = UIAutomation::new().or_else(|_| UIAutomation::new_direct()) else {
        return Vec::new();
    };
    let Ok(walker) = automation.get_control_view_walker() else { return Vec::new() };

    let started = Instant::now();
    let mut found: Vec<Control> = Vec::new();

    // The app you're working in gets most of the budget…
    let mut words = None;
    if let Some(hwnd) = target_window() {
        if let Ok(root) = automation.element_from_handle(hwnd.into()) {
            WORDS.with(|w| w.set(0));
            collect(&automation, &walker, root, hwnd, 2500, started + Duration::from_millis(900), max * 2, &mut found);
            words = Some(WORDS.with(|w| w.get()));
        }
    }
    *WINDOW_WORDS.lock() = words;
    // …and the taskbar always gets a look too: Start, search, pinned and
    // running apps, the tray. "Open Start", "open File Explorer" and
    // "switch to Chrome" all live there, and it's a tool window the target
    // search deliberately skips.
    // (It hardly ever changes, so it's read at most every 30 s — that was
    // a third of a second on every single look.)
    let cached = TASKBAR.lock().as_ref().filter(|(at, _)| at.elapsed() < Duration::from_secs(30)).map(|(_, c)| c.clone());
    match cached {
        Some(bar) => found.extend(bar),
        None => {
            if let Some(taskbar) = taskbar_window() {
                if let Ok(root) = automation.element_from_handle(taskbar.into()) {
                    let mut bar = Vec::new();
                    collect(&automation, &walker, root, taskbar, 600, Instant::now() + Duration::from_millis(350), 40, &mut bar);
                    *TASKBAR.lock() = Some((Instant::now(), bar.clone()));
                    found.extend(bar);
                }
            }
        }
    }

    // Reading order, in coarse rows so a row of buttons stays left-to-right.
    found.sort_by_key(|c| (c.rect.y / 12, c.rect.x));
    found.dedup_by(|a, b| a.rect == b.rect && a.name == b.name);
    // What's on screen first, but keep room for some of what's further down.
    let total = found.len();
    let (mut here, below): (Vec<Control>, Vec<Control>) = found.into_iter().partition(|c| !c.below);
    let room_below = below.len().min(15).min(max / 4);
    here.truncate(max - room_below);
    here.extend(below.into_iter().take(room_below));
    let mut found = here;
    // A window with three hundred controls gives the model eighty of them,
    // in reading order, with nothing to say so. It would then guess a pixel
    // for a button that was simply never listed. Now the prompt can tell it
    // to scroll or ask instead of guessing.
    DROPPED.store(total.saturating_sub(found.len()), std::sync::atomic::Ordering::Relaxed);
    for (i, c) in found.iter_mut().enumerate() {
        c.id = i as u32 + 1;
    }
    found
}

thread_local! {
    /// The words of the labels a walk passed (text, not listed: see `WINDOW_WORDS`).
    static WORDS: std::cell::Cell<u64> = const { std::cell::Cell::new(0) };
}

#[cfg_attr(not(windows), allow(dead_code))]
fn add_words(name: &str) {
    use std::hash::{Hash, Hasher};
    let mut h = std::collections::hash_map::DefaultHasher::new();
    name.hash(&mut h);
    WORDS.with(|w| w.set(w.get().rotate_left(7) ^ h.finish()));
}

/// The words of the target window's labels at the last `list_controls`, in
/// one number. Labels aren't listed (nothing to press), but they're where a
/// step's result shows: Calculator's "Display is 7", "Saved", "3 items".
/// None when that window couldn't be read.
static WINDOW_WORDS: parking_lot::Mutex<Option<u64>> = parking_lot::Mutex::new(None);

pub fn window_words_print() -> Option<u64> {
    *WINDOW_WORDS.lock()
}

/// How many controls the last `list_controls` had to leave out.
static DROPPED: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(0);

/// Controls the last look couldn't fit in the numbered list. 0 means the
/// model was shown everything there is.
pub fn controls_dropped() -> usize {
    DROPPED.load(std::sync::atomic::Ordering::Relaxed)
}

/// The taskbar's controls, and when they were read.
#[cfg(windows)]
static TASKBAR: parking_lot::Mutex<Option<(std::time::Instant, Vec<Control>)>> = parking_lot::Mutex::new(None);

/// The primary taskbar (`Shell_TrayWnd`).
#[cfg(windows)]
fn taskbar_window() -> Option<isize> {
    use windows::core::w;
    use windows::Win32::UI::WindowsAndMessaging::FindWindowW;
    unsafe { FindWindowW(w!("Shell_TrayWnd"), None).ok().map(|h| h.0 as isize) }
}

/// What a look needs to know about one element.
#[cfg(windows)]
struct Seen {
    ct: Option<uiautomation::types::ControlType>,
    offscreen: bool,
    rect: Option<Rect>,
    /// The name as the app gives it.
    name: String,
    /// A box's text (never a password box's), or "selected" for a chosen
    /// radio button, tick box or list item.
    value: String,
    focused: bool,
    runtime_id: Option<Vec<i32>>,
}

/// A box's text and whether it has the keyboard, or whether a choice is
/// picked. Read only for those kinds, on screen.
#[cfg(windows)]
fn kind_value(
    ct: Option<uiautomation::types::ControlType>,
    offscreen: bool,
    password: impl FnOnce() -> bool,
    text: impl FnOnce() -> Option<String>,
    focused: impl FnOnce() -> bool,
    selected: impl FnOnce() -> bool,
) -> (String, bool) {
    use uiautomation::types::ControlType as C;
    match ct {
        Some(C::Edit | C::ComboBox) if !offscreen => {
            let value = if password() {
                String::new()
            } else {
                text().map(|v| v.split_whitespace().collect::<Vec<_>>().join(" ").chars().take(120).collect()).unwrap_or_default()
            };
            (value, focused())
        }
        // Chosen or not (Quiz coach waits for the student's pick).
        Some(C::RadioButton | C::CheckBox | C::ListItem) if !offscreen => (if selected() { "selected".to_string() } else { String::new() }, false),
        _ => (String::new(), false),
    }
}

/// An element of a look's walk, read one of two ways (`LiveNode`, `CachedNode`).
#[cfg(windows)]
trait LookNode: Sized {
    fn seen(&self) -> &Seen;
    fn children(&self) -> Vec<Self>;
}

/// Read live: every question is its own trip into the app. The fallback
/// when the app won't fill UI Automation's cache.
#[cfg(windows)]
struct LiveNode<'a> {
    el: uiautomation::UIElement,
    walker: &'a uiautomation::UITreeWalker,
    seen: Seen,
}

#[cfg(windows)]
impl<'a> LiveNode<'a> {
    fn new(el: uiautomation::UIElement, walker: &'a uiautomation::UITreeWalker) -> Self {
        let ct = el.get_control_type().ok();
        let offscreen = el.is_offscreen().unwrap_or(true);
        let (value, focused) = kind_value(
            ct,
            offscreen,
            || el.is_password().unwrap_or(true),
            || el.get_property_value(uiautomation::types::UIProperty::ValueValue).and_then(|v| v.get_string()).ok(),
            || el.has_keyboard_focus().unwrap_or(false),
            || {
                use uiautomation::patterns::{UISelectionItemPattern, UITogglePattern};
                el.get_pattern::<UISelectionItemPattern>().ok().and_then(|p| p.is_selected().ok()).unwrap_or(false)
                    || el.get_pattern::<UITogglePattern>().ok().and_then(|p| p.get_toggle_state().ok()).is_some_and(|s| s == uiautomation::types::ToggleState::On)
            },
        );
        let seen = Seen {
            ct,
            offscreen,
            rect: el.get_bounding_rectangle().ok().map(|r| to_rect(&r)),
            name: el.get_name().unwrap_or_default(),
            value,
            focused,
            runtime_id: el.get_runtime_id().ok(),
        };
        Self { el, walker, seen }
    }
}

#[cfg(windows)]
impl LookNode for LiveNode<'_> {
    fn seen(&self) -> &Seen {
        &self.seen
    }
    fn children(&self) -> Vec<Self> {
        let Ok(first) = self.walker.get_first_child(&self.el) else { return Vec::new() };
        let mut kids = vec![first];
        while kids.len() < 400 {
            match self.walker.get_next_sibling(kids.last().expect("non-empty")) {
                Ok(next) => kids.push(next),
                Err(_) => break,
            }
        }
        kids.into_iter().map(|k| LiveNode::new(k, self.walker)).collect()
    }
}

/// Read from UI Automation's cache: one trip brings an element's children
/// with everything a look asks about them, instead of a trip per question
/// (several per element), so a busy page is read in a fraction of the time.
#[cfg(windows)]
struct CachedNode<'a> {
    el: uiautomation::UIElement,
    request: &'a uiautomation::core::UICacheRequest,
    seen: Seen,
}

#[cfg(windows)]
impl<'a> CachedNode<'a> {
    /// The properties a look reads, fetched with each element's children.
    fn request(automation: &uiautomation::UIAutomation) -> uiautomation::Result<uiautomation::core::UICacheRequest> {
        use uiautomation::types::{TreeScope, UIProperty as P};
        let request = automation.create_cache_request()?;
        for p in [P::ControlType, P::IsOffscreen, P::BoundingRectangle, P::Name, P::RuntimeId, P::IsPassword, P::ValueValue, P::HasKeyboardFocus, P::SelectionItemIsSelected, P::ToggleToggleState] {
            request.add_property(p)?;
        }
        // The same tree a look walks: the control view.
        request.set_tree_filter(automation.get_control_view_condition()?)?;
        request.set_tree_scope(TreeScope::Children)?;
        Ok(request)
    }

    /// A child that arrived in its parent's trip, read from the cache.
    fn cached(el: uiautomation::UIElement, request: &'a uiautomation::core::UICacheRequest) -> Self {
        use uiautomation::types::UIProperty as P;
        let flag = |p: P, unknown: bool| el.get_cached_property_value(p).ok().and_then(|v| TryInto::<bool>::try_into(&v).ok()).unwrap_or(unknown);
        let ct = el.get_cached_control_type().ok();
        let offscreen = flag(P::IsOffscreen, true);
        let (value, focused) = kind_value(
            ct,
            offscreen,
            || flag(P::IsPassword, true),
            || el.get_cached_property_value(P::ValueValue).ok().and_then(|v| v.get_string().ok()),
            || flag(P::HasKeyboardFocus, false),
            || {
                flag(P::SelectionItemIsSelected, false)
                    || el.get_cached_property_value(P::ToggleToggleState).ok().and_then(|v| TryInto::<i32>::try_into(&v).ok()) == Some(uiautomation::types::ToggleState::On as i32)
            },
        );
        let runtime_id = match el.get_cached_property_value(P::RuntimeId).ok().map(|v| TryInto::<uiautomation::variants::Value>::try_into(&v)) {
            Some(Ok(uiautomation::variants::Value::ArrayI4(ids))) => Some(ids),
            _ => None,
        };
        let seen = Seen {
            ct,
            offscreen,
            rect: el.get_cached_bounding_rectangle().ok().map(|r| to_rect(&r)),
            name: el.get_cached_name().unwrap_or_default(),
            value,
            focused,
            runtime_id,
        };
        Self { el, request, seen }
    }
}

#[cfg(windows)]
impl LookNode for CachedNode<'_> {
    fn seen(&self) -> &Seen {
        &self.seen
    }
    fn children(&self) -> Vec<Self> {
        self.el
            .build_updated_cache(self.request)
            .and_then(|e| e.get_cached_children())
            .unwrap_or_default()
            .into_iter()
            .take(400)
            .map(|k| CachedNode::cached(k, self.request))
            .collect()
    }
}

/// Depth-first walk under `root`, pushing every visible, actionable control
/// inside `root`'s own bounds into `out`. Stops at the node budget, the
/// deadline, or `cap` finds. Read through UI Automation's cache; live, one
/// question at a time, only if the app won't fill the cache.
#[cfg(windows)]
fn collect(
    automation: &uiautomation::UIAutomation,
    walker: &uiautomation::UITreeWalker,
    root: uiautomation::UIElement,
    window_id: isize,
    node_budget: usize,
    deadline: std::time::Instant,
    cap: usize,
    out: &mut Vec<Control>,
) {
    let window = root.get_bounding_rectangle().ok().map(|r| to_rect(&r));
    // The window itself is read live (a cache trip brings children, not the
    // element asked about); everything under it from the cache.
    let live_root = LiveNode::new(root, walker);
    if let Ok(request) = CachedNode::request(automation) {
        if live_root.el.build_updated_cache(&request).and_then(|e| e.get_cached_children()).is_ok() {
            let LiveNode { el, seen, .. } = live_root;
            walk(CachedNode { el, request: &request, seen }, window, window_id, node_budget, deadline, cap, out);
            return;
        }
    }
    walk(live_root, window, window_id, node_budget, deadline, cap, out);
}

#[cfg(windows)]
fn walk<N: LookNode>(root: N, window: Option<Rect>, window_id: isize, node_budget: usize, deadline: std::time::Instant, cap: usize, out: &mut Vec<Control>) {
    let start_len = out.len();
    let mut hidden_found = 0usize;
    let mut below_found = 0usize;
    let mut visited = 0usize;
    // Each element travels with the area it can actually be seen in: the
    // window, narrowed to the page itself inside a browser (a Document). A
    // link half-scrolled under the address bar used to be clicked at the
    // middle of its *whole* box — on the address bar or a tab. Now its box
    // is cut to the visible part, and that's where the click goes.
    // Each element also carries the named section it's in (its "root").
    let mut stack: Vec<(N, Option<Rect>, std::rc::Rc<str>)> = vec![(root, window, std::rc::Rc::from(""))];

    while let Some((node, view, section)) = stack.pop() {
        visited += 1;
        if visited > node_budget
            || std::time::Instant::now() > deadline
            || out.len() - start_len >= cap
        {
            break;
        }
        let seen = node.seen();

        if let Some(ct) = seen.ct {
            let score = interactive_score(ct).unwrap_or(0);
            let offscreen = seen.offscreen;
            if score < 70 && !offscreen && !seen.name.is_empty() {
                add_words(&seen.name);
            }
            // Hidden-until-hover buttons report "offscreen" while sitting
            // inside the window. (Ones scrolled out of view sit outside it
            // and are dropped by the bounds check below.) Only the kinds
            // that hide like this, and only named ones — a nameless hidden
            // thing is no use to anyone.
            let hover_only = offscreen && score >= 90 && hidden_found < 20;
            // Links and buttons scrolled out of view below: listed too, so
            // "open Blackboard" can find the link further down the page.
            let maybe_below = offscreen && score >= 88 && below_found < 25;
            if score >= 70 && (!offscreen || hover_only || maybe_below) {
                if let Some(rect) = seen.rect {
                    let inside = window.as_ref().map_or(true, |w| {
                        let (cx, cy) = rect.center();
                        w.contains(cx, cy)
                    });
                    let name = seen.name.split_whitespace().collect::<Vec<_>>().join(" ");
                    let hidden_ok = !offscreen || (!name.is_empty() && rect.w < 400 && rect.h < 200);
                    let below = maybe_below
                        && !inside
                        && !name.is_empty()
                        && window.as_ref().is_some_and(|w| {
                            let (cx, cy) = rect.center();
                            cx >= w.x && cx <= w.x + w.w && cy > w.y + w.h && cy < w.y + w.h * 5
                        });
                    let identity = |rect: Rect| seen.runtime_id.clone().map(|runtime_id| ControlIdentity { runtime_id, window: window_id, rect, kind: format!("{ct:?}"), name: seen.name.clone() });
                    if below && rect.w > 2 && rect.h > 2 {
                        below_found += 1;
                        out.push(Control {
                            id: 0,
                            kind: format!("{ct:?}"),
                            name: name.chars().take(60).collect(),
                            rect,
                            hidden: false,
                            value: String::new(),
                            focused: false,
                            below: true,
                            section: section.to_string(),
                            identity: identity(rect),
                        });
                    } else if let Some(rect) = rect
                        .intersect(view.as_ref().unwrap_or(&rect))
                        .filter(|r| r.w > 2 && r.h > 2 && inside && hidden_ok && (!offscreen || hover_only))
                    {
                        if offscreen {
                            hidden_found += 1;
                        }
                        out.push(Control {
                            id: 0,
                            kind: format!("{ct:?}"),
                            name: name.chars().take(60).collect(),
                            rect,
                            hidden: offscreen,
                            value: seen.value.clone(),
                            focused: seen.focused,
                            below: false,
                            section: section.to_string(),
                            identity: identity(rect),
                        });
                    }
                }
            }
        }

        // Inside a web page (or any document), only its own area shows its content.
        let child_view = match seen.ct {
            Some(uiautomation::types::ControlType::Document) => seen
                .rect
                .and_then(|doc| match &view {
                    Some(v) => doc.intersect(v),
                    None => Some(doc),
                })
                .or(view),
            _ => view,
        };
        // A named region starts a new section for everything inside it.
        let child_section = {
            use uiautomation::types::ControlType as C;
            let region = matches!(
                seen.ct,
                Some(C::Group | C::List | C::Tree | C::ToolBar | C::MenuBar | C::Menu | C::Tab | C::Table | C::DataGrid | C::StatusBar | C::Header | C::Pane | C::Window)
            );
            let name = if region { seen.name.split_whitespace().collect::<Vec<_>>().join(" ") } else { String::new() };
            if region && !name.is_empty() && name.chars().count() <= 40 { std::rc::Rc::from(name.as_str()) } else { section.clone() }
        };
        // Depth-first, children pushed in reverse so they pop in order.
        let kids = node.children();
        stack.extend(kids.into_iter().rev().map(|k| (k, child_view, child_section.clone())));
    }
}

/// Give keyboard focus back to the user's app before Izuki acts. Clicking
/// Izuki's chat bubble makes Izuki the foreground window, so without this,
/// typed text and key presses ("ctrl+l", "enter") landed in Izuki's own
/// overlay instead of the app they were meant for. Only does anything when
/// Izuki currently holds the foreground — which is also exactly when
/// Windows allows it to hand focus away.
#[cfg(windows)]
pub fn focus_target_window() {
    use windows::Win32::Foundation::HWND;
    use windows::Win32::UI::WindowsAndMessaging::{
        GetForegroundWindow, GetWindowThreadProcessId, SetForegroundWindow,
    };
    unsafe {
        let mut pid: u32 = 0;
        GetWindowThreadProcessId(GetForegroundWindow(), Some(&mut pid));
        if pid != std::process::id() {
            return;
        }
        if let Some(raw) = target_window() {
            let _ = SetForegroundWindow(HWND(raw as *mut core::ffi::c_void));
        }
    }
}

#[cfg(not(windows))]
pub fn focus_target_window() {}

// ---------------------------------------------------------------------------
// Safe hands: checks right before a click, each a few milliseconds
// ---------------------------------------------------------------------------

/// What's really at a click point, compared with the control Izuki means.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AtPoint {
    /// It's there, and it can be pressed.
    Right,
    /// It's there but greyed out — clicking would do nothing.
    Disabled,
    /// It moved since the screenshot (the page shifted): it's here now.
    Moved(i32, i32),
    /// Can't tell (no name to go by, or the app doesn't say).
    Unknown,
}

fn same_name(have: &str, want: &str) -> bool {
    let n = |s: &str| s.split_whitespace().collect::<Vec<_>>().join(" ").to_lowercase();
    let (h, w) = (n(have), n(want));
    // Names in Izuki's list are cut at 60 characters: a longer real name starts with it.
    !w.is_empty() && (h == w || (w.chars().count() == 60 && h.starts_with(&w)))
}

#[cfg(windows)]
fn find_named(automation: &uiautomation::UIAutomation, name: &str) -> Option<uiautomation::UIElement> {
    use uiautomation::types::{PropertyConditionFlags, TreeScope, UIProperty};
    let root = automation.element_from_handle(target_window()?.into()).ok()?;
    let needle: String = name.chars().take(50).collect();
    let cond = automation
        .create_property_condition(UIProperty::Name, needle.as_str().into(), Some(PropertyConditionFlags::All))
        .ok()?;
    let matches = root.find_all(TreeScope::Descendants, &cond).ok()?;
    // Never relocate to an arbitrary first match (e.g. two "Send" buttons).
    if matches.len() != 1 { return None; }
    matches.into_iter().next()
}

/// Right before a click on the control called `name` at (x, y): is it really
/// there, and can it be pressed? Pages move after the screenshot (an ad or a
/// picture loads and everything shifts) — then this says where it is now.
/// One quick question to Windows when all is well; a search only when not.
#[cfg(windows)]
pub fn check_target(x: i32, y: i32, name: &str) -> AtPoint {
    use uiautomation::types::Point;
    use uiautomation::UIAutomation;
    let Ok(automation) = UIAutomation::new().or_else(|_| UIAutomation::new_direct()) else { return AtPoint::Unknown };
    // What's under the point — or one of its parents (the text inside a link).
    if let Ok(hit) = automation.element_from_point(Point::new(x, y)) {
        let walker = automation.get_control_view_walker().ok();
        let mut el = Some(hit);
        for _ in 0..5 {
            let Some(e) = el else { break };
            if same_name(&e.get_name().unwrap_or_default(), name) {
                return if e.is_enabled().unwrap_or(true) { AtPoint::Right } else { AtPoint::Disabled };
            }
            el = walker.as_ref().and_then(|w| w.get_parent(&e).ok());
        }
    }
    // Short labels are valid when the element at the point really has that
    // label. Never relocate an ambiguous "X" or accept an unrelated enabled
    // control just because it has appeared at the old coordinates.
    if name.trim().chars().count() < 2 {
        return AtPoint::Unknown;
    }
    // Not there: find it again.
    let Some(el) = find_named(&automation, name) else { return AtPoint::Unknown };
    if !el.is_enabled().unwrap_or(true) {
        return AtPoint::Disabled;
    }
    let Ok(r) = el.get_bounding_rectangle() else { return AtPoint::Unknown };
    let r = to_rect(&r);
    if r.w <= 2 || r.h <= 2 || el.is_offscreen().unwrap_or(false) {
        return AtPoint::Unknown;
    }
    let (cx, cy) = r.center();
    if (cx - x).abs() + (cy - y).abs() > 8 {
        AtPoint::Moved(cx, cy)
    } else {
        AtPoint::Right
    }
}

#[cfg(not(windows))]
pub fn check_target(_x: i32, _y: i32, _name: &str) -> AtPoint {
    AtPoint::Unknown
}

/// Press the control called `name` directly through Windows, no mouse — for
/// when something sits on top of it. (Microsoft's UFO² desktop agent found
/// acting on controls directly recovers a quarter of failed clicks.)
#[cfg(windows)]
pub fn press_named(name: &str) -> bool {
    use uiautomation::patterns::{UIInvokePattern, UILegacyIAccessiblePattern, UISelectionItemPattern, UITogglePattern};
    use uiautomation::UIAutomation;
    let Ok(automation) = UIAutomation::new().or_else(|_| UIAutomation::new_direct()) else { return false };
    let Some(el) = find_named(&automation, name) else { return false };
    if let Ok(p) = el.get_pattern::<UIInvokePattern>() {
        if p.invoke().is_ok() {
            return true;
        }
    }
    if let Ok(p) = el.get_pattern::<UITogglePattern>() {
        if p.toggle().is_ok() {
            return true;
        }
    }
    if let Ok(p) = el.get_pattern::<UISelectionItemPattern>() {
        if p.select().is_ok() {
            return true;
        }
    }
    el.get_pattern::<UILegacyIAccessiblePattern>().is_ok_and(|p| p.do_default_action().is_ok())
}

#[cfg(not(windows))]
pub fn press_named(_name: &str) -> bool {
    false
}

/// `press_named`, telling "nothing to press" (Ok(false)) apart from a press
/// that errored (Err): an error may already have acted, so it's never retried
/// another way or treated as untouched.
#[cfg(windows)]
pub fn press_named_checked(name: &str) -> anyhow::Result<bool> {
    use uiautomation::patterns::{UIInvokePattern, UILegacyIAccessiblePattern, UISelectionItemPattern, UITogglePattern};
    use uiautomation::UIAutomation;
    let Ok(automation) = UIAutomation::new().or_else(|_| UIAutomation::new_direct()) else { return Ok(false) };
    let Some(el) = find_named(&automation, name) else { return Ok(false) };
    if let Ok(p) = el.get_pattern::<UIInvokePattern>() {
        p.invoke().map_err(|e| anyhow::anyhow!("invoke failed: {e}"))?;
        return Ok(true);
    }
    if let Ok(p) = el.get_pattern::<UITogglePattern>() {
        p.toggle().map_err(|e| anyhow::anyhow!("toggle failed: {e}"))?;
        return Ok(true);
    }
    if let Ok(p) = el.get_pattern::<UISelectionItemPattern>() {
        p.select().map_err(|e| anyhow::anyhow!("select failed: {e}"))?;
        return Ok(true);
    }
    match el.get_pattern::<UILegacyIAccessiblePattern>() {
        Ok(p) => p.do_default_action().map(|_| true).map_err(|e| anyhow::anyhow!("default action failed: {e}")),
        Err(_) => Ok(false),
    }
}

#[cfg(not(windows))]
pub fn press_named_checked(_name: &str) -> anyhow::Result<bool> {
    Ok(false)
}

/// What the text box with the keyboard focus holds now (never a password box).
/// Invoke only the named control actually under the verified point. A call
/// that errors may already have acted: propagate it, never duplicate by click.
#[cfg(windows)]
pub fn press_at(x: i32, y: i32, name: &str) -> anyhow::Result<bool> {
    click_at_direct(x, y, name, false)
}

/// `press_at` for a click or a double-click: the named control under the
/// point, done through Windows (`click_element`).
#[cfg(windows)]
pub fn click_at_direct(x: i32, y: i32, name: &str, double: bool) -> anyhow::Result<bool> {
    use uiautomation::types::Point;
    use uiautomation::UIAutomation;
    if name.trim().is_empty() || covered_at(x, y).is_some() { return Ok(false); }
    let Ok(automation) = UIAutomation::new().or_else(|_| UIAutomation::new_direct()) else { return Ok(false) };
    let walker = automation.get_control_view_walker().ok();
    let mut current = automation.element_from_point(Point::new(x, y)).ok();
    for _ in 0..5 {
        let Some(el) = current else { break };
        if same_name(&el.get_name().unwrap_or_default(), name) {
            return click_element(&el, double);
        }
        current = walker.as_ref().and_then(|w| w.get_parent(&el).ok());
    }
    Ok(false)
}

#[cfg(not(windows))]
pub fn press_at(_x: i32, _y: i32, _name: &str) -> anyhow::Result<bool> { Ok(false) }

#[cfg(not(windows))]
pub fn click_at_direct(_x: i32, _y: i32, _name: &str, _double: bool) -> anyhow::Result<bool> { Ok(false) }

/// A numbered control clicked (or double-clicked) through Windows
/// (`click_element`).
#[cfg(windows)]
pub fn click_grounded(identity: &ControlIdentity, double: bool) -> anyhow::Result<bool> {
    let (el, _, _) = grounded_element(identity)?;
    click_element(&el, double)
}

#[cfg(not(windows))]
pub fn click_grounded(_identity: &ControlIdentity, _double: bool) -> anyhow::Result<bool> { Ok(false) }

/// Give the named control under the point the keyboard focus (and pick it,
/// in a list), for a right-click menu opened from the keyboard. False when
/// it can't be focused that way.
#[cfg(windows)]
pub fn focus_at(x: i32, y: i32, name: &str) -> bool {
    use uiautomation::patterns::UISelectionItemPattern;
    use uiautomation::types::Point;
    use uiautomation::UIAutomation;
    if name.trim().is_empty() || covered_at(x, y).is_some() {
        return false;
    }
    let Ok(a) = UIAutomation::new().or_else(|_| UIAutomation::new_direct()) else { return false };
    let walker = a.get_control_view_walker().ok();
    let mut current = a.element_from_point(Point::new(x, y)).ok();
    for _ in 0..5 {
        let Some(el) = current else { break };
        if same_name(&el.get_name().unwrap_or_default(), name) {
            if let Ok(p) = el.get_pattern::<UISelectionItemPattern>() {
                let _ = p.select();
            }
            return el.set_focus().is_ok() && el.has_keyboard_focus().unwrap_or(false);
        }
        current = walker.as_ref().and_then(|w| w.get_parent(&el).ok());
    }
    false
}

#[cfg(not(windows))]
pub fn focus_at(_x: i32, _y: i32, _name: &str) -> bool { false }

/// Move the slider under (x, y) to where (x2, y2) is along it, through
/// Windows (its value) — no dragging. Ok(false) when there's no slider there.
#[cfg(windows)]
pub fn slide_at(x: i32, y: i32, x2: i32, y2: i32) -> anyhow::Result<bool> {
    use uiautomation::patterns::UIRangeValuePattern;
    use uiautomation::types::Point;
    use uiautomation::UIAutomation;
    if covered_at(x, y).is_some() {
        return Ok(false);
    }
    let Ok(a) = UIAutomation::new().or_else(|_| UIAutomation::new_direct()) else { return Ok(false) };
    let walker = a.get_control_view_walker().ok();
    let mut current = a.element_from_point(Point::new(x, y)).ok();
    for _ in 0..3 {
        let Some(el) = current else { break };
        let kind = el.get_control_type().map(|c| format!("{c:?}")).unwrap_or_default();
        if kind == "Slider" {
            let Ok(p) = el.get_pattern::<UIRangeValuePattern>() else { return Ok(false) };
            if p.is_readonly().unwrap_or(true) || !el.is_enabled().unwrap_or(false) {
                return Ok(false);
            }
            let Ok(r) = el.get_bounding_rectangle() else { return Ok(false) };
            let (w, h) = ((r.get_right() - r.get_left()).max(1), (r.get_bottom() - r.get_top()).max(1));
            let frac = slider_fraction(w >= h, r.get_left(), r.get_top(), w, h, x2, y2);
            let (min, max) = (p.get_minimum().unwrap_or(0.0), p.get_maximum().unwrap_or(100.0));
            p.set_value(min + frac * (max - min)).map_err(|e| {
                anyhow::anyhow!("{}moving the slider directly may have worked ({e}) — take a fresh look before moving it again", crate::ext::UNCONFIRMED)
            })?;
            return Ok(true);
        }
        current = walker.as_ref().and_then(|w| w.get_parent(&el).ok());
    }
    Ok(false)
}

#[cfg(not(windows))]
pub fn slide_at(_x: i32, _y: i32, _x2: i32, _y2: i32) -> anyhow::Result<bool> { Ok(false) }

/// Where a point falls along a slider, 0.0 (its start: left, or bottom when
/// it stands upright) to 1.0.
pub fn slider_fraction(across: bool, left: i32, top: i32, w: i32, h: i32, x2: i32, y2: i32) -> f64 {
    let f = if across { (x2 - left) as f64 / w as f64 } else { (top + h - y2) as f64 / h as f64 };
    f.clamp(0.0, 1.0)
}

/// What a click (or a double-click) on this control does, done through
/// Windows instead: a button pressed, a tick box ticked, an option chosen,
/// an item in a list, tree or table picked (one click) or opened (two), a
/// dropdown or a menu with a submenu opened. Ok(false): nothing like that
/// here — the pointer then. An error may already have acted: never repeated
/// another way.
#[cfg(windows)]
fn click_element(el: &uiautomation::UIElement, double: bool) -> anyhow::Result<bool> {
    use uiautomation::patterns::{UIExpandCollapsePattern, UIInvokePattern, UISelectionItemPattern, UITogglePattern};
    use uiautomation::types::ExpandCollapseState;
    let kind = el.get_control_type().map(|c| format!("{c:?}")).unwrap_or_default();
    if !clicks_directly(&kind, double) {
        return Ok(false);
    }
    if !el.is_enabled().unwrap_or(false) {
        return Err(anyhow::anyhow!("disabled: target control is not enabled"));
    }
    let failed = |what: &'static str| move |e: uiautomation::Error| anyhow::anyhow!("direct {what} failed: {e}");
    let toggle_open = |p: UIExpandCollapsePattern| -> anyhow::Result<bool> {
        match p.get_state() {
            Ok(ExpandCollapseState::Expanded) => p.collapse().map_err(failed("collapse"))?,
            _ => p.expand().map_err(failed("expand"))?,
        }
        Ok(true)
    };
    if matches!(kind.as_str(), "ListItem" | "TreeItem" | "DataItem") {
        if double {
            // Two clicks open it.
            if let Ok(p) = el.get_pattern::<UIInvokePattern>() {
                p.invoke().map_err(failed("open"))?;
                return Ok(true);
            }
            if let Ok(p) = el.get_pattern::<UIExpandCollapsePattern>() {
                return toggle_open(p);
            }
            return Ok(false);
        }
        // One click picks it.
        if let Ok(p) = el.get_pattern::<UISelectionItemPattern>() {
            let _ = el.set_focus();
            p.select().map_err(failed("selection"))?;
            return Ok(true);
        }
        return Ok(false);
    }
    if kind == "ComboBox" {
        return match el.get_pattern::<UIExpandCollapsePattern>() {
            Ok(p) => toggle_open(p),
            Err(_) => Ok(false),
        };
    }
    if let Ok(p) = el.get_pattern::<UIInvokePattern>() { p.invoke().map_err(failed("control"))?; return Ok(true); }
    if let Ok(p) = el.get_pattern::<UITogglePattern>() { p.toggle().map_err(failed("toggle"))?; return Ok(true); }
    if let Ok(p) = el.get_pattern::<UISelectionItemPattern>() { p.select().map_err(failed("selection"))?; return Ok(true); }
    // A menu item that opens a submenu, a split button's arrow.
    if let Ok(p) = el.get_pattern::<UIExpandCollapsePattern>() {
        return toggle_open(p);
    }
    Ok(false)
}

/// Kinds of control a click (or a double-click) is done on through Windows:
/// buttons, links, menu items, tabs, tick boxes and option buttons (one
/// click); items in lists, trees and tables (picked with one, opened with
/// two); dropdowns (one). Anything else gets the pointer.
pub fn clicks_directly(kind: &str, double: bool) -> bool {
    if double {
        matches!(kind, "ListItem" | "TreeItem" | "DataItem")
    } else {
        presses_like_a_click(kind) || matches!(kind, "ListItem" | "TreeItem" | "DataItem" | "ComboBox")
    }
}

/// Press one control through Windows, the way a click would — only where
/// pressing *is* a click: a list item or a file "invoked" opens instead of
/// being picked, so that one gets the pointer (Ok(false)). An error may
/// already have acted: propagate it, never duplicate by click.
#[cfg(windows)]
fn press_element(el: &uiautomation::UIElement) -> anyhow::Result<bool> {
    click_element(el, false)
}

/// What the text box with the keyboard focus holds now (never a password box).
#[cfg(windows)]
pub fn focused_value() -> Option<String> {
    use uiautomation::patterns::UIValuePattern;
    use uiautomation::UIAutomation;
    let automation = UIAutomation::new().or_else(|_| UIAutomation::new_direct()).ok()?;
    let el = automation.get_focused_element().ok()?;
    if el.is_password().unwrap_or(true) {
        return None;
    }
    el.get_pattern::<UIValuePattern>().ok()?.get_value().ok()
}

/// Is the focused box a multi-line editor (a document, note body or email
/// body), where select-all and retyping would wipe the user's own writing?
#[cfg(windows)]
pub fn focused_is_multiline() -> bool {
    use uiautomation::UIAutomation;
    let Ok(automation) = UIAutomation::new().or_else(|_| UIAutomation::new_direct()) else { return false; };
    automation.get_focused_element().is_ok_and(|el| !one_line_box(&el))
}

#[cfg(not(windows))]
pub fn focused_is_multiline() -> bool {
    false
}

/// Is the box with the keyboard a password box?
///
/// Used to refuse to type into one. Unlike reading — where anything Windows
/// won't vouch for is treated as a password, because failing to read costs
/// nothing — this answers "no" when it can't tell. Plenty of apps Izuki has
/// to type into (games, some Electron windows) tell Windows nothing about
/// their boxes, and refusing every keystroke there would break typing in
/// general to guard against a case those apps don't have. The places that
/// really matter — a browser's login form, a Windows credential prompt —
/// report it properly.
#[cfg(windows)]
pub fn focused_is_password() -> bool {
    use uiautomation::UIAutomation;
    let Ok(automation) = UIAutomation::new().or_else(|_| UIAutomation::new_direct()) else {
        // No accessibility at all is a different problem, and refusing every
        // keystroke because of it would break typing everywhere.
        return false;
    };
    automation.get_focused_element().is_ok_and(|el| el.is_password().unwrap_or(false))
}

#[cfg(not(windows))]
pub fn focused_is_password() -> bool {
    false
}

/// Is the box with the keyboard a browser's address bar (Chrome / Edge:
/// "Address and search bar"; Firefox: "Search with … or enter address")?
#[cfg(windows)]
pub fn focused_is_address_bar() -> bool {
    use uiautomation::UIAutomation;
    let Some(automation) = UIAutomation::new().or_else(|_| UIAutomation::new_direct()).ok() else { return false };
    let Ok(el) = automation.get_focused_element() else { return false };
    let name = el.get_name().unwrap_or_default().to_lowercase();
    name.contains("address and search") || name.contains("enter address") || name == "address bar" || name.contains("search or enter")
}

#[cfg(not(windows))]
pub fn focused_is_address_bar() -> bool {
    false
}

#[cfg(not(windows))]
pub fn focused_value() -> Option<String> {
    None
}

/// Is something else sitting on top of (x, y) — another app's window, a
/// notification, a floating chat head — so a click there would land on it
/// instead of the window Izuki is working in? Its name if so. Menus, pop-ups
/// and dialogs of the same app don't count (they're what you click), nor do
/// Izuki's own windows (they let clicks through while Izuki acts).
#[cfg(windows)]
pub fn covered_at(x: i32, y: i32) -> Option<String> {
    use windows::Win32::Foundation::{HWND, POINT};
    use windows::Win32::UI::WindowsAndMessaging::{
        GetAncestor, GetClassNameW, GetWindowTextW, GetWindowThreadProcessId, WindowFromPoint, GA_ROOT,
    };
    let target = HWND(target_window()? as *mut core::ffi::c_void);
    unsafe {
        let here = WindowFromPoint(POINT { x, y });
        if here.0.is_null() {
            return None;
        }
        let root = GetAncestor(here, GA_ROOT);
        if root == target || here == target {
            return None;
        }
        let pid_of = |h: HWND| {
            let mut pid = 0u32;
            GetWindowThreadProcessId(h, Some(&mut pid));
            pid
        };
        let theirs = pid_of(root);
        if theirs == std::process::id() || theirs == pid_of(target) {
            return None;
        }
        let mut buf = [0u16; 256];
        let n = GetWindowTextW(root, &mut buf);
        let mut name = String::from_utf16_lossy(&buf[..n.max(0) as usize]).trim().to_string();
        if name.is_empty() {
            let n = GetClassNameW(root, &mut buf);
            let class = String::from_utf16_lossy(&buf[..n.max(0) as usize]);
            name = match class.as_str() {
                "Windows.UI.Core.CoreWindow" => "a Windows notification".to_string(),
                "Shell_TrayWnd" | "Shell_SecondaryTrayWnd" => "the taskbar".to_string(),
                _ => format!("another window ({})", process_name(theirs)),
            };
        }
        Some(name)
    }
}

#[cfg(not(windows))]
pub fn covered_at(_x: i32, _y: i32) -> Option<String> {
    None
}

/// Bring the window `raw` to the front (restoring it if minimised). `true`
/// when it really is in front now — Windows can refuse.
#[cfg(windows)]
pub fn raise_window(raw: isize) -> bool {
    use windows::Win32::Foundation::HWND;
    use windows::Win32::UI::WindowsAndMessaging::{GetForegroundWindow, IsIconic, IsWindow, SetForegroundWindow, ShowWindow, SW_RESTORE};
    unsafe {
        let hwnd = HWND(raw as *mut core::ffi::c_void);
        if !IsWindow(Some(hwnd)).as_bool() {
            return false;
        }
        if IsIconic(hwnd).as_bool() {
            let _ = ShowWindow(hwnd, SW_RESTORE);
        }
        let _ = SetForegroundWindow(hwnd);
        GetForegroundWindow() == hwnd
    }
}

#[cfg(not(windows))]
pub fn raise_window(_raw: isize) -> bool {
    false
}

/// Which of a window's minimise / maximise / close buttons is at (x, y) —
/// the top-right corner of the window under the point — if any. Izuki's own
/// windows and the taskbar don't count. Worked out from the window's frame,
/// so it holds for apps that draw their own title bar too (FL Studio).
#[cfg(windows)]
pub fn window_button_at(x: i32, y: i32) -> Option<&'static str> {
    window_button_hit(x, y).map(|(which, _)| which)
}

/// That button and the window it belongs to (its top-level window's handle).
#[cfg(windows)]
pub fn window_button_root(x: i32, y: i32) -> Option<(&'static str, isize)> {
    window_button_hit(x, y).map(|(which, root)| (which, root.0 as isize))
}

/// The maximise or minimise button at x,y, pressed the way Windows itself does
/// it (on that window, not by a click). An app that draws its own title bar
/// (Electron, Windows Terminal) shows UI Automation only the title bar there,
/// so a click's "is this really the button" check refused it again and again.
/// `approved` is the button the task's check allowed ("maximise" / "minimise").
/// `None` (it stays a click) for close or when no planned window is known.
/// `Err`, nothing pressed, when that button isn't under x,y any more or
/// `planned` (the window the step was planned on) closed or isn't the one
/// there now: the step is planned again, never clicked on another window.
/// Asked without waiting on the app (a hung app can't stall Izuki), then `Ok`
/// only once the window really changed; `Err` when it didn't within a moment,
/// it closed, or `alive` turned false (Stop).
#[cfg(windows)]
pub fn press_window_button(x: i32, y: i32, approved: &str, planned: Option<isize>, alive: &dyn Fn() -> bool) -> Option<Result<String, String>> {
    use windows::Win32::UI::WindowsAndMessaging::{GetAncestor, IsIconic, IsWindow, IsZoomed, ShowWindowAsync, GA_ROOT};
    if approved == "close" {
        return None;
    }
    // ShowWindow can bring the window forward: never in Background mode (brain.rs refuses first).
    if crate::automation::background_mode() {
        return Some(Err(format!("needs_front: Background mode never uses a window's {approved} button")));
    }
    let h = windows::Win32::Foundation::HWND(planned? as *mut core::ffi::c_void);
    let moved = || Some(Err(format!("Not done: the window's {approved} button isn't where the step was planned any more, or another window is there now. Look again and aim at it.")));
    let Some((which, root)) = window_button_hit(x, y) else { return moved() };
    unsafe {
        let p_root = GetAncestor(h, GA_ROOT);
        if which != approved || !IsWindow(Some(h)).as_bool() || (if p_root.0.is_null() { h } else { p_root }) != root {
            return moved();
        }
        let (how, said) = button_press(which, IsZoomed(root).as_bool())?;
        if !alive() {
            return Some(Err("Stopped before pressing the window's button.".into()));
        }
        let _ = ShowWindowAsync(root, how);
        let unconfirmed = |why: &str| Some(Err(format!("{}{said} was asked for, but {why}", crate::ext::UNCONFIRMED)));
        for _ in 0..15 {
            std::thread::sleep(std::time::Duration::from_millis(100));
            if !alive() {
                return unconfirmed("Izuki was stopped before the window was seen to change");
            }
            // The state first, then whether the window still exists: one that closed in between never reads as restored.
            let (zoomed, iconic) = (IsZoomed(root).as_bool(), IsIconic(root).as_bool());
            match window_reached(how, IsWindow(Some(root)).as_bool(), zoomed, iconic) {
                Some(true) => return Some(Ok(said.to_string())),
                None => return unconfirmed("the window closed"),
                Some(false) => {}
            }
        }
        unconfirmed("the window didn't change (the app may be busy or running as administrator)")
    }
}

/// Whether the window is in the state `how` asked for; `None` once it's gone
/// (a closed window's handle answers no state that can be trusted).
#[cfg(windows)]
fn window_reached(how: windows::Win32::UI::WindowsAndMessaging::SHOW_WINDOW_CMD, exists: bool, zoomed: bool, iconic: bool) -> Option<bool> {
    use windows::Win32::UI::WindowsAndMessaging::{SW_MAXIMIZE, SW_MINIMIZE};
    exists.then_some(if how == SW_MAXIMIZE { zoomed } else if how == SW_MINIMIZE { iconic } else { !zoomed && !iconic })
}

/// What pressing that button does: maximise toggles back on a maximised window, as the button does.
#[cfg(windows)]
fn button_press(which: &str, zoomed: bool) -> Option<(windows::Win32::UI::WindowsAndMessaging::SHOW_WINDOW_CMD, &'static str)> {
    use windows::Win32::UI::WindowsAndMessaging::{SW_MAXIMIZE, SW_MINIMIZE, SW_RESTORE};
    match which {
        "maximise" if zoomed => Some((SW_RESTORE, "Restored the window to its size")),
        "maximise" => Some((SW_MAXIMIZE, "Maximised the window")),
        "minimise" => Some((SW_MINIMIZE, "Minimised the window")),
        _ => None,
    }
}

#[cfg(not(windows))]
pub fn press_window_button(_x: i32, _y: i32, _approved: &str, _planned: Option<isize>, _alive: &dyn Fn() -> bool) -> Option<Result<String, String>> {
    None
}

#[cfg(windows)]
fn window_button_hit(x: i32, y: i32) -> Option<(&'static str, windows::Win32::Foundation::HWND)> {
    use windows::Win32::Foundation::{POINT, RECT};
    use windows::Win32::UI::HiDpi::GetDpiForWindow;
    use windows::Win32::UI::WindowsAndMessaging::{GetAncestor, GetWindowRect, GetWindowThreadProcessId, IsZoomed, WindowFromPoint, GA_ROOT};
    if on_taskbar(x, y) {
        return None;
    }
    unsafe {
        let hwnd = WindowFromPoint(POINT { x, y });
        if hwnd.0.is_null() {
            return None;
        }
        let root = GetAncestor(hwnd, GA_ROOT);
        let root = if root.0.is_null() { hwnd } else { root };
        let mut pid = 0u32;
        GetWindowThreadProcessId(root, Some(&mut pid));
        if pid == std::process::id() {
            return None;
        }
        let mut r = RECT::default();
        if GetWindowRect(root, &mut r).is_err() {
            return None;
        }
        let s = f64::from(GetDpiForWindow(root).max(96)) / 96.0;
        // A maximised window's frame hangs a few pixels off the screen.
        let frame = if IsZoomed(root).as_bool() { (8.0 * s).round() as i32 } else { 0 };
        let (top, right) = (r.top + frame, r.right - frame);
        let (button, caption) = ((46.0 * s).round() as i32, (36.0 * s).round() as i32);
        if y < top || y >= top + caption || x > right || x <= right - 3 * button {
            return None;
        }
        Some((match (right - x) / button {
            0 => "close",
            1 => "maximise",
            _ => "minimise",
        }, root))
    }
}

#[cfg(not(windows))]
pub fn window_button_at(_x: i32, _y: i32) -> Option<&'static str> {
    None
}

#[cfg(not(windows))]
pub fn window_button_root(_x: i32, _y: i32) -> Option<(&'static str, isize)> {
    None
}

/// The window in front right now (Izuki's own overlay doesn't count: then
/// the window it's working in).
#[cfg(windows)]
pub fn front_raw() -> Option<isize> {
    use windows::Win32::UI::WindowsAndMessaging::{GetForegroundWindow, GetWindowThreadProcessId};
    unsafe {
        let h = GetForegroundWindow();
        if h.0.is_null() {
            return target_window();
        }
        let mut pid = 0u32;
        GetWindowThreadProcessId(h, Some(&mut pid));
        if pid == std::process::id() {
            return target_window();
        }
        Some(h.0 as isize)
    }
}

#[cfg(not(windows))]
pub fn front_raw() -> Option<isize> {
    None
}

/// If the window `raw` (from [`target_window`]) has been minimised, put it
/// back in front and say what it was called. For when one of Izuki's own
/// steps minimised the very window it was working in.
#[cfg(windows)]
pub fn restore_if_minimised(raw: isize) -> Option<String> {
    use windows::Win32::Foundation::HWND;
    use windows::Win32::UI::WindowsAndMessaging::{GetWindowTextW, IsIconic, IsWindow, SetForegroundWindow, ShowWindow, SW_RESTORE};
    unsafe {
        let hwnd = HWND(raw as *mut core::ffi::c_void);
        if !IsWindow(Some(hwnd)).as_bool() || !IsIconic(hwnd).as_bool() {
            return None;
        }
        let _ = ShowWindow(hwnd, SW_RESTORE);
        let _ = SetForegroundWindow(hwnd);
        let mut buf = [0u16; 256];
        let n = GetWindowTextW(hwnd, &mut buf);
        Some(String::from_utf16_lossy(&buf[..n.max(0) as usize]))
    }
}

#[cfg(not(windows))]
pub fn restore_if_minimised(_raw: isize) -> Option<String> {
    None
}

/// Have the app scroll the control named `name` into view (browsers and
/// most apps can, exactly), and say where it is now. `None` if it couldn't
/// be found or scrolled.
#[cfg(windows)]
pub fn scroll_into_view(name: &str) -> Option<(i32, i32)> {
    use uiautomation::patterns::UIScrollItemPattern;
    use uiautomation::types::{PropertyConditionFlags, TreeScope, UIProperty};
    use uiautomation::UIAutomation;

    let automation = UIAutomation::new().or_else(|_| UIAutomation::new_direct()).ok()?;
    let root = automation.element_from_handle(target_window()?.into()).ok()?;
    // Names in the list are cut to 60 characters — match on the start.
    let needle: String = name.chars().take(50).collect();
    let cond = automation
        .create_property_condition(UIProperty::Name, needle.as_str().into(), Some(PropertyConditionFlags::All))
        .ok()?;
    let el = root.find_first(TreeScope::Descendants, &cond).ok()?;
    match el.get_pattern::<UIScrollItemPattern>() {
        Ok(p) => {
            let _ = p.scroll_into_view();
        }
        // Focusing a link scrolls the page to it in every browser.
        Err(_) => {
            let _ = el.set_focus();
        }
    }
    std::thread::sleep(std::time::Duration::from_millis(350));
    let r = to_rect(&el.get_bounding_rectangle().ok()?);
    (r.w > 2 && r.h > 2 && !el.is_offscreen().unwrap_or(false)).then(|| r.center())
}

#[cfg(not(windows))]
pub fn scroll_into_view(_name: &str) -> Option<(i32, i32)> {
    None
}

#[cfg(not(windows))]
pub fn list_controls(_max: usize) -> Vec<Control> {
    Vec::new()
}

/// Name of the process owning the window the user is working in, e.g.
/// "chrome.exe". Flows and the ghost-hand model are keyed on this.
#[cfg(windows)]
pub fn foreground_app() -> String {
    use windows::Win32::Foundation::HWND;
    use windows::Win32::UI::WindowsAndMessaging::GetWindowThreadProcessId;

    unsafe {
        let Some(raw) = target_window() else { return String::new() };
        let hwnd = HWND(raw as *mut core::ffi::c_void);
        let mut pid: u32 = 0;
        GetWindowThreadProcessId(hwnd, Some(&mut pid));
        if pid == 0 {
            return String::new();
        }
        process_name(pid)
    }
}

/// Windows' own pop-ups have come to the front — the Start menu, Search,
/// the notification centre — which is what a click that slipped onto the
/// taskbar opens. Their name, if so.
#[cfg(windows)]
pub fn shell_popup_in_front() -> Option<&'static str> {
    use windows::Win32::UI::WindowsAndMessaging::{GetForegroundWindow, GetWindowThreadProcessId};
    let mut pid: u32 = 0;
    unsafe { GetWindowThreadProcessId(GetForegroundWindow(), Some(&mut pid)) };
    let name = process_name(pid).to_ascii_lowercase();
    match name.as_str() {
        "searchhost.exe" | "searchapp.exe" | "searchui.exe" => Some("Windows Search"),
        "startmenuexperiencehost.exe" => Some("the Start menu"),
        "shellexperiencehost.exe" => Some("the notification centre"),
        _ => None,
    }
}

#[cfg(not(windows))]
pub fn shell_popup_in_front() -> Option<&'static str> {
    None
}

/// The app in front: its file name without ".exe", lower-case ("chrome",
/// "systemsettings", "explorer"), or "" if it can't be read.
#[cfg(windows)]
pub fn front_app() -> String {
    use windows::Win32::UI::WindowsAndMessaging::{GetForegroundWindow, GetWindowThreadProcessId};
    let mut pid: u32 = 0;
    unsafe { GetWindowThreadProcessId(GetForegroundWindow(), Some(&mut pid)) };
    if pid == std::process::id() {
        return String::new(); // Izuki's own overlay: not "an app in front"
    }
    process_name(pid).to_ascii_lowercase().trim_end_matches(".exe").to_string()
}

#[cfg(not(windows))]
pub fn front_app() -> String {
    String::new()
}

/// A process's file name, e.g. "chrome.exe" ("" if it can't be read).
#[cfg(windows)]
pub fn process_name(pid: u32) -> String {
    use windows::Win32::Foundation::{CloseHandle, MAX_PATH};
    use windows::Win32::System::Threading::{
        OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_FORMAT,
        PROCESS_QUERY_LIMITED_INFORMATION,
    };

    unsafe {
        let Ok(handle) = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid) else {
            return String::new();
        };

        let mut buf = [0u16; MAX_PATH as usize];
        let mut len = buf.len() as u32;
        let ok = QueryFullProcessImageNameW(
            handle,
            PROCESS_NAME_FORMAT(0),
            windows::core::PWSTR(buf.as_mut_ptr()),
            &mut len,
        )
        .is_ok();
        let _ = CloseHandle(handle);

        if !ok {
            return String::new();
        }

        String::from_utf16_lossy(&buf[..len as usize])
            .rsplit('\\')
            .next()
            .unwrap_or_default()
            .to_string()
    }
}

#[cfg(not(windows))]
pub fn foreground_app() -> String {
    String::new()
}

/// Is (x, y) on the Windows taskbar (main or a second screen's)?
#[cfg(windows)]
pub fn on_taskbar(x: i32, y: i32) -> bool {
    use windows::Win32::Foundation::POINT;
    use windows::Win32::UI::WindowsAndMessaging::{GetAncestor, GetClassNameW, WindowFromPoint, GA_ROOT};
    unsafe {
        let hwnd = WindowFromPoint(POINT { x, y });
        if hwnd.0.is_null() {
            return false;
        }
        let root = GetAncestor(hwnd, GA_ROOT);
        let root = if root.0.is_null() { hwnd } else { root };
        let mut class = [0u16; 64];
        let n = GetClassNameW(root, &mut class) as usize;
        matches!(String::from_utf16_lossy(&class[..n.min(class.len())]).as_str(), "Shell_TrayWnd" | "Shell_SecondaryTrayWnd")
    }
}

#[cfg(not(windows))]
pub fn on_taskbar(_x: i32, _y: i32) -> bool {
    false
}

/// Whether Windows is locked (or at its sign-in screen): its lock screen
/// (LogonUI.exe) is running. Izuki never clicks or types while it is — a
/// keystroke there lands in the PIN / password box.
#[cfg(windows)]
pub fn screen_locked() -> bool {
    use windows::Win32::Foundation::{CloseHandle, MAX_PATH};
    use windows::Win32::System::ProcessStatus::EnumProcesses;
    use windows::Win32::System::Threading::{
        OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_FORMAT, PROCESS_QUERY_LIMITED_INFORMATION,
    };
    unsafe {
        let mut pids = vec![0u32; 4096];
        let mut bytes = 0u32;
        if EnumProcesses(pids.as_mut_ptr(), (pids.len() * 4) as u32, &mut bytes).is_err() {
            return false;
        }
        for &pid in &pids[..(bytes as usize / 4)] {
            if pid == 0 {
                continue;
            }
            let Ok(h) = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid) else { continue };
            let mut buf = [0u16; MAX_PATH as usize];
            let mut len = buf.len() as u32;
            let ok = QueryFullProcessImageNameW(h, PROCESS_NAME_FORMAT(0), windows::core::PWSTR(buf.as_mut_ptr()), &mut len).is_ok();
            let _ = CloseHandle(h);
            if ok && String::from_utf16_lossy(&buf[..len as usize]).to_lowercase().ends_with("\\logonui.exe") {
                return true;
            }
        }
    }
    false
}

#[cfg(not(windows))]
pub fn screen_locked() -> bool {
    false
}

/// The readable text of the page or document in front — a web page, a PDF
/// in the browser, a Word document — straight from the app, word for word:
/// the exact question, every answer option, the instructions. The
/// screenshot shows where things are; this says exactly what they say.
#[cfg(windows)]
pub fn document_text(max_chars: usize) -> String {
    use uiautomation::patterns::UITextPattern;
    use uiautomation::types::ControlType;
    use uiautomation::UIAutomation;
    let Some(hwnd) = target_window() else { return String::new() };
    if NO_DOCUMENT.lock().is_some_and(|(w, at)| w == hwnd && at.elapsed() < std::time::Duration::from_secs(10)) {
        return String::new();
    }
    let Ok(automation) = UIAutomation::new().or_else(|_| UIAutomation::new_direct()) else { return String::new() };
    let Ok(root) = automation.element_from_handle(hwnd.into()) else { return String::new() };
    let Ok(doc) = automation
        .create_matcher()
        .from(root)
        .control_type(ControlType::Document)
        .depth(14)
        .timeout(450)
        .find_first()
    else {
        *NO_DOCUMENT.lock() = Some((hwnd, std::time::Instant::now()));
        return String::new();
    };
    let Ok(text) = doc
        .get_pattern::<UITextPattern>()
        .and_then(|p| p.get_document_range())
        .and_then(|r| r.get_text(max_chars as i32))
    else {
        return String::new();
    };
    // Tidy: no runs of blank lines or spaces.
    let mut out = String::new();
    for line in text.lines().map(str::trim).filter(|l| !l.is_empty()) {
        out.push_str(&line.split_whitespace().collect::<Vec<_>>().join(" "));
        out.push('\n');
    }
    out.chars().take(max_chars).collect()
}

/// A window just found to have no document (Calculator, Settings): the
/// next looks skip the half-second search for one for a few seconds.
/// Every look at such an app spent ~500 ms on it, then read the screen
/// (~320 ms) and ran past the look's 700 ms wait, so those words were
/// thrown away every time (measured 2026-12-16, #365).
#[cfg(windows)]
static NO_DOCUMENT: parking_lot::Mutex<Option<(isize, std::time::Instant)>> = parking_lot::Mutex::new(None);

#[cfg(not(windows))]
pub fn document_text(_max_chars: usize) -> String {
    String::new()
}

/// The words selected in the control that has keyboard focus, straight from
/// UI Automation. Never reads a password field. Empty when nothing is
/// selected (or the app does not expose a text pattern).
#[cfg(windows)]
pub fn selected_text(max_chars: usize) -> String {
    use uiautomation::patterns::UITextPattern;
    use uiautomation::UIAutomation;
    let Ok(automation) = UIAutomation::new().or_else(|_| UIAutomation::new_direct()) else { return String::new() };
    let Ok(focused) = automation.get_focused_element() else { return String::new() };
    // Fail closed: if the password state can't be read, treat it as a
    // password and read nothing. The neighbouring focused_value() does the
    // same.
    if focused.is_password().unwrap_or(true) {
        return String::new();
    }
    let Ok(pattern) = focused.get_pattern::<UITextPattern>() else { return String::new() };
    let Ok(ranges) = pattern.get_selection() else { return String::new() };
    let mut out = String::new();
    for range in ranges {
        // Ask only for what is still useful: `get_text(-1)` would transfer and
        // allocate the whole selected document before we truncate it.
        let left = max_chars.saturating_sub(out.chars().count());
        if left == 0 {
            break;
        }
        if let Ok(text) = range.get_text(left as i32) {
            if !out.is_empty() {
                out.push('\n');
            }
            out.push_str(text.trim());
        }
        if out.chars().count() >= max_chars {
            break;
        }
    }
    out.chars().take(max_chars).collect()
}

#[cfg(not(windows))]
pub fn selected_text(_max_chars: usize) -> String {
    String::new()
}

/// Whether what's in front is still loading, and how that shows: the
/// mouse's busy cursor, or the browser's Reload button having turned into
/// "Stop" while a page loads. A person waits for that before deciding a
/// click failed or a page has nothing on it — so does Izuki.
/// With `keep`, a finished page's controls (read to check for the Stop
/// button) are kept for the next look, so it isn't read twice.
pub fn loading(keep: bool) -> Option<&'static str> {
    if busy_cursor() {
        return Some("the mouse shows the busy cursor");
    }
    let app = foreground_app().to_lowercase();
    if ["chrome", "msedge", "firefox", "brave", "opera", "vivaldi"].iter().any(|b| app.starts_with(b)) {
        let controls = list_controls(crate::brain::MAX_CONTROLS);
        if controls.iter().any(|c| c.kind == "Button" && is_stop_loading(&c.name)) {
            return Some("the browser's reload button still says Stop — the page is loading");
        }
        // A web address but nothing on the page yet: it hasn't arrived
        // (Blackboard sat blank for seconds with no Stop button, and was
        // judged "not loading" and opened again).
        if let Some(url) = web_address(&controls) {
            if blank_for(&url, document_text(64).trim().is_empty()) {
                return Some("the page is still blank — it hasn't arrived yet");
            }
        }
        if keep {
            keep_controls(controls);
        }
    }
    None
}

/// The address in the address bar of exactly the window in front (never a
/// window Izuki is holding behind it), read through accessibility with no
/// extension needed: the site rule's second witness. Nothing if another
/// window came to the front while it was read.
#[cfg(windows)]
pub fn foreground_web_address() -> Option<String> {
    let hwnd = foreground_hwnd()?;
    let url = window_web_address(hwnd)?;
    (foreground_hwnd() == Some(hwnd)).then_some(url)
}

#[cfg(not(windows))]
pub fn foreground_web_address() -> Option<String> {
    None
}

/// The address in the address bar of browser window `hwnd`, in front or not.
#[cfg(windows)]
pub fn window_web_address(hwnd: isize) -> Option<String> {
    use std::time::{Duration, Instant};
    use uiautomation::UIAutomation;
    let automation = UIAutomation::new().or_else(|_| UIAutomation::new_direct()).ok()?;
    let walker = automation.get_control_view_walker().ok()?;
    let root = automation.element_from_handle(hwnd.into()).ok()?;
    let mut found = Vec::new();
    collect(&automation, &walker, root, hwnd, 1500, Instant::now() + Duration::from_millis(700), 120, &mut found);
    let url = web_address(&found)?;
    Some(if url.contains("://") { url } else { format!("https://{url}") })
}

#[cfg(not(windows))]
pub fn window_web_address(_hwnd: isize) -> Option<String> {
    None
}

/// A web browser's window (or Izuki's own browser): its page follows the site rules.
#[cfg(windows)]
pub fn is_browser_window(hwnd: isize) -> bool {
    crate::browser::native_window() == Some(hwnd) || crate::smartcare::is_browser(&process_name(window_pid(hwnd)))
}

#[cfg(not(windows))]
pub fn is_browser_window(_hwnd: isize) -> bool {
    false
}

/// The address in the browser's address bar, if it's a real web page (not
/// a new tab or the browser's own settings).
fn web_address(controls: &[Control]) -> Option<String> {
    let bar = controls
        .iter()
        .find(|c| matches!(c.kind.as_str(), "Edit" | "ComboBox") && c.name.to_lowercase().contains("address"))?;
    let url = bar.value.trim().to_lowercase();
    let own = ["chrome://", "edge://", "about:", "brave://", "opera://", "vivaldi://", "file://", "chrome-extension://"];
    (!url.is_empty() && !url.contains(' ') && url.contains('.') && !own.iter().any(|p| url.starts_with(p))).then_some(url)
}

/// How long a blank page counts as "still loading". After that it's a page
/// that simply has no text (a game, a drawing app) — never waited on again.
const BLANK_LOADING: std::time::Duration = std::time::Duration::from_secs(15);
/// Not seen blank for this long: a later blank is a new load (a reload of
/// the same page), and gets its own 15 s again.
const BLANK_NEW_LOAD: std::time::Duration = std::time::Duration::from_secs(60);
/// The blank page: its address, when it was first and last seen blank.
static BLANK_SINCE: parking_lot::Mutex<Option<(String, std::time::Instant, std::time::Instant)>> = parking_lot::Mutex::new(None);

/// Whether `url`, blank right now, still counts as loading.
fn blank_for(url: &str, blank: bool) -> bool {
    let mut since = BLANK_SINCE.lock();
    if !blank {
        *since = None;
        return false;
    }
    let now = std::time::Instant::now();
    match since.as_mut() {
        Some((u, first, last)) if u == url && now.duration_since(*last) < BLANK_NEW_LOAD => {
            *last = now;
            now.duration_since(*first) < BLANK_LOADING
        }
        _ => {
            *since = Some((url.to_string(), now, now));
            true
        }
    }
}

/// The browser's "Stop loading this page" / "Stop (Esc)" button.
fn is_stop_loading(name: &str) -> bool {
    let n = name.trim().to_lowercase();
    n == "stop" || n.starts_with("stop loading") || n.starts_with("stop (")
}

#[cfg(windows)]
fn busy_cursor() -> bool {
    use windows::Win32::UI::WindowsAndMessaging::{GetCursorInfo, LoadCursorW, CURSORINFO, IDC_APPSTARTING, IDC_WAIT};
    unsafe {
        let mut ci = CURSORINFO { cbSize: std::mem::size_of::<CURSORINFO>() as u32, ..Default::default() };
        if GetCursorInfo(&mut ci).is_err() || ci.hCursor.is_invalid() {
            return false;
        }
        [IDC_WAIT, IDC_APPSTARTING]
            .into_iter()
            .any(|id| LoadCursorW(None, id).is_ok_and(|c| c == ci.hCursor))
    }
}

#[cfg(not(windows))]
fn busy_cursor() -> bool {
    false
}

#[cfg(test)]
mod loading_tests {
    #[test]
    fn knows_the_browsers_stop_button() {
        assert!(super::is_stop_loading("Stop loading this page"));
        assert!(super::is_stop_loading("Stop (Esc)"));
        assert!(!super::is_stop_loading("Stop sharing"));
        assert!(!super::is_stop_loading("Reload"));
    }

    fn bar(name: &str, value: &str) -> super::Control {
        super::Control {
            id: 1,
            kind: "Edit".into(),
            name: name.into(),
            rect: Default::default(),
            hidden: false,
            value: value.into(),
            focused: false,
            below: false,
            section: String::new(),
            identity: None,
        }
    }

    #[test]
    fn a_blank_page_only_counts_on_a_real_web_address() {
        let at = |v: &str| super::web_address(&[bar("Address and search bar", v)]);
        assert_eq!(at("sanjac.blackboard.com/ultra/course").as_deref(), Some("sanjac.blackboard.com/ultra/course"));
        assert_eq!(at("https://www.youtube.com/").as_deref(), Some("https://www.youtube.com/"));
        assert_eq!(at(""), None);
        assert_eq!(at("chrome://newtab/"), None);
        assert_eq!(at("edge://settings"), None);
        assert_eq!(at("what is the weather"), None);
        assert_eq!(super::web_address(&[bar("Search", "example.com")]), None);
    }

    #[test]
    fn a_blank_page_stops_counting_as_loading() {
        assert!(super::blank_for("a.example.com", true));
        assert!(super::blank_for("a.example.com", true));
        assert!(!super::blank_for("a.example.com", false));
        // Long blank: a page with no words, not a slow one.
        let now = std::time::Instant::now();
        *super::BLANK_SINCE.lock() = Some(("b.example.com".into(), now - super::BLANK_LOADING, now));
        assert!(!super::blank_for("b.example.com", true));
        // The same page reloaded a while later: a new load, waited on again.
        *super::BLANK_SINCE.lock() = Some(("b.example.com".into(), now - super::BLANK_NEW_LOAD * 2, now - super::BLANK_NEW_LOAD));
        assert!(super::blank_for("b.example.com", true));
        // Another page starts its own clock.
        assert!(super::blank_for("c.example.com", true));
        *super::BLANK_SINCE.lock() = None;
    }
}

/// "What apps are open?", "what do I have open?" — this PC's windows now
/// (not the connected accounts, and not Recall's "what did I have open").
pub fn is_open_apps_question(said: &str) -> bool {
    let s = said.to_lowercase();
    let what = ["what", "which"].iter().any(|w| s.contains(w));
    let things = ["apps", "programs", "windows", "applications"].iter().any(|w| s.contains(w));
    let now = [" open", "running"].iter().any(|w| s.contains(w));
    let words = format!(" {} ", s.replace(|c: char| !c.is_alphanumeric() && c != '\'', " "));
    // Now, on this PC: not the past (Recall), another device, a picture, or the Windows version.
    let elsewhere = [
        " connect", " link", " did ", " was ", " were ", " had ", " start", " should ", " earlier ", " yesterday ", " before ",
        " last ", " ago ", " phone ", " android ", " iphone ", " tablet ", " picture ", " image ", " photo ", " screenshot ",
        " version ", " update ",
    ];
    what && (things && now || s.contains("what do i have open") || s.contains("what's open on my") || s.contains("what is open on my"))
        && !elsewhere.iter().any(|w| words.contains(w))
}

/// The apps open on this PC now, in words (window titles, clipped).
pub fn open_apps_answer() -> String {
    const MAX: usize = 40;
    let mut all = open_windows(MAX + 1);
    if all.is_empty() {
        return "I can't see any app windows open right now.".into();
    }
    let capped = all.len() > MAX;
    all.truncate(MAX);
    let shown: Vec<String> = all.iter().take(12).map(|t| if t.chars().count() > 60 { format!("{}…", t.chars().take(59).collect::<String>()) } else { t.clone() }).collect();
    let more = all.len().saturating_sub(shown.len());
    let plus = if capped { "+" } else { "" };
    let tail = if more > 0 { format!("\n…and {more}{plus} more.") } else { String::new() };
    format!("Open now ({}{plus}):\n• {}{tail}", all.len(), shown.join("\n• "))
}

/// Every real app window that's open (title and whether it's minimised),
/// front to back — so the agent knows Blackboard is already open in a
/// background window and switches to it instead of hunting for it.
#[cfg(windows)]
pub fn open_windows(max: usize) -> Vec<String> {
    use windows::Win32::Graphics::Dwm::{DwmGetWindowAttribute, DWMWA_CLOAKED};
    use windows::Win32::UI::WindowsAndMessaging::{
        GetForegroundWindow, GetWindow, GetWindowLongW, GetWindowTextW, GetWindowThreadProcessId, IsIconic,
        IsWindowVisible, GWL_EXSTYLE, GW_HWNDFIRST, GW_HWNDNEXT, WS_EX_TOOLWINDOW,
    };
    let me = std::process::id();
    let mut out = Vec::new();
    unsafe {
        let Ok(mut hwnd) = GetWindow(GetForegroundWindow(), GW_HWNDFIRST) else { return out };
        for _ in 0..600 {
            if hwnd.0.is_null() || out.len() >= max {
                break;
            }
            let mut pid: u32 = 0;
            GetWindowThreadProcessId(hwnd, Some(&mut pid));
            let ex = GetWindowLongW(hwnd, GWL_EXSTYLE) as u32;
            let mut cloaked: u32 = 0;
            let _ = DwmGetWindowAttribute(hwnd, DWMWA_CLOAKED, (&mut cloaked as *mut u32).cast(), std::mem::size_of::<u32>() as u32);
            if pid != 0 && pid != me && IsWindowVisible(hwnd).as_bool() && ex & WS_EX_TOOLWINDOW.0 == 0 && cloaked == 0 {
                let mut buf = [0u16; 256];
                let n = GetWindowTextW(hwnd, &mut buf);
                if n > 0 {
                    let title = String::from_utf16_lossy(&buf[..n as usize]);
                    if title != "Program Manager" {
                        out.push(if IsIconic(hwnd).as_bool() { format!("{title} (minimised)") } else { title });
                    }
                }
            }
            hwnd = match GetWindow(hwnd, GW_HWNDNEXT) {
                Ok(next) => next,
                Err(_) => break,
            };
        }
    }
    out
}

#[cfg(not(windows))]
pub fn open_windows(_max: usize) -> Vec<String> {
    Vec::new()
}

/// Title of the window the user is working in, as extra context for the model.
#[cfg(windows)]
pub fn foreground_title() -> String {
    use windows::Win32::Foundation::HWND;
    use windows::Win32::UI::WindowsAndMessaging::GetWindowTextW;
    unsafe {
        let Some(raw) = target_window() else { return String::new() };
        let hwnd = HWND(raw as *mut core::ffi::c_void);
        let mut buf = [0u16; 512];
        let n = GetWindowTextW(hwnd, &mut buf);
        if n <= 0 {
            return String::new();
        }
        String::from_utf16_lossy(&buf[..n as usize])
    }
}

#[cfg(not(windows))]
pub fn foreground_title() -> String {
    String::new()
}

// ---------------------------------------------------------------------------
// Walking the screen ahead of time
// ---------------------------------------------------------------------------

/// A controls walk started early — while the user is still talking or
/// typing — so the ~1.3 s it takes is off the critical path by the time
/// the request goes to the model.
static PREFETCH: parking_lot::Mutex<Option<(std::time::Instant, Option<isize>, std::thread::JoinHandle<Vec<Control>>)>> =
    parking_lot::Mutex::new(None);

/// Controls just read, handed to the next `controls_fresh_or_now`.
fn keep_controls(controls: Vec<Control>) {
    *PREFETCH.lock() = Some((std::time::Instant::now(), target_window(), std::thread::spawn(move || controls)));
}

/// Start walking the target window's controls in the background.
pub fn prefetch_controls(max: usize) {
    let window = target_window();
    let handle = std::thread::spawn(move || list_controls(max));
    *PREFETCH.lock() = Some((std::time::Instant::now(), window, handle));
}

/// How old a prefetched walk may be and still be used.
///
/// This used to be 500 ms — shorter than the walk it was caching, which
/// takes about 900 ms on this laptop. The result was stale the moment it
/// finished, so the walk was thrown away and done again, every time: the
/// prefetch cost a background walk every few seconds and almost never saved
/// one. Three seconds is long enough to be worth something and still safe,
/// because the list is only reused while the same window is in front — and
/// while someone types into Izuki's own box, the app behind it isn't
/// changing. Every click is re-checked against live Windows state before it
/// happens regardless (`check_target`).
const PREFETCH_GOOD_FOR: std::time::Duration = std::time::Duration::from_millis(3000);

/// The walk started by `prefetch_controls` if it's recent — waiting for it
/// to finish if it's still going, rather than starting a second one beside
/// it — otherwise a fresh one.
pub fn controls_fresh_or_now(max: usize) -> Vec<Control> {
    let pending = PREFETCH.lock().take();
    if let Some((at, window, handle)) = pending {
        if window == target_window() && at.elapsed() < PREFETCH_GOOD_FOR {
            if let Ok(controls) = handle.join() {
                return controls;
            }
        }
    }
    list_controls(max)
}

pub fn invalidate_controls() { PREFETCH.lock().take(); }

#[cfg(test)]
mod direct_tests {
    use super::*;

    /// Live: IZUKI_TEST_HWND names a window of another app that draws its own title bar
    /// (a test Calculator frame; Notepad brings back old windows at the same spot).
    /// Its maximise button is pressed the new way, then pressed again to restore.
    #[cfg(windows)]
    #[test]
    #[ignore]
    fn live_window_button_on_another_apps_window() {
        use windows::Win32::Foundation::{HWND, RECT};
        use windows::Win32::UI::HiDpi::GetDpiForWindow;
        use windows::Win32::UI::WindowsAndMessaging::{GetWindowRect, IsZoomed};
        let raw: isize = std::env::var("IZUKI_TEST_HWND").expect("IZUKI_TEST_HWND").parse().unwrap();
        let h = HWND(raw as *mut core::ffi::c_void);
        // On top, so no other window covers its buttons (it's the test's own window).
        unsafe {
            use windows::Win32::UI::WindowsAndMessaging::{SetWindowPos, HWND_TOPMOST, SWP_NOACTIVATE, SWP_NOMOVE, SWP_NOSIZE};
            SetWindowPos(h, Some(HWND_TOPMOST), 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE).unwrap();
        }
        let at = || unsafe {
            let mut r = RECT::default();
            GetWindowRect(h, &mut r).unwrap();
            let s = f64::from(GetDpiForWindow(h).max(96)) / 96.0;
            let frame = if IsZoomed(h).as_bool() { (8.0 * s).round() as i32 } else { 0 };
            (r.right - frame - (46.0 * s * 1.5).round() as i32, r.top + frame + (18.0 * s).round() as i32)
        };
        let (x, y) = at();
        assert_eq!(window_button_at(x, y), Some("maximise"));
        let on = || true;
        assert_eq!(press_window_button(x, y, "maximise", None, &on), None, "no planned window: not pressed directly");
        assert!(matches!(press_window_button(x, y, "minimise", Some(raw), &on), Some(Err(_))), "another button than the one approved: not pressed");
        assert!(!unsafe { IsZoomed(h).as_bool() || windows::Win32::UI::WindowsAndMessaging::IsIconic(h).as_bool() });
        assert_eq!(press_window_button(x, y, "maximise", Some(raw), &on), Some(Ok("Maximised the window".into())));
        assert!(unsafe { IsZoomed(h).as_bool() });
        assert!(matches!(press_window_button(x, y, "maximise", Some(12345), &on), Some(Err(_))), "another window planned: re-planned, not clicked");
        assert!(unsafe { IsZoomed(h).as_bool() });
        let (x, y) = at();
        assert_eq!(press_window_button(x, y, "maximise", Some(raw), &on), Some(Ok("Restored the window to its size".into())));
        assert!(!unsafe { IsZoomed(h).as_bool() });
    }

    #[cfg(windows)]
    #[test]
    fn a_window_button_is_pressed_the_way_windows_does_it() {
        use windows::Win32::UI::WindowsAndMessaging::{SW_MAXIMIZE, SW_MINIMIZE, SW_RESTORE};
        assert_eq!(button_press("maximise", false).map(|(h, _)| h), Some(SW_MAXIMIZE));
        assert_eq!(button_press("maximise", true).map(|(h, _)| h), Some(SW_RESTORE), "a maximised window goes back to its size");
        assert_eq!(button_press("minimise", false).map(|(h, _)| h), Some(SW_MINIMIZE));
        assert!(button_press("close", false).is_none(), "close stays a real click");
        assert_eq!(window_reached(SW_MAXIMIZE, true, true, false), Some(true));
        assert_eq!(window_reached(SW_RESTORE, true, false, false), Some(true));
        assert_eq!(window_reached(SW_RESTORE, true, true, false), Some(false));
        assert_eq!(window_reached(SW_RESTORE, false, false, false), None, "a closed window is never a restore");
        assert_eq!(window_reached(SW_MINIMIZE, false, false, true), None);
    }

    #[test]
    fn open_apps_is_this_pcs_windows_now() {
        for s in ["what apps are open", "Which programs are running?", "what do I have open", "what's open on my pc", "what windows are open right now"] {
            assert!(is_open_apps_question(s), "{s}");
        }
        for s in ["what apps are connected", "what did i have open yesterday", "what apps should i open", "which apps start with windows", "open chrome",
            "what version of windows am i running", "which applications were open yesterday", "what programs were running earlier", "what apps had i open",
            "what windows are open on my phone", "what apps are open in this picture"] {
            assert!(!is_open_apps_question(s), "{s}");
        }
    }

    /// The real-desktop tests take turns: two test windows asked about at
    /// once from one process confuse UI Automation.
    static REAL: parking_lot::Mutex<()> = parking_lot::Mutex::new(());

    #[test]
    fn only_click_like_controls_are_pressed_directly() {
        assert!(presses_like_a_click("Button"));
        assert!(presses_like_a_click("Hyperlink"));
        assert!(presses_like_a_click("CheckBox"));
        assert!(!presses_like_a_click("ListItem"), "a file in a folder opens when pressed");
        assert!(!presses_like_a_click("TreeItem"));
        assert!(!presses_like_a_click("Edit"));
        assert!(!presses_like_a_click(""));
        // A list item is picked with one click and opened with two — both
        // through Windows; a button is never "double-pressed".
        assert!(clicks_directly("ListItem", false) && clicks_directly("ListItem", true));
        assert!(clicks_directly("ComboBox", false));
        assert!(!clicks_directly("Button", true));
        assert!(!clicks_directly("Pane", false));
    }

    #[test]
    fn a_direct_scroll_is_never_doubled_by_the_wheel() {
        assert!(!scrolled(0, Some(0.0), Some(0.0)), "nothing ran: the wheel may try");
        assert!(scrolled(3, Some(0.0), Some(12.0)));
        assert!(!scrolled(3, Some(100.0), Some(100.0)), "at the end already: the wheel may try");
        assert!(scrolled(3, None, Some(5.0)), "ran, position unknown: done, no wheel");
        assert!(scrolled(3, Some(5.0), None));
    }

    #[test]
    fn a_slider_moves_to_where_it_was_dragged() {
        // Across: left edge 0, right edge 1.
        assert_eq!(slider_fraction(true, 100, 0, 200, 20, 200, 10), 0.5);
        assert_eq!(slider_fraction(true, 100, 0, 200, 20, 50, 10), 0.0, "past the start");
        assert_eq!(slider_fraction(true, 100, 0, 200, 20, 400, 10), 1.0, "past the end");
        // Upright: the bottom is the start.
        assert_eq!(slider_fraction(false, 0, 100, 20, 200, 10, 250), 0.25);
    }

    /// Opt-in, on a real desktop (IZUKI_WINDOWS_REAL=1): a real one-line box
    /// is filled through Windows — no keys, and the mouse never moves.
    #[cfg(windows)]
    #[test]
    fn real_a_box_is_filled_without_keys_or_mouse() {
        let _turn = REAL.lock();
        use windows::core::w;
        use windows::Win32::Foundation::{HWND, LPARAM, WPARAM};
        use windows::Win32::UI::WindowsAndMessaging::{
            CreateWindowExW, DispatchMessageW, GetCursorPos, GetMessageW, GetWindowTextW, PostThreadMessageW, TranslateMessage, MSG,
            WM_QUIT, WS_BORDER, WS_EX_NOACTIVATE, WS_EX_TOPMOST, WS_POPUP, WS_VISIBLE,
        };
        if std::env::var("IZUKI_WINDOWS_REAL").is_err() {
            return;
        }
        let (tx, rx) = std::sync::mpsc::channel::<(isize, u32)>();
        let ui = std::thread::spawn(move || unsafe {
            // Like any app's window thread: COM on, so Windows can describe
            // the box to UI Automation.
            let _ = windows::Win32::System::Com::CoInitializeEx(None, windows::Win32::System::Com::COINIT_APARTMENTTHREADED);
            // A small window with a one-line box inside, like any app's.
            let frame = CreateWindowExW(WS_EX_TOPMOST | WS_EX_NOACTIVATE, w!("STATIC"), w!("Izuki test"), WS_POPUP | WS_VISIBLE | WS_BORDER, 240, 300, 300, 50, None, None, None, None)
                .expect("a test window");
            let h = CreateWindowExW(
                windows::Win32::UI::WindowsAndMessaging::WINDOW_EX_STYLE(0),
                w!("EDIT"),
                w!(""),
                windows::Win32::UI::WindowsAndMessaging::WS_CHILD | WS_VISIBLE | WS_BORDER,
                10,
                12,
                270,
                24,
                Some(frame),
                None,
                None,
                None,
            )
            .expect("a test box");
            let _ = tx.send((h.0 as isize, windows::Win32::System::Threading::GetCurrentThreadId()));
            let mut msg = MSG::default();
            while GetMessageW(&mut msg, None, 0, 0).as_bool() {
                let _ = TranslateMessage(&msg);
                DispatchMessageW(&msg);
            }
        });
        let (raw, thread) = rx.recv().unwrap();
        let h = HWND(raw as *mut core::ffi::c_void);
        std::thread::sleep(std::time::Duration::from_millis(400));
        let mut before = windows::Win32::Foundation::POINT::default();
        let _ = unsafe { GetCursorPos(&mut before) };
        // The box as UI Automation finds it from its parent window (the way
        // the screen list walks an app).
        let el = {
            let a = uiautomation::UIAutomation::new().expect("UI Automation");
            let parent = unsafe { windows::Win32::UI::WindowsAndMessaging::GetParent(h) }.expect("its window");
            let frame = a.element_from_handle(parent.into());
            let frame = frame.expect("the window");
            let cond = a.create_true_condition().expect("a condition");
            frame.find_first(uiautomation::types::TreeScope::Descendants, &cond).expect("the box")
        };
        let ok = fills_directly(&el);
        let filled = ok && fill_with(&el, "hello from izuki", false).expect("no error");
        let mut buf = [0u16; 64];
        let n = unsafe { GetWindowTextW(h, &mut buf) };
        let text = String::from_utf16_lossy(&buf[..n.max(0) as usize]);
        let mut after = windows::Win32::Foundation::POINT::default();
        let _ = unsafe { GetCursorPos(&mut after) };
        unsafe {
            let _ = PostThreadMessageW(thread, WM_QUIT, WPARAM(0), LPARAM(0));
        }
        let _ = ui.join();
        assert!(ok, "a one-line box is one Izuki fills directly");
        assert!(filled);
        assert_eq!(text, "hello from izuki", "the box really holds it");
        assert_eq!((before.x, before.y), (after.x, after.y), "the mouse never moved");
    }

    /// Opt-in, on a real desktop (IZUKI_WINDOWS_REAL=1): a real Windows tick
    /// box is ticked through Windows itself — the mouse never moves.
    #[cfg(windows)]
    #[test]
    fn real_a_tick_box_is_pressed_without_the_mouse() {
        let _turn = REAL.lock();
        use windows::core::w;
        use windows::Win32::Foundation::{HWND, LPARAM, WPARAM};
        use windows::Win32::UI::WindowsAndMessaging::{
            CreateWindowExW, DispatchMessageW, GetCursorPos, GetMessageW, PostThreadMessageW, SendMessageW, TranslateMessage, BM_GETCHECK,
            BS_AUTOCHECKBOX, MSG, WINDOW_STYLE, WM_QUIT, WS_BORDER, WS_EX_NOACTIVATE, WS_EX_TOPMOST, WS_POPUP, WS_VISIBLE,
        };
        if std::env::var("IZUKI_WINDOWS_REAL").is_err() {
            return;
        }
        // The box lives on its own thread with its own messages, like an app's.
        let (tx, rx) = std::sync::mpsc::channel::<(isize, u32)>();
        let ui = std::thread::spawn(move || unsafe {
            let h = CreateWindowExW(
                WS_EX_TOPMOST | WS_EX_NOACTIVATE,
                w!("BUTTON"),
                w!("Izuki test box"),
                WS_POPUP | WS_VISIBLE | WS_BORDER | WINDOW_STYLE(BS_AUTOCHECKBOX as u32),
                220,
                220,
                220,
                40,
                None,
                None,
                None,
                None,
            )
            .expect("a test tick box");
            let _ = tx.send((h.0 as isize, windows::Win32::System::Threading::GetCurrentThreadId()));
            let mut msg = MSG::default();
            while GetMessageW(&mut msg, None, 0, 0).as_bool() {
                let _ = TranslateMessage(&msg);
                DispatchMessageW(&msg);
            }
        });
        let (raw, thread) = rx.recv().unwrap();
        let h = HWND(raw as *mut core::ffi::c_void);
        std::thread::sleep(std::time::Duration::from_millis(400));
        let mut before = windows::Win32::Foundation::POINT::default();
        let _ = unsafe { GetCursorPos(&mut before) };
        let checked = || unsafe { SendMessageW(h, BM_GETCHECK, Some(WPARAM(0)), Some(LPARAM(0))).0 } == 1;
        assert!(!checked());
        // The box itself, as Windows lists it — pressed the way press_at
        // presses what it finds under a point (a Windows shell layer can sit
        // over any spot of a real desktop; press_at then rightly refuses).
        let el = uiautomation::UIAutomation::new().and_then(|a| a.element_from_handle(h.into())).expect("the box");
        assert_eq!(el.get_name().unwrap_or_default(), "Izuki test box");
        let pressed = press_element(&el).expect("no error");
        std::thread::sleep(std::time::Duration::from_millis(300));
        let mut after = windows::Win32::Foundation::POINT::default();
        let _ = unsafe { GetCursorPos(&mut after) };
        let ticked = checked();
        unsafe {
            let _ = PostThreadMessageW(thread, WM_QUIT, WPARAM(0), LPARAM(0));
        }
        let _ = ui.join();
        assert!(pressed, "pressed through Windows");
        assert!(ticked, "the box really is ticked");
        assert_eq!((before.x, before.y), (after.x, after.y), "the mouse never moved");
    }
}

#[cfg(test)]
mod lock_tests {
    #[test]
    fn identity_distinguishes_unnamed_options_and_changed_labels() {
        use super::*;
        let mut target = ControlIdentity { runtime_id: vec![42, 7], window: 1, rect: Rect::default(), kind: "RadioButton".into(), name: String::new() };
        assert!(matches_identity(&target, &[42, 7], "RadioButton", ""));
        assert!(!matches_identity(&target, &[42, 8], "RadioButton", ""));
        assert!(!matches_identity(&target, &[42, 7], "Button", ""));
        target.name = "Answer A".into();
        assert!(!matches_identity(&target, &[42, 7], "RadioButton", "Answer B"));
        target.runtime_id.clear();
        assert!(!matches_identity(&target, &[], "RadioButton", "Answer A"));
    }

    #[test]
    fn short_names_do_not_match_another_action_prefix() {
        assert!(super::same_name("X", "x"));
        assert!(super::same_name("+", "+"));
        assert!(!super::same_name("Delete", "X"));
        assert!(!super::same_name("", ""));
        assert!(super::same_name("NEXT", "Next"));
        assert!(!super::same_name("Next question", "Next"));
        assert!(!super::same_name("Answer ABC", "Answer A"));
    }
    /// `cargo test lock_check -- --ignored --nocapture` — prints whether Windows is locked right now, and how long checking takes.
    #[test]
    #[ignore]
    fn lock_check() {
        let t = std::time::Instant::now();
        let locked = super::screen_locked();
        println!("locked: {locked} (checked in {} ms)", t.elapsed().as_millis());
    }
}

#[cfg(all(test, windows))]
mod taskbar_live {
    /// Run by hand: the taskbar is at the bottom of the main screen, the
    /// middle of the screen isn't.
    #[test]
    #[ignore]
    fn knows_the_taskbar() {
        use windows::Win32::UI::WindowsAndMessaging::{GetSystemMetrics, SM_CXSCREEN, SM_CYSCREEN};
        let (w, h) = unsafe { (GetSystemMetrics(SM_CXSCREEN), GetSystemMetrics(SM_CYSCREEN)) };
        println!("bottom middle on taskbar: {}", super::on_taskbar(w / 2, h - 5));
        println!("screen middle on taskbar: {}", super::on_taskbar(w / 2, h / 2));
        assert!(super::on_taskbar(w / 2, h - 5));
        assert!(!super::on_taskbar(w / 2, h / 2));
    }
}

/// The window in front right now (as a number), if any.
#[cfg(windows)]
pub fn foreground_hwnd() -> Option<isize> {
    use windows::Win32::UI::WindowsAndMessaging::GetForegroundWindow;
    let h = unsafe { GetForegroundWindow() };
    (!h.is_invalid()).then_some(h.0 as isize)
}

#[cfg(not(windows))]
pub fn foreground_hwnd() -> Option<isize> {
    None
}

#[cfg(all(test, windows))]
mod tuck_test {
    /// A minimised held window comes back behind the others without taking
    /// focus, a second minimise lets go, and letting go of a tucked window
    /// minimises it again. Uses its own blank window only.
    /// `cargo test --lib tuck_test -- --ignored`
    #[test]
    #[ignore]
    fn minimised_held_window_is_tucked_behind_and_put_back() {
        use windows::core::w;
        use windows::Win32::UI::WindowsAndMessaging::*;
        let h = unsafe { CreateWindowExW(WINDOW_EX_STYLE(0), w!("STATIC"), w!("izuki tuck test"), WS_OVERLAPPEDWINDOW | WS_VISIBLE, 40, 40, 300, 200, None, None, None, None) }.unwrap();
        let raw = h.0 as isize;
        let iconic = || unsafe { IsIconic(h).as_bool() };
        unsafe {
            let _ = ShowWindow(h, SW_SHOWMINNOACTIVE);
        }
        assert!(iconic());
        let front = unsafe { GetForegroundWindow() };
        super::hold_window(Some(raw));
        assert_eq!(super::held_window(), Some(raw), "tucked, still held");
        assert!(!iconic(), "brought back from the taskbar");
        assert_eq!(unsafe { GetForegroundWindow() }, front, "no focus taken");
        super::hold_window(None);
        assert!(iconic(), "put back on the taskbar when Izuki lets go");
        super::hold_window(Some(raw));
        assert_eq!(super::held_window(), Some(raw));
        unsafe {
            let _ = ShowWindow(h, SW_SHOWMINNOACTIVE);
        }
        assert_eq!(super::held_window(), None, "minimised again: the person means it");
        super::hold_window(None);
        unsafe {
            let _ = DestroyWindow(h);
        }
    }
}

#[cfg(all(test, windows))]
mod look_timing {
    /// How long a look takes on a real, busy page (the Fast Action Engine
    /// baseline). Read-only: it opens its own Edge window on the website's
    /// home page, never clicks or types, prints counts and times only, and
    /// closes the window. `cargo test --lib look_timing -- --ignored --nocapture`
    #[test]
    #[ignore]
    fn look_timing() {
        crate::automation::make_dpi_aware();
        let page = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../docs/index.html").canonicalize().unwrap();
        let profile = std::env::temp_dir().join(format!("izuki-look-timing-{}", std::process::id()));
        let edge = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
        let mut browser = std::process::Command::new(edge)
            .args(["--no-first-run", "--no-default-browser-check", "--new-window", "--window-size=1280,900"])
            .arg(format!("--user-data-dir={}", profile.display()))
            .arg(format!("file:///{}", page.display().to_string().replace('\\', "/").trim_start_matches("//?/")))
            .spawn()
            .expect("edge");
        std::thread::sleep(std::time::Duration::from_secs(6));
        // Look at Edge's own window, whatever is in front (held, as during a task).
        let automation = uiautomation::UIAutomation::new().unwrap();
        let cond = automation.create_property_condition(uiautomation::types::UIProperty::ProcessId, (browser.id() as i32).into(), None).unwrap();
        let window = automation.get_root_element().unwrap().find_first(uiautomation::types::TreeScope::Children, &cond).expect("the test's Edge window");
        let raw: isize = window.get_native_window_handle().unwrap().into();
        super::hold_window(Some(raw));
        let front = Some(raw);
        let mut times = Vec::new();
        let mut count = 0;
        for _ in 0..4 {
            super::invalidate_controls();
            let t = std::time::Instant::now();
            count = super::list_controls(200).len();
            times.push(t.elapsed().as_millis());
        }
        let t = std::time::Instant::now();
        for _ in 0..5 {
            let _ = uiautomation::UIAutomation::new();
        }
        let new_ms = t.elapsed().as_millis() / 5;
        println!("look timing: front window {front:?}, {count} controls listed, looks took {times:?} ms (first, then warm); making a UIAutomation costs {new_ms} ms");

        // The two ways of reading the same window, back to back: with a
        // look's real limits, and with no time limit (the whole page), so
        // the speed and the list itself can be compared.
        let walker = automation.get_control_view_walker().unwrap();
        let request = super::CachedNode::request(&automation).unwrap();
        let window_rect = window.get_bounding_rectangle().ok().map(|r| super::to_rect(&r));
        let read = |cached: bool, limit_ms: u64| {
            let root = automation.element_from_handle(raw.into()).unwrap();
            let mut out = Vec::new();
            let t = std::time::Instant::now();
            let deadline = t + std::time::Duration::from_millis(limit_ms);
            let live = super::LiveNode::new(root, &walker);
            if cached {
                let super::LiveNode { el, seen, .. } = live;
                super::walk(super::CachedNode { el, request: &request, seen }, window_rect, raw, 100_000, deadline, 100_000, &mut out);
            } else {
                super::walk(live, window_rect, raw, 100_000, deadline, 100_000, &mut out);
            }
            let names: std::collections::BTreeSet<String> = out.iter().map(|c| format!("{} {}", c.kind, c.name)).collect();
            (t.elapsed().as_millis(), out.len(), names)
        };
        for (label, limit) in [("in a look's 900 ms", 900u64), ("whole page, no limit", 60_000)] {
            let (live_ms, live_n, live_names) = read(false, limit);
            let (cached_ms, cached_n, cached_names) = read(true, limit);
            let (live_ms2, _, _) = read(false, limit);
            let (cached_ms2, _, _) = read(true, limit);
            let only_live = live_names.difference(&cached_names).count();
            let only_cached = cached_names.difference(&live_names).count();
            println!("  {label}: live {live_n} controls in {live_ms}/{live_ms2} ms; cached {cached_n} controls in {cached_ms}/{cached_ms2} ms; only live {only_live}, only cached {only_cached}");
        }
        let _ = browser.kill();
        super::hold_window(None);
        let _ = std::process::Command::new("taskkill").args(["/F", "/T", "/PID", &browser.id().to_string()]).output();
        // Edge can relaunch itself: close anything still on the test's profile.
        let name = profile.file_name().unwrap().to_string_lossy().to_string();
        let _ = std::process::Command::new("powershell").args(["-NoProfile", "-Command", &format!("Get-CimInstance Win32_Process -Filter \"Name='msedge.exe'\" | Where-Object {{ $_.CommandLine -like '*{name}*' }} | ForEach-Object {{ Stop-Process -Id $_.ProcessId -Force }}")]).output();
        std::thread::sleep(std::time::Duration::from_millis(500));
        let _ = std::fs::remove_dir_all(&profile);
    }
}

#[cfg(test)]
mod held_target_tests {
    use super::{background_pick, pick_named, same_app};

    /// Background work stays in the window it holds: closed, minimised again
    /// or a reused handle all stop it, and the window in front never stands in.
    #[test]
    fn a_lost_held_window_is_never_swapped_for_the_front_one() {
        let front = || Some(77);
        assert_eq!(background_pick(true, Some(5), front).unwrap(), 5, "still held: that window");
        let lost = background_pick(true, None, front).unwrap_err().to_string();
        assert!(lost.starts_with("target_lost:"), "{lost}");
        assert_eq!(background_pick(false, None, front).unwrap(), 77, "nothing held yet: the window in front");
        assert!(background_pick(false, None, || None).unwrap_err().to_string().starts_with("needs_front:"));
    }

    #[test]
    fn a_reused_window_handle_from_another_app_is_not_the_held_one() {
        assert!(same_app(4100, 4100));
        assert!(!same_app(4100, 9300), "Windows gave the handle to another app's window");
        if cfg!(windows) {
            assert!(!same_app(0, 0), "a window that's gone has no app");
        }
    }

    /// A name alone never picks one of two look-alikes (a decoy "Send").
    #[test]
    fn two_controls_of_one_name_need_the_planned_spot() {
        assert_eq!(pick_named(vec![("send", false)], true), Some("send"), "one, and the whole window was searched");
        assert_eq!(pick_named(vec![("send", false)], false), None, "a cut-short search may have missed a second");
        assert_eq!(pick_named(vec![("send", true)], false), Some("send"), "cut short, but at the spot");
        assert_eq!(pick_named(vec![("decoy", false), ("send", true)], true), Some("send"));
        assert_eq!(pick_named(vec![("decoy", false), ("send", false)], true), None, "two, neither at the spot: a guess");
        assert_eq!(pick_named(vec![("a", true), ("b", true)], true), None, "two at the spot: still a guess");
        assert_eq!(pick_named::<&str>(vec![], true), None);
    }

    /// Real windows: a held window that closes, or is minimised a second
    /// time, stops Background work. Uses its own blank windows only.
    /// `cargo test --lib held_target_tests -- --ignored`
    #[cfg(windows)]
    #[test]
    #[ignore]
    fn a_closed_or_reminimised_held_window_stops_background_work() {
        use windows::core::w;
        use windows::Win32::UI::WindowsAndMessaging::*;
        let make = || unsafe { CreateWindowExW(WINDOW_EX_STYLE(0), w!("STATIC"), w!("izuki held test"), WS_OVERLAPPEDWINDOW | WS_VISIBLE, 40, 40, 300, 200, None, None, None, None) }.unwrap();
        let h = make();
        super::hold_window(Some(h.0 as isize));
        assert_eq!(super::background_target().unwrap(), h.0 as isize);
        unsafe { let _ = DestroyWindow(h); }
        assert!(super::held_lost());
        assert!(super::background_target().unwrap_err().to_string().starts_with("target_lost:"), "closed: stop");
        super::hold_window(None);

        let h = make();
        super::hold_window(Some(h.0 as isize));
        unsafe { let _ = ShowWindow(h, SW_SHOWMINNOACTIVE); }
        assert!(super::background_target().is_ok(), "minimised once: tucked behind, still held");
        unsafe { let _ = ShowWindow(h, SW_SHOWMINNOACTIVE); }
        assert!(super::background_target().unwrap_err().to_string().starts_with("target_lost:"), "minimised again: stop");
        super::hold_window(None);
        unsafe { let _ = DestroyWindow(h); }
    }
}

#[cfg(test)]
mod launch_tests {
    use super::*;
    use std::collections::HashSet;

    /// An app Izuki opens in Background or Automatic: only its own new
    /// window is held next. The person's window, an app that was already
    /// open or nothing new: no window at all, so the next step stops,
    /// never acting in the old window or whatever is in front.
    #[test]
    fn an_opened_app_is_held_only_through_its_own_new_window() {
        let known: HashSet<isize> = [10, 20].into();
        let apps: HashSet<u32> = [1, 2].into();
        assert_eq!(launched_window(&known, &apps, Some((30, 3)), false), Some((30, 3)), "the new app's new window");
        assert_eq!(launched_window(&known, &apps, Some((30, 3)), true), None, "the person touched something: it may be theirs");
        assert_eq!(launched_window(&known, &apps, Some((31, 2)), false), None, "a new window of an app that was already open");
        assert_eq!(launched_window(&known, &apps, Some((20, 2)), false), None, "a window that was there before");
        assert_eq!(launched_window(&known, &apps, Some((32, 0)), false), None, "no app behind it");
        assert_eq!(launched_window(&known, &apps, None, false), None);

        let _one = HOLD_TEST.lock();
        // The old target and a window it came from (handles no window has: nothing is looked at).
        hold_window(Some(0x7ffe_4321));
        CAME_FROM.lock().push((0x7ffe_9999, 7));
        settle_launch(None);
        assert_eq!(background_target().unwrap_err().to_string(), LAUNCH_UNBOUND, "never the old window or the one in front");
        assert!(held_lost());
        assert_eq!(lost_reason(), LAUNCH_UNBOUND);
        assert!(CAME_FROM.lock().is_empty(), "no older window to go back to");
        follow_or_hold(false);
        assert_eq!(*HELD.lock(), Some(UNBOUND), "a later look doesn't pick up the window in front either");

        hold_window(Some(0x7ffe_4321));
        let old = *HELD.lock();
        settle_launch(Some((0x7ffe_5555, 9)));
        assert_eq!(*HELD.lock(), Some((0x7ffe_5555, 9)), "the opened app's window is held");
        assert_eq!(CAME_FROM.lock().last().copied(), old, "and the old one only to come back to when it closes");
        hold_window(None);
    }
}

#[cfg(test)]
mod follow_tests {
    use super::{follow_pick, Follow};

    /// The hold after a look, in Background or Automatic mode: only a window
    /// Izuki's own step caused (new, and owned by the held window) is followed,
    /// never the person's window, a pop-up that just appeared, or another
    /// window of the same app; a lost hold goes back where it came from, or stays lost.
    #[test]
    fn background_follows_only_a_window_izuki_opened() {
        let strict = true;
        assert_eq!(follow_pick(strict, None, false, Some(9), false, false, false), Follow::Take(9), "the task's first look");
        assert_eq!(follow_pick(strict, Some(1), false, Some(9), false, true, false), Follow::Into(9), "the held window's new dialog, person idle: Izuki's step opened it");
        assert_eq!(follow_pick(strict, Some(1), false, Some(9), false, false, false), Follow::Keep, "an unrelated window in front (a new notification, a second browser window): not followed");
        assert_eq!(follow_pick(strict, Some(1), false, Some(9), true, true, false), Follow::Keep, "the person moved: theirs, not followed");
        assert_eq!(follow_pick(strict, Some(1), true, Some(9), false, true, true), Follow::Back, "the dialog closed: back to its window");
        assert_eq!(follow_pick(strict, Some(1), true, Some(9), false, true, false), Follow::Keep, "lost with nowhere to go back to: stays lost, even for a new window");
        assert_eq!(follow_pick(strict, Some(1), false, Some(1), false, false, false), Follow::Keep);
    }

    #[test]
    fn in_front_of_you_a_switch_izuki_made_is_followed_but_never_a_lost_hold() {
        let focus = false;
        assert_eq!(follow_pick(focus, Some(1), false, Some(9), false, false, false), Follow::Into(9), "Izuki switched apps where you could see it");
        assert_eq!(follow_pick(focus, Some(1), false, Some(9), true, false, false), Follow::Keep);
        assert_eq!(follow_pick(focus, Some(1), true, Some(9), false, false, false), Follow::Keep, "lost stays lost");
    }
}

#[cfg(test)]
mod press_outcome_tests {
    use super::{press_confirmed, press_unconfirmed, scroll_outcome, shows_exactly, Pressed, PRESS_ORDER};

    /// A background press is "done" only when the control itself shows it:
    /// a window that changed somewhere else proves nothing.
    #[test]
    fn a_press_is_confirmed_only_by_its_own_control() {
        assert!(press_confirmed(Pressed::Toggle, Some("Off"), Some("On")));
        assert!(!press_confirmed(Pressed::Toggle, Some("Off"), Some("Off")));
        assert!(!press_confirmed(Pressed::Toggle, Some("Off"), None), "unreadable after (gone): not a flip");
        assert!(!press_confirmed(Pressed::Toggle, None, Some("On")), "unreadable before: nothing to compare");
        assert!(press_confirmed(Pressed::Expand, Some("Collapsed"), Some("Expanded")));
        assert!(press_confirmed(Pressed::Expand, Some("Expanded"), Some("Collapsed")));
        assert!(!press_confirmed(Pressed::Expand, Some("Collapsed"), Some("PartiallyExpanded")), "not the intended change");
        assert!(!press_confirmed(Pressed::Expand, Some("Collapsed"), None));
        assert!(press_confirmed(Pressed::Select, Some("false"), Some("true")));
        assert!(!press_confirmed(Pressed::Select, Some("false"), Some("false")), "something else changed, but it isn't chosen");
        assert!(!press_confirmed(Pressed::Select, Some("false"), None));
        assert!(!press_confirmed(Pressed::Select, None, Some("true")), "unreadable before: maybe chosen already, not by this press");
        assert!(!press_confirmed(Pressed::Select, Some("true"), Some("true")), "already chosen: the press showed nothing");
        for how in [Pressed::Invoke, Pressed::Legacy] {
            assert!(!press_confirmed(how, Some("x"), Some("y")), "{how:?}: a button shows nothing of its own");
        }
        // A switch that also offers Invoke is flipped through Toggle, so its
        // own state can confirm it; a menu button keeps Invoke over Expand.
        let pick = |offers: &[Pressed]| PRESS_ORDER.into_iter().find(|h| offers.contains(h));
        assert_eq!(pick(&[Pressed::Invoke, Pressed::Toggle]), Some(Pressed::Toggle));
        assert_eq!(pick(&[Pressed::Expand, Pressed::Invoke]), Some(Pressed::Invoke));
        assert_eq!(pick(&[Pressed::Legacy]), Some(Pressed::Legacy));
        assert_eq!(pick(&[]), None);
        assert!(press_unconfirmed("Send", true).contains("nothing shows it was this press"));
        assert!(press_unconfirmed("Send", false).contains("nothing in the app changed"));
    }

    #[test]
    fn a_set_box_must_show_exactly_the_text() {
        assert!(shows_exactly("Hello Sam", "Hello Sam"));
        assert!(!shows_exactly("hello sam", "Hello Sam"), "case counts");
        assert!(!shows_exactly("Re: Hello Sam and more", "Hello Sam"), "a box that only contains it isn't it");
        assert!(!shows_exactly("", "Hello Sam"), "an empty read-back is not the text");
    }

    #[test]
    fn a_scroll_is_done_only_when_it_moved_and_nothing_failed() {
        assert!(scroll_outcome(Some(0.0), Some(20.0), None).is_ok());
        assert!(scroll_outcome(Some(0.0), Some(20.0), Some("E_FAIL".into())).unwrap_err().contains("part of the way"));
        assert!(scroll_outcome(Some(0.0), Some(0.0), Some("E_FAIL".into())).unwrap_err().contains("didn't go through"));
        assert!(scroll_outcome(None, None, None).unwrap_err().contains("couldn't be read"));
        assert!(scroll_outcome(Some(100.0), Some(100.0), None).unwrap_err().contains("at the end"));
    }
}

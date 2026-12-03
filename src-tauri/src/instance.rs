//! Which Izuki this is: the one the person uses, or a development or test copy.
//!
//! The installed app is one instance: a second launch hands over to the first
//! (tauri-plugin-single-instance, keyed by the app id) and exits.
//!
//! A test copy (any debug build, or `IZUKI_INSTANCE=name` on any build) is
//! kept out of the person's way. A QA build once ran beside the real app on
//! the same app id, ports, microphone, tray, global keys and overlay. It has:
//! - its own app id (`com.novaizuki.izuki.<name>`), so its own single-instance
//!   lock and its own WebView2 storage;
//! - its own data folders (`Izuki-<name>`), so its own settings, keys, history
//!   and browser-extension pairing;
//! - its own ports, so the person's browser extension and phone stay paired
//!   with the real app;
//! - no tray icon, global keys, wake word, autostart, self-update, chat
//!   bridges, PC care or Windows look changes, and an overlay that never
//!   covers the screen.
//!
//! `IZUKI_TEST_DESKTOP=1` gives a test copy the overlay, keys, tray and
//! microphone back, for a test that needs the real desktop (it then shares
//! them with the real app, knowingly).

use std::sync::OnceLock;

static NAME: OnceLock<Option<String>> = OnceLock::new();

/// The instance name from `IZUKI_INSTANCE` (or "dev" for a debug build):
/// letters, digits and dashes only, at most 24. `None`: the real app.
fn name_from(env: Option<&str>, debug: bool) -> Option<String> {
    // Asked for a test copy but the name has nothing usable ("!!!"): still
    // a test copy, never the person's own Izuki.
    if env.is_some_and(|e| !e.trim().is_empty()) && !env.unwrap_or("").chars().any(|c| c.is_ascii_alphanumeric() || c == '-') {
        return Some("test".into());
    }
    let clean: String = env
        .unwrap_or("")
        .trim()
        .chars()
        .map(|c| c.to_ascii_lowercase())
        .filter(|c| c.is_ascii_alphanumeric() || *c == '-')
        .take(24)
        .collect();
    match (clean.is_empty(), debug) {
        (false, _) => Some(clean),
        (true, true) => Some("dev".into()),
        (true, false) => None,
    }
}

/// This copy's name, if it's a development or test copy.
pub fn name() -> Option<&'static str> {
    NAME.get_or_init(|| name_from(std::env::var("IZUKI_INSTANCE").ok().as_deref(), cfg!(debug_assertions))).as_deref()
}

/// A development or test copy (not the app people use).
pub fn is_test() -> bool {
    name().is_some()
}

/// The test copy was asked to use the real desktop (`IZUKI_TEST_DESKTOP=1`).
fn on_desktop() -> bool {
    std::env::var("IZUKI_TEST_DESKTOP").as_deref() == Ok("1")
}

/// Uses the person's desktop: tray, global keys, microphone, overlay on top.
pub fn owns_desktop() -> bool {
    !is_test() || on_desktop()
}

/// The data folder's name: "Izuki", or "Izuki-<name>" for a test copy.
pub fn folder() -> String {
    folder_for(name())
}

fn folder_for(name: Option<&str>) -> String {
    name.map_or_else(|| "Izuki".to_string(), |n| format!("Izuki-{n}"))
}

/// The app id: the real one, or `<id>.<name>` for a test copy.
pub fn identifier(base: &str) -> String {
    name().map_or_else(|| base.to_string(), |n| format!("{base}.{n}"))
}

/// A local port: the real one, or one moved by a step of its own per name
/// (`base + 1000 + 2 × (0..1000)`). The bridge (47615, odd) and the phone
/// link (47616, even) keep their parity, so one copy's bridge never takes
/// another's link; two names share a pair only 1 time in 1000, and a busy
/// port is logged and waited for (ext.rs, link.rs).
pub fn port(base: u16) -> u16 {
    port_for(base, name())
}

fn port_for(base: u16, name: Option<&str>) -> u16 {
    let Some(n) = name else { return base };
    let step = n.bytes().fold(0u32, |h, b| h.wrapping_mul(31).wrapping_add(b as u32)) % 1000;
    base + 1000 + (step as u16) * 2
}

/// "Izuki" in a window title: a test copy says which one it is.
pub fn title(base: &str) -> String {
    name().map_or_else(|| base.to_string(), |n| format!("{base} (test: {n})"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_real_app_is_only_a_release_build_without_a_name() {
        assert_eq!(name_from(None, false), None);
        assert_eq!(name_from(Some("  "), false), None);
        assert_eq!(name_from(None, true).as_deref(), Some("dev"), "every debug build is a test copy");
        assert_eq!(name_from(Some("QA 2/../x"), false).as_deref(), Some("qa2x"), "only a safe folder name");
        assert_eq!(name_from(Some("freebuff-qa"), true).as_deref(), Some("freebuff-qa"));
        assert_eq!(name_from(Some("!!!"), false).as_deref(), Some("test"), "never the real app by a bad name");
    }

    #[test]
    fn a_test_copy_has_its_own_folder_and_ports() {
        assert_eq!(folder_for(None), "Izuki");
        assert_eq!(folder_for(Some("dev")), "Izuki-dev");
        assert_eq!(port_for(47615, None), 47615);
        for n in ["dev", "qa", "freebuff-qa", "claude"] {
            let p = port_for(47615, Some(n));
            assert!((48615..50615).contains(&p), "{n}: {p}");
            assert_ne!(port_for(47616, Some(n)), p, "the bridge and the phone link never share one");
            assert_ne!(port_for(47616, Some(n)), 47616);
        }
        assert_ne!(port_for(47615, Some("dev")), port_for(47615, Some("qa")));
        assert_ne!(port_for(47615, Some("qa")), port_for(47615, Some("qa2")), "CodeRabbit's pair");
        for (a, b) in [("qa", "qa2"), ("dev", "freebuff-qa"), ("claude", "qa")] {
            assert_ne!(port_for(47615, Some(a)), port_for(47616, Some(b)), "a bridge never takes a link");
        }
    }
}

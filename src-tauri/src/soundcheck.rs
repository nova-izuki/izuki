//! "Why is my sound so low?": the real answer from Windows, not a guess. The
//! PC's own volume and mute, and every app's own slider in the Volume Mixer
//! (where an app can sit at 4% while the PC is at 66%), then one plain line
//! on what's wrong. "Fix my sound" puts those back.
//!
//! shortcut: only apps with sound open are seen (Windows lists no slider for
//! the rest), so ask while it plays; reading the stored per-app levels would
//! cover quiet apps if that turns out to matter.

/// What Windows says right now.
#[derive(Debug, Clone, PartialEq)]
pub struct Sound {
    /// The PC's volume, 0–100.
    pub master: u8,
    pub muted: bool,
    /// Each app making sound: (its name as people say it, its slider 0–100, muted).
    pub apps: Vec<(String, u8, bool)>,
}

/// An app's slider this low, with the PC's volume up, is what's wrong.
const LOW_APP: u8 = 30;
/// The PC's own volume this low is what's wrong.
const LOW_MASTER: u8 = 15;

pub fn is_question(said: &str) -> bool {
    let t = said.to_lowercase().replace(['’', '\''], "");
    [
        "volume is low", "volume is so low", "volume low", "volume so low", "sound is low", "sound is so low", "sound low", "sound so low",
        "too quiet", "so quiet", "cant hear", "can not hear", "cannot hear", "no sound", "sound not working", "sound isnt working",
        "sound stopped", "audio not working", "audio isnt working", "check my sound", "check my volume", "check the sound", "check the volume",
        "why is my volume", "why is my sound", "why is the sound", "why is the volume", "sound check",
    ]
    .iter()
    .any(|w| t.contains(w))
}

pub fn is_fix(said: &str) -> bool {
    let t = said.to_lowercase();
    ["fix my sound", "fix my volume", "fix the sound", "fix the volume", "fix my audio", "fix the audio"].iter().any(|w| t.contains(w))
}

/// "chrome.exe" → "Chrome".
fn pretty(app: &str) -> String {
    let base = app.trim_end_matches(".exe");
    match base {
        "msedge" => "Edge".into(),
        _ => {
            let mut c = base.chars();
            c.next().map(|f| f.to_uppercase().collect::<String>() + c.as_str()).unwrap_or_default()
        }
    }
}

/// The apps turned down or muted on their own slider.
fn low_apps(s: &Sound) -> Vec<&(String, u8, bool)> {
    s.apps.iter().filter(|(_, level, muted)| *muted || *level < LOW_APP).collect()
}

/// What's wrong, in a sentence or two, and whether "fix my sound" would help.
pub fn explain(s: &Sound) -> (String, bool) {
    if s.muted {
        return ("Your PC's sound is muted. Say \"fix my sound\" and I'll unmute it.".into(), true);
    }
    let low = low_apps(s);
    if s.master < LOW_MASTER {
        return (format!("Your PC's volume is only at {}%. Say \"fix my sound\" and I'll bring it up to 50%.", s.master), true);
    }
    if !low.is_empty() {
        let each: Vec<String> = low
            .iter()
            .map(|(app, level, muted)| if *muted { format!("{} is muted", app) } else { format!("{}'s own slider is at {level}%", app) })
            .collect();
        return (
            format!(
                "Your PC's volume is fine ({}%), but {} in the Volume Mixer. Say \"fix my sound\" and I'll put {} back up.",
                s.master,
                each.join(", and "),
                if low.len() == 1 { "it" } else { "them" }
            ),
            true,
        );
    }
    (
        format!(
            "Nothing's turned down on the PC: the volume is {}% and no app's own slider is low. If it's still quiet, check your \
             headphones' or speaker's own volume, and that the sound is going to the device you're using.",
            s.master
        ),
        false,
    )
}

/// Read it, say what's wrong.
pub fn check() -> String {
    match read() {
        Some(s) => explain(&s).0,
        None => "I couldn't read the sound settings just now.".into(),
    }
}

/// Unmute, bring a very low PC volume to 50%, and put any app turned down on
/// its own slider back to full; then say what changed.
pub fn fix() -> String {
    let Some(before) = read() else { return "I couldn't reach the sound settings just now.".into() };
    if !explain(&before).1 {
        return explain(&before).0;
    }
    let done = apply(&before);
    if done.is_empty() {
        return "I couldn't change the sound settings just now.".into();
    }
    crate::actlog::record("pc", &format!("Fixed the sound: {}", done.join(", ")));
    format!("Done: {}.", done.join(", "))
}

#[cfg(windows)]
fn read() -> Option<Sound> {
    use windows::Win32::System::Com::{CoInitializeEx, COINIT_MULTITHREADED};
    unsafe {
        let _ = CoInitializeEx(None, COINIT_MULTITHREADED);
    }
    let mut master = None;
    crate::instant::with_volume(|v| unsafe {
        if let (Ok(level), Ok(muted)) = (v.GetMasterVolumeLevelScalar(), v.GetMute()) {
            master = Some(((level * 100.0).round() as u8, muted.as_bool()));
        }
        true
    });
    let (master, muted) = master?;
    let mut apps: Vec<(String, u8, bool)> = Vec::new();
    for (app, volume) in crate::duck::app_sliders() {
        if app == "izuki.exe" || app == "msedgewebview2.exe" || app.is_empty() {
            continue;
        }
        unsafe {
            let (Ok(level), Ok(m)) = (volume.GetMasterVolume(), volume.GetMute()) else { continue };
            let name = pretty(&app);
            // One line per app (Chrome has a session per tab that played).
            if !apps.iter().any(|(n, _, _)| *n == name) {
                apps.push((name, (level * 100.0).round() as u8, m.as_bool()));
            }
        }
    }
    Some(Sound { master, muted, apps })
}

#[cfg(windows)]
fn apply(s: &Sound) -> Vec<String> {
    let mut done = Vec::new();
    if s.muted && crate::instant::with_volume(|v| unsafe { v.SetMute(false, std::ptr::null()).is_ok() }) {
        done.push("unmuted the PC".to_string());
    }
    if s.master < LOW_MASTER && crate::instant::with_volume(|v| unsafe { v.SetMasterVolumeLevelScalar(0.5, std::ptr::null()).is_ok() }) {
        done.push("the PC's volume is at 50%".to_string());
    }
    let low: Vec<String> = low_apps(s).iter().map(|(n, _, _)| n.clone()).collect();
    let mut raised: Vec<String> = Vec::new();
    for (app, volume) in crate::duck::app_sliders() {
        let name = pretty(&app);
        if !low.contains(&name) {
            continue;
        }
        unsafe {
            let ok = volume.SetMute(false, std::ptr::null()).is_ok() && volume.SetMasterVolume(1.0, std::ptr::null()).is_ok();
            if ok && !raised.contains(&name) {
                raised.push(name);
            }
        }
    }
    if !raised.is_empty() {
        done.push(format!("{} back to full on its own slider", raised.join(" and ")));
    }
    done
}

#[cfg(not(windows))]
fn read() -> Option<Sound> {
    None
}

#[cfg(not(windows))]
fn apply(_s: &Sound) -> Vec<String> {
    Vec::new()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn sound(master: u8, muted: bool, apps: &[(&str, u8, bool)]) -> Sound {
        Sound { master, muted, apps: apps.iter().map(|(a, l, m)| (a.to_string(), *l, *m)).collect() }
    }

    #[test]
    fn the_questions_people_ask() {
        for s in ["why is my volume low", "Why's my sound so low?", "I can't hear anything", "no sound on my pc", "check my sound", "my volume is so low on chrome"] {
            assert!(is_question(s), "{s}");
        }
        for s in ["volume up", "turn it down", "make a low beat", "play something quiet"] {
            assert!(!is_question(s), "{s}");
        }
        assert!(is_fix("fix my sound please"));
        assert!(!is_fix("fix my wifi"));
    }

    #[test]
    fn says_what_is_actually_wrong() {
        let (t, fix) = explain(&sound(66, false, &[("Chrome", 4, false), ("Spotify", 100, false)]));
        assert!(fix && t.contains("66%") && t.contains("Chrome's own slider is at 4%") && !t.contains("Spotify"), "{t}");
        let (t, fix) = explain(&sound(66, true, &[]));
        assert!(fix && t.contains("muted"), "{t}");
        let (t, fix) = explain(&sound(5, false, &[]));
        assert!(fix && t.contains("5%"), "{t}");
        let (t, fix) = explain(&sound(70, false, &[("Discord", 80, true)]));
        assert!(fix && t.contains("Discord is muted"), "{t}");
        let (t, fix) = explain(&sound(70, false, &[("Chrome", 100, false)]));
        assert!(!fix && t.contains("headphones"), "{t}");
        assert_eq!(pretty("chrome.exe"), "Chrome");
        assert_eq!(pretty("msedge.exe"), "Edge");
    }
}

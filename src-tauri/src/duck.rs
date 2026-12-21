//! Turning other sounds down while Izuki listens — the way a phone assistant lowers your
//! music when you talk to it. Music or a video playing on this PC reaches the
//! mic (and the speech model happily writes down the lyrics); a quieter room
//! means your words are what gets heard.
//!
//! Each app's own volume (the per-app sliders in Windows' Volume Mixer) is
//! lowered, never the master volume, and put back exactly as it was. Izuki's
//! own sound (its voice plays from its WebView2 helper) is left alone. If the
//! user moves a slider meanwhile, that app stays where they put it.

use std::sync::mpsc::{channel, RecvTimeoutError, Sender};
use std::sync::OnceLock;
use std::time::Duration;

/// Other apps go down to this share of their own volume.
#[cfg_attr(not(windows), allow(dead_code))]
const DUCKED_TO: f32 = 0.2;
/// However it's left, sound always comes back after this long — a listen
/// that never said "done" can't leave the music stuck quiet.
#[cfg_attr(not(windows), allow(dead_code))]
const SAFETY: Duration = Duration::from_secs(45);

#[derive(Clone, Copy)]
enum Request { Listening(bool), Speaking(bool), Reset, Hold(bool), Heal }

static WORKER: OnceLock<Sender<Request>> = OnceLock::new();

/// Lower (`true`) or restore (`false`) other apps' sound. Returns at once;
/// the work happens on Izuki's audio thread.
pub fn set(on: bool) {
    send(Request::Listening(on));
}

pub fn set_speaking(on: bool) { send(Request::Speaking(on)); }

pub fn reset() { send(Request::Reset); }

/// Keep other apps' sound up (`true`) — while Izuki records one of them
/// (FL Studio for the 808 check) — and let ducking work again (`false`).
pub fn hold(on: bool) { send(Request::Hold(on)); }

/// Put back any app a previous run left turned down (Izuki closed mid-duck,
/// or an app restarted its sound while ducked). Called at start-up.
pub fn heal() { send(Request::Heal); }

/// Other apps' sound kept up for as long as this lives.
pub struct Held;

impl Held {
    pub fn on() -> Self {
        hold(true);
        // The audio thread puts the sound back first.
        std::thread::sleep(Duration::from_millis(250));
        Held
    }
}

impl Drop for Held {
    fn drop(&mut self) {
        hold(false);
    }
}

fn send(request: Request) {
    let tx = WORKER.get_or_init(|| {
        let (tx, rx) = channel::<Request>();
        std::thread::Builder::new()
            .name("izuki-duck".into())
            .spawn(move || worker(rx))
            .ok();
        tx
    });
    let _ = tx.send(request);
}

#[derive(Default)]
struct Claims { listening: Option<std::time::Instant>, speaking: Option<std::time::Instant>, held: Option<std::time::Instant> }
impl Claims {
    fn update(&mut self, request: Request, now: std::time::Instant) {
        let until = |on: bool| on.then_some(now + SAFETY);
        match request {
            Request::Listening(on) => self.listening = until(on),
            Request::Speaking(on) => self.speaking = until(on),
            Request::Hold(on) => self.held = until(on),
            Request::Reset => { self.listening = None; self.speaking = None; }
            Request::Heal => {}
        }
    }
    fn active(&self, now: std::time::Instant) -> bool {
        !self.held.is_some_and(|t| t > now) && (self.listening.is_some_and(|t| t > now) || self.speaking.is_some_and(|t| t > now))
    }
}

#[cfg(windows)]
fn worker(rx: std::sync::mpsc::Receiver<Request>) {
    use windows::Win32::System::Com::{CoInitializeEx, COINIT_MULTITHREADED};
    unsafe {
        let _ = CoInitializeEx(None, COINIT_MULTITHREADED);
    }
    let mut ducked: Vec<imp::Ducked> = Vec::new();
    let mut claims = Claims::default();
    let mut media_down = false;
    loop {
        let waiting = !media_down && imp::pending();
        let wait = if media_down { Duration::from_secs(1) } else if waiting { Duration::from_secs(5) } else { Duration::from_secs(3600) };
        match rx.recv_timeout(wait) {
            Ok(Request::Heal) if !media_down => imp::heal(),
            Ok(request) => claims.update(request, std::time::Instant::now()),
            // An app left turned down with no sound open: put back once it plays again.
            Err(RecvTimeoutError::Timeout) if waiting => imp::heal(),
            Err(RecvTimeoutError::Timeout) => {},
            Err(RecvTimeoutError::Disconnected) => {
                imp::restore(std::mem::take(&mut ducked));
                crate::browser::duck_media(false);
                return;
            }
        }
        let active = claims.active(std::time::Instant::now());
        if active && !media_down { ducked = imp::duck_all(); }
        if !active && media_down { imp::restore(std::mem::take(&mut ducked)); }
        // The Izuki browser shares WebView audio processes with speech: lower
        // only its HTML media elements, never the whole WebView session.
        if active || media_down { crate::browser::duck_media(active); }
        media_down = active;
    }
}

#[cfg(not(windows))]
fn worker(rx: std::sync::mpsc::Receiver<Request>) {
    while rx.recv().is_ok() {}
}

/// Each app's own slider on the speakers, by app name ("chrome.exe"); the
/// sound check reads and fixes them (soundcheck.rs).
#[cfg(windows)]
pub(crate) fn app_sliders() -> Vec<(String, windows::Win32::Media::Audio::ISimpleAudioVolume)> {
    imp::sessions()
}

/// Put everything back — called on the way out, so quitting mid-listen
/// never leaves the music quiet.
pub fn restore_now() {
    if WORKER.get().is_some() {
        reset();
        // Give the audio thread a moment before the process goes.
        std::thread::sleep(Duration::from_millis(150));
    }
}

#[cfg(windows)]
mod imp {
    use windows::core::Interface;
    use windows::Win32::Media::Audio::{
        eMultimedia, eRender, AudioSessionStateActive, IAudioSessionControl2, IAudioSessionManager2,
        IMMDeviceEnumerator, ISimpleAudioVolume, MMDeviceEnumerator,
    };
    use windows::Win32::System::Com::{CoCreateInstance, CLSCTX_ALL};

    pub struct Ducked {
        volume: ISimpleAudioVolume,
        pub(super) was: f32,
        pub(super) set_to: f32,
    }

    /// Each app turned down, by name: (its own level, what it was set to).
    /// Kept on disk until it's put back — an app that restarts its sound while
    /// turned down (FL Studio does) comes back at the turned-down level, which
    /// the handle alone can't fix, and the next turn-down would stack on it
    /// (a fifth of a fifth: "FL keeps getting quieter").
    type Records = std::collections::HashMap<String, (f32, f32)>;

    fn records_file() -> std::path::PathBuf {
        crate::store::data_dir().join("ducked.json")
    }

    fn load() -> Records {
        std::fs::read_to_string(records_file()).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default()
    }

    fn save(records: &Records) {
        if records.is_empty() {
            let _ = std::fs::remove_file(records_file());
        } else if let Ok(text) = serde_json::to_string(records) {
            let _ = std::fs::write(records_file(), text);
        }
    }

    /// Every sound session on the speakers (any state), with its app's name.
    pub fn sessions() -> Vec<(String, ISimpleAudioVolume)> {
        let mut out = Vec::new();
        unsafe {
            let Ok(devices) = CoCreateInstance::<_, IMMDeviceEnumerator>(&MMDeviceEnumerator, None, CLSCTX_ALL) else { return out };
            let Ok(speaker) = devices.GetDefaultAudioEndpoint(eRender, eMultimedia) else { return out };
            let Ok(manager) = speaker.Activate::<IAudioSessionManager2>(CLSCTX_ALL, None) else { return out };
            let Ok(list) = manager.GetSessionEnumerator() else { return out };
            for i in 0..list.GetCount().unwrap_or(0) {
                let Ok(control) = list.GetSession(i) else { continue };
                let Ok(control2) = control.cast::<IAudioSessionControl2>() else { continue };
                let pid = control2.GetProcessId().unwrap_or(0);
                if pid == 0 {
                    continue;
                }
                let Ok(volume) = control.cast::<ISimpleAudioVolume>() else { continue };
                out.push((crate::uia::process_name(pid).to_ascii_lowercase(), volume));
            }
        }
        out
    }

    /// Any session of a remembered app still at its turned-down level goes
    /// back to its own level (one moved by the person meanwhile stays put).
    /// What's left: apps with no sound session right now. Chrome closes its
    /// sound when a tab goes quiet and Windows keeps the turned-down level for
    /// next time, so the note waits for it: dropping it left Chrome at a fifth,
    /// and the next turn-down took it to a fifth of that (4%).
    fn sweep(records: &Records) -> Records {
        if records.is_empty() {
            return Records::new();
        }
        let found = sessions();
        let left = not_playing(records, found.iter().map(|(app, _)| app.as_str()));
        for (app, volume) in found {
            let Some(&(was, set_to)) = records.get(&app) else { continue };
            unsafe {
                let now = volume.GetMasterVolume().unwrap_or(-1.0);
                if (now - set_to).abs() < 0.02 {
                    let _ = volume.SetMasterVolume(was, std::ptr::null());
                    eprintln!("[duck] {app} was left turned down — put back to {:.0}%", was * 100.0);
                }
            }
        }
        left
    }

    /// Put back what was left turned down (a previous run, or an app that had
    /// no sound open when the rest came back).
    pub fn heal() {
        save(&sweep(&load()));
    }

    /// The notes for apps with no sound session at all: kept for later.
    pub(super) fn not_playing<'a>(records: &Records, apps: impl Iterator<Item = &'a str>) -> Records {
        let mut left = records.clone();
        for app in apps {
            left.remove(app);
        }
        left
    }

    /// An app is still waiting to be put back.
    pub fn pending() -> bool {
        records_file().exists()
    }

    /// Processes whose sound is Izuki's own (its voice, its chimes).
    fn is_ours(pid: u32) -> bool {
        if pid == std::process::id() {
            return true;
        }
        let name = crate::uia::process_name(pid).to_ascii_lowercase();
        name == "msedgewebview2.exe" || name == "izuki.exe"
    }

    pub fn duck_all() -> Vec<Ducked> {
        let mut out = Vec::new();
        let mut records = load();
        unsafe {
            let Ok(devices) = CoCreateInstance::<_, IMMDeviceEnumerator>(&MMDeviceEnumerator, None, CLSCTX_ALL) else {
                return out;
            };
            let Ok(speaker) = devices.GetDefaultAudioEndpoint(eRender, eMultimedia) else { return out };
            let Ok(manager) = speaker.Activate::<IAudioSessionManager2>(CLSCTX_ALL, None) else { return out };
            let Ok(sessions) = manager.GetSessionEnumerator() else { return out };
            let count = sessions.GetCount().unwrap_or(0);
            for i in 0..count {
                let Ok(control) = sessions.GetSession(i) else { continue };
                // Only apps actually making sound right now.
                if control.GetState().map(|s| s != AudioSessionStateActive).unwrap_or(true) {
                    continue;
                }
                let Ok(control2) = control.cast::<IAudioSessionControl2>() else { continue };
                // S_OK (0) means it *is* the system-sounds session.
                if control2.IsSystemSoundsSession().0 == 0 {
                    continue;
                }
                let pid = control2.GetProcessId().unwrap_or(0);
                if pid == 0 || is_ours(pid) {
                    continue;
                }
                let Ok(volume) = control.cast::<ISimpleAudioVolume>() else { continue };
                let Ok(mut was) = volume.GetMasterVolume() else { continue };
                // Still at the level an earlier turn-down set (its sound restarted
                // meanwhile): its own level is the remembered one — never a fifth
                // of a fifth.
                let app = crate::uia::process_name(pid).to_ascii_lowercase();
                if let Some(&(own, set)) = records.get(&app) {
                    if (was - set).abs() < 0.02 {
                        was = own;
                    }
                }
                if was < 0.03 {
                    continue;
                }
                let set_to = was * super::DUCKED_TO;
                if volume.SetMasterVolume(set_to, std::ptr::null()).is_ok() {
                    records.insert(app, (was, set_to));
                    out.push(Ducked { volume, was, set_to });
                }
            }
        }
        save(&records);
        out
    }

    #[cfg(test)]
    impl Ducked {
        pub fn now(&self) -> f32 {
            unsafe { self.volume.GetMasterVolume().unwrap_or(-1.0) }
        }
        pub fn handle(&self) -> ISimpleAudioVolume {
            self.volume.clone()
        }
    }

    pub fn restore(ducked: Vec<Ducked>) {
        for d in ducked {
            unsafe {
                // Moved by the user meanwhile? Leave it where they put it.
                let now = d.volume.GetMasterVolume().unwrap_or(d.set_to);
                if (now - d.set_to).abs() < 0.02 {
                    let _ = d.volume.SetMasterVolume(d.was, std::ptr::null());
                }
            }
        }
        // An app that restarted its sound meanwhile: found again by name.
        save(&sweep(&load()));
    }
}

#[cfg(all(test, windows))]
mod tests {
    use super::imp;

    #[test]
    fn an_app_with_no_sound_open_keeps_its_note_until_it_plays() {
        let records: std::collections::HashMap<String, (f32, f32)> =
            [("chrome.exe".to_string(), (1.0, 0.2)), ("spotify.exe".to_string(), (0.8, 0.16))].into();
        let left = imp::not_playing(&records, ["spotify.exe", "discord.exe"].into_iter());
        assert_eq!(left.len(), 1);
        assert_eq!(left.get("chrome.exe"), Some(&(1.0, 0.2)));
        assert!(imp::not_playing(&records, ["chrome.exe", "spotify.exe"].into_iter()).is_empty());
    }

    #[test]
    fn listening_cannot_restore_audio_during_speech_and_leases_expire() {
        use super::{Claims, Request, SAFETY};
        let now = std::time::Instant::now();
        let mut claims = Claims::default();
        claims.update(Request::Listening(true), now);
        claims.update(Request::Speaking(true), now);
        claims.update(Request::Listening(false), now);
        assert!(claims.active(now));
        assert!(!claims.active(now + SAFETY));
        claims.update(Request::Speaking(false), now);
        assert!(!claims.active(now));
        claims.update(Request::Listening(true), now);
        claims.update(Request::Speaking(true), now);
        claims.update(Request::Reset, now);
        assert!(!claims.active(now));
        // Recording an app: kept up even while Izuki talks.
        claims.update(Request::Speaking(true), now);
        claims.update(Request::Hold(true), now);
        assert!(!claims.active(now));
        claims.update(Request::Hold(false), now);
        assert!(claims.active(now));
    }

    /// Another app playing (a near-silent WAV looped by PowerShell) is turned
    /// down to a fifth and put back exactly. Needs a sound device, so it only
    /// runs when asked: `cargo test duck -- --ignored`.
    #[test]
    #[ignore]
    fn ducks_and_restores_another_app() {
        use windows::Win32::System::Com::{CoInitializeEx, COINIT_MULTITHREADED};
        // One second of 16 kHz near-silence: an audio stream, but nothing to hear.
        let wav = std::env::temp_dir().join("izuki-duck-test.wav");
        let samples = 16_000u32;
        let mut b: Vec<u8> = Vec::new();
        b.extend_from_slice(b"RIFF");
        b.extend_from_slice(&(36 + samples * 2).to_le_bytes());
        b.extend_from_slice(b"WAVEfmt ");
        b.extend_from_slice(&[16, 0, 0, 0, 1, 0, 1, 0]);
        b.extend_from_slice(&16_000u32.to_le_bytes());
        b.extend_from_slice(&32_000u32.to_le_bytes());
        b.extend_from_slice(&[2, 0, 16, 0]);
        b.extend_from_slice(b"data");
        b.extend_from_slice(&(samples * 2).to_le_bytes());
        for i in 0..samples {
            b.extend_from_slice(&(if i % 2 == 0 { 1i16 } else { -1 }).to_le_bytes());
        }
        std::fs::write(&wav, b).unwrap();
        let mut player = std::process::Command::new("powershell")
            .args([
                "-NoProfile",
                "-Command",
                &format!("(New-Object Media.SoundPlayer '{}').PlayLooping(); Start-Sleep 15", wav.display()),
            ])
            .spawn()
            .unwrap();
        std::thread::sleep(std::time::Duration::from_secs(3));

        unsafe {
            let _ = CoInitializeEx(None, COINIT_MULTITHREADED);
        }
        let ducked = imp::duck_all();
        let found: Vec<(f32, f32, f32)> = ducked.iter().map(|d| (d.was, d.set_to, d.now())).collect();
        eprintln!("ducked: {found:?}");
        assert!(!ducked.is_empty(), "the playing app wasn't found");
        for (was, set_to, now) in &found {
            assert!((set_to - was * super::DUCKED_TO).abs() < 0.01);
            assert!((now - set_to).abs() < 0.02, "volume wasn't lowered");
        }
        let volumes: Vec<_> = ducked.iter().map(|d| d.handle()).collect();
        imp::restore(ducked);
        for (v, (was, _, _)) in volumes.iter().zip(&found) {
            let now = unsafe { v.GetMasterVolume().unwrap() };
            assert!((now - was).abs() < 0.01, "volume wasn't put back");
        }
        let _ = player.kill();
        let _ = std::fs::remove_file(&wav);
    }
}

//! Pausing whatever else is playing before Izuki starts a song — the way a
//! phone stops one app's music when another starts. Without it, "play Burna
//! Boy" left Spotify (or another tab) playing underneath the new video.
//!
//! Uses Windows' media sessions (the play/pause controls in the volume
//! pop-up), so only things that are actually *playing* are paused — never a
//! toggle that could start something the user had paused. Izuki's own voice
//! is left alone.

use std::time::{Duration, Instant};

/// How long Windows gets to answer; a stuck media service must never hold
/// up the song that was asked for.
#[cfg_attr(not(windows), allow(dead_code))]
const PATIENCE: Duration = Duration::from_millis(1500);

/// Pause every other app that is playing sound. Returns how many it paused.
#[cfg(windows)]
pub fn pause_others() -> usize {
    match try_pause_others() {
        Ok(n) => {
            if n > 0 {
                eprintln!("[media] paused {n} other player(s)");
            }
            n
        }
        Err(e) => {
            eprintln!("[media] couldn't check other players: {e}");
            0
        }
    }
}

#[cfg(not(windows))]
pub fn pause_others() -> usize {
    0
}

#[cfg(windows)]
fn try_pause_others() -> windows_core::Result<usize> {
    use windows::Media::Control::{
        GlobalSystemMediaTransportControlsSessionManager as Manager,
        GlobalSystemMediaTransportControlsSessionPlaybackStatus as Status,
    };
    let Some(manager) = wait(Manager::RequestAsync()?)? else { return Ok(0) };
    let sessions = manager.GetSessions()?;
    let mut paused = 0;
    for i in 0..sessions.Size()? {
        let session = sessions.GetAt(i)?;
        let app = session.SourceAppUserModelId().map(|s| s.to_string()).unwrap_or_default();
        if is_izuki(&app) {
            continue;
        }
        let playing = session.GetPlaybackInfo().and_then(|p| p.PlaybackStatus()).is_ok_and(|s| s == Status::Playing);
        if playing && wait(session.TryPauseAsync()?)?.unwrap_or(false) {
            paused += 1;
        }
    }
    Ok(paused)
}

/// "Pause" / "play" as a setting, not a toggle: "pause" when nothing is
/// playing must never *start* music, and "play" while music plays must not
/// stop it. `Some(true)` when it's done (or already that way); `None` when
/// Windows can't tell — then the caller falls back to the media key.
#[cfg(windows)]
pub fn set_playing(play: bool) -> Option<bool> {
    let done = if play { try_resume() } else { try_pause_others().map(|_| Some(true)) };
    match done {
        Ok(v) => v,
        Err(e) => {
            eprintln!("[media] couldn't reach the players: {e}");
            None
        }
    }
}

#[cfg(not(windows))]
pub fn set_playing(_play: bool) -> Option<bool> {
    None
}

/// Is anything (other than Izuki itself) playing right now? `Some(false)`
/// when Windows can name the players and none of them is playing, `None` when
/// it can't tell at all — which is never read as "finished".
#[cfg(windows)]
pub fn playing() -> Option<bool> {
    match try_any_playing() {
        Ok(v) => v,
        Err(e) => {
            eprintln!("[media] couldn't ask the players: {e}");
            None
        }
    }
}

#[cfg(not(windows))]
pub fn playing() -> Option<bool> {
    None
}

#[cfg(windows)]
fn try_any_playing() -> windows_core::Result<Option<bool>> {
    use windows::Media::Control::{
        GlobalSystemMediaTransportControlsSessionManager as Manager,
        GlobalSystemMediaTransportControlsSessionPlaybackStatus as Status,
    };
    let Some(manager) = wait(Manager::RequestAsync()?)? else { return Ok(None) };
    let sessions = manager.GetSessions()?;
    for i in 0..sessions.Size()? {
        let session = sessions.GetAt(i)?;
        if is_izuki(&session.SourceAppUserModelId().map(|s| s.to_string()).unwrap_or_default()) {
            continue;
        }
        if session.GetPlaybackInfo().and_then(|p| p.PlaybackStatus()).is_ok_and(|s| s == Status::Playing) {
            return Ok(Some(true));
        }
    }
    Ok(Some(false))
}

// ---- when the song it started finishes --------------------------------------

/// How many quiet looks in a row mean finished: one is the gap while YouTube
/// swaps videos or an ad loads.
const QUIET_LOOKS: u8 = 2;
/// How often it looks once a song is going.
const LOOK_EVERY: Duration = Duration::from_secs(5);
/// After this it stops looking — a live stream or a long playlist ends by
/// itself and doesn't need announcing.
const WATCH_FOR: Duration = Duration::from_secs(6 * 3600);

/// Has what Izuki started finished? Fed one look at a time so the rule is
/// testable without a player: it must have played at least once, then come
/// back quiet twice in a row. "Windows can't tell" is never a finish.
#[derive(Debug, Default)]
struct FinishedClock {
    played: bool,
    quiet: u8,
}

impl FinishedClock {
    fn look(&mut self, playing: Option<bool>) -> bool {
        match playing {
            Some(true) => {
                self.played = true;
                self.quiet = 0;
                false
            }
            Some(false) if self.played => {
                self.quiet += 1;
                self.quiet >= QUIET_LOOKS
            }
            _ => false,
        }
    }
}

/// Say one line when the music Izuki started has finished — instead of
/// leaving it thinking the song is still going. One watch at a time: the next
/// song replaces the last one's watch.
pub fn watch_finished(what: &str) {
    use std::sync::atomic::{AtomicU64, Ordering};
    static NEWEST: AtomicU64 = AtomicU64::new(0);
    let mine = NEWEST.fetch_add(1, Ordering::SeqCst) + 1;
    let what = what.trim().to_string();
    if what.is_empty() {
        return;
    }
    let Some(app) = crate::state::app().cloned() else { return };
    std::thread::Builder::new()
        .name("izuki-playback-watch".into())
        .spawn(move || {
            let began = Instant::now();
            let mut clock = FinishedClock::default();
            // The session takes a moment to appear once the page loads.
            std::thread::sleep(Duration::from_secs(3));
            while NEWEST.load(Ordering::SeqCst) == mine && began.elapsed() < WATCH_FOR {
                if clock.look(playing()) {
                    let key = format!("playback-finished-{}", what.to_lowercase());
                    let said = format!("\u{201c}{what}\u{201d} has finished.");
                    crate::buddy::say(&app, &key, &said, crate::buddy::Level::Chat);
                    return;
                }
                std::thread::sleep(LOOK_EVERY);
            }
        })
        .ok();
}

/// Resume what was playing last (Windows' "current" player, else the first
/// paused one). Already playing is already done. `Ok(None)` if no player is
/// known at all.
#[cfg(windows)]
fn try_resume() -> windows_core::Result<Option<bool>> {
    use windows::Media::Control::{
        GlobalSystemMediaTransportControlsSessionManager as Manager,
        GlobalSystemMediaTransportControlsSessionPlaybackStatus as Status,
    };
    let Some(manager) = wait(Manager::RequestAsync()?)? else { return Ok(None) };
    let sessions = manager.GetSessions()?;
    let mut paused = Vec::new();
    for i in 0..sessions.Size()? {
        let session = sessions.GetAt(i)?;
        if is_izuki(&session.SourceAppUserModelId().map(|s| s.to_string()).unwrap_or_default()) {
            continue;
        }
        match session.GetPlaybackInfo().and_then(|p| p.PlaybackStatus()) {
            Ok(s) if s == Status::Playing => return Ok(Some(true)),
            Ok(_) => paused.push(session),
            Err(_) => {}
        }
    }
    let current = manager.GetCurrentSession().ok().filter(|c| {
        !is_izuki(&c.SourceAppUserModelId().map(|s| s.to_string()).unwrap_or_default())
    });
    let Some(pick) = current.or_else(|| paused.into_iter().next()) else { return Ok(None) };
    Ok(Some(wait(pick.TryPlayAsync()?)?.unwrap_or(false)))
}

// ---- music mode: the orb moves with what's playing --------------------------

static METER_ON: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

/// Start or stop sending the PC's sound level to the overlay (~30 times a
/// second) as the orb's "voice", so it flows with the music. Only the
/// loudness meter is read — nothing is recorded.
pub fn music_meter(app: &tauri::AppHandle, on: bool) {
    use std::sync::atomic::Ordering;
    let was = METER_ON.swap(on, Ordering::SeqCst);
    if !on || was {
        return;
    }
    let app = app.clone();
    std::thread::Builder::new()
        .name("izuki-music-meter".into())
        .spawn(move || {
            use tauri::Emitter;
            let mut meter = Meter::open();
            let mut smooth = 0f32;
            let mut silent_frames = 0u32;
            let mut checked = Instant::now();
            while METER_ON.load(Ordering::SeqCst) {
                if checked.elapsed() >= Duration::from_secs(1) {
                    if meter.as_mut().is_some_and(Meter::reopen_if_changed) {
                        smooth = 0.0;
                        silent_frames = 0;
                    }
                    checked = Instant::now();
                }
                let peak = meter.as_ref().and_then(|m| m.peak()).unwrap_or(0.0);
                silent_frames = if peak < 0.0005 { silent_frames.saturating_add(1) } else { 0 };
                // A device can change without the old endpoint reporting an
                // error; a few seconds of exact silence while a session says
                // it is playing is the reliable clue to reopen it.
                if meter_needs_reopen(false, silent_frames) {
                    meter = Meter::open();
                    silent_frames = 0;
                }
                // A touch of compression, so quiet songs still move it.
                let level = peak_level(peak, 0.6);
                smooth = if level > smooth { level } else { smooth * 0.82 + level * 0.18 };
                let _ = app.emit_to(crate::overlay::OVERLAY_LABEL, "izuki://voice-level", smooth);
                std::thread::sleep(Duration::from_millis(33));
            }
        })
        .ok();
}

/// Start or stop sending the PC's sound level to the Island (~30 times a
/// second) for continuous waveform flow. Separate from music_meter so the
/// Island can flow with ANY audio (video, games, system sounds) even when
/// the orb isn't in music mode.
pub fn island_audio_meter(app: &tauri::AppHandle, on: bool) {
    use std::sync::atomic::{AtomicU64, Ordering};
    // Each start gets a number; a thread stops as soon as it isn't the
    // newest, so a quick off→on never leaves two meters running.
    static NEWEST: AtomicU64 = AtomicU64::new(0);
    let mine = NEWEST.fetch_add(1, Ordering::SeqCst) + 1;
    if !on {
        return;
    }
    let app = app.clone();
    std::thread::Builder::new()
        .name("izuki-island-audio-meter".into())
        .spawn(move || {
            use tauri::Emitter;
            let mut meter = Meter::open();
            let mut silent_frames = 0u32;
            let mut checked = Instant::now();
            while NEWEST.load(Ordering::SeqCst) == mine {
                if checked.elapsed() >= Duration::from_secs(1) {
                    if meter.as_mut().is_some_and(Meter::reopen_if_changed) {
                        silent_frames = 0;
                    }
                    checked = Instant::now();
                }
                let peak = meter.as_ref().and_then(|m| m.peak()).unwrap_or(0.0);
                silent_frames = if peak < 0.0005 { silent_frames.saturating_add(1) } else { 0 };
                if meter_needs_reopen(false, silent_frames) {
                    meter = Meter::open();
                    silent_frames = 0;
                }
                // Send the measured peak; the overlay owns one attack/release
                // model shared by every media waveform. Music mode keeps its
                // own compressed value because the orb consumes it directly.
                let _ = app.emit_to(crate::overlay::OVERLAY_LABEL, "izuki://island-audio-level", peak.clamp(0.0, 1.0));
                std::thread::sleep(Duration::from_millis(33));
            }
        })
        .ok();
}

/// Consecutive silent frames before a meter is reopened even if Windows still
/// names the same endpoint. At 30 fps this is about three seconds.
const SILENT_FRAMES_BEFORE_REOPEN: u32 = 90;

/// The rule is separate from the audio thread so it can be tested without a
/// speaker: a changed default device always reopens; exact silence for long
/// enough reopens too (a stale endpoint can report zero without an error).
fn meter_needs_reopen(device_changed: bool, silent_frames: u32) -> bool {
    device_changed || silent_frames >= SILENT_FRAMES_BEFORE_REOPEN
}

fn peak_level(peak: f32, gamma: f32) -> f32 {
    peak.clamp(0.0, 1.0).powf(gamma)
}

#[cfg(windows)]
struct Meter {
    info: windows::Win32::Media::Audio::Endpoints::IAudioMeterInformation,
    device_id: String,
    // Declared last so the COM interfaces above are released before the
    // apartment is uninitialised.
    _com: Com,
}

#[cfg(windows)]
struct Com(bool);

#[cfg(windows)]
impl Com {
    fn init() -> Self {
        use windows::Win32::System::Com::{CoInitializeEx, COINIT_MULTITHREADED};
        // S_FALSE means this thread already had the same apartment; the
        // matching CoUninitialize in Drop balances that successful call.
        Self(unsafe { CoInitializeEx(None, COINIT_MULTITHREADED).is_ok() })
    }
}

#[cfg(windows)]
impl Drop for Com {
    fn drop(&mut self) {
        if self.0 {
            unsafe { windows::Win32::System::Com::CoUninitialize() };
        }
    }
}

#[cfg(windows)]
impl Meter {
    fn open() -> Option<Self> {
        use windows::Win32::Media::Audio::{eConsole, eRender, IMMDeviceEnumerator, MMDeviceEnumerator};
        use windows::Win32::System::Com::{CoCreateInstance, CLSCTX_ALL};
        unsafe {
            let com = Com::init();
            let devices: IMMDeviceEnumerator = CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL).ok()?;
            let speaker = devices.GetDefaultAudioEndpoint(eRender, eConsole).ok()?;
            let device_id = device_id(&speaker)?;
            let info = speaker.Activate(CLSCTX_ALL, None).ok()?;
            Some(Meter { info, device_id, _com: com })
        }
    }
    fn peak(&self) -> Option<f32> {
        unsafe { self.info.GetPeakValue().ok() }
    }
    /// True when the default output changed and the new endpoint was opened.
    fn reopen_if_changed(&mut self) -> bool {
        let Some(current) = default_device_id() else { return false };
        if current == self.device_id {
            return false;
        }
        let Some(next) = Meter::open() else { return false };
        *self = next;
        true
    }
}

#[cfg(windows)]
fn default_device_id() -> Option<String> {
    use windows::Win32::Media::Audio::{eConsole, eRender, IMMDeviceEnumerator, MMDeviceEnumerator};
    use windows::Win32::System::Com::{CoCreateInstance, CLSCTX_ALL};
    unsafe {
        let _com = Com::init();
        let devices: IMMDeviceEnumerator = CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL).ok()?;
        let speaker = devices.GetDefaultAudioEndpoint(eRender, eConsole).ok()?;
        device_id(&speaker)
    }
}

/// `IMMDevice::GetId` returns COM-allocated memory, so copy it and free it on
/// the same thread. Called about once a second only while the meter is live.
#[cfg(windows)]
unsafe fn device_id(device: &windows::Win32::Media::Audio::IMMDevice) -> Option<String> {
    use windows::Win32::System::Com::CoTaskMemFree;
    let raw = device.GetId().ok()?;
    let text = raw.to_string().ok();
    CoTaskMemFree(Some(raw.0 as *const core::ffi::c_void));
    text
}

#[cfg(not(windows))]
struct Meter;

#[cfg(not(windows))]
impl Meter {
    fn open() -> Option<Self> {
        None
    }
    fn peak(&self) -> Option<f32> {
        None
    }
    fn reopen_if_changed(&mut self) -> bool {
        false
    }
}

/// Waits for a Windows answer, giving up (None) after `PATIENCE`.
#[cfg(windows)]
pub(crate) fn wait<T>(op: windows_future::IAsyncOperation<T>) -> windows_core::Result<Option<T>>
where
    T: windows_core::RuntimeType + 'static,
{
    use windows_future::AsyncStatus;
    let started = std::time::Instant::now();
    while op.Status()? == AsyncStatus::Started {
        if started.elapsed() > PATIENCE {
            let _ = op.Cancel();
            return Ok(None);
        }
        std::thread::sleep(Duration::from_millis(5));
    }
    op.GetResults().map(Some)
}

/// Izuki's own voice can show up as a media session; never pause it.
#[cfg_attr(not(windows), allow(dead_code))]
pub(crate) fn is_izuki(app_id: &str) -> bool {
    app_id.to_lowercase().contains("izuki")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn never_pauses_itself() {
        assert!(is_izuki("com.izuki.companion"));
        assert!(is_izuki("C:\\Program Files\\Izuki\\Izuki.exe"));
        assert!(!is_izuki("Spotify.exe"));
        assert!(!is_izuki("MSEdge"));
    }

    #[test]
    fn a_changed_output_is_reopened_at_once_and_silence_eventually() {
        assert!(meter_needs_reopen(true, 0), "Bluetooth or another speaker is a different endpoint");
        assert!(!meter_needs_reopen(false, 0));
        assert!(!meter_needs_reopen(false, SILENT_FRAMES_BEFORE_REOPEN - 1));
        assert!(meter_needs_reopen(false, SILENT_FRAMES_BEFORE_REOPEN), "a stale endpoint can report exact zero");
    }

    #[test]
    fn the_peak_mapping_stays_silent_and_bounded() {
        assert_eq!(peak_level(0.0, 0.55), 0.0);
        assert_eq!(peak_level(1.0, 0.55), 1.0);
        assert_eq!(peak_level(-3.0, 0.55), 0.0);
        assert_eq!(peak_level(4.0, 0.55), 1.0);
        let quiet = peak_level(0.01, 0.55);
        let loud = peak_level(0.9, 0.55);
        assert!(quiet > 0.0 && quiet < 0.2, "quiet sound is lifted but not invented");
        assert!(loud > 0.8 && loud < 1.0);
    }

    /// Run by hand: the speaker's level meter opens and reads (0 when quiet).
    #[test]
    #[ignore]
    fn reads_the_speaker_level() {
        let m = Meter::open().expect("the default speaker's meter");
        let peaks: Vec<f32> = (0..5).map(|_| { std::thread::sleep(Duration::from_millis(50)); m.peak().unwrap_or(-1.0) }).collect();
        println!("speaker peaks: {peaks:?}");
        assert!(peaks.iter().all(|p| (0.0..=1.0).contains(p)));
    }

    /// Run by hand: lists the players Windows knows, touching none of them.
    #[cfg(windows)]
    #[test]
    #[ignore]
    fn lists_players() {
        use windows::Media::Control::GlobalSystemMediaTransportControlsSessionManager as Manager;
        let started = std::time::Instant::now();
        let manager = wait(Manager::RequestAsync().unwrap()).unwrap().expect("Windows answered");
        let sessions = manager.GetSessions().unwrap();
        for i in 0..sessions.Size().unwrap() {
            let s = sessions.GetAt(i).unwrap();
            let status = s.GetPlaybackInfo().and_then(|p| p.PlaybackStatus()).map(|st| st.0);
            println!("player {:?} status {:?}", s.SourceAppUserModelId().map(|a| a.to_string()), status);
        }
        println!("asked in {:?}", started.elapsed());
    }

    /// Run by hand: pauses what's playing, then plays it again.
    #[test]
    #[ignore]
    fn pause_then_play_sets_rather_than_toggles() {
        println!("pause: {:?}", set_playing(false));
        println!("pause again (must stay paused): {:?}", set_playing(false));
        std::thread::sleep(Duration::from_secs(2));
        println!("play: {:?}", set_playing(true));
        println!("play again (must keep playing): {:?}", set_playing(true));
    }

    #[test]
    fn answers_whether_anything_is_playing() {
        // A real question to Windows: it must answer (or say it can't) without
        // panicking. The value depends on what this PC is doing right now.
        let _ = playing();
    }

    #[test]
    fn finished_needs_it_playing_first_and_two_quiet_looks() {
        let mut clock = super::FinishedClock::default();
        assert!(!clock.look(Some(false)), "never played: there is nothing to finish");
        assert!(!clock.look(Some(true)));
        assert!(!clock.look(Some(false)), "one quiet look is the gap between videos");
        assert!(clock.look(Some(false)));
    }

    #[test]
    fn windows_unable_to_tell_is_never_a_finish() {
        let mut clock = super::FinishedClock::default();
        assert!(!clock.look(Some(true)));
        assert!(!clock.look(None));
        assert!(!clock.look(None));
        assert!(!clock.look(None));
    }

    /// Run by hand with music playing: it should stop, and report 1.
    #[test]
    #[ignore]
    fn pauses_what_is_playing() {
        println!("paused {}", pause_others());
    }
}

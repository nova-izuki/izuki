//! What the Island (the pill at the top of the screen) needs to know, in one
//! cheap look: what's playing — title, artist, cover — and whether the app
//! in front is full screen (a film or a game), when the Island steps aside.
//!
//! Asked about every couple of seconds while the overlay is up, off the UI
//! thread; the cover is read once per song, not on every look.

use serde::Serialize;

#[derive(Debug, Clone, Default, Serialize, PartialEq)]
pub struct NowPlaying {
    pub title: String,
    pub artist: String,
    /// Which app is playing it ("Spotify", "Chrome"…), tidied for people.
    pub app: String,
    pub playing: bool,
    /// The cover as a `data:` URL, when the player shares one.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub art: Option<String>,
}

#[derive(Debug, Clone, Default, Serialize)]
pub struct IslandStatus {
    pub media: Option<NowPlaying>,
    pub fullscreen: bool,
    /// One-tap help for what's in front (see suggest.rs).
    pub suggestions: Vec<crate::suggest::Suggestion>,
    /// Changes when the app or page in front does — the Island offers a
    /// strong suggestion once per change, not on every look.
    pub context: String,
    /// Something just copied, and what to do with it (see clip.rs).
    pub clip: Vec<crate::clip::Idea>,
    /// Seconds left in a focus session.
    pub focus_left: Option<u64>,
    /// Live activities: timers, downloads, screenshots, charging.
    pub activities: Vec<crate::activity::Activity>,
    /// The last few things copied.
    pub copies: Vec<String>,
    /// The weather now where the user lives: (place, °C, "🌤️ partly cloudy").
    pub weather: Option<(String, i64, String)>,
    /// The page's title when a web browser is in front — the Island offers
    /// "Ask about this page".
    pub page: Option<String>,
    /// Missions running right now: (the current one, how many more wait).
    pub missions: Option<(String, usize)>,
    /// A terminal lesson in progress ("CMD lesson · step 3 of 9 · …").
    pub lesson: Option<String>,
    /// The oldest change waiting for your OK (approvals.rs): (id, app, what
    /// it would do, briefly). Shown, never answered, here: the card asks.
    pub approval: Option<(String, String, String)>,
    /// How many are waiting, from the same list the card and phone read.
    pub approvals_waiting: usize,
    /// Lecture Mode recording (lecture.rs): (title, seconds so far).
    pub lecture: Option<(String, u64)>,
    /// Screen recording running now (shots.rs): seconds so far.
    pub recording: Option<u64>,
    /// School work due in the next 7 days: (how many, the next one, its unix ms).
    pub due: Option<(usize, String, i64)>,
    /// Business websites that were down at their last check: (name, url).
    pub sites_down: Vec<(String, String)>,
    /// Quiet hours right now (Settings): no peeks, heads-ups held for later.
    pub quiet: bool,
}

/// How many things are due in the next 7 days, and the next one.
pub fn due_soon(coming: &[(String, i64)], now_ms: i64) -> Option<(usize, String, i64)> {
    let week = now_ms + 7 * 86_400_000;
    let mut soon: Vec<&(String, i64)> = coming.iter().filter(|(_, at)| *at > now_ms && *at <= week).collect();
    soon.sort_by_key(|(_, at)| *at);
    let first = soon.first()?;
    Some((soon.len(), first.0.clone(), first.1))
}

type Glance = (Option<(usize, String, i64)>, Vec<(String, String)>);

struct GlanceState {
    shown: Glance,
    /// When it was last read.
    at: Option<std::time::Instant>,
    /// A read is under way (one at a time).
    reading: bool,
    /// Asked to read again while one was under way: done right after.
    again: bool,
}

static GLANCE: parking_lot::Mutex<GlanceState> = parking_lot::Mutex::new(GlanceState { shown: (None, Vec::new()), at: None, reading: false, again: false });

/// Read deadlines and websites again on the next look (a calendar was just
/// linked, a website just checked).
pub fn refresh_glance() {
    let mut g = GLANCE.lock();
    if g.reading {
        g.again = true;
    } else {
        g.at = None;
    }
}

/// Deadlines and business websites for the Island. Both live on the network,
/// so they're read off to the side every 30 minutes and shown instantly.
fn background_glance() -> Glance {
    let mut g = GLANCE.lock();
    let shown = g.shown.clone();
    if !g.reading && g.at.is_none_or(|t| t.elapsed() > std::time::Duration::from_secs(1800)) {
        g.reading = true;
        g.again = false;
        std::thread::spawn(|| {
            let read = std::panic::catch_unwind(|| {
                let hub = crate::campus::hub();
                (due_soon(&hub.coming, crate::model::now_ms()), crate::empire::sites_down())
            });
            let mut g = GLANCE.lock();
            if let Ok(v) = read {
                g.shown = v;
            }
            g.reading = false;
            // A website checked during this read changed what's true: read again next look.
            g.at = if std::mem::take(&mut g.again) { None } else { Some(std::time::Instant::now()) };
        });
    }
    shown
}

/// "To sam@x.com · Running late" from an approval's draft.
pub fn approval_summary(draft: &str) -> String {
    let field = |name: &str| draft.lines().find_map(|l| l.strip_prefix(name)).map(|v| v.trim().to_string()).filter(|v| !v.is_empty());
    let parts: Vec<String> = [field("To:").map(|t| format!("To {t}")), field("Subject:")].into_iter().flatten().collect();
    let s = if parts.is_empty() {
        draft.lines().map(str::trim).find(|l| !l.is_empty() && !l.starts_with("From:")).unwrap_or("").to_string()
    } else {
        parts.join(" · ")
    };
    s.chars().take(90).collect()
}

const BROWSERS: &[&str] = &["chrome", "msedge", "firefox", "brave", "opera", "vivaldi", "arc"];

/// A browser window's title without the browser's name on the end:
/// "Syllabus - Canvas - Google Chrome" → "Syllabus - Canvas".
pub fn page_title(window: &str) -> String {
    let t = window.replace('\u{200b}', "");
    let mut t = t.split(" — Mozilla Firefox").next().unwrap_or(&t).to_string();
    // Edge: "Inbox - Outlook and 3 more pages - Personal - Microsoft Edge".
    if let Some(at) = t.find(" and ") {
        let rest = &t[at + 5..];
        let digits = rest.chars().take_while(|c| c.is_ascii_digit()).count();
        if digits > 0 && rest[digits..].starts_with(" more page") {
            let after = rest[digits..].find(" - ").map(|i| rest[digits + i..].to_string()).unwrap_or_default();
            t = format!("{}{after}", &t[..at]);
        }
    }
    let names = ["google chrome", "microsoft edge", "mozilla firefox", "brave", "opera", "vivaldi", "arc"];
    let mut parts: Vec<&str> = t.split(" - ").collect();
    while parts.len() > 1 {
        let last = parts.last().map(|p| p.trim().to_lowercase()).unwrap_or_default();
        if names.iter().any(|n| last.ends_with(n)) || last == "personal" || last == "work" || last.starts_with("profile") {
            parts.pop();
        } else {
            break;
        }
    }
    parts.join(" - ").trim().to_string()
}

/// The weather for the Island — fetched off to the side so a slow network
/// never holds the Island up; it appears on the next look.
fn weather_glance() -> Option<(String, i64, String)> {
    static LAST: parking_lot::Mutex<(Option<(String, i64, String)>, Option<std::time::Instant>)> = parking_lot::Mutex::new((None, None));
    let (shown, asked) = LAST.lock().clone();
    if asked.is_none_or(|t| t.elapsed() > std::time::Duration::from_secs(600)) {
        LAST.lock().1 = Some(std::time::Instant::now());
        std::thread::spawn(|| {
            let city = crate::web::home_city();
            let v = crate::web::weather_now(&city);
            LAST.lock().0 = v;
        });
    }
    shown
}

pub fn status() -> IslandStatus {
    let media = now_playing();
    let music = media.as_ref().is_some_and(|m| m.playing);
    let app = crate::uia::foreground_app();
    let title = crate::uia::foreground_title();
    let in_browser = BROWSERS.contains(&app.to_lowercase().trim_end_matches(".exe"));
    let page = in_browser.then(|| page_title(&title)).filter(|t| !t.is_empty());
    let context = format!("{app}|{title}");
    let question = question_on_screen(&context);
    let (due, sites_down) = background_glance();
    let waiting: Vec<crate::approvals::Approval> = crate::approvals::list().into_iter().filter(|a| a.state == "waiting").collect();
    IslandStatus {
        media,
        fullscreen: front_is_fullscreen(),
        suggestions: crate::suggest::now(music, question),
        context,
        clip: crate::clip::ideas(),
        focus_left: crate::focus::left(),
        activities: crate::activity::now(),
        copies: crate::activity::recent_copies().into_iter().map(|c| c.chars().take(90).collect()).collect(),
        weather: weather_glance(),
        page,
        missions: crate::missions::glance(),
        lesson: crate::coach::glance().or_else(crate::tutor::glance),
        lecture: crate::lecture::now().map(|(t, s, _)| (t, s)),
        recording: crate::shots::recording_secs(),
        // The approval card (ApprovalCard.tsx) is the one place that asks; the
        // Island only says how many wait (oldest first, as the card shows them).
        approval: waiting.first().map(|a| (a.id.clone(), a.app.clone(), approval_summary(&a.draft))),
        approvals_waiting: waiting.len(),
        due,
        sites_down,
        quiet: crate::headsup::quiet_now(),
    }
}

/// Is a question with answers to pick on screen (two or more radio buttons
/// or check boxes in the window in front)? Page titles often don't say
/// "quiz", but the answer buttons give it away. Looked at once per page or
/// app, not on every glance — reading a page's controls takes a moment.
fn question_on_screen(context: &str) -> bool {
    static SEEN: parking_lot::Mutex<Option<(String, bool, std::time::Instant)>> = parking_lot::Mutex::new(None);
    if let Some((c, q, _)) = SEEN.lock().as_ref() {
        // Once per page or app. Reading a page's controls makes Chrome switch
        // on its accessibility machinery, which slows the whole browser —
        // re-reading every 20 s kept it on all the time and caused lag.
        if c == context {
            return *q;
        }
    }
    let choices = crate::uia::list_controls(160)
        .iter()
        .filter(|c| !c.hidden && matches!(c.kind.as_str(), "RadioButton" | "CheckBox"))
        .count();
    let q = choices >= 2;
    *SEEN.lock() = Some((context.to_string(), q, std::time::Instant::now()));
    q
}

/// "play", "pause", "next" or "previous" for what's playing. `false` if
/// nothing answered.
pub fn control(action: &str) -> bool {
    match action {
        "play" => crate::media::set_playing(true).unwrap_or(false),
        "pause" => crate::media::set_playing(false).unwrap_or(false),
        "next" | "previous" => skip(action == "next"),
        _ => false,
    }
}

/// "Microsoft.ZuneMusic_8wekyb3d8bbwe!Microsoft.ZuneMusic" → "Media Player",
/// "Spotify.exe" → "Spotify", "MSEdge" → "Edge".
fn app_name(id: &str) -> String {
    let lower = id.to_lowercase();
    for (needle, name) in [
        ("spotify", "Spotify"),
        ("zunemusic", "Media Player"),
        ("msedge", "Edge"),
        ("chrome", "Chrome"),
        ("firefox", "Firefox"),
        ("brave", "Brave"),
        ("opera", "Opera"),
        ("vlc", "VLC"),
        ("applemusic", "Apple Music"),
        ("itunes", "iTunes"),
        ("tidal", "Tidal"),
        ("deezer", "Deezer"),
        ("youtube", "YouTube"),
    ] {
        if lower.contains(needle) {
            return name.into();
        }
    }
    let tail = id.rsplit(['\\', '/', '!']).next().unwrap_or(id);
    tail.trim_end_matches(".exe").trim_end_matches(".EXE").to_string()
}

#[cfg(windows)]
mod imp {
    use super::NowPlaying;
    use base64::Engine;
    use parking_lot::Mutex;
    use windows::Media::Control::{
        GlobalSystemMediaTransportControlsSessionManager as Manager,
        GlobalSystemMediaTransportControlsSessionPlaybackStatus as Status,
    };

    /// The last cover read, keyed by "app|title|artist".
    static ART: Mutex<Option<(String, Option<String>)>> = Mutex::new(None);
    /// Covers bigger than this aren't worth sending 30 times a minute.
    const ART_MAX: u32 = 600 * 1024;

    pub fn now_playing() -> Option<NowPlaying> {
        let manager = crate::media::wait(Manager::RequestAsync().ok()?).ok()??;
        // What's playing beats what Windows calls "current" (which may be a
        // paused tab); otherwise the current one, paused.
        let sessions = manager.GetSessions().ok()?;
        let mut pick = None;
        for i in 0..sessions.Size().ok()? {
            let s = sessions.GetAt(i).ok()?;
            let id = s.SourceAppUserModelId().map(|a| a.to_string()).unwrap_or_default();
            if crate::media::is_izuki(&id) {
                continue;
            }
            let playing = s.GetPlaybackInfo().and_then(|p| p.PlaybackStatus()).is_ok_and(|st| st == Status::Playing);
            if playing {
                pick = Some((s, id, true));
                break;
            }
        }
        if pick.is_none() {
            let s = manager.GetCurrentSession().ok()?;
            let id = s.SourceAppUserModelId().map(|a| a.to_string()).unwrap_or_default();
            if crate::media::is_izuki(&id) {
                return None;
            }
            pick = Some((s, id, false));
        }
        let (session, id, playing) = pick?;
        let props = crate::media::wait(session.TryGetMediaPropertiesAsync().ok()?).ok()??;
        let title = props.Title().map(|t| t.to_string()).unwrap_or_default();
        if title.trim().is_empty() {
            return None;
        }
        let artist = props.Artist().map(|t| t.to_string()).unwrap_or_default();
        let app = super::app_name(&id);
        let key = format!("{app}|{title}|{artist}");
        let art = {
            let cached = ART.lock().clone();
            match cached {
                Some((k, a)) if k == key => a,
                _ => {
                    let a = props.Thumbnail().ok().and_then(|t| read_art(&t));
                    *ART.lock() = Some((key, a.clone()));
                    a
                }
            }
        };
        Some(NowPlaying { title, artist, app, playing, art })
    }

    fn read_art(thumb: &windows::Storage::Streams::IRandomAccessStreamReference) -> Option<String> {
        use windows::Storage::Streams::DataReader;
        let stream = crate::media::wait(thumb.OpenReadAsync().ok()?).ok()??;
        let size = stream.Size().ok()? as u32;
        if size == 0 || size > ART_MAX {
            return None;
        }
        let mime = stream.ContentType().map(|c| c.to_string()).ok().filter(|c| c.starts_with("image/"));
        let reader = DataReader::CreateDataReader(&stream.GetInputStreamAt(0).ok()?).ok()?;
        crate::ocr::wait(reader.LoadAsync(size).ok()?).ok()?;
        let mut buf = vec![0u8; size as usize];
        reader.ReadBytes(&mut buf).ok()?;
        let mime = mime.unwrap_or_else(|| if buf.starts_with(b"\x89PNG") { "image/png".into() } else { "image/jpeg".into() });
        Some(format!("data:{mime};base64,{}", base64::engine::general_purpose::STANDARD.encode(&buf)))
    }

    pub fn skip(next: bool) -> bool {
        let Ok(Some(manager)) = Manager::RequestAsync().and_then(crate::media::wait) else { return false };
        let Ok(session) = manager.GetCurrentSession() else { return false };
        let op = if next { session.TrySkipNextAsync() } else { session.TrySkipPreviousAsync() };
        op.ok().and_then(|op| crate::media::wait(op).ok().flatten()).unwrap_or(false)
    }

    /// The window in front fills its whole monitor (a full-screen video,
    /// a game, a slideshow) — not just maximised, which leaves the taskbar.
    pub fn front_is_fullscreen() -> bool {
        use windows::Win32::Foundation::{HWND, RECT};
        use windows::Win32::Graphics::Gdi::{GetMonitorInfoW, MonitorFromWindow, MONITORINFO, MONITOR_DEFAULTTONEAREST};
        use windows::Win32::UI::WindowsAndMessaging::{GetClassNameW, GetWindowRect};
        let Some(raw) = crate::uia::target_window() else { return false };
        let hwnd = HWND(raw as *mut core::ffi::c_void);
        unsafe {
            // The desktop itself is "full screen" but never in the way.
            let mut class = [0u16; 64];
            let n = GetClassNameW(hwnd, &mut class) as usize;
            let class = String::from_utf16_lossy(&class[..n.min(class.len())]);
            if matches!(class.as_str(), "Progman" | "WorkerW" | "Shell_TrayWnd") {
                return false;
            }
            let mut r = RECT::default();
            if GetWindowRect(hwnd, &mut r).is_err() {
                return false;
            }
            let mon = MonitorFromWindow(hwnd, MONITOR_DEFAULTTONEAREST);
            let mut info = MONITORINFO { cbSize: std::mem::size_of::<MONITORINFO>() as u32, ..Default::default() };
            if !GetMonitorInfoW(mon, &mut info).as_bool() {
                return false;
            }
            let m = info.rcMonitor;
            r.left <= m.left && r.top <= m.top && r.right >= m.right && r.bottom >= m.bottom
        }
    }
}

#[cfg(windows)]
use imp::{front_is_fullscreen, now_playing, skip};

#[cfg(not(windows))]
fn now_playing() -> Option<NowPlaying> {
    None
}
#[cfg(not(windows))]
fn skip(_next: bool) -> bool {
    false
}
#[cfg(not(windows))]
fn front_is_fullscreen() -> bool {
    false
}

#[cfg(test)]
mod tests {

    #[test]
    fn deadlines_this_week_only() {
        let now = 1_000_000_000_000i64;
        let day = 86_400_000;
        let coming = vec![("Essay".to_string(), now + 3 * day), ("Quiz".to_string(), now + day), ("Final".to_string(), now + 10 * day), ("Old".to_string(), now - day)];
        assert_eq!(super::due_soon(&coming, now), Some((2, "Quiz".to_string(), now + day)), "the soonest first, the final in 10 days isn't this week");
        assert_eq!(super::due_soon(&[], now), None);
    }

    #[test]
    fn page_titles_lose_the_browser_name() {
        assert_eq!(page_title("Syllabus - Canvas - Google Chrome"), "Syllabus - Canvas");
        assert_eq!(page_title("Inbox - Outlook and 3 more pages - Personal - Microsoft\u{200b} Edge"), "Inbox - Outlook");
        assert_eq!(page_title("Rust docs — Mozilla Firefox"), "Rust docs");
        assert_eq!(page_title("YouTube"), "YouTube");
    }

    use super::*;

    #[test]
    fn players_get_names_people_know() {
        assert_eq!(app_name("Microsoft.ZuneMusic_8wekyb3d8bbwe!Microsoft.ZuneMusic"), "Media Player");
        assert_eq!(app_name("Spotify.exe"), "Spotify");
        assert_eq!(app_name("MSEdge"), "Edge");
        assert_eq!(app_name("Chrome"), "Chrome");
        assert_eq!(app_name("C:\\Apps\\Foobar2000.exe"), "Foobar2000");
    }

    /// Run by hand with something playing.
    #[test]
    #[ignore]
    fn reads_what_is_playing() {
        let s = status();
        let m = s.media.clone().map(|m| NowPlaying { art: m.art.map(|a| format!("{}… ({} chars)", &a[..30.min(a.len())], a.len())), ..m });
        println!("now playing: {m:?}\nfullscreen: {}", s.fullscreen);
    }
}

/// A film, game or slideshow has the whole screen (for Izuki deciding
/// whether now is a good moment to speak up).
pub fn fullscreen_now() -> bool {
    front_is_fullscreen()
}

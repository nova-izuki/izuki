//! PC Boost — notices when the PC is struggling and helps, the way a friend
//! who knows computers would: "your PC's working hard — want me to speed it
//! up?", then clears old temp files, closes the background helpers that are
//! eating it (updaters, crash reporters, telemetry — never a window you're
//! using), and says which open app is the heavy one.
//!
//! - Watching (Settings → PC Boost, on by default) only looks: a few cheap
//!   system calls every 5 s, no AI. When the PC is pinned for a while, the
//!   Island offers "Speed it up".
//! - "Fix it by itself" (off by default) does the safe part on its own.
//! - "Speed up my PC" / "my PC is lagging" runs it at once, from anywhere.
//!
//! Nothing here ever closes an app with a window, a system process, a
//! security tool or Izuki itself, and only files in the user's own temp
//! folder that are days old are deleted.

use std::time::{Duration, Instant};

use parking_lot::Mutex;
use serde::Serialize;

/// One process worth mentioning.
#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct Hog {
    pub pid: u32,
    pub name: String,
    /// Share of the whole PC's processor, 0–100.
    pub cpu: f32,
    pub mem_mb: u64,
    /// Has a visible window (an app the user is using): never closed here.
    pub window: bool,
}

/// One process, as the orphan sweep needs it: pid, parent and name from a
/// single snapshot, so a look costs one pass instead of a handle per process.
#[derive(Debug, Clone, PartialEq)]
pub struct Running {
    pub pid: u32,
    pub parent: u32,
    /// Lower case, without ".exe" ("chrome_crashpad_handler").
    pub name: String,
}

#[derive(Debug, Clone, Default, Serialize)]
pub struct Health {
    /// The whole PC's processor use, 0–100.
    pub cpu: u8,
    /// Memory in use, 0–100.
    pub ram: u8,
    pub ram_free_gb: f32,
    /// Pinned long enough to feel slow.
    pub lagging: bool,
    /// The heaviest few processes right now.
    pub hogs: Vec<Hog>,
}

/// Never touched, whatever they use.
const NEVER: &[&str] = &[
    "system", "idle", "registry", "smss", "csrss", "wininit", "winlogon", "services", "lsass", "lsaiso", "svchost",
    "dwm", "explorer", "fontdrvhost", "spoolsv", "audiodg", "ctfmon", "sihost", "taskhostw", "runtimebroker",
    "startmenuexperiencehost", "shellexperiencehost", "searchhost", "searchapp", "textinputhost", "conhost",
    "msmpeng", "nissrv", "mpdefendercoreservice", "securityhealthservice", "securityhealthsystray", "smartscreen",
    "memory compression", "secure system", "wudfhost", "dllhost", "lockapp", "logonui", "taskmgr", "izuki",
    "msedgewebview2", "applicationframehost", "systemsettings", "useroobebroker", "wmiprvse", "trustedinstaller",
    "tiworker", "msiexec", "setup", "installer",
];

/// Background helpers that are safe to close when they hog the PC: they
/// start again by themselves when they're needed.
fn safe_helper(name: &str) -> bool {
    let n = name.to_lowercase();
    !NEVER.contains(&n.as_str())
        && ["update", "updater", "crashpad", "crashreport", "crash_report", "telemetry", "reporter", "feedbackhub", "adobearm", "jusched", "acrotray"]
            .iter()
            .any(|w| n.contains(w))
}

/// A background helper Smart Care may offer to close (they restart when needed).
pub fn safe_helper_name(name: &str) -> bool {
    safe_helper(name)
}

/// How the last few looks went: (cpu, ram) samples, newest last.
static SAMPLES: Mutex<Vec<(u8, u8)>> = Mutex::new(Vec::new());

/// The last minute of looks (empty while watching is off), for Smart Care:
/// a minute tells a slowdown from a spike.
pub fn recent_samples() -> Vec<(u8, u8)> {
    SAMPLES.lock().clone()
}

/// Izuki's own share: (processor %, memory MB) for itself and its WebView2
/// windows, which the heavy-app list never shows (they're on NEVER).
pub fn own_usage() -> (f32, u64) {
    sys::own_usage()
}
/// When the Island last offered help, and when it last ran by itself.
static OFFERED: Mutex<Option<Instant>> = Mutex::new(None);
static AUTO_RAN: Mutex<Option<Instant>> = Mutex::new(None);
/// The once-a-day tidy (with "Keep my PC fast by itself" on).
static DAILY: Mutex<Option<Instant>> = Mutex::new(None);
/// When it last looked (it looks every 5 s while 24/7 is on), and what it last did by itself.
static LAST_LOOK: Mutex<Option<Instant>> = Mutex::new(None);
static LAST_DONE: Mutex<Option<(Instant, String)>> = Mutex::new(None);

/// Proof it's working: how long since it last looked, and what it last did by itself.
#[derive(Debug, Clone, Serialize)]
pub struct Live {
    pub on: bool,
    pub looked_secs_ago: Option<u64>,
    pub done_secs_ago: Option<u64>,
    pub done: Option<String>,
}

pub fn live() -> Live {
    let on = crate::state::try_store().is_some_and(|s| s.settings().pc_boost_auto);
    let done = LAST_DONE.lock().clone();
    Live {
        on,
        looked_secs_ago: LAST_LOOK.lock().map(|t| t.elapsed().as_secs()),
        done_secs_ago: done.as_ref().map(|(t, _)| t.elapsed().as_secs()),
        done: done.map(|(_, l)| l),
    }
}

/// Slow enough to notice: the processor pinned for ~30 s, or memory nearly
/// full for ~15 s.
pub fn is_lagging(samples: &[(u8, u8)]) -> bool {
    let busy = samples.iter().rev().take(6).filter(|(c, _)| *c >= 88).count() >= 6;
    let full = samples.iter().rev().take(3).filter(|(_, r)| *r >= 92).count() >= 3;
    busy || full
}

/// "Speed up my PC", "my PC is lagging", "free up some memory"…
pub fn is_request(said: &str) -> bool {
    let t = said.to_lowercase();
    let t = t.trim().trim_start_matches("hey nova").trim_matches(|c: char| !c.is_alphanumeric() && c != ' ').trim();
    [
        "speed up my pc", "speed up my computer", "speed up my laptop", "speed my pc up", "make my pc faster",
        "make my computer faster", "my pc is slow", "my pc is lagging", "my computer is slow", "my computer is lagging",
        "my laptop is slow", "my laptop is lagging", "pc is lagging", "computer is lagging", "free up memory",
        "free up some memory", "free up ram", "boost my pc", "pc boost", "unlag", "clean up my pc",
    ]
    .iter()
    .any(|p| t.contains(p))
}

/// What a boost did, said in a sentence or two.
pub fn summary(freed_mb: u64, closed: &[String], heavy: Option<&Hog>, health: &Health) -> String {
    let mut parts: Vec<String> = Vec::new();
    if freed_mb >= 1 {
        parts.push(if freed_mb >= 1024 {
            format!("cleared {:.1} GB of old temp files", freed_mb as f64 / 1024.0)
        } else {
            format!("cleared {freed_mb} MB of old temp files")
        });
    }
    if !closed.is_empty() {
        parts.push(format!("closed {} background {} ({})", closed.len(), if closed.len() == 1 { "helper" } else { "helpers" }, closed.join(", ")));
    }
    let mut out = if parts.is_empty() {
        "Nothing to clear right now — your temp files are tidy and no background helpers are hogging it.".to_string()
    } else {
        format!("Done — I {}.", join_and(&parts))
    };
    if let Some(h) = heavy {
        let what = if h.mem_mb >= 1024 { format!("{:.1} GB of memory", h.mem_mb as f64 / 1024.0) } else { format!("{} MB of memory", h.mem_mb) };
        out.push_str(&format!(
            " The heavy one is {} ({}{}) — closing some of its tabs or windows would help most.",
            pretty(&h.name),
            what,
            if h.cpu >= 15.0 { format!(", {:.0}% of the processor", h.cpu) } else { String::new() }
        ));
    } else if health.cpu > 0 {
        out.push_str(&format!(" Right now: processor {}%, memory {}%.", health.cpu, health.ram));
    }
    out
}

fn join_and(parts: &[String]) -> String {
    match parts.len() {
        0 => String::new(),
        1 => parts[0].clone(),
        _ => format!("{} and {}", parts[..parts.len() - 1].join(", "), parts[parts.len() - 1]),
    }
}

/// "chrome" → "Chrome", "msedge" → "Edge".
pub fn pretty(name: &str) -> String {
    let n = name.trim_end_matches(".exe");
    match n.to_lowercase().as_str() {
        "msedge" => "Edge".into(),
        "chrome" => "Chrome".into(),
        "firefox" => "Firefox".into(),
        "code" => "VS Code".into(),
        "winword" => "Word".into(),
        "excel" => "Excel".into(),
        "powerpnt" => "PowerPoint".into(),
        "teams" | "ms-teams" => "Teams".into(),
        _ => {
            let mut c = n.chars();
            c.next().map(|f| f.to_uppercase().collect::<String>() + c.as_str()).unwrap_or_default()
        }
    }
}

/// Files in the user's temp folder untouched for 2+ days: deleted, skipping
/// anything in use. Returns MB freed.
pub fn clear_old_temp() -> u64 {
    let Some(dir) = std::env::var_os("TEMP").or_else(|| std::env::var_os("TMP")).map(std::path::PathBuf::from) else { return 0 };
    // Only ever a folder called Temp inside the user's own profile.
    let ok = dir.file_name().is_some_and(|n| n.to_string_lossy().eq_ignore_ascii_case("temp"));
    if !ok {
        return 0;
    }
    let mut freed = 0u64;
    clear_dir(&dir, Duration::from_secs(2 * 24 * 3600), 0, &mut freed);
    freed / (1024 * 1024)
}

fn clear_dir(dir: &std::path::Path, age: Duration, depth: usize, freed: &mut u64) {
    let Ok(rd) = std::fs::read_dir(dir) else { return };
    for e in rd.flatten() {
        let Ok(meta) = e.metadata() else { continue };
        let old = meta.modified().ok().and_then(|m| m.elapsed().ok()).is_some_and(|el| el > age);
        let path = e.path();
        if meta.is_dir() {
            if depth < 6 && !meta.file_type().is_symlink() {
                clear_dir(&path, age, depth + 1, freed);
                if old {
                    let _ = std::fs::remove_dir(&path); // only if now empty
                }
            }
        } else if old && std::fs::remove_file(&path).is_ok() {
            *freed += meta.len();
        }
    }
}

/// Close the background helpers hogging the PC (never a window, never a
/// system or security process). Their names.
pub fn close_helpers() -> Vec<String> {
    let health = sys::health();
    let mut closed = Vec::new();
    for h in &health.hogs {
        if !h.window && safe_helper(&h.name) && (h.cpu >= 8.0 || h.mem_mb >= 300) && sys::close(h.pid) {
            closed.push(pretty(&h.name));
        }
    }
    if !closed.is_empty() {
        crate::actlog::record("system", &format!("Closed background helpers to speed up your PC: {}", closed.join(", ")));
    }
    closed
}

/// The background helper Smart Care named, closed by name: every copy that
/// has no window. (Re-measuring right after the diagnosis gave nearly-zero
/// readings, so `close_helpers` closed nothing while Auto Care said it had.)
pub fn close_named(name: &str) -> Vec<String> {
    if !safe_helper(name) {
        return vec![];
    }
    let windows = sys::windowed();
    let closed = sys::pids_named(name).into_iter().filter(|p| !windows.contains(p)).filter(|p| sys::close(*p)).count();
    if closed == 0 {
        return vec![];
    }
    crate::actlog::record("system", &format!("Closed {} in the background to speed up your PC", pretty(name)));
    vec![pretty(name)]
}

/// How long a helper must sit with no window at all before it counts as left
/// behind by its app: ten minutes, long enough that a slow start or an update
/// that is briefly windowless is never mistaken for a crash.
const ORPHAN_AFTER: Duration = Duration::from_secs(10 * 60);
/// How often the sweep looks at all (it is a process walk, not a reading).
const ORPHAN_EVERY: Duration = Duration::from_secs(60);

/// What the sweep knows about one copy of a helper.
#[derive(Debug, Clone, Copy)]
struct Seen {
    /// Has a window on screen.
    window: bool,
    /// How long it has had no window (None: only just seen).
    quiet_for: Option<Duration>,
    /// Its app is still running: Chrome's crash handler is not left behind
    /// while Chrome is open, however quiet it looks.
    app_open: bool,
}

/// A helper is "left behind" when its app is gone: no window, none of its own
/// program running, and no window for ten minutes. Pure, so the rule is pinned
/// by a test rather than by whoever happens to be watching.
fn is_orphan(name: &str, seen: Seen) -> bool {
    !seen.window
        && !seen.app_open
        && seen.quiet_for.is_some_and(|d| d >= ORPHAN_AFTER)
        && safe_helper(name)
        // Updaters never have a window and a slow one can run past ten
        // minutes: closing it mid-install breaks the app. Crash reporters only.
        && !name.to_lowercase().contains("update")
}

/// `chrome_crashpad_handler` and `chrome` are one app: the handler's name
/// starts with its program's.
fn same_app(helper: &str, other: &str) -> bool {
    let (h, o) = (helper.to_lowercase(), other.to_lowercase());
    o.len() >= 3 && h.len() > o.len() && h.starts_with(&o)
}

/// Explorer, Task Scheduler, services: they start helpers but are not the app
/// one belongs to, so what they launched is still left behind once its own
/// program has gone.
fn launcher(name: &str) -> bool {
    NEVER.contains(&name.to_lowercase().as_str())
}

/// The app behind a helper is still running: another copy of its program, or a
/// parent that is more than a launcher.
fn app_open(name: &str, pid: u32, parent: u32, all: &[Running]) -> bool {
    all.iter()
        .any(|o| o.pid != pid && (same_app(name, &o.name) || (o.pid == parent && !launcher(&o.name))))
}

/// When each windowless helper was first seen without a window: (pid, since).
static QUIET: Mutex<Vec<(u32, Instant)>> = Mutex::new(Vec::new());
static ORPHAN_AT: Mutex<Option<Instant>> = Mutex::new(None);

/// Close background helpers whose app is gone — no window at all for ten
/// minutes — so a crash does not leave them running until the next restart.
/// One snapshot of the process list per look (no handle per process), and a
/// helper whose program is still open is never touched. Their names.
pub fn close_orphans() -> Vec<String> {
    let procs = sys::processes();
    if procs.is_empty() {
        return Vec::new();
    }
    let windows = windowed_pids();
    let now = Instant::now();
    let mut quiet = QUIET.lock();
    let mut still_here: Vec<(u32, Instant)> = Vec::new();
    let mut closed: Vec<String> = Vec::new();
    for p in procs.iter().filter(|p| safe_helper(&p.name)) {
        // Somebody's using it: not even timed.
        if windows.contains(&p.pid) {
            continue;
        }
        let since = quiet.iter().find(|(q, _)| *q == p.pid).map_or(now, |(_, t)| *t);
        still_here.push((p.pid, since));
        let seen = Seen {
            window: false,
            quiet_for: Some(now.saturating_duration_since(since)),
            app_open: app_open(&p.name, p.pid, p.parent, &procs),
        };
        if is_orphan(&p.name, seen) && sys::close(p.pid) {
            closed.push(pretty(&p.name));
        }
    }
    // Only the helpers still running stay timed, so the list never grows.
    *quiet = still_here;
    if !closed.is_empty() {
        crate::actlog::record(
            "system",
            &format!("Closed background helpers that had no window left: {}", closed.join(", ")),
        );
    }
    closed
}

/// Processes with a window on screen (never trimmed or closed).
pub fn windowed_pids() -> std::collections::HashSet<u32> {
    sys::windowed()
}

/// A system, security or Izuki process (by its open handle).
#[cfg(windows)]
pub fn is_protected_pid(h: windows::Win32::Foundation::HANDLE) -> bool {
    let n = sys::name_of(h).to_lowercase();
    n.is_empty() || NEVER.contains(&n.as_str())
}

/// The names of the programs running now ("chrome", "msedge"…).
pub fn running_names() -> Vec<String> {
    sys::health_all_names()
}

/// Clear temp and caches, trim memory, close hogging background helpers, and
/// name the heavy app. `auto`: run by itself ("Keep my PC fast by itself").
pub fn run(auto: bool) -> String {
    let freed = clear_old_temp() + crate::deepclean::clear_caches();
    let ram = crate::deepclean::trim();
    let health = sys::health();
    let closed = close_helpers();
    let heavy = health.hogs.iter().find(|h| h.window && !NEVER.contains(&h.name.to_lowercase().as_str()) && (h.mem_mb >= 900 || h.cpu >= 25.0));
    let mut line = summary(freed, &closed, heavy, &health);
    if ram >= 50 {
        line.push_str(&format!(" Freed {} of memory too.", if ram >= 1024 { format!("{:.1} GB", ram as f64 / 1024.0) } else { format!("{ram} MB") }));
    }
    // Asked for: duplicate downloads too, with their own switch on (not on a
    // lag spike — it reads files).
    if !auto && crate::state::try_store().is_some_and(|s| s.settings().tidy_dupes_auto) {
        line.push_str(&dupes_line(crate::dupes::tidy_downloads()));
    }
    eprintln!("[boost] {} — {line}", if auto { "by itself" } else { "asked" });
    if auto {
        *LAST_DONE.lock() = Some((Instant::now(), line.clone()));
    }
    line
}

/// " Moved 3 duplicate downloads (120 MB) to the Recycle Bin." — or nothing.
fn dupes_line((moved, mb): (usize, u64)) -> String {
    match moved {
        0 => String::new(),
        n => format!(
            " Moved {n} duplicate download{}{} to the Recycle Bin.",
            if n == 1 { "" } else { "s" },
            if mb > 0 { format!(" ({mb} MB)") } else { String::new() }
        ),
    }
}

/// Smart Care, when the PC has stayed slow: say what's behind it. A build or
/// a test run isn't offered a "speed up" — that's the work.
fn offer(causes: &[crate::smartcare::Cause], cpu: u8, ram: u8) {
    use crate::smartcare::Level;
    let Some(main) = causes.iter().find(|c| c.level >= Level::Warn) else {
        eprintln!("[care] slow, but it's real work or a spike: nothing offered ({cpu}% / {ram}%)");
        return;
    };
    crate::activity::show_boost(&format!("{}. {}", main.title, main.why), true);
}

/// What Auto Care did, waiting to be checked a minute later:
/// (when, processor and memory before, the fixes, what was said).
static PENDING: Mutex<Option<(Instant, u8, u8, Vec<String>, String)>> = Mutex::new(None);
/// Fixes that didn't help on this PC, resting until then.
static RESTING: Mutex<Vec<(String, Instant)>> = Mutex::new(Vec::new());

fn resting(op: &str) -> bool {
    let mut r = RESTING.lock();
    r.retain(|(_, until)| Instant::now() < *until);
    r.iter().any(|(o, _)| o == op)
}

/// The safe fixes for the causes found, done; None when there's nothing
/// safe to do (the disk, a browser, a build: Smart Care explains those).
fn auto_care(causes: &[crate::smartcare::Cause], cpu: u8, ram: u8) -> Option<String> {
    use crate::smartcare::{Level, Risk};
    let mut done = Vec::new();
    let mut said = Vec::new();
    for c in causes {
        if let Some(f) = &c.fix {
            if f.risk == Risk::Safe && !resting(&f.op) && !done.contains(&f.op) {
                // Only what really changed something is said and checked.
                if let Some(line) = crate::smartcare::fix_done(&f.op) {
                    said.push(line);
                    done.push(f.op.clone());
                }
            }
        }
    }
    // Memory really short: idle background apps give some back (deepclean
    // only trims at 75%+, and never a busy or windowed app).
    if causes.iter().any(|c| c.key == "memory" && c.level == Level::Bad) && !resting("trim") {
        let mb = crate::deepclean::trim();
        if mb >= 50 {
            said.push(format!("freed {} of memory from idle background apps", if mb >= 1024 { format!("{:.1} GB", mb as f64 / 1024.0) } else { format!("{mb} MB") }));
            done.push("trim".into());
        }
    }
    if done.is_empty() {
        return None;
    }
    let line = said.join(" ");
    eprintln!("[care] auto: {line}");
    // The baseline is read the way the verdict will be: the last few looks.
    let (cpu, ram) = recent_load(cpu, ram);
    *PENDING.lock() = Some((Instant::now(), cpu, ram, done, line.clone()));
    *LAST_DONE.lock() = Some((Instant::now(), line.clone()));
    Some(line)
}

/// The last few looks averaged, not one: a single reading is too jumpy to
/// judge by. (cpu, ram) when there are none.
fn recent_load(cpu: u8, ram: u8) -> (u8, u8) {
    let s = SAMPLES.lock();
    let recent: Vec<&(u8, u8)> = s.iter().rev().take(3).collect();
    if recent.is_empty() {
        return (cpu, ram);
    }
    let n = recent.len() as u32;
    ((recent.iter().map(|(c, _)| *c as u32).sum::<u32>() / n) as u8, (recent.iter().map(|(_, r)| *r as u32).sum::<u32>() / n) as u8)
}

/// A minute on: better (processor down 10 points or memory down 5), or not —
/// in which case those fixes rest here for six hours.
fn check_auto_care(cpu: u8, ram: u8) -> Option<String> {
    let mut p = PENDING.lock();
    let (at, cpu_before, ram_before, done, line) = p.as_ref()?.clone();
    if at.elapsed() < Duration::from_secs(60) {
        return None;
    }
    p.take();
    // Watching stopped and came back much later: too stale to judge, so no
    // verdict and nothing rested.
    if at.elapsed() > Duration::from_secs(5 * 60) {
        return None;
    }
    let (cpu, ram) = recent_load(cpu, ram);
    let helped = cpu + 10 <= cpu_before || ram + 5 <= ram_before;
    if helped {
        Some(format!("{line} It helped: processor {cpu_before}% → {cpu}%, memory {ram_before}% → {ram}%."))
    } else {
        let until = Instant::now() + Duration::from_secs(6 * 3600);
        RESTING.lock().extend(done.into_iter().map(|o| (o, until)));
        Some(format!("{line} It didn't make a difference here (processor {cpu_before}% → {cpu}%), so I won't do that again for a few hours."))
    }
}

/// Watch quietly while Izuki runs; offer (or do) the boost when it's slow.
pub fn spawn(app: tauri::AppHandle) {
    std::thread::Builder::new()
        .name("izuki-boost".into())
        .spawn(move || loop {
            std::thread::sleep(Duration::from_secs(5));
            let s = crate::state::store().settings();
            // "Keep my PC fast 24/7" watches by itself; "Watch for lag" alone only offers.
            let tidy = s.tidy_dupes_auto || s.tidy_recycle_auto || s.close_orphans_auto;
            if !s.pc_boost && !s.pc_boost_auto && !tidy {
                SAMPLES.lock().clear();
                continue;
            }
            // Only the daily tidies are on: no need to sample every 5 s.
            if !s.pc_boost && !s.pc_boost_auto {
                std::thread::sleep(Duration::from_secs(55));
            }
            let (cpu, ram) = sys::load();
            *LAST_LOOK.lock() = Some(Instant::now());
            let lagging = {
                let mut v = SAMPLES.lock();
                v.push((cpu, ram));
                let excess = v.len().saturating_sub(12);
                v.drain(..excess);
                is_lagging(&v)
            };
            // Once a day, at a quiet moment: each tidy that's switched on, on its own.
            if (s.pc_boost_auto || tidy) && cpu < 30 && DAILY.lock().is_none_or(|t| t.elapsed() > Duration::from_secs(24 * 3600)) {
                *DAILY.lock() = Some(Instant::now());
                let line = if s.pc_boost_auto { run(true) } else { String::new() };
                let dupes = if s.tidy_dupes_auto { dupes_line(crate::dupes::tidy_downloads()) } else { String::new() };
                if s.tidy_recycle_auto {
                    // Its own switch, not part of "Keep my PC fast by itself":
                    // this deletes for good, so the owner opts in to it alone —
                    // and it says what went rather than clearing in silence.
                    let gone = crate::recyclebin::clear_older_than(30);
                    if gone > 0 {
                        crate::activity::show_boost(
                            &format!(
                                "Recycle Bin: cleared {} thing{} older than 30 days — a restore won't bring them back.",
                                gone,
                                if gone == 1 { "" } else { "s" }
                            ),
                            false,
                        );
                    }
                }
                eprintln!("[boost] daily tidy: {line}{dupes}");
                if !dupes.is_empty() {
                    crate::activity::show_boost(dupes.trim(), false);
                }
            }
            // Helpers left behind by an app that went away: no window at all
            // for ten minutes. Its own switch, its own line, never silent.
            if s.close_orphans_auto && ORPHAN_AT.lock().is_none_or(|t| t.elapsed() >= ORPHAN_EVERY) {
                *ORPHAN_AT.lock() = Some(Instant::now());
                let left = close_orphans();
                if !left.is_empty() {
                    crate::activity::show_boost(
                        &format!(
                            "Closed {} background {} that had no window left — it would only have sat there until a restart.",
                            left.len(),
                            if left.len() == 1 { "helper" } else { "helpers" }
                        ),
                        false,
                    );
                }
            }
            // A minute after Auto Care acted: did it help? (Said either way;
            // what didn't help rests for six hours.)
            if let Some(verdict) = check_auto_care(cpu, ram) {
                eprintln!("[care] {verdict}");
                crate::activity::show_boost(&format!("Auto Care: {verdict}"), false);
                *LAST_DONE.lock() = Some((Instant::now(), verdict));
            }
            if !lagging {
                continue;
            }
            if s.pc_boost_auto && AUTO_RAN.lock().is_none_or(|t| t.elapsed() > Duration::from_secs(30 * 60)) {
                *AUTO_RAN.lock() = Some(Instant::now());
                // Only the safe fix for the cause that's there — never a
                // cleanup on a lag spike (it adds disk work while the PC is
                // already struggling).
                let report = crate::smartcare::now();
                match auto_care(&report.causes, cpu, ram) {
                    Some(line) => crate::activity::show_boost(&format!("Auto Care: {line}"), false),
                    None if s.pc_boost => {
                        // (Counted as offered, so the watcher below doesn't say it again.)
                        *OFFERED.lock() = Some(Instant::now());
                        offer(&report.causes, cpu, ram)
                    }
                    None => {}
                }
            } else if s.pc_boost && OFFERED.lock().is_none_or(|t| t.elapsed() > Duration::from_secs(20 * 60)) {
                *OFFERED.lock() = Some(Instant::now());
                offer(&crate::smartcare::now().causes, cpu, ram);
            }
            let _ = &app;
        })
        .ok();
}

/// The current load and heaviest processes (for the Settings card).
pub fn health() -> Health {
    sys::health()
}

const HIGH_PLAN: &str = "8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c";
const BALANCED_PLAN: &str = "381b4222-f694-41f0-9685-ff5bb260df2e";
static POWER_CHANGE: Mutex<()> = Mutex::new(());

fn power_output(success: bool, stdout: &[u8], stderr: &[u8]) -> Result<String, String> {
    if !success {
        let detail=String::from_utf8_lossy(stderr).trim().chars().take(300).collect::<String>();
        return Err(format!("Windows couldn't change/read the power plan. The plan may be unavailable or restricted by your administrator. {detail}"));
    }
    Ok(String::from_utf8_lossy(stdout).into_owned())
}
fn powercfg(args: &[&str]) -> Result<String, String> {
    #[cfg(windows)] {
        use std::os::windows::process::CommandExt;
        let root=std::env::var_os("SystemRoot").ok_or("Windows system directory is unavailable.")?;
        let output=std::process::Command::new(std::path::PathBuf::from(root).join("System32").join("powercfg.exe"))
            .args(args).creation_flags(0x08000000).output().map_err(|e| format!("Couldn't run Windows power settings: {e}"))?;
        power_output(output.status.success(), &output.stdout, &output.stderr)
    }
    #[cfg(not(windows))] { let _=args; Err("Power plans are only available on Windows.".into()) }
}
// Match the GUID, not localized display names or the entire output line.
fn plan_kind(output: &str) -> &'static str {
    let lower=output.to_ascii_lowercase();
    let tokens=lower.split(|c: char| !c.is_ascii_hexdigit() && c!='-').collect::<Vec<_>>();
    if tokens.contains(&HIGH_PLAN) { "high" }
    else if tokens.contains(&BALANCED_PLAN) { "balanced" }
    else { "other" }
}
fn change_plan(plan: &str, mut run: impl FnMut(&[&str]) -> Result<String,String>) -> Result<String,String> {
    let guid=match plan { "high"=>HIGH_PLAN, "balanced"=>BALANCED_PLAN, _=>return Err("Unsupported power plan.".into()) };
    run(&["/setactive",guid])?;
    let actual=plan_kind(&run(&["/getactivescheme"])?);
    if actual!=plan { return Err("Windows didn't confirm the requested power plan. Check Power Options and try again.".into()); }
    Ok(actual.into())
}
/// Manual only. Never run automatically on startup or while watching for lag.
pub fn set_power_plan(plan: &str) -> Result<String,String> {
    let _guard=POWER_CHANGE.try_lock().ok_or("A power-plan change is already running.")?;
    change_plan(plan, powercfg)
}
pub fn active_power_plan() -> Result<String,String> {
    Ok(plan_kind(&powercfg(&["/getactivescheme"])?).into())
}

/// (processor %, memory %) for the whole PC right now — the Island's Vitals.
pub fn load_now() -> (u8, u8) {
    sys::load()
}

#[cfg(test)]
mod power_tests {
    use super::*;
    #[test] fn reads_localized_guid_lines_and_preserves_custom_plans() {
        assert_eq!(plan_kind(&format!("Power Scheme GUID: {HIGH_PLAN} (High performance)")),"high");
        assert_eq!(plan_kind(&format!("GUID: {} (Equilibrado)", BALANCED_PLAN.to_uppercase())),"balanced");
        assert_eq!(plan_kind("e9a42b02-d5df-448d-aa00-03f14749eb61 (Ultimate Performance)"),"other");
        assert_eq!(plan_kind(""),"other");
    }
    #[test] fn failed_commands_never_report_success_from_empty_stdout() {
        assert!(power_output(false,b"",b"Access denied").is_err());
        assert!(power_output(true,b"",b"").is_ok());
        assert!(change_plan("high", |_|Err("Denied".into())).is_err());
        assert!(change_plan("high", |_|Ok(BALANCED_PLAN.into())).is_err());
        assert!(change_plan("untrusted", |_|panic!("invalid input must not launch")).is_err());
    }
    #[test] fn changes_only_allowlisted_plan_then_checks_windows() {
        let mut calls=Vec::new();
        let result=change_plan("high", |args| {
            calls.push(args.iter().map(|s|s.to_string()).collect::<Vec<_>>());
            Ok(if args[0]=="/getactivescheme" {format!("GUID: {HIGH_PLAN} (High performance)")}else{String::new()})
        });
        assert_eq!(result.unwrap(),"high");
        assert_eq!(calls,vec![vec!["/setactive",HIGH_PLAN],vec!["/getactivescheme"]]);
    }
}

#[cfg(windows)]
mod sys {
    use super::{Health, Hog, NEVER};
    use parking_lot::Mutex;
    use std::collections::{HashMap, HashSet};
    use std::time::Instant;
    use windows::Win32::Foundation::{CloseHandle, FILETIME, HWND, LPARAM};
    use windows::Win32::System::ProcessStatus::{K32EnumProcesses, K32GetProcessMemoryInfo, PROCESS_MEMORY_COUNTERS};
    use windows::Win32::System::SystemInformation::{GlobalMemoryStatusEx, MEMORYSTATUSEX};
    use windows::Win32::System::Threading::{
        GetProcessTimes, GetSystemTimes, OpenProcess, QueryFullProcessImageNameW, TerminateProcess, PROCESS_NAME_WIN32,
        PROCESS_QUERY_LIMITED_INFORMATION, PROCESS_TERMINATE,
    };
    use windows::Win32::UI::WindowsAndMessaging::{EnumWindows, GetWindowTextLengthW, GetWindowThreadProcessId, IsWindowVisible};
    use windows_core::BOOL;

    fn ticks(f: FILETIME) -> u64 {
        ((f.dwHighDateTime as u64) << 32) | f.dwLowDateTime as u64
    }

    static LAST_SYS: Mutex<Option<(u64, u64)>> = Mutex::new(None);
    static LAST_PROC: Mutex<Option<(Instant, HashMap<u32, u64>)>> = Mutex::new(None);

    /// (processor %, memory %) for the whole PC.
    pub fn load() -> (u8, u8) {
        let (mut idle, mut kernel, mut user) = (FILETIME::default(), FILETIME::default(), FILETIME::default());
        let cpu = unsafe { GetSystemTimes(Some(&mut idle), Some(&mut kernel), Some(&mut user)) }
            .ok()
            .map(|_| {
                let (i, total) = (ticks(idle), ticks(kernel) + ticks(user));
                let mut last = LAST_SYS.lock();
                let pct = match *last {
                    Some((li, lt)) if total > lt => 100.0 * (1.0 - (i.saturating_sub(li)) as f64 / (total - lt) as f64),
                    _ => 0.0,
                };
                *last = Some((i, total));
                pct.clamp(0.0, 100.0) as u8
            })
            .unwrap_or(0);
        let mut m = MEMORYSTATUSEX { dwLength: std::mem::size_of::<MEMORYSTATUSEX>() as u32, ..Default::default() };
        let ram = if unsafe { GlobalMemoryStatusEx(&mut m) }.is_ok() { m.dwMemoryLoad as u8 } else { 0 };
        (cpu, ram)
    }

    fn free_gb() -> f32 {
        let mut m = MEMORYSTATUSEX { dwLength: std::mem::size_of::<MEMORYSTATUSEX>() as u32, ..Default::default() };
        if unsafe { GlobalMemoryStatusEx(&mut m) }.is_ok() {
            m.ullAvailPhys as f32 / (1024.0 * 1024.0 * 1024.0)
        } else {
            0.0
        }
    }

    pub fn windowed() -> HashSet<u32> {
        with_windows()
    }

    /// Every running copy of a program, by name.
    pub fn pids_named(name: &str) -> Vec<u32> {
        let mut pids = vec![0u32; 4096];
        let mut got = 0u32;
        if !unsafe { K32EnumProcesses(pids.as_mut_ptr(), (pids.len() * 4) as u32, &mut got) }.as_bool() {
            return vec![];
        }
        pids.truncate(got as usize / 4);
        let want = name.trim_end_matches(".exe");
        pids.into_iter()
            .filter(|p| *p > 4)
            .filter(|pid| {
                let Ok(h) = (unsafe { OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, *pid) }) else { return false };
                let n = name_of(h);
                unsafe {
                    let _ = CloseHandle(h);
                }
                n.eq_ignore_ascii_case(want)
            })
            .collect()
    }

    /// Every process in one snapshot: pid, parent and name (lower case, no
    /// ".exe"). No handle is opened, so it is one cheap pass.
    pub fn processes() -> Vec<super::Running> {
        use windows::Win32::System::Diagnostics::ToolHelp::{
            CreateToolhelp32Snapshot, Process32FirstW, Process32NextW, PROCESSENTRY32W, TH32CS_SNAPPROCESS,
        };
        let mut out = Vec::new();
        let Ok(snap) = (unsafe { CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0) }) else { return out };
        let mut e = PROCESSENTRY32W { dwSize: std::mem::size_of::<PROCESSENTRY32W>() as u32, ..Default::default() };
        if unsafe { Process32FirstW(snap, &mut e) }.is_ok() {
            loop {
                let raw = String::from_utf16_lossy(&e.szExeFile);
                let name = raw.trim_end_matches('\0').trim_end_matches(".exe").to_lowercase();
                if e.th32ProcessID > 4 && !name.is_empty() {
                    out.push(super::Running { pid: e.th32ProcessID, parent: e.th32ParentProcessID, name });
                }
                if unsafe { Process32NextW(snap, &mut e) }.is_err() {
                    break;
                }
            }
        }
        unsafe {
            let _ = CloseHandle(snap);
        }
        out
    }

    /// Every running program's name (lower case).
    pub fn health_all_names() -> Vec<String> {
        let mut pids = vec![0u32; 4096];
        let mut got = 0u32;
        if !unsafe { K32EnumProcesses(pids.as_mut_ptr(), (pids.len() * 4) as u32, &mut got) }.as_bool() {
            return vec![];
        }
        pids.truncate(got as usize / 4);
        let mut names = Vec::new();
        for pid in pids.into_iter().filter(|p| *p > 4) {
            let Ok(h) = (unsafe { OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid) }) else { continue };
            let n = name_of(h).to_lowercase();
            unsafe {
                let _ = CloseHandle(h);
            }
            if !n.is_empty() && !names.contains(&n) {
                names.push(n);
            }
        }
        names
    }

    fn with_windows() -> HashSet<u32> {
        unsafe extern "system" fn each(h: HWND, l: LPARAM) -> BOOL {
            let set = &mut *(l.0 as *mut HashSet<u32>);
            if IsWindowVisible(h).as_bool() && GetWindowTextLengthW(h) > 0 {
                let mut pid = 0u32;
                GetWindowThreadProcessId(h, Some(&mut pid));
                set.insert(pid);
            }
            BOOL(1)
        }
        let mut set: HashSet<u32> = HashSet::new();
        unsafe {
            let _ = EnumWindows(Some(each), LPARAM(&mut set as *mut _ as isize));
        }
        set
    }

    pub fn name_of(h: windows::Win32::Foundation::HANDLE) -> String {
        let mut buf = [0u16; 520];
        let mut len = buf.len() as u32;
        if unsafe { QueryFullProcessImageNameW(h, PROCESS_NAME_WIN32, windows_core::PWSTR(buf.as_mut_ptr()), &mut len) }.is_ok() {
            let full = String::from_utf16_lossy(&buf[..len as usize]);
            full.rsplit(['\\', '/']).next().unwrap_or("").trim_end_matches(".exe").trim_end_matches(".EXE").to_string()
        } else {
            String::new()
        }
    }

    pub fn health() -> Health {
        let (cpu, ram) = load();
        let mut pids = vec![0u32; 4096];
        let mut got = 0u32;
        if unsafe { K32EnumProcesses(pids.as_mut_ptr(), (pids.len() * 4) as u32, &mut got) }.as_bool() {
            pids.truncate(got as usize / 4);
        } else {
            pids.clear();
        }
        let windows = with_windows();
        let cores = std::thread::available_parallelism().map(|n| n.get()).unwrap_or(1) as f64;
        let now = Instant::now();
        let mut times: HashMap<u32, u64> = HashMap::new();
        let prev = LAST_PROC.lock().take();
        let mut hogs = Vec::new();
        for pid in pids.into_iter().filter(|p| *p > 4) {
            let Ok(h) = (unsafe { OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid) }) else { continue };
            let name = name_of(h);
            let (mut c, mut e, mut k, mut u) = (FILETIME::default(), FILETIME::default(), FILETIME::default(), FILETIME::default());
            let used = if unsafe { GetProcessTimes(h, &mut c, &mut e, &mut k, &mut u) }.is_ok() { ticks(k) + ticks(u) } else { 0 };
            let mut pmc = PROCESS_MEMORY_COUNTERS { cb: std::mem::size_of::<PROCESS_MEMORY_COUNTERS>() as u32, ..Default::default() };
            let mem = if unsafe { K32GetProcessMemoryInfo(h, &mut pmc, pmc.cb) }.as_bool() { pmc.WorkingSetSize as u64 / (1024 * 1024) } else { 0 };
            unsafe {
                let _ = CloseHandle(h);
            }
            times.insert(pid, used);
            let cpu_pct = match &prev {
                Some((at, map)) => match map.get(&pid) {
                    Some(before) if used >= *before => {
                        let secs = now.duration_since(*at).as_secs_f64().max(0.1);
                        ((used - before) as f64 / 1e7 / secs / cores * 100.0) as f32
                    }
                    _ => 0.0,
                },
                None => 0.0,
            };
            if name.is_empty() || NEVER.contains(&name.to_lowercase().as_str()) {
                continue;
            }
            hogs.push(Hog { pid, name, cpu: cpu_pct.min(100.0), mem_mb: mem, window: windows.contains(&pid) });
        }
        *LAST_PROC.lock() = Some((now, times));
        // Group by app (Chrome is dozens of processes) for the heavy-app line.
        let mut by_app: HashMap<(String, bool), Hog> = HashMap::new();
        for h in &hogs {
            let key = (h.name.to_lowercase(), h.window);
            let e = by_app.entry(key).or_insert_with(|| Hog { cpu: 0.0, mem_mb: 0, ..h.clone() });
            e.cpu += h.cpu;
            e.mem_mb += h.mem_mb;
        }
        // An app's helper processes (Chrome's renderers) belong with its window.
        let windowed: HashSet<String> = by_app.keys().filter(|(_, w)| *w).map(|(n, _)| n.clone()).collect();
        let mut merged: HashMap<String, Hog> = HashMap::new();
        for ((name, window), h) in by_app {
            let key = if windowed.contains(&name) { format!("{name}|w") } else { format!("{name}|{window}") };
            let e = merged.entry(key).or_insert_with(|| Hog { cpu: 0.0, mem_mb: 0, window: window || windowed.contains(&name), ..h.clone() });
            e.cpu += h.cpu;
            e.mem_mb += h.mem_mb;
        }
        let mut list: Vec<Hog> = merged.into_values().collect();
        list.sort_by(|a, b| (b.cpu * 40.0 + b.mem_mb as f32).total_cmp(&(a.cpu * 40.0 + a.mem_mb as f32)));
        list.truncate(8);
        // Closing works on single processes: keep the real pids of helpers.
        for h in list.iter_mut().filter(|h| !h.window) {
            if let Some(p) = hogs.iter().filter(|x| x.name.eq_ignore_ascii_case(&h.name) && !x.window).max_by_key(|x| x.mem_mb) {
                h.pid = p.pid;
            }
        }
        Health { cpu, ram, ram_free_gb: free_gb(), lagging: super::is_lagging(&super::SAMPLES.lock()), hogs: list }
    }

    static LAST_OWN: Mutex<Option<(Instant, u64)>> = Mutex::new(None);

    /// Izuki and everything it started (WebView2's browser and renderers):
    /// (processor % since the last call, memory MB now).
    pub fn own_usage() -> (f32, u64) {
        use windows::Win32::System::Diagnostics::ToolHelp::{CreateToolhelp32Snapshot, Process32FirstW, Process32NextW, PROCESSENTRY32W, TH32CS_SNAPPROCESS};
        let me = std::process::id();
        let mut parents: Vec<(u32, u32)> = Vec::new();
        if let Ok(snap) = unsafe { CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0) } {
            let mut e = PROCESSENTRY32W { dwSize: std::mem::size_of::<PROCESSENTRY32W>() as u32, ..Default::default() };
            if unsafe { Process32FirstW(snap, &mut e) }.is_ok() {
                loop {
                    parents.push((e.th32ProcessID, e.th32ParentProcessID));
                    if unsafe { Process32NextW(snap, &mut e) }.is_err() {
                        break;
                    }
                }
            }
            unsafe {
                let _ = CloseHandle(snap);
            }
        }
        // Children and grandchildren (WebView2's renderers hang off its browser process).
        let mut family = vec![me];
        for _ in 0..3 {
            let more: Vec<u32> = parents.iter().filter(|(p, parent)| family.contains(parent) && !family.contains(p)).map(|(p, _)| *p).collect();
            if more.is_empty() {
                break;
            }
            family.extend(more);
        }
        let (mut used, mut mem) = (0u64, 0u64);
        for pid in family {
            let Ok(h) = (unsafe { OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid) }) else { continue };
            let (mut c, mut e, mut k, mut u) = (FILETIME::default(), FILETIME::default(), FILETIME::default(), FILETIME::default());
            if unsafe { GetProcessTimes(h, &mut c, &mut e, &mut k, &mut u) }.is_ok() {
                used += ticks(k) + ticks(u);
            }
            let mut pmc = PROCESS_MEMORY_COUNTERS { cb: std::mem::size_of::<PROCESS_MEMORY_COUNTERS>() as u32, ..Default::default() };
            if unsafe { K32GetProcessMemoryInfo(h, &mut pmc, pmc.cb) }.as_bool() {
                mem += pmc.WorkingSetSize as u64 / (1024 * 1024);
            }
            unsafe {
                let _ = CloseHandle(h);
            }
        }
        let cores = std::thread::available_parallelism().map(|n| n.get()).unwrap_or(1) as f64;
        let now = Instant::now();
        let mut last = LAST_OWN.lock();
        let cpu = match *last {
            Some((at, before)) if used >= before => {
                let secs = now.duration_since(at).as_secs_f64().max(0.1);
                ((used - before) as f64 / 1e7 / secs / cores * 100.0) as f32
            }
            _ => 0.0,
        };
        *last = Some((now, used));
        (cpu.min(100.0), mem)
    }

    /// End one background helper.
    pub fn close(pid: u32) -> bool {
        let Ok(h) = (unsafe { OpenProcess(PROCESS_TERMINATE, false, pid) }) else { return false };
        let ok = unsafe { TerminateProcess(h, 0) }.is_ok();
        unsafe {
            let _ = CloseHandle(h);
        }
        ok
    }
}

#[cfg(not(windows))]
mod sys {
    use super::Health;
    pub fn load() -> (u8, u8) {
        (0, 0)
    }
    pub fn health() -> Health {
        Health::default()
    }
    pub fn close(_pid: u32) -> bool {
        false
    }
    pub fn windowed() -> std::collections::HashSet<u32> {
        Default::default()
    }
    pub fn health_all_names() -> Vec<String> {
        vec![]
    }
    pub fn own_usage() -> (f32, u64) {
        (0.0, 0)
    }
    pub fn pids_named(_name: &str) -> Vec<u32> {
        vec![]
    }
    pub fn processes() -> Vec<super::Running> {
        vec![]
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn notices_a_struggling_pc_only_when_it_lasts() {
        assert!(!is_lagging(&[(95, 50); 5]));
        assert!(is_lagging(&[(95, 50); 6]));
        assert!(!is_lagging(&[(95, 50), (95, 50), (40, 50), (95, 50), (95, 50), (95, 50)]));
        assert!(is_lagging(&[(10, 95); 3]));
        assert!(!is_lagging(&[(10, 80); 10]));
    }

    #[test]
    fn hears_the_request_and_never_closes_the_wrong_thing() {
        for s in ["Hey Nova, speed up my PC", "my laptop is lagging!", "free up some memory"] {
            assert!(is_request(s), "{s}");
        }
        // A question gets an answer (smartcare), not a cleanup.
        assert!(!is_request("why is my computer slow") && crate::smartcare::is_question("why is my computer slow"));
        assert!(!is_request("open chrome"));
        assert!(safe_helper("GoogleUpdate"));
        assert!(safe_helper("AdobeARM"));
        assert!(safe_helper("chrome_crashpad_handler"));
        for n in ["svchost", "explorer", "MsMpEng", "izuki", "chrome", "Spotify", "msedgewebview2", "TiWorker"] {
            assert!(!safe_helper(n), "{n}");
        }
    }

    fn quiet(secs: Option<u64>) -> Seen {
        Seen { window: false, quiet_for: secs.map(Duration::from_secs), app_open: false }
    }

    #[test]
    fn only_a_helper_with_no_window_and_no_app_is_left_behind() {
        assert!(!is_orphan("GoogleUpdate", quiet(None)), "just seen: not yet");
        assert!(
            !is_orphan("GoogleUpdate", quiet(Some(9 * 60))),
            "nine minutes is still a start-up or an update"
        );
        assert!(is_orphan("chrome_crashpad_handler", quiet(Some(10 * 60))));
        assert!(!is_orphan("GoogleUpdate", quiet(Some(60 * 60))), "an updater may still be installing");
        assert!(
            !is_orphan("GoogleUpdate", Seen { window: true, ..quiet(Some(60 * 60)) }),
            "a window means somebody is using it"
        );
        assert!(
            !is_orphan("chrome", quiet(Some(60 * 60))),
            "a real program is not ours to close, however quiet it is"
        );
        assert!(
            !is_orphan("svchost", quiet(Some(60 * 60))),
            "a system process, whatever it looks like"
        );
        assert!(
            !is_orphan("chrome_crashpad_handler", Seen { app_open: true, ..quiet(Some(60 * 60)) }),
            "a browser that is still open keeps its crash handler"
        );
        assert!(
            is_orphan("chrome_crashpad_handler", quiet(Some(60 * 60))),
            "the browser is gone, so its handler would only sit there"
        );
    }

    #[test]
    fn a_helper_belongs_to_its_app_while_that_app_runs() {
        let p = |pid: u32, parent: u32, name: &str| Running { pid, parent, name: name.into() };
        let chrome = [p(100, 4, "chrome"), p(101, 100, "chrome_crashpad_handler")];
        assert!(
            app_open("chrome_crashpad_handler", 101, 100, &chrome),
            "Chrome is open, so its crash handler stays"
        );
        assert!(!app_open("chrome", 100, 4, &chrome), "a program is not its own app");
        let gone = [p(101, 999, "chrome_crashpad_handler")];
        assert!(
            !app_open("chrome_crashpad_handler", 101, 999, &gone),
            "nothing of Chrome is running: it is left behind"
        );
        let by_explorer = [p(50, 4, "explorer"), p(102, 50, "googleupdate")];
        assert!(
            !app_open("googleupdate", 102, 50, &by_explorer),
            "a launcher is not the app, so a broken update still gets closed"
        );
        let by_app = [p(60, 4, "googledrive"), p(103, 60, "googleupdate")];
        assert!(app_open("googleupdate", 103, 60, &by_app), "its app started it and is still running");
    }

    /// The real PC, read twice (the processor needs two looks):
    /// `cargo test boost::tests::live -- --ignored --nocapture`.
    #[test]
    #[ignore]
    fn live() {
        let _ = health();
        std::thread::sleep(Duration::from_millis(800));
        let h = health();
        eprintln!("cpu {}% ram {}% free {:.1} GB", h.cpu, h.ram, h.ram_free_gb);
        for x in &h.hogs {
            eprintln!("  {:<28} {:>6.1}% {:>6} MB window={}", x.name, x.cpu, x.mem_mb, x.window);
        }
        assert!(h.ram > 0);
    }

    /// The Auto Care tests share its pending check.
    static CARE_TESTS: Mutex<()> = Mutex::new(());

    /// Auto Care checks a minute later; what didn't help rests for hours.
    #[test]
    fn auto_care_checks_it_helped_and_rests_what_didnt() {
        let _one = CARE_TESTS.lock();
        let ago = Instant::now().checked_sub(Duration::from_secs(61)).expect("the PC has been up a minute");
        *PENDING.lock() = Some((ago, 92, 60, vec!["close_helpers".into()], "Closed GoogleUpdate.".into()));
        let v = check_auto_care(58, 60).unwrap();
        assert!(v.contains("It helped: processor 92% → 58%"), "{v}");
        assert!(!resting("close_helpers"));
        *PENDING.lock() = Some((ago, 92, 60, vec!["close_helpers".into()], "Closed GoogleUpdate.".into()));
        let v = check_auto_care(90, 59).unwrap();
        assert!(v.contains("didn't make a difference") && v.contains("92% → 90%"), "{v}");
        assert!(resting("close_helpers"), "a fix that didn't help isn't repeated");
        *PENDING.lock() = Some((Instant::now(), 92, 60, vec![], "x".into()));
        assert!(check_auto_care(10, 10).is_none(), "too soon to tell");
        let long_ago = Instant::now().checked_sub(Duration::from_secs(6 * 60)).expect("the PC has been up six minutes");
        *PENDING.lock() = Some((long_ago, 92, 60, vec!["close_helper:GoogleUpdate".into()], "x".into()));
        assert!(check_auto_care(90, 60).is_none(), "too stale to judge");
        assert!(PENDING.lock().is_none() && !resting("close_helper:GoogleUpdate"), "dropped, nothing rested");
        RESTING.lock().clear();
        PENDING.lock().take();
    }

    /// The user's laptop: a full disk, Chrome, a build. None has a safe
    /// automatic fix, so Auto Care does nothing — no cleanup on a lag spike.
    #[test]
    fn auto_care_leaves_what_it_cant_safely_fix() {
        let _one = CARE_TESTS.lock();
        use crate::smartcare::{Cause, Fix, Level, Risk};
        let look = |op: &str| Some(Fix { label: "x".into(), op: op.into(), risk: Risk::Look });
        let causes = vec![
            Cause { key: "disk".into(), level: Level::Bad, title: "C: is 96% full".into(), why: String::new(), fix: look("storage_report") },
            Cause { key: "cpu".into(), level: Level::Bad, title: "Chrome's tabs".into(), why: String::new(), fix: look("memory_saver:chrome") },
            Cause { key: "work".into(), level: Level::Info, title: "the Rust compiler".into(), why: String::new(), fix: None },
        ];
        assert_eq!(auto_care(&causes, 82, 63), None);
        assert!(PENDING.lock().is_none(), "nothing done, nothing to check");
    }

    #[test]
    fn says_what_it_did_plainly() {
        let h = Health { cpu: 92, ram: 81, ..Default::default() };
        let chrome = Hog { pid: 1, name: "chrome".into(), cpu: 30.0, mem_mb: 2150, window: true };
        let s = summary(1300, &["GoogleUpdate".into()], Some(&chrome), &h);
        assert!(s.starts_with("Done — I cleared 1.3 GB of old temp files and closed 1 background helper (GoogleUpdate)."), "{s}");
        assert!(s.contains("Chrome (2.1 GB of memory, 30% of the processor)"), "{s}");
        let none = summary(0, &[], None, &h);
        assert!(none.starts_with("Nothing to clear right now") && none.contains("processor 92%"), "{none}");
        assert_eq!(pretty("msedge.exe"), "Edge");
        assert_eq!(pretty("spotify"), "Spotify");
    }
}

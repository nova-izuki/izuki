//! The Smart File Organizer: the loose files sitting on your Desktop and in
//! Downloads, sorted into folders right there (`Downloads\Installers`,
//! `Desktop\Documents_and_Notes`…). Every loose file gets a folder; a type
//! with no folder of its own goes to `Other`. Nothing leaves its folder.
//!
//! Looking is free; moving is not. [`preview`] only reads, and returns every
//! move it would make as an `original -> new` pair for the owner to approve.
//! [`organize`] does exactly what that preview said, and writes the undo log
//! *before* the first file moves, so there is never a moment where a file has
//! moved and nothing remembers it.
//!
//! What is never touched, whatever the folder holds:
//! - system folders (`Windows`, `Program Files`, `ProgramData`, `AppData`),
//!   refused as sources ([`check_source`]) and again as a destination;
//! - hidden files and dotfiles, `desktop.ini`, `~$` Office lock files;
//! - folders that are projects (a `.git`, `package.json`, `Cargo.toml`,
//!   `pyproject.toml` or `.env` inside). A project is never split and never
//!   moved out of: it stays exactly where it is and the plan says so;
//! - ordinary folders, which are not descended into at all — only the loose
//!   files beside them move;
//! - files written in the last five minutes, or still downloading
//!   (`.crdownload`, `.part`, `.tmp`…), which may be half a file;
//! - shortcuts (`.lnk`, `.url`): they belong on the Desktop;
//! - anything already inside the sorted folders.
//!
//! Nothing is ever overwritten: a name already taken becomes `name_1.ext`,
//! `name_2.ext`, and so on. A file that can't move (open in an app, say)
//! stays where it is and the result says so; the rest still move.

use std::collections::BTreeSet;
use std::ffi::OsStr;
use std::fs;
use std::io;
use std::path::{Path, PathBuf};
use std::time::{Duration, SystemTime};

use serde::{Deserialize, Serialize};

/// Where 1.0.228 sorted into (one folder in the user's home). Only its old
/// undo logs still point here; Undo removes it once it's empty.
pub const ROOT_NAME: &str = "Izuki_Organized";

pub const CODE: &str = "Code_Projects";
pub const MUSIC: &str = "Music_Production";
pub const MODELS: &str = "AI_and_Models";
pub const INSTALLERS: &str = "Installers";
pub const DOCUMENTS: &str = "Documents_and_Notes";
pub const MEDIA: &str = "Media_and_Assets";
pub const OTHER: &str = "Other";
pub const FOLDERS: [&str; 7] = [CODE, MUSIC, MODELS, INSTALLERS, DOCUMENTS, MEDIA, OTHER];

/// Organize and Undo never run at the same time (an Undo mid-Organize would retire a half-written log).
static RUNNING: parking_lot::Mutex<()> = parking_lot::Mutex::new(());

/// A file written this recently may still be downloading or being saved.
const SETTLED: Duration = Duration::from_secs(5 * 60);

/// Half-finished downloads and temporary copies: never moved.
const UNFINISHED: [&str; 7] = ["crdownload", "part", "partial", "download", "tmp", "opdownload", "!ut"];

/// A folder holding any of these is somebody's project.
pub const PROJECT_MARKERS: [&str; 5] = [".git", "package.json", "Cargo.toml", "pyproject.toml", ".env"];

/// At most this many "left alone" lines in a preview, so a busy Downloads
/// folder can't turn the list into a novel.
const SKIP_MAX: usize = 120;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Category {
    Code,
    Music,
    Models,
    Installers,
    Documents,
    Media,
    Other,
}

impl Category {
    /// The folder this category lives in.
    pub fn folder(self) -> &'static str {
        match self {
            Category::Code => CODE,
            Category::Music => MUSIC,
            Category::Models => MODELS,
            Category::Installers => INSTALLERS,
            Category::Documents => DOCUMENTS,
            Category::Media => MEDIA,
            Category::Other => OTHER,
        }
    }

    fn from_ext(ext: &str) -> Category {
        match ext {
            "rs" | "py" | "js" | "mjs" | "cjs" | "ts" | "tsx" | "jsx" | "java" | "c" | "h" | "hpp" | "cpp" | "cs"
            | "go" | "rb" | "php" | "swift" | "kt" | "lua" | "sh" | "ps1" | "bat" | "cmd" | "sql" | "ipynb"
            | "vue" | "svelte" | "dart" | "html" | "htm" | "css" | "json" | "xml" | "yaml" | "yml" | "toml"
            | "patch" | "diff" | "ini" | "cfg" => Category::Code,
            "flp" | "wav" | "mp3" | "stems" | "mid" | "midi" | "aiff" | "aif" | "flac" | "ogg" | "m4a" | "aac"
            | "als" => Category::Music,
            "glb" | "gltf" | "onnx" | "gguf" | "pt" | "pth" | "ckpt" | "safetensors" | "ino" | "stl" | "3mf"
            | "obj" | "fbx" | "blend" | "vrm" => Category::Models,
            "exe" | "msi" | "zip" | "7z" | "rar" | "msix" | "msixbundle" | "appx" | "iso" | "apk" | "xapk"
            | "ipa" | "appimage" | "deb" | "rpm" | "dmg" | "vsix" | "tar" | "gz" | "tgz" => Category::Installers,
            "pdf" | "docx" | "doc" | "txt" | "md" | "csv" | "xlsx" | "xls" | "pptx" | "ppt" | "rtf" | "odt"
            | "epub" | "pkt" => Category::Documents,
            "png" | "jpg" | "jpeg" | "mp4" | "mov" | "svg" | "gif" | "webp" | "bmp" | "heic" | "avi" | "mkv"
            | "webm" | "m4v" | "psd" | "tif" | "tiff" | "ico" => Category::Media,
            _ => Category::Other,
        }
    }

    fn name(self) -> &'static str {
        self.folder()
    }
}

/// Which folder a file belongs in, from its extension alone (`Other` when
/// nothing fits, so no loose file is left behind).
pub fn category_of(path: &Path) -> Category {
    let ext = path.extension().map(|e| e.to_string_lossy().to_lowercase()).unwrap_or_default();
    Category::from_ext(&ext)
}

/// The folder names the organizer sorts into.
pub fn folder_names() -> Vec<String> {
    FOLDERS.iter().map(|f| f.to_string()).collect()
}

/// Is this folder somebody's project? Then it stays exactly where it is.
pub fn is_project(dir: &Path) -> bool {
    PROJECT_MARKERS.iter().any(|m| dir.join(m).exists())
}

/// A path as Windows shows it (`\\?\C:\…` → `C:\…`), for comparing and
/// printing.
fn plain(p: &Path) -> PathBuf {
    let text = p.to_string_lossy();
    match text.strip_prefix("\\\\?\\") {
        Some(rest) => PathBuf::from(rest),
        None => p.to_path_buf(),
    }
}

/// Folders nothing here may ever move, create in, or sort.
pub fn forbidden(p: &Path) -> bool {
    // Whole folder names only: a user called "windowsfan" or a "Windows tips" folder is not a system folder.
    const BAD: [&str; 7] =
        ["windows", "program files", "program files (x86)", "programdata", "appdata", "system32", "$recycle.bin"];
    p.components().any(|c| BAD.contains(&c.as_os_str().to_string_lossy().to_lowercase().as_str()))
}

/// A folder the owner asked to tidy, if it's somewhere this may look: a real
/// folder inside their own user folder, and not a system one.
pub fn check_source(p: &Path) -> Result<PathBuf, String> {
    let canon = plain(&fs::canonicalize(p).map_err(|_| format!("{} isn't a folder I can read.", p.display()))?);
    if !canon.is_dir() {
        return Err(format!("{} isn't a folder.", canon.display()));
    }
    if forbidden(&canon) {
        return Err(format!("{} is a system folder — Izuki leaves those alone.", canon.display()));
    }
    let home = dirs::home_dir().map(|h| plain(&h)).ok_or("I couldn't find your user folder.")?;
    if !canon.starts_with(&home) {
        return Err("Izuki only tidies folders inside your own user folder.".into());
    }
    Ok(canon)
}

/// The folders tidied unless the owner says otherwise: Desktop and Downloads.
pub fn default_sources() -> Vec<PathBuf> {
    let mut out = Vec::new();
    for dir in [dirs::desktop_dir(), dirs::download_dir()] {
        if let Some(dir) = dir {
            if dir.is_dir() {
                out.push(plain(&dir));
            }
        }
    }
    out
}

/// Where undo logs live: `%APPDATA%\Izuki\organizer`.
pub fn log_dir() -> PathBuf {
    crate::store::data_dir().join("organizer")
}

#[derive(Debug, Clone, Serialize)]
pub struct PlannedMove {
    /// The file's path right now.
    pub from: String,
    /// Where it would go.
    pub to: String,
    /// The folder name it lands in, e.g. `Music_Production`.
    pub category: String,
    pub bytes: u64,
}

#[derive(Debug, Clone, Serialize)]
pub struct Skipped {
    pub path: String,
    pub why: String,
}

/// What an organization *would* do. Nothing has moved yet.
#[derive(Debug, Clone, Serialize)]
pub struct Plan {
    pub sources: Vec<String>,
    pub moves: Vec<PlannedMove>,
    pub skipped: Vec<Skipped>,
    /// How many skipped entries were left out of `skipped` to keep it short.
    pub skipped_more: usize,
    pub bytes: u64,
    pub folders: Vec<String>,
}

/// What an organization did.
#[derive(Debug, Clone, Serialize)]
pub struct Done {
    pub moved: usize,
    pub bytes: u64,
    /// The undo log written before the first file moved.
    pub undo_log: String,
    /// Anything that didn't go to plan, in plain words.
    pub problems: Vec<String>,
}

/// What an undo did.
#[derive(Debug, Clone, Serialize)]
pub struct Restored {
    pub restored: usize,
    pub problems: Vec<String>,
}

/// The last organization still waiting to be undone.
#[derive(Debug, Clone, Serialize)]
pub struct Last {
    pub at: String,
    pub files: usize,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LogEntry {
    pub from: String,
    pub to: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Log {
    pub version: u32,
    pub at: String,
    /// Only 1.0.228 logs have one (the `Izuki_Organized` folder); empty since.
    #[serde(default)]
    pub root: String,
    pub moves: Vec<LogEntry>,
    /// Folders this organization made, so Undo removes those and never one
    /// of the person's own.
    #[serde(default)]
    pub made: Vec<String>,
}

/// `name.ext` → `name_1.ext` for the first free `n`.
fn numbered(name: &OsStr, n: usize) -> String {
    let path = Path::new(name);
    let stem = path.file_stem().map(|s| s.to_string_lossy().to_string()).unwrap_or_default();
    match path.extension().map(|e| e.to_string_lossy().to_string()) {
        Some(ext) if !ext.is_empty() => format!("{stem}_{n}.{ext}"),
        _ => format!("{stem}_{n}"),
    }
}

/// `dir/name`, or the first `dir/name_N.ext` that is free and not already
/// claimed by this plan. Never an existing file.
fn free_name(dir: &Path, name: &OsStr, taken: &mut BTreeSet<String>) -> PathBuf {
    let first = dir.join(name);
    let key = first.to_string_lossy().to_lowercase();
    if !first.exists() && !taken.contains(&key) {
        taken.insert(key);
        return first;
    }
    for n in 1..10_000 {
        let candidate = dir.join(numbered(name, n));
        let key = candidate.to_string_lossy().to_lowercase();
        if !candidate.exists() && !taken.contains(&key) {
            taken.insert(key);
            return candidate;
        }
    }
    let fallback = dir.join(format!("{}-{}", name.to_string_lossy(), std::process::id()));
    taken.insert(fallback.to_string_lossy().to_lowercase());
    fallback
}

/// A name beside `path` that is free (used when an original spot is taken
/// again by the time an undo runs).
fn free_beside(path: &Path) -> PathBuf {
    let dir = path.parent().map(Path::to_path_buf).unwrap_or_else(|| PathBuf::from("."));
    let name = path.file_name().unwrap_or_else(|| OsStr::new("file"));
    let mut taken = BTreeSet::new();
    free_name(&dir, name, &mut taken)
}

/// Move one file. A rename when that works (instant, same drive); a copy and
/// then a remove when the root is on another drive. The original is never
/// removed before the copy is complete.
fn move_file(from: &Path, to: &Path) -> io::Result<()> {
    if let Some(parent) = to.parent() {
        fs::create_dir_all(parent)?;
    }
    // Windows' rename and copy both replace an existing file: never over one.
    if to.exists() {
        return Err(io::Error::new(io::ErrorKind::AlreadyExists, format!("{} already exists", to.display())));
    }
    match fs::rename(from, to) {
        Ok(()) => Ok(()),
        Err(_) => match fs::copy(from, to) {
            // The original couldn't go: drop the copy, so one file is never two.
            Ok(_) => fs::remove_file(from).inspect_err(|_| {
                let _ = fs::remove_file(to);
            }),
            Err(e) => {
                // A half copy is worse than no copy: the log must match the disk.
                let _ = fs::remove_file(to);
                Err(e)
            }
        },
    }
}

fn hidden_by_windows(meta: &fs::Metadata) -> bool {
    #[cfg(windows)]
    {
        use std::os::windows::fs::MetadataExt;
        const HIDDEN: u32 = 0x2;
        const SYSTEM: u32 = 0x4;
        if meta.file_attributes() & (HIDDEN | SYSTEM) != 0 {
            return true;
        }
    }
    let _ = meta;
    false
}

/// Why this loose file is not going anywhere, or `None` if it is.
fn leave_alone(path: &Path, meta: &fs::Metadata, now: SystemTime) -> Option<String> {
    let name = path.file_name().map(|n| n.to_string_lossy().to_lowercase()).unwrap_or_default();
    let ext = path.extension().map(|e| e.to_string_lossy().to_lowercase()).unwrap_or_default();
    if name.starts_with('.') || name.starts_with("~$") {
        return Some("a hidden or temporary file".into());
    }
    if name == "desktop.ini" || name == "thumbs.db" {
        return Some("a Windows folder file".into());
    }
    if UNFINISHED.contains(&ext.as_str()) {
        return Some("still downloading".into());
    }
    if matches!(ext.as_str(), "lnk" | "url" | "appref-ms" | "website") {
        return Some("a shortcut (it stays where you put it)".into());
    }
    if hidden_by_windows(meta) {
        return Some("hidden".into());
    }
    if meta.file_type().is_symlink() {
        return Some("a link, not a file".into());
    }
    if meta.modified().ok().and_then(|m| now.duration_since(m).ok()).is_some_and(|age| age < SETTLED) {
        return Some("written in the last five minutes".into());
    }
    None
}

/// Everything that would move, and everything that would be left alone.
/// Each file is sorted into a folder inside the folder it's already in.
/// Only reads: nothing on disk changes.
pub fn scan(sources: &[PathBuf]) -> Plan {
    let now = SystemTime::now();
    let mut moves: Vec<PlannedMove> = Vec::new();
    let mut skipped: Vec<Skipped> = Vec::new();
    let mut skipped_more = 0usize;
    let mut taken: BTreeSet<String> = BTreeSet::new();
    let mut bytes = 0u64;

    let skip = |path: &Path, why: String, skipped: &mut Vec<Skipped>, more: &mut usize| {
        if skipped.len() < SKIP_MAX {
            skipped.push(Skipped { path: plain(path).display().to_string(), why });
        } else {
            *more += 1;
        }
    };

    for source in sources {
        let source = plain(source);
        let Ok(listing) = fs::read_dir(&source) else {
            skip(&source, "couldn't be read".into(), &mut skipped, &mut skipped_more);
            continue;
        };
        let mut entries: Vec<_> = listing.flatten().collect();
        entries.sort_by_key(|e| e.file_name().to_string_lossy().to_lowercase());

        for entry in entries {
            let path = plain(&entry.path());
            let Ok(meta) = fs::symlink_metadata(&path) else { continue };

            if meta.is_dir() {
                let name = entry.file_name().to_string_lossy().to_string();
                // The sorted folders themselves: already tidy, not worth a line.
                if FOLDERS.iter().any(|f| f.eq_ignore_ascii_case(&name)) {
                    continue;
                }
                if is_project(&path) {
                    skip(&path, "a project folder (kept whole, where it is)".into(), &mut skipped, &mut skipped_more);
                } else {
                    skip(&path, "a folder (only loose files are sorted)".into(), &mut skipped, &mut skipped_more);
                }
                continue;
            }
            if !meta.is_file() {
                continue;
            }
            if let Some(why) = leave_alone(&path, &meta, now) {
                skip(&path, why, &mut skipped, &mut skipped_more);
                continue;
            }
            let category = category_of(&path);
            let Some(name) = path.file_name() else { continue };
            let dest = free_name(&source.join(category.folder()), name, &mut taken);
            bytes += meta.len();
            moves.push(PlannedMove {
                from: path.display().to_string(),
                to: dest.display().to_string(),
                category: category.name().to_string(),
                bytes: meta.len(),
            });
        }
    }

    // Stable, readable order: folder by folder, then by name.
    moves.sort_by(|a, b| (&a.category, a.to.to_lowercase()).cmp(&(&b.category, b.to.to_lowercase())));

    Plan {
        sources: sources.iter().map(|s| plain(s).display().to_string()).collect(),
        moves,
        skipped,
        skipped_more,
        bytes,
        folders: folder_names(),
    }
}

/// The plan for the owner's Desktop and Downloads.
pub fn preview() -> Result<Plan, String> {
    let sources = default_sources();
    if sources.is_empty() {
        return Err("I couldn't find your Desktop or Downloads folder.".into());
    }
    Ok(scan(&sources))
}

/// Write the undo log: complete, on disk, before anything moves.
fn write_log(dir: &Path, log: &Log) -> Result<PathBuf, String> {
    fs::create_dir_all(dir).map_err(|e| format!("I couldn't make {}: {e}", dir.display()))?;
    let stamp = chrono::Local::now().format("%Y%m%d-%H%M%S").to_string();
    let mut path = dir.join(format!("undo_log_{stamp}.json"));
    let mut n = 2;
    while path.exists() {
        path = dir.join(format!("undo_log_{stamp}-{n}.json"));
        n += 1;
    }
    save_log(&path, log)?;
    Ok(path)
}

/// Write the log whole, or not at all (a half-written log can't be undone).
fn save_log(path: &Path, log: &Log) -> Result<(), String> {
    let text = serde_json::to_string_pretty(log).map_err(|e| e.to_string())?;
    let temp = path.with_extension("json.part");
    fs::write(&temp, text).map_err(|e| format!("I couldn't write the undo log: {e}"))?;
    fs::rename(&temp, path).map_err(|e| format!("I couldn't write the undo log: {e}"))
}

/// Do exactly what the preview said, and remember it.
pub fn apply(plan: &Plan, logs: &Path) -> Result<Done, String> {
    if plan.moves.is_empty() {
        return Ok(Done { moved: 0, bytes: 0, undo_log: String::new(), problems: Vec::new() });
    }
    // The preview may be minutes old, so names are settled again here: nothing
    // is ever written over.
    let mut taken = BTreeSet::new();
    let mut log =
        Log { version: 2, at: chrono::Local::now().to_rfc3339(), root: String::new(), moves: Vec::new(), made: Vec::new() };
    for m in &plan.moves {
        let from = PathBuf::from(&m.from);
        if !from.is_file() {
            continue;
        }
        let (Some(name), Some(here)) = (from.file_name(), from.parent()) else { continue };
        // The folder comes from this module's own list, never from the plan
        // as written: a plan is data, and data is not a destination.
        if !FOLDERS.contains(&m.category.as_str()) || forbidden(here) {
            continue;
        }
        let dest = free_name(&here.join(&m.category), name, &mut taken);
        log.moves.push(LogEntry { from: from.display().to_string(), to: dest.display().to_string() });
    }
    if log.moves.is_empty() {
        return Ok(Done { moved: 0, bytes: 0, undo_log: String::new(), problems: Vec::new() });
    }
    let made: BTreeSet<String> = log
        .moves
        .iter()
        .filter_map(|e| Path::new(&e.to).parent())
        .filter(|dir| !dir.exists())
        .map(|dir| dir.display().to_string())
        .collect();
    log.made = made.into_iter().collect();

    let log_path = write_log(logs, &log)?;
    let mut kept: Vec<LogEntry> = Vec::new();
    let mut problems: Vec<String> = Vec::new();
    let mut bytes = 0u64;

    for entry in &log.moves {
        let from = PathBuf::from(&entry.from);
        let Ok(meta) = fs::metadata(&from) else {
            problems.push(format!("{} was gone before it moved.", entry.from));
            continue;
        };
        // One file that's open in an app, or a name that's taken, stays where it
        // is; the rest still move. Undo skips log lines whose file never moved.
        if let Err(e) = move_file(&from, Path::new(&entry.to)) {
            problems.push(format!("{} stayed where it is: {e}", entry.from));
            continue;
        }
        bytes += meta.len();
        kept.push(entry.clone());
    }
    // A folder made for a file that then couldn't move is empty: take it away.
    log.made.retain(|dir| fs::remove_dir(dir).is_err());
    if kept.is_empty() {
        // Nothing moved: no Undo to offer.
        let _ = fs::remove_file(&log_path);
        return Err(problems.join(" "));
    }
    if kept.len() < log.moves.len() {
        // Only what really moved may be undone: a file that stayed must never
        // let Undo move something else that later took its new name.
        log.moves = kept;
        save_log(&log_path, &log)?;
    }

    Ok(Done { moved: log.moves.len(), bytes, undo_log: log_path.display().to_string(), problems })
}

/// Sort the owner's Desktop and Downloads, after they approved the preview.
/// Only files that were in the approved preview AND still pass a fresh scan
/// move: a file that arrived since, or that the screen never showed, stays.
pub fn organize(approved: &[String]) -> Result<(Plan, Done), String> {
    let _one_at_a_time = RUNNING.lock();
    let mut plan = preview()?;
    keep_approved(&mut plan, approved);
    let done = apply(&plan, &log_dir())?;
    Ok((plan, done))
}

fn keep_approved(plan: &mut Plan, approved: &[String]) {
    let ok: BTreeSet<String> = approved.iter().map(|p| p.to_lowercase()).collect();
    plan.moves.retain(|m| ok.contains(&m.from.to_lowercase()));
}

/// The newest log that hasn't been undone yet.
pub fn latest_log(dir: &Path) -> Option<PathBuf> {
    let listing = fs::read_dir(dir).ok()?;
    let mut best: Option<(SystemTime, String, PathBuf)> = None;
    for entry in listing.flatten() {
        let name = entry.file_name().to_string_lossy().to_string();
        if !name.starts_with("undo_log_") || !name.ends_with(".json") || name.contains(".undone") {
            continue;
        }
        let written = entry.metadata().and_then(|m| m.modified()).unwrap_or(SystemTime::UNIX_EPOCH);
        let newer = best.as_ref().is_none_or(|(seen, seen_name, _)| (written, &name) > (*seen, seen_name));
        if newer {
            best = Some((written, name, entry.path()));
        }
    }
    best.map(|(_, _, path)| path)
}

/// The last organization, if it can still be undone.
pub fn last() -> Option<Last> {
    let path = latest_log(&log_dir())?;
    let log: Log = serde_json::from_str(&fs::read_to_string(path).ok()?).ok()?;
    Some(Last { at: log.at, files: log.moves.len() })
}

/// Put every file of the newest organization back where it came from, newest
/// move first. A spot taken again by something else is never overwritten: the
/// file goes back beside it as `name_1.ext` and the result says so.
pub fn undo(logs: &Path) -> Result<Restored, String> {
    let Some(path) = latest_log(logs) else {
        return Err("There's no organization to undo yet.".into());
    };
    let raw = fs::read_to_string(&path).map_err(|e| format!("I couldn't read the undo log: {e}"))?;
    let log: Log = serde_json::from_str(&raw).map_err(|e| format!("That undo log can't be read: {e}"))?;

    let mut restored = 0usize;
    let mut problems: Vec<String> = Vec::new();
    let mut stopped = false;

    for entry in log.moves.iter().rev() {
        let to = PathBuf::from(&entry.to);
        let from = PathBuf::from(&entry.from);
        if !to.exists() {
            // Already back (an undo that stopped half way), or moved on since.
            if from.exists() {
                restored += 1;
            }
            continue;
        }
        if forbidden(&from) {
            problems.push(format!("{} is a system folder, so nothing goes back there.", entry.from));
            continue;
        }
        let target = if from.exists() {
            let beside = free_beside(&from);
            problems.push(format!("{} was taken again, so the file went back as {}.", entry.from, beside.display()));
            beside
        } else {
            from.clone()
        };
        if let Some(parent) = target.parent() {
            let _ = fs::create_dir_all(parent);
        }
        match move_file(&to, &target) {
            Ok(()) => restored += 1,
            Err(e) => {
                problems.push(format!("{} couldn't go back: {e}", entry.to));
                stopped = true;
                break;
            }
        }
    }

    if !stopped {
        // The folders Izuki made, if they're empty now (remove_dir never
        // removes a folder with anything in it).
        for dir in &log.made {
            let _ = fs::remove_dir(dir);
        }
        if !log.root.is_empty() {
            // 1.0.228 made all of its folders up front, used or not.
            let root = PathBuf::from(&log.root);
            for folder in FOLDERS {
                let _ = fs::remove_dir(root.join(folder));
            }
            let _ = fs::remove_dir(&root);
        }
        let stem = path.file_stem().map(|s| s.to_string_lossy().to_string()).unwrap_or_else(|| "undo_log".into());
        let _ = fs::rename(&path, path.with_file_name(format!("{stem}.undone.json")));
    }

    Ok(Restored { restored, problems })
}

/// Undo the newest organization of the owner's Desktop and Downloads.
pub fn undo_last() -> Result<Restored, String> {
    let _one_at_a_time = RUNNING.lock();
    undo(&log_dir())
}

#[cfg(test)]
mod tests {
    use super::*;

    /// A scratch folder for one test, in the user's home: the only place
    /// the organizer ever runs, so the guards apply exactly as they do on a
    /// real Desktop. Named so it is obvious, and removed at the end.
    fn scratch(tag: &str) -> PathBuf {
        let dir = dirs::home_dir()
            .unwrap()
            .join(format!(".izuki-organizer-test-{tag}-{}", rand::random::<u32>()));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();
        dir
    }

    fn settle(path: &Path) {
        let old = SystemTime::now() - Duration::from_secs(3600);
        fs::File::options().write(true).open(path).unwrap().set_modified(old).unwrap();
    }

    #[test]
    fn the_folders_are_the_ones_asked_for() {
        assert_eq!(folder_names(), vec![CODE, MUSIC, MODELS, INSTALLERS, DOCUMENTS, MEDIA, OTHER]);
        assert_eq!(CODE, "Code_Projects");
        assert_eq!(MUSIC, "Music_Production");
        assert_eq!(MODELS, "AI_and_Models");
        assert_eq!(INSTALLERS, "Installers");
        assert_eq!(DOCUMENTS, "Documents_and_Notes");
        assert_eq!(MEDIA, "Media_and_Assets");
    }

    #[test]
    fn every_listed_extension_has_a_home() {
        for (name, want) in [
            ("main.rs", CODE),
            ("sketch.py", CODE),
            ("beat.flp", MUSIC),
            ("kick.wav", MUSIC),
            ("hook.mid", MUSIC),
            ("room.stems", MUSIC),
            ("head.glb", MODELS),
            ("net.onnx", MODELS),
            ("llm.gguf", MODELS),
            ("w.pt", MODELS),
            ("m.safetensors", MODELS),
            ("sketch.ino", MODELS),
            ("setup.exe", INSTALLERS),
            ("pack.msi", INSTALLERS),
            ("src.zip", INSTALLERS),
            ("backup.7z", INSTALLERS),
            ("old.rar", INSTALLERS),
            ("report.pdf", DOCUMENTS),
            ("letter.docx", DOCUMENTS),
            ("notes.txt", DOCUMENTS),
            ("README.md", DOCUMENTS),
            ("rows.csv", DOCUMENTS),
            ("sheet.xlsx", DOCUMENTS),
            ("shot.png", MEDIA),
            ("photo.jpg", MEDIA),
            ("clip.mp4", MEDIA),
            ("take.mov", MEDIA),
            ("logo.svg", MEDIA),
            // What 1.0.228 left loose in a real Downloads folder.
            ("Panther.stl", MODELS),
            ("Figurine.3mf", MODELS),
            ("app.ipa", INSTALLERS),
            ("tool.AppImage", INSTALLERS),
            ("ext.vsix", INSTALLERS),
            ("page.html", CODE),
            ("config.json", CODE),
            ("fix.patch", CODE),
            ("Part 5.pkt", DOCUMENTS),
            ("firmware.bin", OTHER),
            ("save.sav", OTHER),
            ("no-extension", OTHER),
        ] {
            assert_eq!(category_of(Path::new(name)).folder(), want, "{name}");
        }
    }

    #[test]
    fn a_project_folder_is_recognised_by_each_marker() {
        for marker in PROJECT_MARKERS {
            let dir = scratch("project");
            fs::create_dir_all(dir.join("thing")).unwrap();
            fs::write(dir.join("thing").join(marker), b"x").unwrap();
            assert!(is_project(&dir.join("thing")), "{marker} should mark a project");
            let _ = fs::remove_dir_all(&dir);
        }
        let dir = scratch("not-project");
        fs::write(dir.join("notes.md"), b"x").unwrap();
        assert!(!is_project(&dir));
        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn system_folders_are_never_sources() {
        assert!(forbidden(Path::new("C:\\Windows")));
        assert!(forbidden(Path::new("C:\\Windows\\System32\\drivers")));
        assert!(forbidden(Path::new("C:\\Program Files\\Izuki")));
        assert!(forbidden(Path::new("C:\\Users\\sam\\AppData\\Roaming\\Izuki")));
        assert!(forbidden(Path::new("C:\\ProgramData\\Something")));
        assert!(!forbidden(Path::new("C:\\Users\\sam\\Desktop")));
        assert!(!forbidden(Path::new("C:\\Users\\sam\\Downloads")));
        // Whole names only: a user or folder that merely starts with one.
        assert!(!forbidden(Path::new("C:\\Users\\windowsfan\\Desktop")));
        assert!(!forbidden(Path::new("C:\\Users\\sam\\Downloads\\windows tips.pdf")));
        assert!(forbidden(Path::new("C:\\Program Files (x86)\\Steam")));
    }

    #[test]
    fn a_move_never_replaces_a_file_already_there() {
        let dir = scratch("no-overwrite");
        let (from, to) = (dir.join("a.txt"), dir.join("b.txt"));
        fs::write(&from, b"mine").unwrap();
        fs::write(&to, b"theirs").unwrap();
        assert!(move_file(&from, &to).is_err());
        assert_eq!(fs::read(&from).unwrap(), b"mine");
        assert_eq!(fs::read(&to).unwrap(), b"theirs");
        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn only_what_the_owner_saw_and_approved_moves() {
        let mv = |from: &str| PlannedMove { from: from.into(), to: String::new(), category: MEDIA.into(), bytes: 1 };
        let mut plan = Plan {
            sources: vec![],
            moves: vec![mv("C:\\Users\\sam\\Downloads\\a.png"), mv("C:\\Users\\sam\\Downloads\\new.png")],
            skipped: vec![],
            skipped_more: 0,
            bytes: 2,
            folders: vec![],
        };
        // "new.png" arrived after the preview; "x.png" was never in a fresh scan.
        keep_approved(&mut plan, &["c:\\users\\sam\\downloads\\A.png".into(), "C:\\Windows\\x.png".into()]);
        assert_eq!(plan.moves.len(), 1);
        assert!(plan.moves[0].from.ends_with("a.png"));
    }

    #[test]
    fn only_home_folders_are_sources() {
        assert!(check_source(Path::new("C:\\Windows")).is_err());
        // A plain folder in the user's home is fine; the temp folder is not,
        // because it sits under AppData.
        let home_folder = scratch("check");
        assert!(check_source(&home_folder).is_ok(), "a folder in home is a source");
        assert!(check_source(&std::env::temp_dir()).is_err(), "AppData/temp is never a source");
        let _ = fs::remove_dir_all(&home_folder);
    }

    #[test]
    fn hidden_files_unfinished_downloads_and_shortcuts_stay_put() {
        let base = scratch("hidden");
        let src = base.join("Desktop");
        fs::create_dir_all(&src).unwrap();
        for name in ["notes.txt", ".env", "desktop.ini", "movie.mp4.crdownload", "big.zip.part", "Chrome.lnk", "Site.url", "App.appref-ms", "Pinned.website"] {
            fs::write(src.join(name), b"x").unwrap();
            settle(&src.join(name));
        }
        let plan = scan(std::slice::from_ref(&src));
        assert_eq!(plan.moves.len(), 1, "{:?}", plan.moves);
        assert!(plan.moves[0].from.ends_with("notes.txt"));
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn a_file_written_this_minute_is_left_alone() {
        let base = scratch("recent");
        let src = base.join("Downloads");
        fs::create_dir_all(&src).unwrap();
        fs::write(src.join("just-saved.pdf"), b"x").unwrap();
        let plan = scan(std::slice::from_ref(&src));
        assert!(plan.moves.is_empty());
        assert!(plan.skipped.iter().any(|s| s.why.contains("five minutes")));
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn a_name_already_taken_gets_a_number() {
        let base = scratch("collision");
        let src = base.join("Desktop");
        fs::create_dir_all(src.join(DOCUMENTS)).unwrap();
        fs::write(src.join(DOCUMENTS).join("notes.md"), b"older").unwrap();
        fs::write(src.join("notes.md"), b"new").unwrap();
        settle(&src.join("notes.md"));
        let plan = scan(std::slice::from_ref(&src));
        assert_eq!(plan.moves.len(), 1);
        assert!(plan.moves[0].to.ends_with("notes_1.md"), "{}", plan.moves[0].to);
        let done = apply(&plan, &base.join("logs")).unwrap();
        assert_eq!(done.moved, 1);
        assert_eq!(fs::read_to_string(src.join(DOCUMENTS).join("notes.md")).unwrap(), "older");
        assert_eq!(fs::read_to_string(src.join(DOCUMENTS).join("notes_1.md")).unwrap(), "new");
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn tidies_then_puts_everything_back() {
        let base = scratch("roundtrip");
        let desk = base.join("Desktop");
        let down = base.join("Downloads");
        fs::create_dir_all(&desk).unwrap();
        fs::create_dir_all(&down).unwrap();
        let logs = base.join("logs");

        for (dir, name, body) in [
            (&desk, "song.flp", "flp"),
            (&desk, "notes.md", "md"),
            (&desk, "save.sav", "sav"),
            (&down, "setup.exe", "exe"),
            (&down, "shot.png", "png"),
        ] {
            fs::write(dir.join(name), body).unwrap();
            settle(&dir.join(name));
        }
        // Never touched: a project folder, a dotfile.
        fs::create_dir_all(desk.join("MyGame").join(".git")).unwrap();
        fs::write(desk.join("MyGame").join("Cargo.toml"), b"[package]").unwrap();
        fs::write(desk.join(".env"), b"KEY=1").unwrap();

        // The person's own empty folder that happens to share a name.
        fs::create_dir_all(down.join(MEDIA)).unwrap();

        let plan = scan(&[desk.clone(), down.clone()]);
        assert_eq!(plan.moves.len(), 5, "{:?}", plan.moves);
        assert!(plan.skipped.iter().any(|s| s.path.ends_with("MyGame") && s.why.contains("project")));
        assert_eq!(plan.bytes, 3 + 2 + 3 + 3 + 3);

        let done = apply(&plan, &logs).unwrap();
        assert_eq!(done.moved, 5);
        // Sorted inside the folder each file was already in, never anywhere else.
        assert!(desk.join(MUSIC).join("song.flp").exists());
        assert!(desk.join(DOCUMENTS).join("notes.md").exists());
        assert!(desk.join(OTHER).join("save.sav").exists(), "an unknown type still gets a folder");
        assert!(down.join(INSTALLERS).join("setup.exe").exists());
        assert!(down.join(MEDIA).join("shot.png").exists());
        assert!(!desk.join(INSTALLERS).exists(), "only folders that get a file are made");
        assert!(!base.join(ROOT_NAME).exists(), "no separate folder anywhere");
        assert!(!desk.join("song.flp").exists());
        assert!(desk.join("MyGame").exists(), "a project folder is never moved");
        assert!(desk.join(".env").exists(), "hidden files stay");
        assert!(Path::new(&done.undo_log).exists(), "the log is on disk");

        // A second look finds nothing new, and doesn't list the sorted folders.
        let again = scan(&[desk.clone(), down.clone()]);
        assert!(again.moves.is_empty(), "{:?}", again.moves);
        assert!(!again.skipped.iter().any(|s| s.path.ends_with(MUSIC)));

        let undone = undo(&logs).unwrap();
        assert_eq!(undone.restored, 5);
        assert!(desk.join("song.flp").exists());
        assert!(desk.join("notes.md").exists());
        assert!(desk.join("save.sav").exists());
        assert!(down.join("setup.exe").exists());
        assert!(down.join("shot.png").exists());
        assert!(!desk.join(MUSIC).exists(), "the folders Izuki made go too");
        assert!(!down.join(INSTALLERS).exists());
        assert!(down.join(MEDIA).is_dir(), "a folder that was there before stays, even empty");
        assert!(latest_log(&logs).is_none(), "an undone log is not offered again");
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn undo_never_writes_over_something_new() {
        let base = scratch("undo-clash");
        let src = base.join("Desktop");
        fs::create_dir_all(&src).unwrap();
        let logs = base.join("logs");
        fs::write(src.join("notes.md"), b"the original").unwrap();
        settle(&src.join("notes.md"));

        let plan = scan(std::slice::from_ref(&src));
        apply(&plan, &logs).unwrap();
        // Something new takes the old spot while the file is filed away.
        fs::write(src.join("notes.md"), b"brand new").unwrap();

        let undone = undo(&logs).unwrap();
        assert_eq!(undone.restored, 1);
        assert_eq!(fs::read_to_string(src.join("notes.md")).unwrap(), "brand new");
        assert_eq!(fs::read_to_string(src.join("notes_1.md")).unwrap(), "the original");
        assert!(undone.problems.iter().any(|p| p.contains("went back as")));
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn undo_with_nothing_to_undo_says_so() {
        let base = scratch("undo-empty");
        let err = undo(&base.join("logs")).unwrap_err();
        assert!(err.contains("no organization to undo"));
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn an_empty_preview_moves_nothing() {
        let base = scratch("empty");
        let src = base.join("Desktop");
        fs::create_dir_all(&src).unwrap();
        let plan = scan(std::slice::from_ref(&src));
        assert!(plan.moves.is_empty());
        let done = apply(&plan, &base.join("logs")).unwrap();
        assert_eq!(done.moved, 0);
        assert!(done.undo_log.is_empty());
        assert!(!base.join("logs").exists());
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn an_old_1_0_228_organization_still_undoes() {
        // 1.0.228 sorted into one Izuki_Organized folder; its log has a root.
        let base = scratch("old-log");
        let down = base.join("Downloads");
        let root = base.join(ROOT_NAME);
        let logs = base.join("logs");
        fs::create_dir_all(&down).unwrap();
        fs::create_dir_all(root.join(INSTALLERS)).unwrap();
        fs::create_dir_all(root.join(MUSIC)).unwrap(); // 1.0.228 made every folder, used or not
        fs::write(root.join(INSTALLERS).join("setup.exe"), b"exe").unwrap();
        let from = down.join("setup.exe").display().to_string();
        let to = root.join(INSTALLERS).join("setup.exe").display().to_string();
        fs::create_dir_all(&logs).unwrap();
        fs::write(
            logs.join("undo_log_20261129-224135.json"),
            serde_json::json!({"version": 1, "at": "2026-11-29T22:41:35-08:00", "root": root.display().to_string(),
                "moves": [{"from": from, "to": to}]})
            .to_string(),
        )
        .unwrap();

        assert_eq!(undo(&logs).unwrap().restored, 1);
        assert!(down.join("setup.exe").exists());
        assert!(!root.exists(), "the old Izuki_Organized folder goes once it's empty");
        let _ = fs::remove_dir_all(&base);
    }

    #[cfg(windows)]
    #[test]
    fn a_file_open_in_an_app_stays_and_the_rest_still_move() {
        use std::os::windows::fs::OpenOptionsExt;
        let base = scratch("locked");
        let src = base.join("Downloads");
        fs::create_dir_all(&src).unwrap();
        let logs = base.join("logs");
        for name in ["open.exe", "notes.md"] {
            fs::write(src.join(name), b"x").unwrap();
            settle(&src.join(name));
        }
        let plan = scan(std::slice::from_ref(&src));
        // Like a running program: Windows won't let it be renamed or deleted.
        let lock = fs::OpenOptions::new().read(true).share_mode(0).open(src.join("open.exe")).unwrap();
        let done = apply(&plan, &logs).unwrap();
        drop(lock);
        assert_eq!(done.moved, 1);
        assert!(src.join("open.exe").exists(), "the open file stays");
        assert!(src.join(DOCUMENTS).join("notes.md").exists(), "the rest still moves");
        assert!(done.problems.iter().any(|p| p.contains("open.exe")));
        assert_eq!(undo(&logs).unwrap().restored, 1, "only what really moved is in the log");
        assert!(src.join("notes.md").exists());
        let _ = fs::remove_dir_all(&base);
    }
}

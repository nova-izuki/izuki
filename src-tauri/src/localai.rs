//! Offline AI: the right local model for this PC, set up in one tap.
//!
//! Online, Settings → Offline AI reads the PC (memory, graphics card, free
//! disk), picks the strongest model that will still be quick on it, checks
//! that model really exists in Ollama's library (and how big it is), and on
//! a tap installs Ollama (free, open source) and downloads the model. From
//! then on, when the internet is gone, brain.rs answers with it.
//!
//! Safety: Ollama's installer is only run when Windows says its signature is
//! valid and it was signed by Ollama Inc. Only models from the list below can
//! be downloaded.

use std::sync::atomic::{AtomicBool, Ordering};
use std::time::{Duration, Instant};

use anyhow::{anyhow, bail, Result};
use serde::Serialize;

const OLLAMA: &str = "http://127.0.0.1:11434";
const INSTALLER: &str = "https://ollama.com/download/OllamaSetup.exe";
const SIGNER: &str = "O=Ollama Inc.";
const REGISTRY: &str = "https://registry.ollama.ai/v2/library";

/// Strongest first. Graphics memory needed (GB) → models, each with a
/// backup in case it's gone from the library.
/// shortcut: a hand-checked list (Ollama library, 2026-12-11); the live
/// library check skips any that vanish, but newer models need a release.
const GPU_TIERS: &[(f64, &[&str])] = &[
    (22.0, &["qwen3.8:27b", "qwen3.5:27b"]),
    (14.0, &["gpt-oss:20b", "qwen3:14b"]),
    (10.0, &["gemma4:12b", "qwen3.5:9b"]),
    (7.5, &["qwen3.5:9b", "qwen3:8b"]),
    (4.5, &["qwen3.5:4b", "qwen3:4b"]),
];
/// No strong graphics card: the processor does the work, so models that are
/// quick there. A "mixture of experts" model (30b-a3b) uses only 3B at a
/// time, so it's fast on a processor when there's memory to hold it.
const CPU_TIERS: &[(f64, &[&str])] = &[
    // Windows reports less than the label (built-in graphics borrow some):
    // a "32 GB" PC can show 29-31, a "16 GB" one 13-15.
    (28.0, &["qwen3:30b-a3b", "qwen3.5:4b"]),
    (13.0, &["qwen3.5:4b", "qwen3:4b"]),
    (6.0, &["qwen3.5:2b", "qwen3:1.7b"]),
    (0.0, &["qwen3:1.7b", "gemma3:1b"]),
];

static CANCEL: AtomicBool = AtomicBool::new(false);

#[derive(Debug, Clone, Default, Serialize, PartialEq)]
pub struct Pc {
    pub ram_gb: f64,
    /// The graphics card with the most memory of its own ("" when none).
    pub gpu: String,
    pub vram_gb: f64,
    /// Free space where Ollama keeps its models.
    pub free_disk_gb: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct Pick {
    pub model: String,
    pub size_gb: f64,
    /// One plain sentence on why this one.
    pub why: String,
}

#[derive(Debug, Clone, Serialize, Default)]
pub struct Check {
    pub pc: Pc,
    pub pick: Option<Pick>,
    pub online: bool,
    pub ollama_installed: bool,
    pub ollama_running: bool,
    /// The pick is already downloaded: nothing to fetch.
    pub has_pick: bool,
    /// What's set up for offline now (an installed chat model), if anything.
    pub ready_model: Option<String>,
    pub problem: Option<String>,
}

/// Progress while setting up, sent to the panel as `izuki://local-ai`.
#[derive(Debug, Clone, Serialize)]
pub struct Progress {
    pub stage: &'static str,
    pub text: String,
    pub done: u64,
    pub total: u64,
}

/// Every model the panel may ask to download.
fn allowed(model: &str) -> bool {
    GPU_TIERS.iter().chain(CPU_TIERS).any(|(_, ms)| ms.contains(&model))
}

/// Strongest first: the tier this PC's graphics memory reaches and every
/// smaller one, then the processor tiers for its memory.
pub fn candidates(pc: &Pc) -> Vec<&'static str> {
    let mut out: Vec<&'static str> = Vec::new();
    for (_, models) in GPU_TIERS.iter().filter(|(need, _)| pc.vram_gb >= *need) {
        out.extend(models.iter());
    }
    for (_, models) in CPU_TIERS.iter().filter(|(need, _)| pc.ram_gb >= *need) {
        out.extend(models.iter());
    }
    let mut seen = Vec::new();
    out.retain(|m| if seen.contains(m) { false } else { seen.push(*m); true });
    out
}

/// Room to download it and to spare: its size, a tenth more, and 2 GB.
fn fits_disk(size_gb: f64, free_gb: f64) -> bool {
    size_gb * 1.1 + 2.0 <= free_gb
}

fn why(pc: &Pc, model: &str, size_gb: f64) -> String {
    let ram = pc.ram_gb.round();
    if pc.vram_gb >= 4.5 && GPU_TIERS.iter().any(|(_, ms)| ms.contains(&model)) {
        format!(
            "Your {} has {:.0} GB of its own memory, so {model} ({size_gb:.1} GB) fits on it and answers quickly. It's one of the strongest that will.",
            pc.gpu.trim(),
            pc.vram_gb
        )
    } else if pc.vram_gb >= 4.5 {
        format!("{model} ({size_gb:.1} GB) is the strongest that fits your free disk space and still runs quickly.")
    } else {
        format!("This PC has no strong graphics card, so the processor does the thinking. {model} ({size_gb:.1} GB) is quick on it with {ram:.0} GB of memory and still gives good answers.")
    }
}

/// A `reg query /s` listing of the display adapters → the one with the most
/// memory of its own: (name, GB).
pub fn parse_gpus(listing: &str) -> (String, f64) {
    let (mut best, mut name, mut bytes) = ((String::new(), 0.0), String::new(), 0u64);
    let flush = |name: &mut String, bytes: &mut u64, best: &mut (String, f64)| {
        let gb = *bytes as f64 / 1024f64.powi(3);
        if gb > best.1 {
            *best = (name.clone(), gb);
        }
        name.clear();
        *bytes = 0;
    };
    for line in listing.lines() {
        let t = line.trim();
        if t.starts_with("HKEY_") {
            flush(&mut name, &mut bytes, &mut best);
        } else if let Some(v) = t.strip_prefix("DriverDesc") {
            name = v.trim().trim_start_matches("REG_SZ").trim().to_string();
        } else if let Some(v) = t.strip_prefix("HardwareInformation.qwMemorySize") {
            let hex = v.trim().trim_start_matches("REG_QWORD").trim().trim_start_matches("0x");
            bytes = u64::from_str_radix(hex, 16).unwrap_or(0);
        }
    }
    flush(&mut name, &mut bytes, &mut best);
    best
}

#[cfg(windows)]
fn hidden(cmd: &mut std::process::Command) -> &mut std::process::Command {
    use std::os::windows::process::CommandExt;
    cmd.creation_flags(0x0800_0000)
}
#[cfg(not(windows))]
fn hidden(cmd: &mut std::process::Command) -> &mut std::process::Command {
    cmd
}

#[cfg(windows)]
pub fn detect() -> Pc {
    use windows::core::HSTRING;
    use windows::Win32::Storage::FileSystem::GetDiskFreeSpaceExW;
    use windows::Win32::System::SystemInformation::{GlobalMemoryStatusEx, MEMORYSTATUSEX};
    let gb = |b: u64| b as f64 / 1024f64.powi(3);
    let mut m = MEMORYSTATUSEX { dwLength: std::mem::size_of::<MEMORYSTATUSEX>() as u32, ..Default::default() };
    let ram_gb = if unsafe { GlobalMemoryStatusEx(&mut m) }.is_ok() { gb(m.ullTotalPhys) } else { 0.0 };
    let listing = hidden(std::process::Command::new("reg").args(["query", r"HKLM\SYSTEM\CurrentControlSet\Control\Class\{4d36e968-e325-11ce-bfc1-08002be10318}", "/s"]))
        .output()
        .map(|o| String::from_utf8_lossy(&o.stdout).into_owned())
        .unwrap_or_default();
    let (gpu, vram_gb) = parse_gpus(&listing);
    let dir = models_dir();
    let _ = std::fs::create_dir_all(&dir);
    let mut free = 0u64;
    let free_disk_gb = if unsafe { GetDiskFreeSpaceExW(&HSTRING::from(dir.as_os_str()), Some(&mut free), None, None) }.is_ok() { gb(free) } else { 0.0 };
    Pc { ram_gb, gpu, vram_gb, free_disk_gb }
}
#[cfg(not(windows))]
pub fn detect() -> Pc {
    Pc::default()
}

/// Where Ollama keeps its models (OLLAMA_MODELS, else ~/.ollama/models).
fn models_dir() -> std::path::PathBuf {
    std::env::var_os("OLLAMA_MODELS")
        .map(Into::into)
        .unwrap_or_else(|| std::path::PathBuf::from(std::env::var_os("USERPROFILE").unwrap_or_default()).join(".ollama").join("models"))
}

fn ollama_dir() -> std::path::PathBuf {
    std::path::PathBuf::from(std::env::var_os("LOCALAPPDATA").unwrap_or_default()).join("Programs").join("Ollama")
}

pub fn installed() -> bool {
    ollama_dir().join("ollama.exe").exists()
}

fn client(timeout: Duration) -> Result<reqwest::blocking::Client> {
    Ok(reqwest::blocking::Client::builder().timeout(timeout).build()?)
}

pub fn running() -> bool {
    client(Duration::from_millis(1200)).is_ok_and(|c| c.get(format!("{OLLAMA}/api/version")).send().is_ok_and(|r| r.status().is_success()))
}

/// The models Ollama has downloaded.
fn downloaded() -> Vec<String> {
    let Ok(c) = client(Duration::from_secs(3)) else { return Vec::new() };
    c.get(format!("{OLLAMA}/api/tags"))
        .send()
        .and_then(|r| r.json::<serde_json::Value>())
        .map(|v| v["models"].as_array().into_iter().flatten().filter_map(|m| m["name"].as_str().map(str::to_string)).collect())
        .unwrap_or_default()
}

/// Its download size in GB, or None when the library doesn't have it.
fn library_size(c: &reqwest::blocking::Client, model: &str) -> Option<f64> {
    let (name, tag) = model.split_once(':')?;
    let v: serde_json::Value = c
        .get(format!("{REGISTRY}/{name}/manifests/{tag}"))
        .header("Accept", "application/vnd.docker.distribution.manifest.v2+json")
        .send()
        .ok()
        .filter(|r| r.status().is_success())?
        .json()
        .ok()?;
    let bytes: u64 = v["layers"].as_array()?.iter().filter_map(|l| l["size"].as_u64()).sum();
    (bytes > 0).then(|| bytes as f64 / 1e9)
}

/// The best model for `pc` that's in the library and fits the disk.
fn pick(pc: &Pc) -> Result<Pick> {
    let c = client(Duration::from_secs(8))?;
    let mut too_big = None;
    for model in candidates(pc).into_iter().take(8) {
        let Some(size_gb) = library_size(&c, model) else { continue };
        if fits_disk(size_gb, pc.free_disk_gb) {
            return Ok(Pick { model: model.into(), size_gb, why: why(pc, model, size_gb) });
        }
        too_big.get_or_insert(size_gb);
    }
    match too_big {
        Some(gb) => bail!("There isn't enough free disk space. The smallest good model needs about {:.0} GB free, and this PC has {:.0} GB. Free some space and check again.", gb * 1.1 + 2.0, pc.free_disk_gb),
        None => bail!("Ollama's model library didn't answer. Check your internet and try again."),
    }
}

/// What this PC has and what would suit it. Reads only; downloads nothing.
pub fn check() -> Check {
    let pc = detect();
    let online = crate::brain::online();
    let ollama_running = running();
    let have = if ollama_running { downloaded() } else { Vec::new() };
    let ready_model = have.iter().find(|m| !m.contains("moondream")).cloned();
    let mut out = Check { ollama_installed: installed() || ollama_running, ollama_running, ready_model, online, ..Default::default() };
    if online {
        match pick(&pc) {
            Ok(p) => {
                out.has_pick = have.iter().any(|m| m == &p.model);
                out.pick = Some(p);
            }
            Err(e) => out.problem = Some(e.to_string()),
        }
    } else {
        out.problem = Some("You're offline. Connect to the internet once to set up offline AI.".into());
    }
    out.pc = pc;
    out
}

pub fn cancel() {
    CANCEL.store(true, Ordering::SeqCst);
}

fn cancelled() -> Result<()> {
    if CANCEL.load(Ordering::SeqCst) {
        bail!("Stopped. Tap Set up again to carry on where it left off.");
    }
    Ok(())
}

/// Install Ollama if needed, start it, download `model`, and use it for
/// offline. `say` gets progress.
pub fn setup(model: &str, say: &dyn Fn(Progress)) -> Result<String> {
    if !allowed(model) {
        bail!("That model isn't one Izuki sets up.");
    }
    CANCEL.store(false, Ordering::SeqCst);
    if !installed() && !running() {
        install_ollama(say)?;
    }
    start_and_wait(Duration::from_secs(40))?;
    pull(model, say)?;
    use_model(model);
    Ok(format!("Offline AI is ready: {model}. When the internet is down, I'll think with it on this PC."))
}

fn install_ollama(say: &dyn Fn(Progress)) -> Result<()> {
    let dir = std::env::temp_dir().join("izuki-ollama");
    std::fs::create_dir_all(&dir)?;
    let file = dir.join("OllamaSetup.exe");
    let mut resp = client(Duration::from_secs(60 * 60))?.get(INSTALLER).send()?.error_for_status()?;
    let total = resp.content_length().unwrap_or(0);
    let mut out = std::fs::File::create(&file)?;
    let (mut done, mut buf, mut told) = (0u64, vec![0u8; 1 << 16], Instant::now());
    loop {
        use std::io::{Read, Write};
        cancelled()?;
        let n = resp.read(&mut buf)?;
        if n == 0 {
            break;
        }
        out.write_all(&buf[..n])?;
        done += n as u64;
        if told.elapsed() > Duration::from_millis(400) {
            told = Instant::now();
            say(Progress { stage: "ollama", text: "Downloading Ollama, the free app that runs AI on your PC".into(), done, total });
        }
    }
    drop(out);
    if total > 0 && done != total {
        bail!("The Ollama download was cut off. Try again.");
    }
    say(Progress { stage: "install", text: "Checking Ollama's signature and installing it".into(), done, total });
    signed_by_ollama(&file)?;
    let status = hidden(std::process::Command::new(&file).args(["/VERYSILENT", "/NORESTART", "/SUPPRESSMSGBOXES"])).status()?;
    let _ = std::fs::remove_file(&file);
    if !status.success() || !installed() {
        bail!("Ollama didn't install (the installer stopped with {status}).");
    }
    Ok(())
}

/// Windows checks the signature: valid, and signed by Ollama Inc.
fn signed_by_ollama(file: &std::path::Path) -> Result<()> {
    let script = format!(
        "$s = Get-AuthenticodeSignature -LiteralPath '{}'; \"$($s.Status)|$($s.SignerCertificate.Subject)\"",
        file.display().to_string().replace('\'', "''")
    );
    let out = hidden(std::process::Command::new("powershell").args(["-NoProfile", "-NonInteractive", "-Command", &script])).output()?;
    let said = String::from_utf8_lossy(&out.stdout);
    if signature_ok(&said) {
        Ok(())
    } else {
        let _ = std::fs::remove_file(file);
        bail!("The Ollama download wasn't signed by Ollama, so I deleted it and didn't run it.")
    }
}

/// `Status|Subject` from PowerShell.
fn signature_ok(said: &str) -> bool {
    let (status, subject) = said.trim().split_once('|').unwrap_or(("", ""));
    status == "Valid" && subject.split(", ").any(|part| part == SIGNER)
}

/// Start Ollama if it's installed but closed, and wait until it answers.
fn start_and_wait(wait: Duration) -> Result<()> {
    if running() {
        return Ok(());
    }
    start();
    let until = Instant::now() + wait;
    while Instant::now() < until {
        cancelled()?;
        if running() {
            return Ok(());
        }
        std::thread::sleep(Duration::from_millis(500));
    }
    bail!("Ollama is installed but didn't start. Open Ollama from the Start menu, then try again.")
}

fn start() {
    let app = ollama_dir().join("ollama app.exe");
    let _ = if app.exists() {
        hidden(&mut std::process::Command::new(app)).spawn()
    } else {
        hidden(std::process::Command::new(ollama_dir().join("ollama.exe")).arg("serve")).spawn()
    };
}

/// Offline and Ollama is installed but closed: start it (at most once a
/// minute) and give it a few seconds, so the offline AI can answer.
pub fn wake() {
    static LAST: parking_lot::Mutex<Option<Instant>> = parking_lot::Mutex::new(None);
    if cfg!(test) || !installed() || running() {
        return;
    }
    {
        let mut last = LAST.lock();
        if last.is_some_and(|t| t.elapsed() < Duration::from_secs(60)) {
            return;
        }
        *last = Some(Instant::now());
    }
    start();
    let until = Instant::now() + Duration::from_secs(10);
    while Instant::now() < until && !running() {
        std::thread::sleep(Duration::from_millis(400));
    }
}

fn pull(model: &str, say: &dyn Fn(Progress)) -> Result<()> {
    use std::io::BufRead;
    let resp = client(Duration::from_secs(6 * 60 * 60))?
        .post(format!("{OLLAMA}/api/pull"))
        .json(&serde_json::json!({ "model": model, "stream": true }))
        .send()?
        .error_for_status()?;
    let mut told = Instant::now() - Duration::from_secs(1);
    for line in std::io::BufReader::new(resp).lines() {
        cancelled()?;
        let v: serde_json::Value = serde_json::from_str(&line?).unwrap_or_default();
        if let Some(e) = v["error"].as_str() {
            bail!("Ollama couldn't download {model}: {e}");
        }
        let status = v["status"].as_str().unwrap_or_default();
        if status == "success" {
            return Ok(());
        }
        if told.elapsed() > Duration::from_millis(400) {
            told = Instant::now();
            let (done, total) = (v["completed"].as_u64().unwrap_or(0), v["total"].as_u64().unwrap_or(0));
            say(Progress { stage: "model", text: format!("Downloading {model}"), done, total });
        }
    }
    Err(anyhow!("The download of {model} stopped before it finished. Tap Set up again to carry on."))
}

/// Ollama on, with `model`. With no online AI key it becomes the main
/// brain; with one, it stays the offline backup.
fn use_model(model: &str) {
    let store = crate::state::store();
    let mut s = store.settings();
    let has_cloud = s.providers.iter().any(|p| p.enabled && !p.on_this_pc() && !p.api_key.trim().is_empty());
    if let Some(p) = s.providers.iter_mut().find(|p| p.id == crate::settings::ProviderId::Ollama) {
        p.enabled = true;
        p.model = model.to_string();
    }
    if !has_cloud {
        s.active_provider = crate::settings::ProviderId::Ollama;
    }
    store.set_settings(s);
    crate::state::settings_changed_elsewhere();
}

#[cfg(test)]
mod tests {
    use super::*;

    fn pc(ram: f64, vram: f64) -> Pc {
        Pc { ram_gb: ram, gpu: "Card".into(), vram_gb: vram, free_disk_gb: 500.0 }
    }

    #[test]
    fn a_big_graphics_card_gets_the_big_model_first_and_smaller_ones_after() {
        let c = candidates(&pc(32.0, 24.0));
        assert_eq!(c[0], "qwen3.8:27b");
        assert!(c.contains(&"qwen3.5:4b"), "smaller ones stay as backups: {c:?}");
        assert_eq!(c.iter().filter(|m| **m == "qwen3.5:9b").count(), 1, "no model twice");
    }

    #[test]
    fn graphics_memory_decides_the_tier() {
        assert_eq!(candidates(&pc(16.0, 12.0))[0], "gemma4:12b");
        assert_eq!(candidates(&pc(16.0, 8.0))[0], "qwen3.5:9b");
        assert_eq!(candidates(&pc(16.0, 6.0))[0], "qwen3.5:4b");
    }

    #[test]
    fn no_graphics_card_picks_by_memory_for_the_processor() {
        assert_eq!(candidates(&pc(15.8, 0.5))[0], "qwen3.5:4b");
        assert_eq!(candidates(&pc(29.4, 0.0))[0], "qwen3:30b-a3b", "a 32 GB PC with built-in graphics");
        assert_eq!(candidates(&pc(13.9, 0.0))[0], "qwen3.5:4b", "a 16 GB PC with built-in graphics");
        assert_eq!(candidates(&pc(7.4, 0.0))[0], "qwen3.5:2b");
        assert_eq!(candidates(&pc(4.0, 0.0))[0], "qwen3:1.7b");
    }

    #[test]
    fn only_listed_models_can_be_downloaded() {
        assert!(allowed("qwen3.5:9b"));
        assert!(!allowed("someone/anything:latest"));
    }

    #[test]
    fn the_disk_must_hold_it_with_room_to_spare() {
        assert!(fits_disk(6.6, 10.0));
        assert!(!fits_disk(6.6, 9.0));
    }

    #[test]
    fn the_graphics_card_with_the_most_memory_is_used() {
        let listing = r"
HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Control\Class\{4d36e968-e325-11ce-bfc1-08002be10318}\0000
    DriverDesc    REG_SZ    Intel(R) UHD Graphics
    HardwareInformation.qwMemorySize    REG_QWORD    0x8000000

HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Control\Class\{4d36e968-e325-11ce-bfc1-08002be10318}\0001
    DriverDesc    REG_SZ    NVIDIA GeForce RTX 3060
    HardwareInformation.qwMemorySize    REG_QWORD    0x300000000

HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Control\Class\{4d36e968-e325-11ce-bfc1-08002be10318}\Configuration
";
        let (name, gb) = parse_gpus(listing);
        assert_eq!(name, "NVIDIA GeForce RTX 3060");
        assert!((gb - 12.0).abs() < 0.01, "{gb}");
        assert_eq!(parse_gpus(""), (String::new(), 0.0));
    }

    #[test]
    fn only_a_valid_signature_from_ollama_inc_counts() {
        assert!(signature_ok("Valid|CN=Ollama Inc., O=Ollama Inc., L=Toronto, S=Ontario, C=CA\r\n"));
        assert!(!signature_ok("HashMismatch|CN=Ollama Inc., O=Ollama Inc., C=CA"));
        assert!(!signature_ok("Valid|CN=Someone, O=Ollama Inc. Fake, C=CA"));
        assert!(!signature_ok("NotSigned|"));
    }

    #[test]
    fn the_reason_is_said_plainly() {
        assert!(why(&pc(16.0, 12.0), "gemma4:12b", 8.0).contains("Card has 12 GB"));
        assert!(why(&pc(16.0, 0.0), "qwen3.5:4b", 3.3).contains("no strong graphics card"));
    }
}

/// Reads this PC and asks the library; downloads nothing.
/// `cargo test --lib localai::real -- --ignored --nocapture`
#[cfg(test)]
mod real {
    #[test]
    #[ignore]
    fn check_this_pc() {
        let c = super::check();
        println!("{c:#?}");
        assert!(c.pc.ram_gb > 1.0);
    }
}

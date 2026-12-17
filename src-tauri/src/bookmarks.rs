//! The Izuki browser's bookmarks: a strip under its address bar, and names
//! the chat can open ("open Blackboard" → [BROWSE: Blackboard]).
//!
//! "Bring my bookmarks" copies them, when the person presses it, from the
//! Bookmarks file Chrome, Edge and Brave keep in each profile folder (plain
//! JSON, nothing locked). Only addresses and names: never passwords, cookies
//! or history, so every site is signed in to once, here, by the person.
//! Kept in Izuki's own folder on this PC (bookmarks.json), never sent anywhere.

use std::path::PathBuf;

use anyhow::{Context, Result};
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct Bookmark {
    pub title: String,
    pub url: String,
    /// The folder it was in ("" for the bookmarks bar itself).
    #[serde(default)]
    pub folder: String,
}

/// Enough for anyone's real list; a runaway file can't fill the bar's memory.
const MAX: usize = 3000;

fn path() -> PathBuf {
    crate::store::data_dir().join("bookmarks.json")
}

pub fn list() -> Vec<Bookmark> {
    std::fs::read_to_string(path()).ok().and_then(|raw| serde_json::from_str(&raw).ok()).unwrap_or_default()
}

fn save(list: &[Bookmark]) -> Result<()> {
    let p = path();
    if let Some(dir) = p.parent() {
        std::fs::create_dir_all(dir)?;
    }
    let tmp = p.with_extension("tmp");
    std::fs::write(&tmp, serde_json::to_string_pretty(list)?).with_context(|| format!("writing {}", tmp.display()))?;
    std::fs::rename(&tmp, &p).with_context(|| format!("replacing {}", p.display()))?;
    Ok(())
}

/// Only pages: a `javascript:` bookmarklet would run inside whatever site is
/// open, and `chrome://` pages don't exist here.
fn is_page(url: &str) -> bool {
    let u = url.trim().to_ascii_lowercase();
    u.starts_with("https://") || u.starts_with("http://")
}

/// The ☆ button: the page open now, saved (or, if saved already, removed).
/// Says whether it's saved now.
pub fn toggle(url: &str, title: &str) -> Result<bool> {
    anyhow::ensure!(is_page(url), "Only web pages can be bookmarked.");
    let mut all = list();
    let before = all.len();
    all.retain(|b| b.url != url);
    let saved = all.len() == before;
    if saved {
        anyhow::ensure!(all.len() < MAX, "That's as many bookmarks as Izuki keeps. Remove one first.");
        let title = if title.trim().is_empty() { url } else { title.trim() };
        // At the end of the strip, as in Chrome and Edge.
        all.push(Bookmark { title: title.chars().take(120).collect(), url: url.to_string(), folder: String::new() });
    }
    save(&all)?;
    Ok(saved)
}

pub fn remove(url: &str) -> Result<()> {
    let mut all = list();
    all.retain(|b| b.url != url);
    save(&all)
}

/// Every Bookmarks file on this PC: Chrome, Edge and Brave, every profile.
fn browser_files() -> Vec<PathBuf> {
    browser_files_in(browsers_root())
}

/// A test copy never reads this PC's real browsers: only the made-up folder
/// it is given (`IZUKI_TEST_BROWSER_DATA`, laid out like %LOCALAPPDATA%), else none.
fn browsers_root() -> Option<PathBuf> {
    if crate::instance::is_test() { std::env::var_os("IZUKI_TEST_BROWSER_DATA").map(PathBuf::from) } else { dirs::data_local_dir() }
}

fn browser_files_in(local: Option<PathBuf>) -> Vec<PathBuf> {
    let Some(local) = local else { return Vec::new() };
    let mut found = Vec::new();
    for root in [r"Google\Chrome\User Data", r"Microsoft\Edge\User Data", r"BraveSoftware\Brave-Browser\User Data"] {
        let Ok(dirs) = std::fs::read_dir(local.join(root)) else { continue };
        let mut profiles: Vec<PathBuf> = dirs.flatten().map(|d| d.path().join("Bookmarks")).filter(|p| p.is_file()).collect();
        profiles.sort();
        found.extend(profiles);
    }
    found
}

/// The bookmarks in one Chromium Bookmarks file, bookmarks bar first.
fn parse_chromium(raw: &str) -> Vec<Bookmark> {
    fn walk(node: &serde_json::Value, folder: &str, out: &mut Vec<Bookmark>) {
        for child in node["children"].as_array().into_iter().flatten() {
            let name = child["name"].as_str().unwrap_or("").trim();
            match child["type"].as_str() {
                Some("url") => {
                    let url = child["url"].as_str().unwrap_or("");
                    if is_page(url) {
                        let title = if name.is_empty() { url } else { name };
                        out.push(Bookmark { title: title.chars().take(120).collect(), url: url.to_string(), folder: folder.to_string() });
                    }
                }
                Some("folder") => walk(child, name, out),
                _ => {}
            }
        }
    }
    let Ok(v) = serde_json::from_str::<serde_json::Value>(raw) else { return Vec::new() };
    let mut out = Vec::new();
    walk(&v["roots"]["bookmark_bar"], "", &mut out);
    walk(&v["roots"]["other"], "Other bookmarks", &mut out);
    walk(&v["roots"]["synced"], "Mobile bookmarks", &mut out);
    out
}

/// Adds what's new, keeps what's there (and its order): pressing it twice
/// changes nothing. Says how many were added.
fn merge(all: &mut Vec<Bookmark>, found: Vec<Bookmark>) -> usize {
    let before = all.len();
    for b in found {
        if all.len() >= MAX {
            break;
        }
        if !all.iter().any(|a| a.url == b.url) {
            all.push(b);
        }
    }
    all.len() - before
}

/// "Bring my bookmarks": how many were added, and from how many browser profiles.
pub fn import() -> Result<(usize, usize)> {
    let files = browser_files();
    let mut all = list();
    let mut added = 0;
    for f in &files {
        if let Ok(raw) = std::fs::read_to_string(f) {
            added += merge(&mut all, parse_chromium(&raw));
        }
    }
    if added > 0 {
        save(&all)?;
    }
    Ok((added, files.len()))
}

/// A bookmark's address from what the chat called it ("Blackboard", "my
/// canvas"): the exact name first, then a name that contains those words.
/// None when it's an address already or nothing matches.
pub fn find(name: &str) -> Option<String> {
    find_in(&list(), name)
}

fn find_in(all: &[Bookmark], name: &str) -> Option<String> {
    let want = name.trim().trim_start_matches("my ").trim().to_lowercase();
    if want.len() < 3 || want.contains('.') || want.contains('/') {
        return None;
    }
    all.iter()
        .find(|b| b.title.to_lowercase() == want)
        .or_else(|| all.iter().find(|b| b.title.to_lowercase().contains(&want)))
        .map(|b| b.url.clone())
}

#[cfg(test)]
mod tests {
    use super::*;

    const CHROME: &str = r#"{"roots":{
        "bookmark_bar":{"children":[
            {"type":"url","name":"Blackboard","url":"https://learn.example.edu/"},
            {"type":"url","name":"Run me","url":"javascript:alert(1)"},
            {"type":"folder","name":"School","children":[
                {"type":"url","name":"","url":"https://canvas.example.edu/courses"}]}]},
        "other":{"children":[{"type":"url","name":"Recipes","url":"http://food.example/"}]},
        "synced":{"children":[]}}}"#;

    #[test]
    fn reads_chrome_bookmarks_pages_only() {
        let got = parse_chromium(CHROME);
        let urls: Vec<&str> = got.iter().map(|b| b.url.as_str()).collect();
        assert_eq!(urls, ["https://learn.example.edu/", "https://canvas.example.edu/courses", "http://food.example/"]);
        assert_eq!(got[1].folder, "School");
        assert_eq!(got[1].title, "https://canvas.example.edu/courses", "a nameless bookmark shows its address");
        assert_eq!(got[2].folder, "Other bookmarks");
        assert!(parse_chromium("not json").is_empty());
    }

    #[test]
    fn finds_every_profile_in_the_folder_given() {
        let root = std::env::temp_dir().join(format!("izuki-marks-{}", std::process::id()));
        for p in [r"Google\Chrome\User Data\Default", r"Google\Chrome\User Data\Profile 2", r"Microsoft\Edge\User Data\Default", r"Google\Chrome\User Data\NoBookmarks"] {
            std::fs::create_dir_all(root.join(p)).unwrap();
            if !p.ends_with("NoBookmarks") { std::fs::write(root.join(p).join("Bookmarks"), CHROME).unwrap(); }
        }
        let found = browser_files_in(Some(root.clone()));
        let _ = std::fs::remove_dir_all(&root);
        assert_eq!(found.len(), 3, "{found:?}");
        assert!(browser_files_in(None).is_empty());
    }

    #[test]
    fn importing_twice_adds_nothing_new() {
        let mut all = vec![Bookmark { title: "Mine".into(), url: "https://learn.example.edu/".into(), folder: String::new() }];
        assert_eq!(merge(&mut all, parse_chromium(CHROME)), 2);
        assert_eq!(all[0].title, "Mine", "what was there stays first, as it was");
        assert_eq!(merge(&mut all, parse_chromium(CHROME)), 0);
    }

    #[test]
    fn finds_a_bookmark_by_its_name() {
        let all = parse_chromium(CHROME);
        assert_eq!(find_in(&all, "blackboard").as_deref(), Some("https://learn.example.edu/"));
        assert_eq!(find_in(&all, "my Recipes").as_deref(), Some("http://food.example/"));
        assert_eq!(find_in(&all, "learn.example.edu"), None, "an address stays an address");
        assert_eq!(find_in(&all, "bank"), None);
    }
}

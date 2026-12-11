//! How you write: Izuki learns the way you type to it (short or long,
//! lowercase or not, full stops, emoji, "pls" and "u") and writes your
//! emails and messages that way, unless you typed your own style in
//! Settings. "What Izuki learned about you" shows it, and can forget it.
//!
//! Kept on this PC only, as counts in `style.json` in Izuki's data folder:
//! how many messages, how many were lowercase, how often each short form
//! came up. Never the messages themselves.

use std::collections::BTreeMap;
use std::path::PathBuf;

use parking_lot::Mutex;
use serde::{Deserialize, Serialize};

/// Below this many messages there's too little to say anything.
const ENOUGH: u32 = 20;
/// Short forms worth copying when the person uses them.
const SHORT: [&str; 14] = ["u", "ur", "pls", "plz", "thx", "idk", "lol", "gonna", "wanna", "abeg", "bro", "omg", "btw", "tbh"];

#[derive(Serialize, Deserialize, Default, Clone, PartialEq, Debug)]
#[serde(default)]
pub struct Counts {
    pub messages: u32,
    pub words: u32,
    pub lowercase: u32,
    pub no_full_stop: u32,
    pub emoji: u32,
    pub short: BTreeMap<String, u32>,
}

static LOCK: Mutex<()> = Mutex::new(());

fn path() -> PathBuf {
    crate::store::data_dir().join("style.json")
}

pub fn counts() -> Counts {
    std::fs::read_to_string(path()).ok().and_then(|s| serde_json::from_str(&s).ok()).unwrap_or_default()
}

/// Add one message the person typed or said to the counts.
fn tally(c: &mut Counts, said: &str) {
    let said = said.trim();
    let words: Vec<&str> = said.split_whitespace().collect();
    if words.len() < 2 {
        return;
    }
    c.messages += 1;
    c.words += words.len() as u32;
    let letters: String = said.chars().filter(|ch| ch.is_alphabetic()).collect();
    if !letters.is_empty() && letters.chars().all(|ch| ch.is_lowercase()) {
        c.lowercase += 1;
    }
    if !said.ends_with(['.', '!', '?']) {
        c.no_full_stop += 1;
    }
    if said.chars().any(|ch| ch as u32 >= 0x1F300) {
        c.emoji += 1;
    }
    for w in words {
        let w = w.trim_matches(|ch: char| !ch.is_alphanumeric()).to_lowercase();
        if SHORT.contains(&w.as_str()) {
            *c.short.entry(w).or_default() += 1;
        }
    }
}

pub fn note(said: &str) {
    let _g = LOCK.lock();
    let mut c = counts();
    let before = c.messages;
    tally(&mut c, said);
    if c.messages != before {
        if let Ok(s) = serde_json::to_string(&c) {
            let _ = std::fs::write(path(), s);
        }
    }
}

pub fn forget() {
    let _g = LOCK.lock();
    let _ = std::fs::remove_file(path());
}

/// The style in a sentence, once there's enough to go on.
pub fn describe(c: &Counts) -> Option<String> {
    if c.messages < ENOUGH {
        return None;
    }
    let share = |n: u32| n * 100 / c.messages;
    let avg = c.words / c.messages;
    let mut parts = vec![match avg {
        0..=6 => "very short messages".to_string(),
        7..=15 => "short, to-the-point messages".to_string(),
        _ => "longer, fuller messages".to_string(),
    }];
    if share(c.lowercase) >= 60 {
        parts.push("all in lowercase".into());
    }
    if share(c.no_full_stop) >= 70 {
        parts.push("usually without a full stop at the end".into());
    }
    parts.push(if share(c.emoji) >= 20 { "with emoji".into() } else { "rarely with emoji".into() });
    let mut used: Vec<(&String, &u32)> = c.short.iter().filter(|(_, n)| **n >= 3).collect();
    used.sort_by(|a, b| b.1.cmp(a.1));
    if !used.is_empty() {
        let list: Vec<String> = used.iter().take(5).map(|(w, _)| format!("\"{w}\"")).collect();
        parts.push(format!("using short forms like {}", list.join(", ")));
    }
    Some(format!("Writes {}.", parts.join(", ")))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn learns_a_casual_style_and_says_nothing_too_early() {
        let mut c = Counts::default();
        for _ in 0..19 {
            tally(&mut c, "pls check my email u 😀");
        }
        tally(&mut c, "ok");
        assert_eq!(c.messages, 19, "a one-word reply teaches nothing");
        assert_eq!(describe(&c), None);
        tally(&mut c, "can u open spotify pls");
        let said = describe(&c).unwrap();
        assert!(said.contains("very short") && said.contains("lowercase") && said.contains("without a full stop") && said.contains("with emoji"), "{said}");
        assert!(said.contains("\"pls\"") && said.contains("\"u\""), "{said}");
    }

    #[test]
    fn a_formal_writer_is_described_as_one() {
        let mut c = Counts::default();
        for _ in 0..20 {
            tally(&mut c, "Could you please summarise the report I received this morning from the finance team?");
        }
        let said = describe(&c).unwrap();
        assert!(said.contains("short, to-the-point") && !said.contains("lowercase") && !said.contains("full stop") && said.contains("rarely with emoji"), "{said}");
    }
}

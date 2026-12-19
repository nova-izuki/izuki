//! One chat on the PC and the phone, with the PC as home.
//!
//! The PC's Chat tab keeps its own copy, as before. It also hands Izuki a
//! plain-text copy of the open chat ([`mirror`]), and the phone app reads
//! that copy through the private link (call.rs `GET /chat`). Words sent from
//! the phone (`POST /chat/say`) go into the PC's own chat, through the same
//! pipeline as typing there, so it really is one conversation.

use std::path::PathBuf;

use serde::{Deserialize, Serialize};

/// The most messages the phone sees.
const KEEP: usize = 60;
/// The most text kept per message.
const LONGEST: usize = 8000;

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct Line {
    pub role: String,
    pub content: String,
}

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct Live {
    /// The Chat tab's id for this chat: a new id means a new chat.
    pub session: String,
    pub messages: Vec<Line>,
    /// Milliseconds since 1970, when the PC last wrote it.
    #[serde(default)]
    pub at: i64,
}

fn path() -> PathBuf {
    #[cfg(test)]
    return std::env::temp_dir().join(format!("izuki-livechat-test-{}.json", std::process::id()));
    #[cfg(not(test))]
    crate::store::data_dir().join("chat-live.json")
}

/// Only what someone said and what Izuki answered, trimmed to size.
fn tidy(mut chat: Live) -> Live {
    chat.messages.retain(|m| (m.role == "user" || m.role == "assistant") && !m.content.trim().is_empty());
    let skip = chat.messages.len().saturating_sub(KEEP);
    chat.messages.drain(..skip);
    for m in &mut chat.messages {
        if m.content.chars().count() > LONGEST {
            m.content = m.content.chars().take(LONGEST).collect::<String>() + "…";
        }
    }
    chat.session = chat.session.chars().filter(|c| c.is_ascii_alphanumeric() || *c == '-').take(64).collect();
    chat
}

/// The Chat tab's open chat, saved for the phone. Written whole (to a temp
/// file, then renamed), so the phone never reads half of it.
pub fn mirror(chat: Live) -> anyhow::Result<()> {
    let chat = Live { at: chrono::Utc::now().timestamp_millis(), ..tidy(chat) };
    let p = path();
    if let Some(dir) = p.parent() {
        std::fs::create_dir_all(dir)?;
    }
    let tmp = p.with_extension("json.tmp");
    std::fs::write(&tmp, serde_json::to_vec(&chat)?)?;
    std::fs::rename(&tmp, &p)?;
    Ok(())
}

/// The open chat as the PC last saved it (empty before the first save).
pub fn read() -> Live {
    std::fs::read(path()).ok().and_then(|b| serde_json::from_slice(&b).ok()).unwrap_or_default()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn line(role: &str, content: &str) -> Line {
        Line { role: role.into(), content: content.into() }
    }

    #[test]
    fn the_phone_sees_the_pcs_open_chat_in_words_only() {
        let mut messages = vec![line("system", "hidden rules"), line("user", "  "), line("user", "hi"), line("assistant", "Hello!")];
        messages.extend((0..70).map(|i| line("user", &format!("m{i}"))));
        messages.push(line("assistant", &"x".repeat(9000)));
        mirror(Live { session: "abc-123<script>".into(), messages, at: 0 }).unwrap();
        let got = read();
        assert_eq!(got.session, "abc-123script");
        assert_eq!(got.messages.len(), KEEP);
        assert!(got.messages.iter().all(|m| m.role != "system" && !m.content.trim().is_empty()));
        assert_eq!(got.messages[0].content, "m11", "the newest are kept");
        assert_eq!(got.messages.last().unwrap().content.chars().count(), LONGEST + 1);
        assert!(got.at > 0);
        let _ = std::fs::remove_file(path());
    }
}

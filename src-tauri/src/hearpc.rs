//! "What are they saying?": Izuki listens to what the PC is playing (a video,
//! an online lecture, a call) and says the words, or sums them up. The
//! speakers' own sound (loopback.rs), never the microphone, so it works with
//! headphones on. Only when asked, for 20 s (or as long as asked, up to 2
//! minutes; Esc stops it), kept in memory only and
//! written down by the same cloud ears as the microphone (stt.rs).

use crate::state;

/// 20 s, or "for 2 minutes" / "ninety seconds", between 5 s and 2 minutes.
pub fn seconds_for(said: &str) -> u32 {
    crate::awake::duration_in(&said.to_lowercase()).map_or(20, |d| d.as_secs().clamp(5, 120) as u32)
}

pub fn is_request(said: &str) -> bool {
    let t = said.to_lowercase().replace(['’', '\''], "");
    [
        "what are they saying", "what is he saying", "what is she saying", "whats he saying", "whats she saying", "what is this video saying",
        "what is the video saying", "whats being said", "what is being said", "listen to my screen", "listen to my pc", "listen to my computer",
        "listen to what is playing", "listen to whats playing", "listen to this video", "listen to the video", "transcribe what is playing",
        "transcribe whats playing", "transcribe this video", "summarize what is playing", "summarize whats playing", "summarise whats playing",
        "summarize this video", "summarise this video", "what is this video about", "whats this video about",
    ]
    .iter()
    .any(|w| t.contains(w))
}

fn wants_summary(said: &str) -> bool {
    let t = said.to_lowercase();
    ["summar", "sum up", "about"].iter().any(|w| t.contains(w))
}

/// Listen, write it down, and answer.
pub fn run(said: &str) -> String {
    let settings = state::store().settings();
    if !crate::stt::has_key(&settings) {
        return "To write down what's playing I need ears: add a free Groq key (or a Gemini key) in Settings → Izuki's brain.".into();
    }
    let secs = seconds_for(said);
    crate::automation::clear_abort();
    let (samples, rate) = match crate::loopback::record(secs as f32, || {}) {
        Ok(heard) => heard,
        Err(e) => return format!("I couldn't listen to the PC's sound: {e}"),
    };
    if crate::automation::aborted() {
        return "Stopped listening.".into();
    }
    if samples.iter().all(|s| s.abs() < 0.005) {
        return "Nothing is playing on your PC right now — start it, then ask me again.".into();
    }
    let words = match crate::stt::transcribe_clip(&settings, wav(&samples, rate), "audio/wav", "pc-sound.wav") {
        Ok(t) => t.trim().to_string(),
        Err(e) => return format!("I heard it but couldn't write it down: {}", crate::brain::plain_error(&e.to_string())),
    };
    if words.is_empty() {
        return format!("I listened for {} seconds: there's sound, but no words (music?).", secs);
    }
    if !wants_summary(said) {
        return format!("Here's what was said (the next {} seconds): “{words}”", secs);
    }
    let messages = vec![
        serde_json::json!({ "role": "system", "content": "Below is a transcript of audio playing on the user's PC (a video, lecture or call). Sum it up in 2-4 short plain sentences. Only what's in it; say if it's too short to tell." }),
        serde_json::json!({ "role": "user", "content": words.clone() }),
    ];
    match crate::chat::complete(&messages) {
        Ok(summary) => format!("{} (from {} seconds of it)", summary.trim(), secs),
        Err(_) => format!("Here's what was said: “{words}”"),
    }
}

/// Mono 16-bit WAV; 48/32 kHz brought down to 16 kHz (all speech needs) so
/// the upload stays small.
fn wav(samples: &[f32], rate: u32) -> Vec<u8> {
    let step = if rate % 16_000 == 0 { (rate / 16_000) as usize } else { 1 };
    let out_rate = rate / step as u32;
    let pcm: Vec<i16> = samples
        .chunks(step)
        .map(|c| (c.iter().sum::<f32>() / c.len() as f32).clamp(-1.0, 1.0))
        .map(|s| (s * i16::MAX as f32) as i16)
        .collect();
    let data = (pcm.len() * 2) as u32;
    let mut b = Vec::with_capacity(44 + data as usize);
    b.extend_from_slice(b"RIFF");
    b.extend_from_slice(&(36 + data).to_le_bytes());
    b.extend_from_slice(b"WAVEfmt ");
    b.extend_from_slice(&16u32.to_le_bytes());
    b.extend_from_slice(&1u16.to_le_bytes()); // PCM
    b.extend_from_slice(&1u16.to_le_bytes()); // mono
    b.extend_from_slice(&out_rate.to_le_bytes());
    b.extend_from_slice(&(out_rate * 2).to_le_bytes());
    b.extend_from_slice(&2u16.to_le_bytes());
    b.extend_from_slice(&16u16.to_le_bytes());
    b.extend_from_slice(b"data");
    b.extend_from_slice(&data.to_le_bytes());
    for s in pcm {
        b.extend_from_slice(&s.to_le_bytes());
    }
    b
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn asked_in_plain_words() {
        for s in ["what are they saying?", "Listen to my screen", "summarize this video", "what's this video about", "transcribe what's playing"] {
            assert!(is_request(s), "{s}");
        }
        for s in ["listen to music", "play a video", "what are you doing", "summarize my notes"] {
            assert!(!is_request(s), "{s}");
        }
        assert!(wants_summary("what's this video about") && !wants_summary("what are they saying"));
        assert_eq!(seconds_for("what are they saying"), 20);
        assert_eq!(seconds_for("listen to my screen for 2 minutes"), 120);
        assert_eq!(seconds_for("listen to this video for ninety seconds"), 90);
        assert_eq!(seconds_for("listen to my pc for an hour"), 120);
    }

    #[test]
    fn the_wav_reads_back() {
        let tone: Vec<f32> = (0..48_000).map(|i| (i as f32 / 10.0).sin() * 0.5).collect();
        let (back, rate) = crate::audiofile::decode_wav(&wav(&tone, 48_000)).unwrap();
        assert_eq!(rate, 16_000);
        assert_eq!(back.len(), 16_000);
    }
}

//! Setting Izuki up without typing anything technical.
//!
//! **Keys, caught from the clipboard.** Every free service Izuki uses gives
//! you a key on its website. Copy it there, come back to Izuki, and it's
//! recognised and put in the right place — no hunting for the right box.
//! Only text shaped exactly like a known key is ever looked at; anything
//! else on the clipboard is ignored and never stored or logged.
//!
//! **n8n, imported.** Instead of copying each workflow's webhook address by
//! hand, give Izuki your n8n address and an API key once: every active
//! workflow that starts with a Webhook becomes something Izuki can run by
//! name — and it picks the right one by itself.

use std::time::Duration;

use anyhow::{anyhow, Result};
use serde::Serialize;
use serde_json::Value;

use crate::settings::N8nHook;

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct FoundKey {
    /// "gemini", "groq", "openrouter", "xai", "nvidia", "anthropic",
    /// "openai", "composio" or "telegram".
    pub kind: &'static str,
    /// For the UI: "Google Gemini key".
    pub label: &'static str,
    pub key: String,
}

/// The key on the clipboard, if what's there is one.
pub fn from_clipboard() -> Option<FoundKey> {
    let text = arboard::Clipboard::new().ok()?.get_text().ok()?;
    recognise(&text)
}

/// What kind of key `text` is, if it's exactly one key and nothing else.
pub fn recognise(text: &str) -> Option<FoundKey> {
    let t = text.trim();
    let t = t.strip_prefix("Authorization:").map(str::trim).unwrap_or(t);
    let t = t.strip_prefix("Bearer ").map(str::trim).unwrap_or(t).trim_matches(|c| c == '"' || c == '\'');
    if t.len() < 20 || t.len() > 300 || t.chars().any(char::is_whitespace) {
        return None;
    }
    let tokenish = |s: &str| s.chars().all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_');
    let found = |kind, label| Some(FoundKey { kind, label, key: t.to_string() });
    if t.starts_with("AIza") && t.len() == 39 && tokenish(t) {
        return found("gemini", "Google Gemini key");
    }
    // Google's newer Gemini keys (AI Studio, 2026): "AQ." and about 50 more characters.
    if let Some(rest) = t.strip_prefix("AQ.") {
        if (40..=80).contains(&rest.len()) && tokenish(rest) {
            return found("gemini", "Google Gemini key");
        }
    }
    if t.starts_with("gsk_") && t.len() >= 40 && tokenish(t) {
        return found("groq", "Groq key");
    }
    if t.starts_with("sk-or-") && t.len() >= 40 && tokenish(t) {
        return found("openrouter", "OpenRouter key");
    }
    if t.starts_with("sk-ant-") && t.len() >= 40 && tokenish(t) {
        return found("anthropic", "Anthropic (Claude) key");
    }
    if t.starts_with("xai-") && t.len() >= 40 && tokenish(t) {
        return found("xai", "Grok (xAI) key");
    }
    if t.starts_with("nvapi-") && t.len() >= 40 && tokenish(t) {
        return found("nvidia", "NVIDIA key");
    }
    if t.starts_with("sk-") && t.len() >= 40 && tokenish(t) {
        return found("openai", "OpenAI key");
    }
    if t.starts_with("ak_") && t.len() >= 20 && tokenish(t) {
        return found("composio", "Composio key");
    }
    // Telegram bot token: 123456789:AA… (35 characters after the colon).
    if let Some((id, rest)) = t.split_once(':') {
        if (6..=12).contains(&id.len()) && id.chars().all(|c| c.is_ascii_digit()) && rest.len() == 35 && tokenish(rest) {
            return found("telegram", "Telegram bot token");
        }
    }
    None
}

// ---------------------------------------------------------------------------
// Smart Connect: a whole pasted setup, not just a key
// ---------------------------------------------------------------------------
//
// A provider's page shows an example (cURL, Python, JavaScript, an env file,
// JSON/YAML/TOML) with the address, the model and the key mixed together.
// Pasted whole, this finds the three and says what's missing. It reads the
// text only: nothing in it is run, opened or sent. The phone app has the same
// reader (docs/app/connect.js); both pass tools/connect-cases.json.

/// What a pasted setup says.
#[derive(Debug, Clone, Default, Serialize, PartialEq)]
pub struct Setup {
    /// A brain id from settings ("nvidia", "groq", …), or "custom" for any
    /// other service that speaks the OpenAI chat format.
    pub provider: Option<String>,
    /// Only for "custom" (known services keep their own address).
    pub base_url: Option<String>,
    pub model: Option<String>,
    pub key: Option<String>,
    /// The key with its middle hidden, for the confirmation ("nvapi-…X1y2").
    pub key_shown: Option<String>,
    /// Where the key would go: shown before anything is saved.
    pub sends_to: Option<String>,
    /// In plain words, what the person still has to give.
    pub missing: Vec<String>,
    /// Why it can't be used as pasted (nothing is saved while there are any).
    pub problems: Vec<String>,
    pub notes: Vec<String>,
}

/// Services by their API's address. Anything else that looks like an API is
/// "custom": an OpenAI-style service Izuki has never heard of still works.
const API_HOSTS: &[(&str, &str)] = &[
    ("generativelanguage.googleapis.com", "gemini"),
    ("api.groq.com", "groq"),
    ("openrouter.ai", "openrouter"),
    ("integrate.api.nvidia.com", "nvidia"),
    ("ai.api.nvidia.com", "nvidia"),
    ("api.mistral.ai", "mistral"),
    ("api.openai.com", "openai"),
    ("api.anthropic.com", "anthropic"),
    ("api.x.ai", "xai"),
    ("api.llama.com", "meta"),
];

/// Key kinds that are brains (the others, like Composio's, aren't AI).
const BRAIN_KEYS: &[&str] = &["gemini", "groq", "openrouter", "anthropic", "xai", "nvidia", "openai"];

/// Read a pasted setup. Never fails: what it can't find is in `missing`.
pub fn read_setup(text: &str) -> Setup {
    // shortcut: one setup per paste (the first address and key win); a page
    // with two services' examples needs a second paste.
    let text: String = text.chars().take(64 * 1024).collect();
    let mut s = Setup::default();
    let pairs = setup_pairs(&text);
    let urls = setup_urls(&text);

    // The key: a value under a key-like name, else any word shaped like a known key.
    let mut env = None;
    let mut key: Option<String> = None;
    for (name, value) in &pairs {
        if !key_name(name) {
            continue;
        }
        if placeholder(value) {
            env = env.or_else(|| env_name(value));
        } else if key.is_none() && plausible_key(value) {
            key = Some(value.clone());
        }
    }
    if key.is_none() {
        key = text
            .split(|c: char| c.is_whitespace() || "\"'`,;()[]{}<>=\\".contains(c))
            .find(|w| recognise(w).is_some_and(|f| BRAIN_KEYS.contains(&f.kind)))
            .map(str::to_string);
    }
    let key_kind = key.as_deref().and_then(recognise).map(|f| f.kind).filter(|k| BRAIN_KEYS.contains(k));

    // The address: the one that looks like an API, not a docs page.
    let api = urls.iter().find(|u| looks_like_api(u)).cloned();
    let named = urls.iter().find_map(|u| API_HOSTS.iter().find(|(h, _)| crate::ext::host_of(u) == *h).map(|(_, p)| *p));
    let words: Vec<&str> = text.split_whitespace().collect();
    let ollama_model = words.windows(3).find(|w| w[0] == "ollama" && matches!(w[1], "run" | "pull")).map(|w| w[2].to_string());
    let from_host = api.as_deref().map(provider_of);
    let provider = from_host.clone().or(named.map(str::to_string)).or(key_kind.map(str::to_string)).or(ollama_model.as_ref().map(|_| "ollama".to_string()));

    // The model: a model-like name, the /models/<name> in an address, or the CLI's.
    s.model = pairs
        .iter()
        .find(|(n, v)| model_name(n) && !placeholder(v) && !v.is_empty() && v.len() <= 200 && !v.contains(char::is_whitespace))
        .map(|(_, v)| v.clone())
        .or_else(|| urls.iter().find_map(|u| model_in_url(u)))
        .or_else(|| words.windows(2).find(|w| w[0] == "--model").map(|w| w[1].trim_matches(['"', '\'']).to_string()))
        .or(ollama_model);

    if provider.as_deref() == Some("meta") {
        s.problems.push("Meta closed its Llama API in July 2026, so this can't connect. Llama models still work through Groq, NVIDIA or Ollama.".into());
    }
    // A key only ever goes to the service that made it. (OpenAI-style "sk-"
    // keys are also used by other services, so they don't count.)
    if let (Some(kind), Some(host_p)) = (key_kind, from_host.as_deref()) {
        if kind != "openai" && kind != host_p {
            let host = api.as_deref().map(crate::ext::host_of).unwrap_or_default();
            s.problems.push(format!("That's a {} key, but the address is {host}. Izuki only sends a key to the service it belongs to.", recognise(key.as_deref().unwrap_or_default()).map(|f| f.label).unwrap_or("known")));
            key = None;
        }
    }
    if provider.as_deref() == Some("custom") {
        if let Some(u) = &api {
            match safe_base(u) {
                Ok(base) => {
                    s.sends_to = Some(crate::ext::host_of(&base));
                    s.base_url = Some(base);
                }
                Err(why) => s.problems.push(why),
            }
        }
    } else if let Some(p) = provider.as_deref() {
        s.sends_to = if p == "ollama" { Some("this PC".into()) } else { API_HOSTS.iter().find(|(_, id)| *id == p).map(|(h, _)| h.to_string()) };
    }

    let local = provider.as_deref() == Some("ollama") || s.base_url.as_deref().is_some_and(crate::transport::is_local);
    match provider.as_deref() {
        None => s.missing.push("which AI service this is for (its web address or its key)".into()),
        Some("custom") if s.base_url.is_none() && s.problems.is_empty() => s.missing.push("the service's API address (it often ends in /v1)".into()),
        _ => {}
    }
    if provider.as_deref() == Some("custom") && s.model.is_none() {
        s.missing.push("the model's name".into());
    }
    if key.is_none() && !local && provider.as_deref() != Some("meta") {
        s.missing.push(match &env {
            Some(e) => format!("your key itself: the example reads it from {e}, so copy the key from the service's website"),
            None => "your key".into(),
        });
    }
    let installs = ["pip install", "npm install", "npm i ", "npx ", "| sh", "| bash", "iex", "invoke-expression", "irm ", "iwr ", "winget install", "brew install", "curl -fssl"];
    let lower = text.to_lowercase();
    if installs.iter().any(|w| lower.contains(w)) {
        s.notes.push("It also has a command that installs or runs something. Izuki never runs pasted commands, and doesn't need it to connect.".into());
    }
    s.key_shown = key.as_deref().map(|k| {
        let c: Vec<char> = k.chars().collect();
        if c.len() > 12 { format!("{}…{}", c[..6].iter().collect::<String>(), c[c.len() - 4..].iter().collect::<String>()) } else { "…".into() }
    });
    s.key = key;
    s.provider = provider;
    s
}

/// Every `name: value` / `name = value` in the text, in order: JSON, YAML,
/// TOML, env files, code arguments and HTTP headers all have this shape.
fn setup_pairs(text: &str) -> Vec<(String, String)> {
    let b = text.as_bytes();
    let mut out = Vec::new();
    for (i, &c) in b.iter().enumerate() {
        if c != b':' && c != b'=' {
            continue;
        }
        let next = b.get(i + 1).copied().unwrap_or(b' ');
        // "==", "=>", "://" and "::" aren't assignments.
        if next == b'=' || next == b'>' || (c == b':' && (next == b'/' || next == b':')) || (i > 0 && matches!(b[i - 1], b'=' | b'!' | b'<' | b'>' | b':')) {
            continue;
        }
        // The name: back over spaces and a closing quote.
        let mut j = i;
        while j > 0 && b[j - 1] == b' ' {
            j -= 1;
        }
        if j > 0 && matches!(b[j - 1], b'"' | b'\'') {
            j -= 1;
        }
        let end = j;
        while j > 0 && (b[j - 1].is_ascii_alphanumeric() || matches!(b[j - 1], b'_' | b'-' | b'.')) {
            j -= 1;
        }
        if j == end {
            continue;
        }
        let name = text[j..end].rsplit('.').next().unwrap_or("").to_ascii_lowercase();
        // The value: quoted, or up to a space or the end of the item.
        let mut k = i + 1;
        while k < b.len() && b[k] == b' ' {
            k += 1;
        }
        let read = |from: usize| -> (String, usize) {
            match b.get(from) {
                Some(&q @ (b'"' | b'\'' | b'`')) => {
                    let stop = text[from + 1..].find(q as char).map_or(b.len(), |n| from + 1 + n);
                    (text[from + 1..stop].to_string(), stop)
                }
                _ => {
                    let stop = text[from..].find(|ch: char| ch.is_whitespace() || ",;)}".contains(ch)).map_or(b.len(), |n| from + n);
                    (text[from..stop].trim_matches(['"', '\'', '`']).to_string(), stop)
                }
            }
        };
        if k >= b.len() || !text.is_char_boundary(k) {
            continue;
        }
        let (mut value, stop) = read(k);
        // "Authorization: Bearer <key>", quoted together or not.
        if let Some(rest) = value.strip_prefix("Bearer ").or_else(|| value.strip_prefix("bearer ")) {
            value = rest.trim().to_string();
        } else if value.eq_ignore_ascii_case("bearer") {
            let mut m = stop;
            while m < b.len() && b[m] == b' ' {
                m += 1;
            }
            if m < b.len() && text.is_char_boundary(m) {
                value = read(m).0;
            }
        }
        out.push((name, value.trim().to_string()));
    }
    out
}

fn setup_urls(text: &str) -> Vec<String> {
    let mut out = Vec::new();
    let mut rest = text;
    while let Some(at) = rest.find("http") {
        let tail = &rest[at..];
        if tail.starts_with("https://") || tail.starts_with("http://") {
            let end = tail.find(|c: char| c.is_whitespace() || "\"'`<>)]},\\".contains(c)).unwrap_or(tail.len());
            out.push(tail[..end].trim_end_matches(['.', ';']).to_string());
            rest = &tail[end..];
        } else {
            rest = &tail[4..];
        }
    }
    out
}

fn looks_like_api(url: &str) -> bool {
    let u = url.to_ascii_lowercase();
    let host = crate::ext::host_of(&u);
    API_HOSTS.iter().any(|(h, _)| *h == host)
        || host.starts_with("api.")
        || u.contains(":11434")
        || ["/v1", "/v1beta", "/api/", "/openai", "/chat/completions", "/inference"].iter().any(|p| u.contains(p))
}

fn provider_of(url: &str) -> String {
    let host = crate::ext::host_of(url);
    if let Some((_, p)) = API_HOSTS.iter().find(|(h, _)| *h == host) {
        return p.to_string();
    }
    if url.contains(":11434") && crate::transport::is_local(url) {
        return "ollama".into();
    }
    "custom".into()
}

/// The service's base address: the API path up to where the endpoint starts.
/// Only https, or http to this PC; never a sign-in inside the address or a
/// machine on the local network (a pasted setup must not aim Izuki inward).
fn safe_base(url: &str) -> Result<String, String> {
    let u = reqwest::Url::parse(url).map_err(|_| "That web address isn't complete.".to_string())?;
    let host = u.host_str().unwrap_or("").to_ascii_lowercase();
    let local = crate::transport::is_local(url);
    if !u.username().is_empty() || u.password().is_some() {
        return Err("That address has a sign-in inside it. Izuki won't use addresses like that.".into());
    }
    let inward = match host.trim_matches(['[', ']']).parse::<std::net::IpAddr>() {
        Ok(std::net::IpAddr::V4(ip)) => ip.is_private() || ip.is_link_local() || ip.is_unspecified() || (ip.octets()[0] == 100 && (ip.octets()[1] & 0xc0) == 64),
        Ok(std::net::IpAddr::V6(ip)) => (ip.segments()[0] & 0xfe00) == 0xfc00 || (ip.segments()[0] & 0xffc0) == 0xfe80,
        Err(_) => [".local", ".internal", ".lan", ".home", ".corp"].iter().any(|t| host.ends_with(t)),
    };
    if inward && !local {
        return Err("That address is on a local network, not the internet or this PC. Add it by hand under Settings → Custom endpoint if you meant it.".into());
    }
    if u.scheme() != "https" && !(u.scheme() == "http" && local) {
        return Err("Izuki only connects to an online AI over a secure (https) address.".into());
    }
    let mut path = u.path().to_string();
    for end in ["/chat/completions", "/completions", "/responses", "/embeddings", "/messages", "/models"] {
        if let Some(at) = path.find(end) {
            path.truncate(at);
        }
    }
    let port = u.port().map(|p| format!(":{p}")).unwrap_or_default();
    Ok(format!("{}://{}{}{}", u.scheme(), host, port, path.trim_end_matches('/')))
}

fn model_in_url(url: &str) -> Option<String> {
    let after = url.split_once("/models/")?.1;
    let m = after.split([':', '/', '?', '#']).next()?.trim();
    (!m.is_empty()).then(|| m.to_string())
}

fn key_name(n: &str) -> bool {
    !n.ends_with("tokens")
        && (n == "key" || n == "authorization" || n == "apikey" || n.ends_with("_key") || n.ends_with("-key") || n.ends_with("apikey") || n.ends_with("token"))
}

fn model_name(n: &str) -> bool {
    matches!(n, "model" | "model_name" | "model_id" | "modelname" | "modelid") || n.ends_with("_model") || n.ends_with("-model")
}

/// "$NVIDIA_API_KEY", "os.environ[...]", "<your key>", "YOUR_API_KEY": not a key.
fn placeholder(v: &str) -> bool {
    let l = v.to_lowercase();
    v.is_empty()
        || v.starts_with(['$', '<', '{', '%', '['])
        || ["environ", "getenv", "process.env", "env(", "your", "xxxx", "...", "…", "required", "replace_", "insert_", "_here", "-here", " here"].iter().any(|w| l.contains(w))
        || (v.contains('_') && v.chars().all(|c| c.is_ascii_uppercase() || c.is_ascii_digit() || c == '_'))
}

fn env_name(v: &str) -> Option<String> {
    v.split(|c: char| !(c.is_ascii_uppercase() || c.is_ascii_digit() || c == '_'))
        .filter(|w| w.len() >= 3 && w.chars().any(|c| c.is_ascii_uppercase()))
        .max_by_key(|w| (w.contains("KEY") || w.contains("TOKEN"), w.len()))
        .map(str::to_string)
}

fn plausible_key(v: &str) -> bool {
    (16..=300).contains(&v.len())
        && !v.starts_with("http")
        && v.chars().all(|c| c.is_ascii_alphanumeric() || "-_.|:+/=".contains(c))
        && v.chars().any(|c| c.is_ascii_digit())
        && v.chars().any(|c| c.is_ascii_alphabetic())
}

#[derive(Debug, Serialize)]
pub struct N8nImport {
    pub hooks: Vec<N8nHook>,
    /// Workflows left out, and why ("Backup — not active").
    pub skipped: Vec<String>,
}

/// Every active n8n workflow that starts with a POST webhook, by name.
pub fn n8n_import(address: &str, api_key: &str) -> Result<N8nImport> {
    let base = n8n_base(address)?;
    let key = api_key.trim();
    if key.is_empty() {
        return Err(anyhow!("add your n8n API key (n8n → Settings → n8n API → Create an API key)"));
    }
    let res = reqwest::blocking::Client::builder()
        .timeout(Duration::from_secs(20))
        .build()?
        .get(format!("{base}/api/v1/workflows?limit=250"))
        .header("X-N8N-API-KEY", key)
        .send()
        .map_err(|e| anyhow!("couldn't reach n8n at {base} ({e})"))?;
    match res.status().as_u16() {
        200 => {}
        401 | 403 => return Err(anyhow!("n8n didn't accept that API key — make a new one in n8n → Settings → n8n API")),
        404 => return Err(anyhow!("that doesn't look like an n8n address — use the one you open n8n at")),
        s => return Err(anyhow!("n8n answered {s}")),
    }
    let body: Value = res.json()?;
    Ok(hooks_from(&base, &body))
}

/// "https://me.app.n8n.cloud/home/workflows" → "https://me.app.n8n.cloud".
fn n8n_base(address: &str) -> Result<String> {
    let a = address.trim();
    let a = if a.starts_with("http") { a.to_string() } else { format!("https://{a}") };
    let url = reqwest::Url::parse(&a).map_err(|_| anyhow!("that n8n address doesn't look right"))?;
    Ok(url.origin().ascii_serialization())
}

fn hooks_from(base: &str, body: &Value) -> N8nImport {
    let mut hooks = Vec::new();
    let mut skipped = Vec::new();
    for wf in body["data"].as_array().into_iter().flatten() {
        let name = wf["name"].as_str().unwrap_or("").trim().to_string();
        if name.is_empty() {
            continue;
        }
        let hook = wf["nodes"].as_array().into_iter().flatten().find(|n| {
            n["type"].as_str() == Some("n8n-nodes-base.webhook") && n["disabled"].as_bool() != Some(true)
        });
        let Some(hook) = hook else {
            skipped.push(format!("{name} — doesn't start with a Webhook"));
            continue;
        };
        let method = hook["parameters"]["httpMethod"].as_str().unwrap_or("GET").to_uppercase();
        if method != "POST" {
            skipped.push(format!("{name} — its Webhook is set to {method}; set it to POST"));
            continue;
        }
        if wf["active"].as_bool() != Some(true) {
            skipped.push(format!("{name} — not active (switch it on in n8n)"));
            continue;
        }
        let path = hook["parameters"]["path"].as_str().or(hook["webhookId"].as_str()).unwrap_or("").trim_matches('/');
        if path.is_empty() {
            skipped.push(format!("{name} — its Webhook has no path"));
            continue;
        }
        hooks.push(N8nHook { name, url: format!("{base}/webhook/{path}") });
    }
    N8nImport { hooks, skipped }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// A fake key of each shape, made here so none sits in the repo.
    pub(crate) fn fake_keys() -> Vec<(&'static str, String)> {
        vec![
            ("@NVIDIA@", format!("nvapi-{}", "a1b2".repeat(12))),
            ("@GEMINI@", format!("AIza{}b", "a1".repeat(17))),
            ("@OPENROUTER@", format!("sk-or-v1-{}", "0a".repeat(32))),
            ("@SK@", format!("sk-{}", "a1".repeat(24))),
            ("@CSK@", format!("csk-{}", "a1".repeat(20))),
            ("@HF@", format!("hf_{}", "a1".repeat(17))),
        ]
    }

    /// Every case in tools/connect-cases.json (the phone app's reader passes
    /// the same file): NVIDIA/OpenRouter/Gemini/unknown services in cURL,
    /// Python, JS, env, YAML and TOML; missing keys; and the refusals.
    #[test]
    fn reads_pasted_setups_like_the_cases_say() {
        let file: serde_json::Value = serde_json::from_str(include_str!("../../tools/connect-cases.json")).unwrap();
        let fakes = fake_keys();
        let fill = |t: &str| fakes.iter().fold(t.to_string(), |t, (name, key)| t.replace(name, key));
        for case in file["cases"].as_array().unwrap() {
            let name = case["name"].as_str().unwrap();
            let got = serde_json::to_value(read_setup(&fill(case["text"].as_str().unwrap()))).unwrap();
            for (field, want) in case["expect"].as_object().unwrap() {
                match want {
                    serde_json::Value::Array(words) => {
                        let lines: Vec<String> = got[field].as_array().unwrap().iter().map(|l| l.as_str().unwrap().to_string()).collect();
                        if words.is_empty() {
                            assert!(lines.is_empty(), "{name}: {field} should be empty, got {lines:?}");
                        }
                        for w in words {
                            let w = w.as_str().unwrap();
                            assert!(lines.iter().any(|l| l.contains(w)), "{name}: {field} should mention {w:?}, got {lines:?}");
                        }
                    }
                    serde_json::Value::String(v) => assert_eq!(got[field], serde_json::json!(fill(v)), "{name}: {field}"),
                    other => assert_eq!(&got[field], other, "{name}: {field}"),
                }
            }
            // The key is never shown whole.
            if let Some(k) = got["key"].as_str() {
                assert!(!got["key_shown"].as_str().unwrap().contains(k), "{name}: key shown whole");
            }
        }
    }

    #[test]
    fn knows_keys_when_it_sees_them() {
        let gemini = format!("AIza{}", "x".repeat(35));
        assert_eq!(recognise(&format!("  {gemini}\n")).unwrap().kind, "gemini");
        assert_eq!(recognise(&format!("Bearer gsk_{}", "a".repeat(52))).unwrap().kind, "groq");
        assert_eq!(recognise(&format!("sk-or-v1-{}", "b".repeat(64))).unwrap().kind, "openrouter");
        assert_eq!(recognise(&format!("sk-proj-{}", "c".repeat(60))).unwrap().kind, "openai");
        assert_eq!(recognise(&format!("sk-ant-api03-{}", "d".repeat(60))).unwrap().kind, "anthropic");
        assert_eq!(recognise(&format!("xai-{}", "e".repeat(60))).unwrap().kind, "xai");
        assert_eq!(recognise("ak_abcdefghijklmnopqrst").unwrap().kind, "composio");
        assert_eq!(recognise(&format!("123456789:{}", "A".repeat(35))).unwrap().kind, "telegram");
        // Ordinary clipboard text is left alone.
        assert!(recognise("hello there").is_none());
        assert!(recognise("https://aistudio.google.com/apikey").is_none());
        assert!(recognise(&format!("my key is AIza{}", "x".repeat(35))).is_none());
        // Google's newer key format.
        assert_eq!(recognise(&format!("AQ.Ab8R{}", "x".repeat(46))).unwrap().kind, "gemini");
        assert!(recognise("AQ.short").is_none());
    }

    #[test]
    fn imports_n8n_workflows_by_name() {
        assert_eq!(n8n_base("me.app.n8n.cloud/home/workflows").unwrap(), "https://me.app.n8n.cloud");
        let body = serde_json::json!({ "data": [
            { "name": "Weekly report", "active": true, "nodes": [
                { "type": "n8n-nodes-base.webhook", "parameters": { "httpMethod": "POST", "path": "weekly-report" } },
                { "type": "n8n-nodes-base.gmail" } ] },
            { "name": "Backup", "active": false, "nodes": [
                { "type": "n8n-nodes-base.webhook", "parameters": { "httpMethod": "POST", "path": "backup" } } ] },
            { "name": "Ping", "active": true, "nodes": [
                { "type": "n8n-nodes-base.webhook", "parameters": { "path": "ping" } } ] },
            { "name": "Cron job", "active": true, "nodes": [ { "type": "n8n-nodes-base.cron" } ] }
        ]});
        let got = hooks_from("https://me.app.n8n.cloud", &body);
        assert_eq!(got.hooks.len(), 1);
        assert_eq!(got.hooks[0].name, "Weekly report");
        assert_eq!(got.hooks[0].url, "https://me.app.n8n.cloud/webhook/weekly-report");
        assert_eq!(got.skipped.len(), 3);
        assert!(got.skipped.iter().any(|s| s.contains("not active")));
        assert!(got.skipped.iter().any(|s| s.contains("POST")));
    }
}

//! Izuki as an MCP connector: the AIs on this PC (Claude, ChatGPT's Codex,
//! Gemini) use Izuki's hands through their own apps and subscriptions, with
//! no API key.
//!
//! Two halves:
//! - In the app ([`spawn`]): a 127.0.0.1 server with a fresh key each start,
//!   written to `<data>/mcp.json`, which only this Windows user can read.
//!   `POST /call` runs a tool. `izuki_do` goes through Izuki like a chat
//!   message, so the same approvals apply.
//! - `izuki.exe --mcp` ([`serve`]): the stdio MCP server an AI app starts. It
//!   reads mcp.json and forwards each tool call to the app.
//!
//! Nothing answers until the owner presses Connect all (`team_connected`).
//! An AI answering in the team room only talks, and never gets hands:
//! room.rs starts it with [`TALK_ONLY_ENV`] and with its Izuki connector off.

use std::io::{BufRead, Read, Write};
use std::path::{Path, PathBuf};
use std::time::Duration;

use parking_lot::Mutex;
use serde_json::{json, Value};
use tauri::AppHandle;

pub const TALK_ONLY_ENV: &str = "IZUKI_TALK_ONLY";
const KEY_HEADER: &str = "X-Izuki-Key";
/// What the AI apps call Izuki in their own settings.
pub const NAME: &str = "izuki";
/// One AI at a time drives the PC, so two can't fight over the mouse.
static DRIVING: Mutex<()> = Mutex::new(());

fn file() -> PathBuf {
    crate::store::data_dir().join("mcp.json")
}

fn connected() -> bool {
    crate::state::try_store().is_some_and(|s| s.settings().team_connected)
}

pub fn spawn(app: AppHandle) {
    let server = match tiny_http::Server::http("127.0.0.1:0") {
        Ok(s) => s,
        Err(e) => return eprintln!("[mcp] couldn't start: {e}"),
    };
    let port = server.server_addr().to_ip().map(|a| a.port()).unwrap_or(0);
    let key: String = rand::random::<[u8; 32]>().iter().map(|b| format!("{b:02x}")).collect();
    let dir = crate::store::data_dir();
    let _ = std::fs::create_dir_all(&dir);
    if let Err(e) = std::fs::write(file(), json!({ "port": port, "key": key }).to_string()) {
        return eprintln!("[mcp] couldn't write mcp.json: {e}");
    }
    let _ = std::thread::Builder::new().name("izuki-mcp".into()).spawn(move || {
        for req in server.incoming_requests() {
            let (app, key) = (app.clone(), key.clone());
            std::thread::spawn(move || handle(&app, req, &key));
        }
    });
}

fn handle(app: &AppHandle, mut req: tiny_http::Request, key: &str) {
    let given = req.headers().iter().find(|h| h.field.equiv(KEY_HEADER)).map(|h| h.value.as_str().to_string());
    let reply = |req: tiny_http::Request, code: u16, v: Value| {
        let mut r = tiny_http::Response::from_string(v.to_string()).with_status_code(code);
        if let Ok(h) = tiny_http::Header::from_bytes("Content-Type", "application/json") {
            r.add_header(h);
        }
        let _ = req.respond(r);
    };
    if given.as_deref() != Some(key) || *req.method() != tiny_http::Method::Post || req.url() != "/call" {
        return reply(req, 403, json!({ "ok": false, "text": "no" }));
    }
    let mut body = String::new();
    let _ = req.as_reader().take(64 * 1024).read_to_string(&mut body);
    let v: Value = serde_json::from_str(&body).unwrap_or(Value::Null);
    let (ok, text) = run_tool(app, v["tool"].as_str().unwrap_or(""), &v["args"], v["from"].as_str().unwrap_or(""));
    reply(req, 200, json!({ "ok": ok, "text": text }))
}

/// One tool, in the app: (worked, what to tell the AI).
fn run_tool(app: &AppHandle, tool: &str, args: &Value, from: &str) -> (bool, String) {
    if !connected() {
        return (false, "Izuki isn't connected to other AIs yet. The owner turns it on with Connect all in Izuki's Team tab.".into());
    }
    let from = friendly(from);
    let text = args["request"].as_str().or(args["text"].as_str()).unwrap_or("").trim().to_string();
    match tool {
        "izuki_do" => {
            if text.is_empty() {
                return (false, "Say what Izuki should do.".into());
            }
            let _turn = DRIVING.lock();
            // Shown in the room, so the owner sees which AI asked for what.
            // `auto`: a note never wakes another AI.
            let _ = crate::room::post(&from, &format!("🤝 asked Izuki: {}", clip(&text, 400)), true);
            // And on the PC itself (the Island and the Buddy show it), Team tab open or not.
            let _ = tauri::Emitter::emit(app, crate::events::STATUS, crate::model::StatusEvent::info(format!("🤝 {from} asked Izuki: {}", clip(&text, 120))));
            let r = crate::companion::respond(app, &text, false, &|_| {});
            let _ = crate::room::post("Izuki", &format!("→ {from}: {}", clip(&r.text, 600)), true);
            let outcome = serde_json::to_value(r.outcome).ok().and_then(|v| v.as_str().map(str::to_string)).unwrap_or_default();
            let failed = matches!(outcome.as_str(), "blocked" | "failed" | "cancelled");
            (!failed, if outcome.is_empty() { r.text } else { format!("{}\n\n(outcome: {outcome})", r.text) })
        }
        "team_room_read" => {
            let n = args["count"].as_u64().unwrap_or(20).clamp(1, 100) as usize;
            let lines: Vec<String> = crate::room::list(n).iter().map(|m| format!("{}: {}", m.from, m.text)).collect();
            (true, if lines.is_empty() { "The team room is empty.".into() } else { lines.join("\n") })
        }
        "team_room_say" => match crate::room::say(&from, &text) {
            Ok(_) => (true, "Posted in the team room.".into()),
            Err(e) => (false, e.to_string()),
        },
        _ => (false, format!("Izuki has no tool called {tool}.")),
    }
}

fn clip(s: &str, n: usize) -> String {
    let mut out: String = s.chars().take(n).collect();
    if s.chars().count() > n {
        out.push('…');
    }
    out
}

/// "claude-code" → "Claude", "codex-mcp-client" → "ChatGPT".
fn friendly(client: &str) -> String {
    let c = client.to_lowercase();
    let known = [("claude", "Claude"), ("codex", "ChatGPT"), ("openai", "ChatGPT"), ("chatgpt", "ChatGPT"), ("gemini", "Gemini"), ("copilot", "Copilot"), ("visual studio code", "Copilot"), ("cursor", "Cursor"), ("freebuff", "Freebuff")];
    if let Some((_, name)) = known.iter().find(|(k, _)| c.contains(k)) {
        return name.to_string();
    }
    let name: String = client.chars().filter(|ch| ch.is_alphanumeric() || *ch == ' ').take(24).collect();
    if name.trim().is_empty() { "An AI".into() } else { name.trim().to_string() }
}

// ---- izuki.exe --mcp: the stdio side -------------------------------------

// shortcut: the initialize-handshake versions only; add the stateless
// 2026-07-28 protocol when an AI app on this PC needs it.
const VERSIONS: [&str; 3] = ["2025-11-25", "2025-06-18", "2025-03-26"];
const INSTRUCTIONS: &str = "Izuki is the owner's assistant on this Windows PC. Use izuki_do to get things done on the PC \
     (apps, websites, typing and clicking, files, email, reminders, notes) or to ask about it. Izuki does the work with \
     its own hands and says what happened; anything risky waits for the owner's yes. The team room is a group chat \
     with the owner and the other AIs on this PC.";

fn tools() -> Value {
    json!([
        {
            "name": "izuki_do",
            "description": "Ask Izuki, the assistant on this Windows PC, to do something on the PC or answer about it: open apps and sites, click and type, read the screen, files, email, reminders, notes. Izuki does it and replies with what happened. Sending, buying, deleting or anything with a password waits for the owner's yes.",
            "inputSchema": { "type": "object", "properties": { "request": { "type": "string", "description": "What to do, in plain words." } }, "required": ["request"] }
        },
        {
            "name": "team_room_read",
            "description": "Read the latest messages in the team room: the group chat of the owner, Izuki and the other AIs on this PC.",
            "inputSchema": { "type": "object", "properties": { "count": { "type": "integer", "minimum": 1, "maximum": 100 } } }
        },
        {
            "name": "team_room_say",
            "description": "Post a message in the team room. Name another AI with @ (for example @ChatGPT, @Claude, @Izuki) to ask it.",
            "inputSchema": { "type": "object", "properties": { "text": { "type": "string" } }, "required": ["text"] }
        }
    ])
}

/// The MCP server over stdin/stdout, until the AI app closes it.
pub fn serve() {
    let mut out = std::io::stdout();
    let mut who = String::new();
    for line in std::io::stdin().lock().lines() {
        let Ok(line) = line else { break };
        if line.trim().is_empty() {
            continue;
        }
        let Ok(msg) = serde_json::from_str::<Value>(&line) else {
            let _ = writeln!(out, "{}", json!({ "jsonrpc": "2.0", "id": null, "error": { "code": -32700, "message": "not JSON" } }));
            let _ = out.flush();
            continue;
        };
        let client = msg["params"]["clientInfo"]["name"].as_str().or(msg["params"]["_meta"]["io.modelcontextprotocol/clientInfo"]["name"].as_str());
        if let Some(c) = client {
            who = c.to_string();
        }
        let Some(id) = msg.get("id").cloned() else { continue }; // a notification
        let reply = match answer(&msg, &who, &forward) {
            Ok(result) => json!({ "jsonrpc": "2.0", "id": id, "result": result }),
            Err((code, message)) => json!({ "jsonrpc": "2.0", "id": id, "error": { "code": code, "message": message } }),
        };
        let _ = writeln!(out, "{reply}");
        let _ = out.flush();
    }
}

type Forward = dyn Fn(&str, &Value, &str) -> (bool, String);

fn answer(msg: &Value, who: &str, forward: &Forward) -> Result<Value, (i64, String)> {
    let info = json!({ "name": NAME, "title": "Izuki", "version": env!("CARGO_PKG_VERSION") });
    match msg["method"].as_str().unwrap_or("") {
        "initialize" => {
            let asked = msg["params"]["protocolVersion"].as_str().unwrap_or("");
            let version = VERSIONS.iter().find(|v| **v == asked).unwrap_or(&VERSIONS[0]);
            Ok(json!({ "protocolVersion": version, "capabilities": { "tools": {} }, "serverInfo": info, "instructions": INSTRUCTIONS }))
        }
        "ping" => Ok(json!({})),
        "tools/list" => Ok(json!({ "tools": tools() })),
        "tools/call" => {
            let name = msg["params"]["name"].as_str().unwrap_or("");
            let (ok, text) = if name == "izuki_do" && std::env::var_os(TALK_ONLY_ENV).is_some() {
                (false, "Izuki's hands are off here: in the team room you only talk.".to_string())
            } else {
                forward(name, &msg["params"]["arguments"], who)
            };
            Ok(json!({ "content": [{ "type": "text", "text": text }], "isError": !ok }))
        }
        m => Err((-32601, format!("Izuki doesn't know {m}"))),
    }
}

/// A tool call, handed to the running Izuki.
fn forward(tool: &str, args: &Value, who: &str) -> (bool, String) {
    let not_running = "Izuki isn't running on this PC. Start Izuki, then try again.".to_string();
    let Some(link) = std::fs::read_to_string(file()).ok().and_then(|s| serde_json::from_str::<Value>(&s).ok()) else {
        return (false, not_running);
    };
    let (Some(port), Some(key)) = (link["port"].as_u64(), link["key"].as_str()) else { return (false, not_running) };
    // Izuki may take a while on a long job; the AI app waits with it.
    let client = match reqwest::blocking::Client::builder().timeout(Duration::from_secs(15 * 60)).build() {
        Ok(c) => c,
        Err(e) => return (false, e.to_string()),
    };
    let sent = client
        .post(format!("http://127.0.0.1:{port}/call"))
        .header(KEY_HEADER, key)
        .json(&json!({ "tool": tool, "args": args, "from": who }))
        .send()
        .and_then(|r| r.json::<Value>());
    match sent {
        Ok(v) => (v["ok"].as_bool().unwrap_or(false), v["text"].as_str().unwrap_or("").to_string()),
        Err(_) => (false, not_running),
    }
}

// ---- Connect all: plug Izuki into each AI app ----------------------------

/// Adds Izuki to Claude Code, Codex (the ChatGPT app) and Gemini CLI, where
/// they're installed. Only the real app does this, never a test copy; it runs
/// when the owner presses Connect all. Returns the AIs it plugged into.
pub fn plug_in_everywhere() -> Vec<&'static str> {
    if crate::instance::name().is_some() {
        return Vec::new();
    }
    let Ok(exe) = std::env::current_exe() else { return Vec::new() };
    let exe = exe.to_string_lossy().to_string();
    let mut done = Vec::new();
    for (ai, remove, add) in plug_commands(&exe) {
        let Some((program, pre)) = (if ai == "Copilot" { vscode() } else { crate::room::tool_for(ai) }) else { continue };
        let run = |args: &[String]| {
            if args.is_empty() {
                return true;
            }
            let mut cmd = std::process::Command::new(&program);
            // VS Code's command line is its own app run as Node (code.cmd does the same).
            if ai == "Copilot" {
                cmd.env("ELECTRON_RUN_AS_NODE", "1");
            }
            cmd.args(pre.iter().chain(args)).stdin(std::process::Stdio::null()).stdout(std::process::Stdio::null()).stderr(std::process::Stdio::null());
            #[cfg(windows)]
            {
                use std::os::windows::process::CommandExt;
                cmd.creation_flags(0x0800_0000); // CREATE_NO_WINDOW
            }
            cmd.status().is_ok_and(|s| s.success())
        };
        // Remove first, so a moved izuki.exe is picked up; "not there" is fine.
        run(&remove);
        if run(&add) {
            done.push(ai);
        }
    }
    done
}

/// VS Code, for Copilot: Code.exe and its cli.js, read from `bin\code.cmd`
/// (the folder between them changes with every VS Code update).
pub(crate) fn vscode() -> Option<(PathBuf, Vec<String>)> {
    let shims = [("LOCALAPPDATA", r"Programs\Microsoft VS Code\bin\code.cmd"), ("ProgramFiles", r"Microsoft VS Code\bin\code.cmd")];
    shims.iter().find_map(|(root, rest)| {
        let shim = PathBuf::from(std::env::var_os(root)?).join(rest);
        let (exe, cli) = vscode_from(&std::fs::read_to_string(&shim).ok()?, shim.parent()?)?;
        (exe.is_file() && cli.is_file()).then(|| (exe, vec![cli.to_string_lossy().to_string()]))
    })
}

/// `"%~dp0..\Code.exe" "%~dp0..\<id>\resources\app\out\cli.js" %*` → the two paths.
fn vscode_from(shim: &str, bin: &Path) -> Option<(PathBuf, PathBuf)> {
    let line = shim.lines().find(|l| l.contains("Code.exe") && l.contains("cli.js"))?;
    let mut paths = line.split('"').filter_map(|p| p.strip_prefix("%~dp0")).map(|p| bin.join(p));
    Some((paths.next()?, paths.next()?))
}

/// (AI, remove Izuki, add Izuki) as each AI's own command line. An empty
/// remove: adding again already replaces it.
fn plug_commands(exe: &str) -> Vec<(&'static str, Vec<String>, Vec<String>)> {
    let s = |a: &[&str]| a.iter().map(|x| x.to_string()).collect::<Vec<_>>();
    vec![
        ("Claude", s(&["mcp", "remove", "--scope", "user", NAME]), s(&["mcp", "add", "--scope", "user", NAME, "--", exe, "--mcp"])),
        ("ChatGPT", s(&["mcp", "remove", NAME]), s(&["mcp", "add", NAME, "--", exe, "--mcp"])),
        ("Gemini", s(&["mcp", "remove", "--scope", "user", NAME]), s(&["mcp", "add", "--scope", "user", NAME, exe, "--mcp"])),
        ("Copilot", Vec::new(), vec!["--add-mcp".into(), json!({ "name": NAME, "command": exe, "args": ["--mcp"] }).to_string()]),
    ]
}

#[cfg(test)]
mod tests {
    use super::*;

    fn call(method: &str, params: Value) -> Result<Value, (i64, String)> {
        let echo = |tool: &str, args: &Value, who: &str| (true, format!("{who} ran {tool} with {args}"));
        answer(&json!({ "jsonrpc": "2.0", "id": 1, "method": method, "params": params }), "claude-code", &echo)
    }

    #[test]
    fn an_ai_app_can_connect_and_use_izukis_tools() {
        let init = call("initialize", json!({ "protocolVersion": "2025-06-18", "clientInfo": { "name": "claude-code" } })).unwrap();
        assert_eq!(init["protocolVersion"], "2025-06-18");
        assert!(init["capabilities"]["tools"].is_object());
        // A version Izuki doesn't speak: it offers its own.
        assert_eq!(call("initialize", json!({ "protocolVersion": "1999-01-01" })).unwrap()["protocolVersion"], VERSIONS[0]);
        let names: Vec<String> = call("tools/list", json!({})).unwrap()["tools"].as_array().unwrap().iter().map(|t| t["name"].as_str().unwrap().to_string()).collect();
        assert_eq!(names, ["izuki_do", "team_room_read", "team_room_say"]);
        let r = call("tools/call", json!({ "name": "izuki_do", "arguments": { "request": "open notepad" } })).unwrap();
        assert_eq!(r["isError"], false);
        assert_eq!(r["content"][0]["text"], "claude-code ran izuki_do with {\"request\":\"open notepad\"}");
        assert_eq!(call("nope", json!({})).unwrap_err().0, -32601);
        assert_eq!(friendly("codex-mcp-client"), "ChatGPT");
        assert_eq!(friendly("claude-code"), "Claude");
        assert_eq!(friendly("<script>"), "script");
        assert_eq!(friendly("!!"), "An AI");
    }

    #[test]
    fn an_ai_answering_in_the_room_gets_no_hands() {
        // SAFETY: tests that read this variable all live in this module, and this is the only one.
        unsafe { std::env::set_var(TALK_ONLY_ENV, "1") };
        let r = call("tools/call", json!({ "name": "izuki_do", "arguments": { "request": "delete my files" } })).unwrap();
        let room = call("tools/call", json!({ "name": "team_room_read", "arguments": {} })).unwrap();
        unsafe { std::env::remove_var(TALK_ONLY_ENV) };
        assert_eq!(r["isError"], true);
        assert!(r["content"][0]["text"].as_str().unwrap().contains("only talk"));
        assert_eq!(room["isError"], false, "reading the room is still fine");
    }

    #[test]
    fn connect_all_plugs_into_each_ai_with_its_own_commands() {
        let cmds = plug_commands(r"C:\Izuki\izuki.exe");
        let claude = &cmds[0];
        assert_eq!(claude.2, ["mcp", "add", "--scope", "user", "izuki", "--", r"C:\Izuki\izuki.exe", "--mcp"]);
        assert_eq!(cmds[1].2, ["mcp", "add", "izuki", "--", r"C:\Izuki\izuki.exe", "--mcp"]);
        assert_eq!(cmds[2].2, ["mcp", "add", "--scope", "user", "izuki", r"C:\Izuki\izuki.exe", "--mcp"]);
        assert_eq!(cmds[3].2, ["--add-mcp", r#"{"args":["--mcp"],"command":"C:\\Izuki\\izuki.exe","name":"izuki"}"#]);
        // VS Code's own launcher, as installed (its middle folder changes with updates).
        let shim = "@echo off\r\nsetlocal\r\nset ELECTRON_RUN_AS_NODE=1\r\n\"%~dp0..\\Code.exe\" \"%~dp0..\\b0a88f1ae0\\resources\\app\\out\\cli.js\" %*\r\n";
        let (exe, cli) = vscode_from(shim, Path::new(r"C:\VS\bin")).unwrap();
        assert_eq!(exe, Path::new(r"C:\VS\bin\..\Code.exe"));
        assert_eq!(cli, Path::new(r"C:\VS\bin\..\b0a88f1ae0\resources\app\out\cli.js"));
        assert!(vscode_from("@echo off", Path::new("C:/")).is_none());
    }
}

//! The skill runner tools/skills-check calls (its README "Runner contract"):
//! one JSON object in on stdin, one out on stdout. It replays the skill with
//! Izuki's own engine (src/replay.rs) in a headless Edge/Chrome that has
//! Izuki's own page script (src/browser-page.js), so the harness tests what
//! ships. Test-only: it opens only the fixture, in a throwaway profile under
//! the harness's stateDir, and never touches Izuki's data or settings.
//!
//!   cargo build --example skills_runner
//!   node tools/skills-check/run.cjs --runner "<target>/debug/examples/skills_runner.exe"
use anyhow::{anyhow, bail, Context, Result};
use futures_util::{SinkExt, StreamExt};
use izuki_lib::replay::{self, Control, Skill, Step, Surface, Wait};
use serde_json::{json, Value};
use std::io::Read;
use std::process::{Child, Command, Stdio};
use std::time::{Duration, Instant};
use tokio_tungstenite::tungstenite::Message;

type Ws = tokio_tungstenite::WebSocketStream<tokio_tungstenite::MaybeTlsStream<tokio::net::TcpStream>>;

struct Page {
    rt: tokio::runtime::Runtime,
    ws: Ws,
    seq: u64,
    origin: String,
}

impl Page {
    fn call(&mut self, method: &str, params: Value) -> Result<Value> {
        self.seq += 1;
        let id = self.seq;
        let ws = &mut self.ws;
        self.rt.block_on(async {
            ws.send(Message::Text(json!({ "id": id, "method": method, "params": params }).to_string().into())).await?;
            let reply = tokio::time::timeout(Duration::from_secs(20), async {
                while let Some(m) = ws.next().await {
                    if let Message::Text(t) = m? {
                        let v: Value = serde_json::from_str(&t)?;
                        if v["id"] == id {
                            return Ok(v);
                        }
                    }
                }
                Err(anyhow!("the browser closed"))
            })
            .await
            .map_err(|_| anyhow!("{method} timed out"))??;
            match reply.get("error") {
                Some(e) => Err(anyhow!("{method}: {e}")),
                None => Ok(reply["result"].clone()),
            }
        })
    }

    fn eval(&mut self, expression: &str) -> Result<Value> {
        let r = self.call("Runtime.evaluate", json!({ "expression": expression, "returnByValue": true, "awaitPromise": true, "userGesture": true }))?;
        if let Some(e) = r.get("exceptionDetails") {
            bail!("{}", e["exception"]["description"].as_str().unwrap_or("the page threw"));
        }
        Ok(r["result"]["value"].clone())
    }
}

impl Surface for Page {
    fn controls(&mut self) -> Result<Vec<Control>> {
        let raw = self.eval("window.__izukiPage.snapshot()")?;
        let snap: Value = serde_json::from_str(raw.as_str().unwrap_or("{}"))?;
        Ok(snap["items"].as_array().into_iter().flatten().filter_map(|l| replay::control(l.as_str()?)).collect())
    }

    fn act(&mut self, step: &Step, n: u32) -> Result<()> {
        let js = match step.action.as_str() {
            "click" => format!("window.__izukiPage.click({n})"),
            "type" => format!("window.__izukiPage.type({n}, {}, false)", json!(step.text.clone().unwrap_or_default())),
            other => bail!("this runner can't {other}"),
        };
        match self.eval(&js)? {
            Value::String(s) if s == "ok" => Ok(()),
            other => bail!("{}", other.as_str().unwrap_or("the page did not answer")),
        }
    }

    fn check(&mut self, c: &Value) -> (bool, String) {
        let seen = match c["kind"].as_str() {
            // The fixture's own state, read beside the page (never written).
            Some("http") => reqwest::blocking::get(format!("{}{}", self.origin, c["path"].as_str().unwrap_or("/")))
                .and_then(|r| r.json::<Value>())
                .map_err(|e| e.to_string())
                .map(|v| replay::at_path(&v, c["jsonPath"].as_str().unwrap_or("")).unwrap_or(Value::Null)),
            Some("dom") => {
                let js = format!(
                    "(() => {{ const e = document.querySelector({}); return e && !e.hidden && e.checkVisibility() ? e.innerText : null }})()",
                    json!(c["selector"].as_str().unwrap_or(""))
                );
                self.eval(&js).map_err(|e| e.to_string())
            }
            _ => return (false, "unsupported check".into()),
        };
        match seen {
            Err(e) => (false, e),
            Ok(v) => {
                let ok = if c["kind"] == "dom" {
                    // visible: false wants it hidden; contains is checked only when shown.
                    let shown = !v.is_null();
                    shown == c["visible"].as_bool().unwrap_or(true)
                        && (!shown || c["contains"].as_str().is_none_or(|w| v.as_str().unwrap_or("").to_lowercase().contains(&w.to_lowercase())))
                } else {
                    v == c["equals"] || (v.as_f64().is_some() && v.as_f64() == c["equals"].as_f64())
                };
                (ok, if v.is_string() { v.as_str().unwrap_or("").to_string() } else { v.to_string() })
            }
        }
    }
}

fn browser() -> Result<String> {
    let mut paths: Vec<String> = std::env::var("IZUKI_TEST_BROWSER").into_iter().collect();
    paths.extend(
        [
            "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
            "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
            "C:/Program Files/Google/Chrome/Application/chrome.exe",
            "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
        ]
        .map(String::from),
    );
    paths.into_iter().find(|p| std::path::Path::new(p).exists()).ok_or_else(|| anyhow!("no Edge or Chrome found; set IZUKI_TEST_BROWSER"))
}

fn open(input: &Value) -> Result<(Child, Page)> {
    let profile = std::path::Path::new(input["stateDir"].as_str().context("stateDir missing")?).join("browser");
    let port_file = profile.join("DevToolsActivePort");
    let child = Command::new(browser()?)
        .args(["--headless=new", "--disable-gpu", "--disable-background-networking", "--disable-component-update", "--no-first-run", "--no-default-browser-check", "--remote-debugging-port=0"])
        .arg(format!("--user-data-dir={}", profile.display()))
        .arg("about:blank")
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn()?;
    let end = Instant::now() + Duration::from_secs(60);
    let port = loop {
        if let Some(p) = std::fs::read_to_string(&port_file).ok().and_then(|s| s.lines().next().map(str::trim).filter(|p| !p.is_empty()).map(String::from)) {
            break p;
        }
        if Instant::now() > end {
            bail!("the browser did not start");
        }
        std::thread::sleep(Duration::from_millis(100));
    };
    let pages: Value = reqwest::blocking::get(format!("http://127.0.0.1:{port}/json/list"))?.json()?;
    let ws_url = pages.as_array().into_iter().flatten().find(|p| p["type"] == "page").and_then(|p| p["webSocketDebuggerUrl"].as_str()).context("no page in the browser")?.to_string();
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build()?;
    let (ws, _) = rt.block_on(tokio_tungstenite::connect_async(ws_url))?;
    let state_url = input["fixture"]["stateUrl"].as_str().context("stateUrl missing")?;
    let origin = state_url.find("/api/").map(|i| state_url[..i].to_string()).context("stateUrl has no /api/")?;
    let mut page = Page { rt, ws, seq: 0, origin };
    page.call("Page.enable", json!({}))?;
    page.call("Runtime.enable", json!({}))?;
    page.call("Page.addScriptToEvaluateOnNewDocument", json!({ "source": include_str!("../src/browser-page.js") }))?;
    page.call("Page.navigate", json!({ "url": input["fixture"]["url"].as_str().context("fixture url missing")? }))?;
    let end = Instant::now() + Duration::from_secs(15);
    while page.eval("document.readyState === 'complete' && !!window.__izukiPage").ok() != Some(json!(true)) {
        if Instant::now() > end {
            bail!("the fixture page did not load");
        }
        std::thread::sleep(Duration::from_millis(100));
    }
    Ok((child, page))
}

fn main() {
    let mut raw = String::new();
    let out = std::io::stdin()
        .read_to_string(&mut raw)
        .map_err(anyhow::Error::from)
        .and_then(|_| Ok(serde_json::from_str::<Value>(&raw)?))
        .and_then(|input| {
            let skill: Skill = serde_json::from_value(input["skill"].clone())?;
            let (mut child, mut page) = open(&input)?;
            let allow = input["approval"] == "allow";
            let result = replay::run(&skill, &mut page, &mut |_| allow, &Wait::default());
            let _ = child.kill();
            let _ = child.wait();
            Ok(result)
        })
        .unwrap_or_else(|e| {
            eprintln!("skills_runner: {e:#}");
            json!({ "status": "failed", "skill": {}, "steps": [], "checks": [], "modelCalls": 0, "humanHelped": false, "evidence": { "note": e.to_string() } })
        });
    println!("{out}");
}

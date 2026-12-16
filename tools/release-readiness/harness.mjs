// Shared harness for the release-readiness checks: a local static server with a
// synthetic pretend-PC endpoint set, and a small Chrome DevTools Protocol driver
// for headless Chromium/Edge. Everything is local and synthetic; no real PC,
// account or personal data is used.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createServer } from "node:http";
import { spawn } from "node:child_process";

export const ROOT = path.resolve(import.meta.dirname, "..", "..");
export const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function findBrowser() {
  const fromEnv = process.env.IZUKI_TEST_BROWSER;
  if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
  const candidates = process.platform === "win32"
    ? [
        path.join(process.env["ProgramFiles(x86)"] || "C:/Program Files (x86)", "Microsoft/Edge/Application/msedge.exe"),
        path.join(process.env.ProgramFiles || "C:/Program Files", "Microsoft/Edge/Application/msedge.exe"),
        path.join(process.env.ProgramFiles || "C:/Program Files", "Google/Chrome/Application/chrome.exe"),
        path.join(process.env["ProgramFiles(x86)"] || "C:/Program Files (x86)", "Google/Chrome/Application/chrome.exe"),
      ]
    : process.platform === "darwin"
      ? [
          "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
          "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
          "/Applications/Chromium.app/Contents/MacOS/Chromium",
        ]
      : ["/usr/bin/google-chrome", "/usr/bin/chromium-browser", "/usr/bin/chromium", "/usr/bin/microsoft-edge", "/usr/bin/microsoft-edge-stable"];
  for (const candidate of candidates) if (fs.existsSync(candidate)) return candidate;
  throw new Error("No Chromium/Edge browser found. Set IZUKI_TEST_BROWSER.");
}

// A 1x1 PNG: enough for remote.js's legacy screen poll without any real image.
const ONE_PIXEL_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64"
);

const REMOTE_FIXTURE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Remote fixture (synthetic)</title>
<style>html,body{margin:0;background:#0b0d16;color:#fff;font:14px system-ui,sans-serif}</style></head>
<body><script src="/docs/app/remote.js"></script></body></html>`;

// The in-app browser's page automation layer runs against this local synthetic
// page. It has no outbound links, no real brand, and a fake password value that
// must never appear in a snapshot.
const LIBRARY_FIXTURE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Glass Orchard Library (synthetic)</title>
<style>body{font:16px system-ui,sans-serif;margin:24px;line-height:1.5}label{display:block;margin-top:12px}input{padding:8px;font:inherit}button{padding:8px 12px;font:inherit}#result{font-weight:600}</style></head>
<body>
<h1>Glass Orchard Library</h1>
<p>This page is a synthetic test fixture. No real service or account is used.</p>
<form id="shop"><label for="q">Search the synthetic catalogue</label>
<input id="q" type="search" aria-label="Search the synthetic catalogue" autocomplete="off"><button>Search</button></form>
<p id="result" role="status">No search yet.</p>
<label for="pw">Demo password (must stay private)</label><input id="pw" type="password" value="synthetic-private-value">
<script>
window.searches = 0;
document.getElementById("shop").onsubmit = (e) => {
  e.preventDefault();
  window.searches++;
  document.getElementById("result").textContent = 'Found 1 synthetic book for "' + document.getElementById("q").value + '": The Glass Orchard.';
};
</script>
<script src="/src-tauri/src/browser-page.js"></script>
</body></html>`;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

/**
 * Serve the repo (for /docs and /src-tauri/src/browser-page.js) plus a small
 * synthetic "PC" API under /pc/<token>/ and two fixture pages.
 */
export async function startTestServer(root, pc) {
  const log = { staticRequests: 0, staticPaths: [] };
  const server = createServer(async (req, res) => {
    let url;
    try { url = new URL(req.url, "http://127.0.0.1"); } catch { res.writeHead(400); res.end(); return; }
    const pathname = url.pathname;

    if (pathname === "/pc/" || pathname.startsWith("/pc/")) {
      const match = pathname.match(/^\/pc\/([^/]+)\/(.*)$/);
      const json = (status, value) => {
        res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
        res.end(JSON.stringify(value));
      };
      if (!match || match[1] !== pc.token) { json(404, { ok: false, error: "not_found" }); return; }
      if (pc.mode === "offline") { req.socket.destroy(); return; }
      const rest = match[2];
      if (rest === "link" && req.method === "POST") {
        let body = "";
        req.on("data", (c) => { body += c; });
        req.on("end", () => {
          let value = {};
          try { value = JSON.parse(body); } catch { /* keep empty */ }
          pc.linkRequests.push({
            kind: String(value.kind || ""),
            namePresent: typeof value.name === "string" && value.name.length > 0,
            codeLength: String(value.code || "").length,
            authorized: false,
          });
          if (pc.mode === "deny" || pc.mode === "revoked") return json(200, { ok: false, error: "No one pressed Yes on the PC." });
          return json(200, { ok: true, token: pc.pass });
        });
        return;
      }
      const authorized = req.headers.authorization === "Bearer " + pc.pass;
      if (pc.mode === "revoked") { pc.unauthorized++; return json(401, { ok: false, error: "pair" }); }
      if (!authorized) { pc.unauthorized++; return json(401, { ok: false, error: "pair" }); }
      if (rest === "remote/status" && req.method === "GET") {
        pc.statusCalls++;
        return json(200, { ok: true, doing: "Synthetic idle", busy: false, missions: [], kbps: 0, encode_ms: 0 });
      }
      if (rest === "remote/screen" && req.method === "GET") {
        res.writeHead(200, { "Content-Type": "image/png", "Cache-Control": "no-store" });
        res.end(ONE_PIXEL_PNG);
        return;
      }
      if (rest === "remote/stream" && req.method === "GET") {
        // 404 makes remote.js use its older picture-poll path; that is enough
        // to exercise pairing, status and disconnects without a video stream.
        return json(404, { ok: false, error: "no_stream" });
      }
      if (rest === "remote" && req.method === "POST") {
        let body = "";
        req.on("data", (c) => { body += c; });
        req.on("end", () => {
          let value = {};
          try { value = JSON.parse(body); } catch { /* keep empty */ }
          pc.ops.push({ op: String(value.op || ""), button: String(value.button || "") });
          json(200, { ok: true });
        });
        return;
      }
      return json(404, { ok: false, error: "not_found" });
    }

    if (pathname === "/__release/remote-fixture.html") {
      res.writeHead(200, { "Content-Type": TYPES[".html"], "Cache-Control": "no-store" });
      res.end(REMOTE_FIXTURE);
      return;
    }
    if (pathname === "/__release/library.html") {
      res.writeHead(200, { "Content-Type": TYPES[".html"], "Cache-Control": "no-store" });
      res.end(LIBRARY_FIXTURE);
      return;
    }

    let rel;
    try { rel = decodeURIComponent(pathname); } catch { res.writeHead(400); res.end(); return; }
    let file = path.resolve(root, "." + rel);
    if (!file.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end("not found"); return; }
    try {
      log.staticRequests++;
      if (log.staticPaths.length < 80) log.staticPaths.push(pathname);
      res.writeHead(200, { "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store" });
      res.end(fs.readFileSync(file));
    } catch {
      res.writeHead(500);
      res.end();
    }
  });
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
  return { server, origin: `http://127.0.0.1:${server.address().port}`, log };
}

export async function launchBrowser(executable, { shotsDir = "" } = {}) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "izuki-release-readiness-"));
  const args = [
    "--headless=new", "--hide-scrollbars", "--mute-audio", "--ignore-gpu-blocklist",
    "--enable-unsafe-swiftshader", "--disable-background-networking", "--disable-extensions",
    "--no-first-run", "--no-default-browser-check", "--remote-debugging-port=0",
    "--window-size=1280,900", "--user-data-dir=" + profile, "about:blank",
  ];
  const proc = spawn(executable, args, { windowsHide: true, stdio: "ignore" });
  const portFile = path.join(profile, "DevToolsActivePort");
  let port = "";
  for (let i = 0; i < 240 && !port; i++) {
    if (fs.existsSync(portFile)) {
      const first = fs.readFileSync(portFile, "utf8").split("\n")[0].trim();
      if (first) port = first;
    }
    if (!port) await pause(250);
  }
  if (!port) {
    try { proc.kill(); } catch { /* ignore */ }
    throw new Error("The headless browser did not start within 60 s.");
  }
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = () => reject(new Error("Could not connect to the browser DevTools socket.")); });

  let seq = 0;
  const pending = new Map();
  const errors = [];
  const requests = [];
  const shotsWritten = [];
  let closed = false;

  ws.onmessage = (event) => {
    let message;
    try { message = JSON.parse(String(event.data)); } catch { return; }
    if (message.method === "Runtime.exceptionThrown") {
      const d = message.params.exceptionDetails;
      errors.push(cleanText(d.exception?.description || d.text || "page exception"));
    }
    if (message.method === "Network.requestWillBeSent") {
      const u = message.params.request?.url || "";
      if (requests.length < 600) requests.push({ url: u, method: message.params.request?.method || "GET" });
    }
    const done = pending.get(message.id);
    if (done) { pending.delete(message.id); done(message); }
  };

  const call = (method, params = {}, timeout = 30000) => new Promise((resolve, reject) => {
    if (closed) return reject(new Error("browser is closed"));
    const id = ++seq;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(method + " timed out")); }, timeout);
    pending.set(id, (message) => {
      clearTimeout(timer);
      if (message.error) reject(new Error(message.error.message || String(message.error)));
      else resolve(message.result);
    });
    ws.send(JSON.stringify({ id, method, params }));
  });

  const evaluate = async (expression, timeout = 30000) => {
    const result = await call("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true, userGesture: true }, timeout);
    if (result.exceptionDetails) {
      throw new Error(cleanText(result.exceptionDetails.exception?.description || result.exceptionDetails.text || "page evaluation failed"));
    }
    return result.result?.value;
  };

  const waitFor = async (expression, timeout = 30000, interval = 150) => {
    const until = Date.now() + timeout;
    let lastError = "";
    while (Date.now() < until) {
      try {
        if (await evaluate(`Boolean(${expression})`)) return;
      } catch (error) {
        lastError = cleanText(error.message || error);
      }
      await pause(interval);
    }
    throw new Error(cleanText(`Timed out after ${timeout} ms waiting for: ${expression}${lastError ? " (" + lastError + ")" : ""}`));
  };

  const viewport = async (width, height, mobile = false) => {
    await call("Emulation.setDeviceMetricsOverride", {
      width, height, deviceScaleFactor: mobile ? 2 : 1, mobile: !!mobile, screenWidth: width, screenHeight: height,
    });
    await call("Emulation.setTouchEmulationEnabled", { enabled: !!mobile, maxTouchPoints: mobile ? 5 : 1 }).catch(() => {});
  };

  const navigate = async (url, ready = "true", timeout = 45000) => {
    const wanted = new URL(url);
    const nav = await call("Page.navigate", { url });
    if (nav.errorText) throw new Error(cleanText(nav.errorText));
    const until = Date.now() + timeout;
    let last = "";
    while (Date.now() < until) {
      try {
        const state = await evaluate(`({ href: location.href, ready: document.readyState })`);
        last = state?.href || "";
        if (state?.ready === "complete" && state.href === wanted.href) {
          if (await evaluate(`Boolean(${ready})`).catch(() => false)) return;
        }
      } catch (error) {
        last = cleanText(error.message || error);
      }
      await pause(150);
    }
    throw new Error(cleanText(`Page did not become ready: ${url} (last: ${last}; errors: ${errors.slice(-2).join(" | ")})`));
  };

  const setBlockedUrls = async (urls) => {
    await call("Network.setBlockedURLs", { urls }).catch(() => {});
  };

  const shot = async (name) => {
    if (!shotsDir) return null;
    fs.mkdirSync(shotsDir, { recursive: true });
    const captured = await call("Page.captureScreenshot", { format: "jpeg", quality: 78, captureBeyondViewport: false });
    fs.writeFileSync(path.join(shotsDir, name), Buffer.from(captured.data, "base64"));
    shotsWritten.push(name);
    return name;
  };

  await call("Runtime.enable");
  await call("Page.enable");
  await call("Network.enable");
  await call("Network.setCacheDisabled", { cacheDisabled: true }).catch(() => {});
  await call("Network.setBypassServiceWorker", { bypass: true }).catch(() => {});
  const version = await call("Browser.getVersion").catch(() => ({ product: "unknown" }));

  const close = async () => {
    if (closed) return;
    closed = true;
    try { ws.close(); } catch { /* ignore */ }
    try { proc.kill(); } catch { /* ignore */ }
    await pause(300);
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 6, retryDelay: 200 }); } catch { /* temp only */ }
  };

  return {
    call, evaluate, waitFor, viewport, navigate, setBlockedUrls, shot, close,
    errors, requests, shotsWritten, product: String(version.product || "unknown"),
    errorsSince: (n) => errors.slice(n),
    requestsSince: (n) => requests.slice(n),
  };
}

export function cleanText(value) {
  let text = String(value ?? "");
  const roots = [ROOT, os.homedir(), process.env.TEMP || "", process.env.TMP || ""].filter(Boolean);
  for (const r of roots) {
    const variants = new Set([r, r.replace(/\\/g, "/"), r.replace(/\//g, "\\")]);
    for (const v of variants) if (v && v.length > 2) text = text.split(v).join("<path>");
  }
  text = text.replace(/[A-Za-z]:\\Users\\[^\\\s"']+/gi, "<user>");
  text = text.replace(/\/Users\/[^/\s"']+/g, "/Users/<user>");
  text = text.replace(/AppData\\Local\\Temp[^\s"']*/gi, "<temp>");
  text = text.replace(/izuki-release-readiness-[A-Za-z0-9_-]+/g, "<temp-profile>");
  return text.slice(0, 4000);
}

export function assertSanitized(text) {
  const forbidden = [
    /[A-Za-z]:\\Users\\/i,
    /\/Users\/[A-Za-z0-9._-]+\//,
    /AppData\\Local\\Temp/i,
    /izuki-release-readiness-[a-z0-9]/i,
    /"hwnd"\s*:/i,
    /"pid"\s*:/i,
  ];
  for (const pattern of forbidden) {
    if (pattern.test(text)) throw new Error(`Refusing to publish unsanitized output (${pattern})`);
  }
}

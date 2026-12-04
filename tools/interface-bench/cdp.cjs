// Small dependency-free CDP harness for the interface benchmark.
// It uses a real Chromium/Edge process, not jsdom.

const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function browserCandidates() {
  return [
    process.env.IZUKI_TEST_BROWSER,
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "/usr/bin/microsoft-edge",
    "/usr/bin/google-chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ].filter(Boolean);
}

function findBrowser() {
  for (const candidate of browserCandidates()) if (fs.existsSync(candidate)) return candidate;
  throw new Error("No Chromium/Edge found. Set IZUKI_TEST_BROWSER to the browser executable.");
}

function ps(script) {
  return new Promise((resolve) => {
    const child = spawn("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", script], { windowsHide: true });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.on("error", () => resolve(""));
    child.on("close", () => resolve(out.trim()));
  });
}

function descendantsRss(rootPid, profile = "") {
  if (process.platform !== "win32") return Promise.resolve(null);
  // Working set, not private bytes. Find our browser by its unique profile
  // path instead of trusting only the launcher PID: the Edge launcher can
  // hand off to another process, and a reused PID would measure unrelated
  // applications. Then follow that process's children.
  const quoted = "'" + String(profile || "").replace(/'/g, "''") + "'";
  const script = `$root=${Number(rootPid)}; $needle=${quoted}; $all=@(Get-CimInstance Win32_Process | Select-Object ProcessId,ParentProcessId,WorkingSetSize,CommandLine); $seed=@($all | Where-Object { $_.CommandLine -and $needle -and $_.CommandLine.Contains($needle) } | ForEach-Object { $_.ProcessId }); if($seed.Count -eq 0){ $seed=@($root) }; $ids=@($seed); $more=$true; while($more){$more=$false; foreach($p in $all){ if($ids -contains $p.ParentProcessId -and -not ($ids -contains $p.ProcessId)){ $ids += $p.ProcessId; $more=$true } }}; $sum=0; foreach($p in $all){ if($ids -contains $p.ProcessId){ $sum += [int64]$p.WorkingSetSize } }; $sum`;
  return ps(script).then((value) => {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? n : null;
  });
}

class Cdp {
  constructor({ executable, headless = true, width = 1280, height = 900 } = {}) {
    this.executable = executable || findBrowser();
    this.headless = headless;
    this.width = width;
    this.height = height;
    this.profile = fs.mkdtempSync(path.join(os.tmpdir(), "izuki-interface-bench-"));
    this.browser = null;
    this.ws = null;
    this.seq = 0;
    this.pending = new Map();
    this.samples = [];
    this.sampling = null;
    this.peakRss = 0;
  }

  async start() {
    const args = [
      "--headless=new",
      "--disable-gpu",
      "--disable-background-networking",
      "--disable-component-update",
      "--disable-default-apps",
      "--disable-features=Translate,MediaRouter,OptimizationHints",
      "--no-first-run",
      "--no-default-browser-check",
      "--remote-debugging-port=0",
      `--user-data-dir=${this.profile}`,
      `--window-size=${this.width},${this.height}`,
      "about:blank",
    ];
    this.browser = spawn(this.executable, args, { windowsHide: true, stdio: "ignore" });
    const portFile = path.join(this.profile, "DevToolsActivePort");
    for (let i = 0; i < 240 && !fs.existsSync(portFile); i++) await sleep(250);
    if (!fs.existsSync(portFile)) throw new Error("The browser did not start within 60 seconds.");
    const devPort = fs.readFileSync(portFile, "utf8").split(/\r?\n/)[0].trim();
    const page = await (await fetch(`http://127.0.0.1:${devPort}/json/new?about:blank`, { method: "PUT" })).json();
    this.ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      this.ws.onopen = resolve;
      this.ws.onerror = reject;
    });
    this.ws.onmessage = (event) => {
      const message = JSON.parse(String(event.data));
      const waiter = this.pending.get(message.id);
      if (!waiter) return;
      this.pending.delete(message.id);
      clearTimeout(waiter.timer);
      if (message.error) waiter.reject(new Error(`${message.error.message} (${message.error.code})`));
      else waiter.resolve(message.result);
    };
    this.call = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = ++this.seq;
        const timer = setTimeout(() => {
          this.pending.delete(id);
          reject(new Error(`${method} timed out`));
        }, 20000);
        this.pending.set(id, { resolve, reject, timer });
        this.ws.send(JSON.stringify({ id, method, params }));
      });
    await this.call("Page.enable");
    await this.call("Runtime.enable");
    await this.call("DOM.enable");
    await this.call("Page.addScriptToEvaluateOnNewDocument", { source: this.pageController });
    this.startSampling();
    return this;
  }

  startSampling() {
    const pid = this.browser?.pid;
    if (!pid) return;
    this.sampling = setInterval(async () => {
      const rss = await descendantsRss(pid, this.profile).catch(() => null);
      if (rss) {
        this.peakRss = Math.max(this.peakRss, rss);
        this.samples.push({ at: Date.now(), rss });
      }
    }, 250);
    this.sampling.unref?.();
  }

  async loadController(source) {
    this.pageController = source;
    return this;
  }

  async navigate(url, timeoutMs = 15000) {
    await this.call("Page.navigate", { url });
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
      try {
        const ready = await this.evaluate("document.readyState === 'complete' && !!window.__izukiPage");
        if (ready) return;
      } catch {
        // The execution context is between documents; wait for the new one.
      }
      await sleep(100);
    }
    throw new Error(`Page did not become ready: ${url}`);
  }

  async evaluate(expression, awaitPromise = true) {
    const result = await this.call("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise,
      userGesture: true,
    });
    if (result.exceptionDetails) {
      const description = result.exceptionDetails.exception?.description || result.exceptionDetails.text;
      throw new Error(description || "Runtime.evaluate failed");
    }
    return result.result?.value;
  }

  async snapshot() {
    const raw = await this.evaluate("window.__izukiPage.snapshot()");
    const value = typeof raw === "string" ? JSON.parse(raw) : raw;
    return value;
  }

  async clickByLabel(label) {
    const snap = await this.snapshot();
    const number = itemNumber(snap.items, label);
    if (!number) return { number: null, answer: "not listed", snap };
    const answer = await this.evaluate(`window.__izukiPage.click(${number})`);
    return { number, answer, snap };
  }

  async typeByLabel(label, value, submit = false) {
    const snap = await this.snapshot();
    const number = itemNumber(snap.items, label);
    if (!number) return { number: null, answer: "not listed", snap };
    const answer = await this.evaluate(
      `window.__izukiPage.type(${number}, ${JSON.stringify(value)}, ${submit ? "true" : "false"})`,
    );
    return { number, answer, snap };
  }

  async mouse(type, x, y, extra = {}) {
    await this.call("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1, ...extra });
  }

  async drag(from, to) {
    await this.mouse("mousePressed", from.x, from.y, { buttons: 1 });
    const steps = 8;
    for (let i = 1; i <= steps; i++) {
      await this.mouse("mouseMoved", from.x + ((to.x - from.x) * i) / steps, from.y + ((to.y - from.y) * i) / steps, { buttons: 1 });
      await sleep(20);
    }
    await this.mouse("mouseReleased", to.x, to.y, { buttons: 0 });
  }

  async grantClipboard(origin) {
    await this.call("Browser.grantPermissions", {
      origin,
      permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"],
    });
  }

  async upload(selector, files) {
    const document = await this.call("DOM.getDocument", { depth: -1, pierce: true });
    const node = await this.call("DOM.querySelector", { nodeId: document.root.nodeId, selector });
    if (!node.nodeId) throw new Error(`No file input for ${selector}`);
    await this.call("DOM.setFileInputFiles", { nodeId: node.nodeId, files });
  }

  async version() {
    return this.call("Browser.getVersion");
  }

  async metrics() {
    await this.call("Performance.enable");
    const result = await this.call("Performance.getMetrics");
    return Object.fromEntries((result.metrics || []).map((metric) => [metric.name, metric.value]));
  }

  async close() {
    clearInterval(this.sampling);
    try {
      await this.call("Browser.close");
    } catch {
      // Browser.close commonly closes the socket before its reply.
    }
    try {
      this.ws?.close();
    } catch {}
    try {
      this.browser?.kill();
    } catch {}
    try {
      fs.rmSync(this.profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch {}
  }
}

function itemNumber(items, label) {
  const wanted = String(label).toLowerCase();
  const line = (items || []).find((item) => String(item).toLowerCase().includes(wanted));
  if (!line) return null;
  const match = String(line).match(/^(\d+)\./);
  return match ? Number(match[1]) : null;
}

module.exports = { Cdp, findBrowser, descendantsRss, itemNumber, sleep };

// Real-browser regression check for the ShowMeOnce recorder UX.
//
// Bundles the real src/components/ShowMeOnce.tsx and real store with esbuild,
// replacing only the watch_* IPC calls with a scriptable test shim. Serves the
// built app CSS (run `npm run build` first) and drives headless Chrome/Edge.
// All strings are synthetic. Usage:
//   npm run build
//   node tools/windows-qa/browser-check.mjs [--shots <dir>]
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { spawn } from "node:child_process";
import { build } from "esbuild";

const root = path.resolve(import.meta.dirname, "..", "..");
const here = import.meta.dirname;
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const shotsFlag = process.argv.indexOf("--shots");
const shotsDir = shotsFlag >= 0 ? path.resolve(process.argv[shotsFlag + 1]) : null;

function findBrowser() {
  const candidates = [
    process.env.IZUKI_TEST_BROWSER,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p));
}

const bundle = await build({
  entryPoints: [path.join(here, "ui-fixture.tsx")],
  bundle: true,
  write: false,
  format: "esm",
  platform: "browser",
  target: ["chrome120"],
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [
    {
      name: "watch-ipc-shim",
      setup(b) {
        const realIpc = path.join(root, "src/lib/ipc");
        b.onResolve({ filter: /^\.\.\/lib\/ipc$|^\.\/ipc$/ }, (args) => {
          if (path.resolve(args.resolveDir, args.path) === realIpc) {
            return { path: path.join(here, "ui-ipc-shim.ts") };
          }
          return null;
        });
      },
    },
  ],
});

const assetsDir = path.join(root, "dist/assets");
const indexHtml = fs.existsSync(path.join(root, "dist/index.html"))
  ? fs.readFileSync(path.join(root, "dist/index.html"), "utf8")
  : "";
// Only the config window's stylesheets: browserbar/overlay CSS has its own global button rules.
const cssHrefs = [...indexHtml.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+\.css)"/g)].map((m) => m[1]);
if (!cssHrefs.length) throw new Error("No stylesheet links in dist/index.html; run `npm run build` before this check.");

const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, "http://127.0.0.1").pathname;
  if (pathname === "/") {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(
      `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">` +
        cssHrefs.map((href) => `<link rel="stylesheet" href="${href}">`).join("") +
        `</head><body style="margin:0;background:#0f0e17;color:white"><div id="root"></div><script type="module" src="/bundle.js"></script></body></html>`
    );
    return;
  }
  if (pathname === "/bundle.js") {
    res.setHeader("Content-Type", "text/javascript; charset=utf-8");
    res.end(bundle.outputFiles[0].text);
    return;
  }
  if (pathname.startsWith("/assets/")) {
    const name = path.basename(pathname);
    const file = path.join(assetsDir, name);
    if (fs.existsSync(file)) {
      const ext = path.extname(name).toLowerCase();
      res.setHeader(
        "Content-Type",
        ext === ".css"
          ? "text/css"
          : ext === ".woff2"
            ? "font/woff2"
            : ext === ".png"
              ? "image/png"
              : ext === ".svg"
                ? "image/svg+xml"
                : "application/octet-stream"
      );
      res.end(fs.readFileSync(file));
      return;
    }
  }
  res.writeHead(404);
  res.end("not found");
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

let browser;
let ws;
let profile;
const pending = new Map();
let seq = 0;

const call = (method, params = {}, timeout = 30000) =>
  new Promise((resolve, reject) => {
    const id = ++seq;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(Error(`${method} timed out`));
    }, timeout);
    pending.set(id, (m) => {
      clearTimeout(timer);
      m.error ? reject(Error(m.error.message)) : resolve(m.result);
    });
    ws.send(JSON.stringify({ id, method, params }));
  });

const run = async (expression) => {
  const r = await call("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
const wait = async (expression, label = expression, tries = 120) => {
  for (let i = 0; i < tries; i++) {
    try {
      if (await run(`Boolean(${expression})`)) return;
    } catch {
      /* loading */
    }
    await pause(100);
  }
  throw Error(`Timed out waiting for ${label}`);
};
const size = (width, height) =>
  call("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
const shot = async (name) => {
  if (!shotsDir) return;
  fs.mkdirSync(shotsDir, { recursive: true });
  const data = (await call("Page.captureScreenshot", { format: "jpeg", quality: 82 })).data;
  fs.writeFileSync(path.join(shotsDir, name), Buffer.from(data, "base64"));
};
const norm = `(x) => x.replace(/\\s+/g, " ").trim()`;
const buttonExpr = (label) =>
  `([...document.querySelectorAll("button")].find((b) => b.textContent.replace(/\\s+/g, " ").trim() === ${JSON.stringify(label)}))`;
const clickButton = async (label) => {
  const ok = await run(`(() => { const b = ${buttonExpr(label)}; if (!b) return false; b.click(); return true; })()`);
  assert.equal(ok, true, `button "${label}" exists`);
  await pause(60);
};
const clickButtonContaining = async (text) => {
  const ok = await run(
    `(() => { const b = [...document.querySelectorAll("button")].find((x) => x.textContent.includes(${JSON.stringify(text)})); if (!b) return false; b.click(); return true; })()`
  );
  assert.equal(ok, true, `button containing "${text}" exists`);
  await pause(80);
};
const status = async (message) => {
  await run(
    `window.dispatchEvent(new CustomEvent("izuki-preview:izuki://status", { detail: { kind: "info", message: ${JSON.stringify(message)} } }))`
  );
  await pause(60);
};
const bodyText = () => run(`document.body.innerText.replace(/\\s+/g, " ").trim()`);
const textOf = (selector) =>
  run(`document.querySelector(${JSON.stringify(selector)})?.innerText?.replace(/\\s+/g, " ").trim() ?? ""`);
const buttonRect = (label) =>
  run(
    `(() => { const b = ${buttonExpr(label)}; if (!b) return null; const r = b.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, w: r.width, h: r.height, vw: innerWidth, vh: innerHeight }; })()`
  );
async function expectReachable(label, where) {
  const r = await buttonRect(label);
  assert.ok(r && r.w > 0 && r.h > 0, `"${label}" has a rendered box (${where})`);
  assert.ok(
    r.top >= -1 && r.bottom <= r.vh + 1 && r.left >= -1 && r.right <= r.vw + 1,
    `"${label}" must be reachable in ${where}, got ${JSON.stringify(r)}`
  );
}
const expectNoOverflow = async (where) => {
  const [sw, iw] = await run("[document.documentElement.scrollWidth, innerWidth]");
  assert.ok(sw <= iw + 1, `${where}: no horizontal overflow (${sw} > ${iw})`);
};
const reviewText = () => textOf('[role="group"][aria-label="Review recording"]');
const stepLines = () =>
  run(
    `[...document.querySelectorAll('[aria-label="Review recording"] ol li')].map((li) => li.innerText.replace(/\\s+/g, " ").trim())`
  );
const setTask = async (name) => {
  await run(
    `(() => { const el = document.querySelector('input[aria-label="Name this task"]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(el, ${JSON.stringify(name)}); el.dispatchEvent(new Event("input", { bubbles: true })); })()`
  );
  await pause(70);
};

const SEG1 = [
  "in qacalc.exe",
  'click the "4" button',
  'click the "+" button',
  'then the window says "QA Calculator (synthetic)"',
];
const SEG2 = [
  "in qacalc.exe",
  'click the "2" button',
  "in qanotes.exe",
  'type "SYNTHETIC QA TEXT - never personal data" into "Synthetic note"',
  'click the "Append synthetic line" button',
  "in qacalc.exe",
  'click the "=" button',
  'click the "Done" button',
  'then the window says "QA Calc result 6 (synthetic)"',
];
const CLEAN_STEPS = [
  "in qacalc.exe",
  'click the "4" button',
  'click the "+" button',
  'click the "2" button',
  'click the "=" button',
  'then the window says "QA Calc result 6 (synthetic)"',
];

try {
  const chrome = findBrowser();
  assert.ok(chrome, "Chrome or Edge is installed (set IZUKI_TEST_BROWSER if needed)");
  profile = fs.mkdtempSync(path.join(os.tmpdir(), "izuki-win-qa-ui-"));
  browser = spawn(
    chrome,
    [
      "--headless=new",
      "--disable-gpu",
      "--disable-extensions",
      "--disable-background-networking",
      "--no-first-run",
      "--no-default-browser-check",
      "--remote-debugging-port=0",
      "--user-data-dir=" + profile,
      "about:blank",
    ],
    { stdio: "ignore", windowsHide: true }
  );
  const portFile = path.join(profile, "DevToolsActivePort");
  for (let i = 0; i < 240 && !fs.existsSync(portFile); i++) await pause(100);
  assert.ok(fs.existsSync(portFile), "headless browser did not start");
  const port = fs.readFileSync(portFile, "utf8").split("\n")[0].trim();
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  ws.onmessage = (event) => {
    const m = JSON.parse(String(event.data));
    const done = pending.get(m.id);
    if (done) {
      pending.delete(m.id);
      done(m);
    }
  };
  await call("Runtime.enable");
  await call("Page.enable");
  await size(360, 480);
  await call("Page.navigate", { url: `http://127.0.0.1:${server.address().port}/` }, 30000);
  await wait("window.__watchUiBind === true && document.querySelector('#apps-show-me')", "fixture mount");
  await pause(150);

  // ---- compact watching: clear scope, Pause/Done/Discard reachable ----
  await clickButton("Watch me");
  await wait("document.body.innerText.includes('Recording')", "watching stage");
  assert.match(await textOf("[data-watch-scope]"), /all apps until you pick one/);
  for (const label of ["Pause", "Done", "Discard"]) await expectReachable(label, "watching at 360x480");
  await expectNoOverflow("watching at 360x480");
  await status('Watching: in qacalc.exe');
  await status('Watching: click the "4" button');
  await status("Watching: in qanotes.exe");
  await wait("document.querySelector('[data-watch-scope]')?.textContent.includes('qanotes.exe')", "live scope apps");
  const liveScope = await textOf("[data-watch-scope]");
  assert.match(liveScope, /qacalc\.exe/, "live scope keeps the first app");
  assert.match(liveScope, /qanotes\.exe/, "live scope adds another app");
  assert.match(liveScope, /pick one app when you stop/, "more than one app is called out");
  assert.match(await textOf("[data-watch-last]"), /Last recorded: in qanotes\.exe/, "last recorded step follows the latest status event");
  assert.ok((await textOf('[data-testid="global-status"]')).length > 0, "store has the Watching status");
  await size(420, 620);
  await shot("watching-420x620.jpg");
  await size(360, 480);

  // ---- Pause clears stale Watching status and keeps controls reachable ----
  await run(
    `window.__watchUi.stops.push(${JSON.stringify(SEG1)}); window.__watchUi.stopError = "";`
  );
  await clickButton("Pause");
  await wait("[...document.querySelectorAll('button')].some((b) => b.textContent.includes('Resume'))", "paused stage");
  assert.equal(await textOf('[data-testid="global-status"]'), "", "Pause clears the stale Watching status");
  for (const label of ["Resume", "Done", "Discard"]) await expectReachable(label, "paused at 360x480");
  assert.equal(
    await run(`document.querySelector('[data-watch-scope]').textContent.includes('qacalc.exe')`),
    true,
    "paused scope shows the kept segment app"
  );
  await expectNoOverflow("paused at 360x480");

  // ---- Resume and Done land on a mixed recording; Done clears stale status ----
  await clickButton("Resume");
  await wait("[...document.querySelectorAll('button')].some((b) => b.textContent.includes('Pause'))", "resumed watching");
  await status("Watching: in qanotes.exe");
  await run(`window.__watchUi.stops.push(${JSON.stringify(SEG2)});`);
  await clickButton("Done");
  await wait("document.querySelector('[role=\"group\"][aria-label=\"Review recording\"]')", "review stage");
  assert.equal(await textOf('[data-testid="global-status"]'), "", "Done clears the stale Watching status");

  // ---- pinned app, scope, hints, separate checked outcome ----
  let review = await reviewText();
  assert.match(review, /Pin the app to keep/);
  assert.equal(
    await run(
      `(() => { const b = document.querySelector('[aria-label="Pinned app"] button[aria-pressed="true"]'); return b ? b.textContent.replace(/\\s+/g, " ").trim() : ""; })()`
    ),
    "qacalc.exe 5",
    "default pin is the app with the most steps"
  );
  assert.match(review, /qanotes\.exe/, "the other app is offered as a choice");
  assert.match(review, /Only steps from qacalc\.exe are saved\. 2 steps from other apps will be left out\./);
  let lines = await stepLines();
  assert.equal(lines.length, 5, "five Calculator steps are shown before removing the Done click");
  assert.ok(lines[0].includes('click the "4" button'));
  assert.ok(lines[4].includes('click the "Done" button'));
  assert.ok(lines[4].includes("looks like the Done button in Izuki"), "the recorder Done click is flagged");
  assert.ok(!review.includes("SYNTHETIC QA TEXT"), "other-app synthetic typing is not in the pinned review");
  assert.ok(!lines.some((l) => l.includes("then the window says")), "the check is not a numbered step");
  const checkText = await textOf('[role="group"][aria-label="Checked outcome"]');
  assert.match(checkText, /Checked outcome/);
  assert.match(checkText, /QA Calc result 6 \(synthetic\)/);
  assert.match(checkText, /not a click or typing step/);
  assert.equal(await run(`document.querySelector('[role="group"][aria-label="No checked outcome"]') === null`), true);
  assert.match(review, /5 steps \+ 1 checked outcome/);
  assert.equal(
    await run(`document.querySelector('input[aria-label="Name this task"]').disabled`),
    false,
    "task field is usable"
  );

  // ---- compact review: Save and Discard stay reachable ----
  for (const label of ["Save", "Discard"]) await expectReachable(label, "review at 360x480");
  await expectNoOverflow("review at 360x480");
  await shot("review-360x480.jpg");
  // Scroll while reading: the sticky action bar must keep Save and Discard reachable.
  const scrolled = await run(`(() => { const p = document.querySelector('[data-testid="scroll-panel"]'); p.scrollTop = 160; return p.scrollTop; })()`);
  assert.ok(scrolled > 0, "the fixture panel scrolls while reviewing a long list");
  await pause(80);
  for (const label of ["Save", "Discard"]) await expectReachable(label, "scrolled review at 360x480");
  await shot("review-360x480-scrolled.jpg");
  await run(`(() => { document.querySelector('[data-testid="scroll-panel"]').scrollTop = 0; })()`);

  await size(760, 600);
  await pause(100);
  for (const label of ["Save", "Discard"]) await expectReachable(label, "review at 760x600");
  await expectNoOverflow("review at 760x600");
  await shot("review-760x600.jpg");
  await size(360, 480);

  // ---- switching the pinned app filters steps and keeps the check ----
  await clickButtonContaining("qanotes.exe");
  await wait("document.querySelectorAll('[aria-label=\"Review recording\"] ol li').length === 2", "notes pin");
  review = await reviewText();
  lines = await stepLines();
  assert.ok(lines.some((l) => l.includes('type "SYNTHETIC QA TEXT - never personal data" into "Synthetic note"')));
  assert.ok(lines.some((l) => l.includes('click the "Append synthetic line" button')));
  assert.ok(!lines.some((l) => l.includes('click the "4" button')), "Calculator steps leave when pinned to Notes");
  assert.match(review, /Left out: 5 steps recorded in other apps\./);
  assert.ok((await textOf('[role="group"][aria-label="Checked outcome"]')).includes("QA Calc result 6 (synthetic)"));
  assert.match(review, /2 steps \+ 1 checked outcome/);
  await clickButtonContaining("qacalc.exe");
  await wait("document.querySelectorAll('[aria-label=\"Review recording\"] ol li').length === 5", "calc pin restored");

  // ---- remove the flagged Done click; check toggle makes checked vs one-off distinct ----
  await run(`document.querySelector('button[aria-label="Remove step 5"]').click()`);
  await wait("document.querySelectorAll('[aria-label=\"Review recording\"] ol li').length === 4", "Done step removed");
  review = await reviewText();
  assert.ok(!review.includes("looks like the Done button"), "hint goes with the removed step");
  assert.match(review, /4 steps \+ 1 checked outcome/);
  await run(`document.querySelector('[role="group"][aria-label="Checked outcome"] input[type="checkbox"]').click()`);
  await wait("document.body.innerText.includes('4 steps · no checked outcome')", "check kept off");
  assert.match(await textOf('[role="group"][aria-label="Checked outcome"]'), /cannot count as verified/);
  await run(`document.querySelector('[role="group"][aria-label="Checked outcome"] input[type="checkbox"]').click()`);
  await wait("document.body.innerText.includes('4 steps + 1 checked outcome')", "check kept on");

  // ---- save sends one pinned list with the check separate from steps ----
  await setTask("make synthetic total six");
  await expectReachable("Save", "named review at 360x480");
  await clickButton("Save");
  await wait("document.body.innerText.includes('Saved “make synthetic total six”')", "saved message");
  const savedText = await bodyText();
  assert.match(savedText, /Saved “make synthetic total six”: 4 steps and 1 checked outcome\./);
  const savedCalls = await run("window.__watchUi.saved");
  assert.equal(savedCalls.length, 1);
  assert.deepEqual(savedCalls[0], { task: "make synthetic total six", appName: "qacalc.exe", steps: CLEAN_STEPS });

  // ---- a checkless recording is saved as steps only and says so ----
  await run(
    `window.__watchUi.stops.push(["in qacalc.exe", "click the \\"4\\" button"]);`
  );
  await clickButton("Watch me");
  await wait("document.body.innerText.includes('Recording')", "second watching stage");
  await clickButton("Done");
  await wait("document.querySelector('[role=\"group\"][aria-label=\"Review recording\"]')", "checkless review");
  const noCheck = await textOf('[role="group"][aria-label="No checked outcome"]');
  assert.match(noCheck, /No checked outcome/);
  assert.match(noCheck, /never counts as verified/);
  assert.equal(await run(`document.querySelector('[role="group"][aria-label="Checked outcome"]') === null`), true);
  assert.match(await reviewText(), /1 step · no checked outcome/);
  await setTask("synthetic one-off");
  await clickButton("Save");
  await wait("document.body.innerText.includes('Saved “synthetic one-off”')", "checkless saved");
  assert.match(await bodyText(), /Saved “synthetic one-off”: 1 step, no checked outcome\./);
  const savedAfterNoCheck = await run("window.__watchUi.saved");
  assert.deepEqual(savedAfterNoCheck[1], {
    task: "synthetic one-off",
    appName: "qacalc.exe",
    steps: ["in qacalc.exe", 'click the "4" button'],
  });

  // ---- Discard while watching stops capture and clears stale status ----
  const stopsBefore = await run("window.__watchUi.stopCalls");
  await clickButton("Watch me");
  await wait("document.body.innerText.includes('Recording')", "third watching stage");
  await status("Watching: in qacalc.exe");
  assert.ok((await textOf('[data-testid="global-status"]')).includes("Watching: in qacalc.exe"));
  await clickButton("Discard");
  await wait("!document.body.innerText.includes('Recording') && !!([...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Watch me'))", "discarded to idle");
  assert.equal(await textOf('[data-testid="global-status"]'), "", "Discard clears the stale Watching status");
  assert.equal(await run("window.__watchUi.stopCalls"), stopsBefore + 1, "Discard stops the backend recording");

  // ---- no steps: clear empty state, nothing saved ----
  await run("window.__watchUi.stops.push([]);");
  await clickButton("Watch me");
  await wait("document.body.innerText.includes('Recording')", "empty watching stage");
  await clickButton("Done");
  await wait("document.body.innerText.includes('No steps were recorded')", "empty review");
  assert.equal(await run(`document.querySelector('button.izk-btn-primary')?.disabled`), true, "Save is disabled with no steps");
  await clickButton("Discard");
  await wait("!!([...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Watch me'))", "idle after empty discard");

  console.log(
    "ShowMeOnce browser check passed: compact watching/paused/review controls reachable, scope shown, stale Watching status cleared on Pause/Done/Discard, mixed recording pinned to qacalc.exe, Done click flagged and removed, checked outcome separate from steps, Save payload clean, checkless save distinct."
  );
} finally {
  try {
    ws?.close();
  } catch {
    /* ignore */
  }
  try {
    if (browser && browser.pid) {
      if (process.platform === "win32") spawn("taskkill", ["/PID", String(browser.pid), "/T", "/F"], { stdio: "ignore" });
      else browser.kill();
    }
  } catch {
    /* ignore */
  }
  server.close();
  for (const dir of [profile]) {
    if (!dir) continue;
    try {
      await pause(200);
      fs.rmSync(dir, { recursive: true, force: true });
    } catch {
      /* temp profile cleanup is best effort */
    }
  }
}

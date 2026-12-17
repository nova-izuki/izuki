#!/usr/bin/env node
// Release-readiness checks for Android (web layer), Meta Quest (browser
// preview + repo/store record), izukinova.ai and the in-app browser page layer.
//
// Default: fast, local, offline checks (headless Chromium + local server).
// --live : also fetch izukinova.ai, the latest GitHub release and its assets,
//          and run the live page in the browser. Read-only; never deploys.
// --full : also run the existing heavy suites (test:phone, browser-check.cjs).
// --out / --md / --shots: write sanitized evidence for the docs/ report.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { ROOT, pause, findBrowser, startTestServer, launchBrowser, cleanText, assertSanitized } from "./harness.mjs";

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(name);
const option = (name, fallback = "") => {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};
if (flag("--help") || flag("-h")) {
  console.log(`Usage: node tools/release-readiness/run.mjs [--live] [--full] [--out FILE] [--md FILE] [--shots DIR]
Local and synthetic by default. --live reads izukinova.ai + GitHub release metadata (no writes/deploys).
--full adds npm run test:phone and tools/browser-check.cjs (build first with npm run build).`);
  process.exit(0);
}
const FULL = flag("--full");
const LIVE = flag("--live");
const SHOTS = option("--shots") ? path.resolve(process.cwd(), option("--shots")) : "";
const OUT = option("--out") ? path.resolve(process.cwd(), option("--out")) : "";
const MD = option("--md") ? path.resolve(process.cwd(), option("--md")) : "";

const LOCAL_APP = "http://127.0.0.1";
const ANDROID = "android-web-layer (mobile Chromium; NOT emulator / NOT physical device)";

function gitInfo() {
  const read = (args) => {
    const r = spawnSync("git", args, { cwd: ROOT, encoding: "utf8", windowsHide: true });
    return r.status === 0 ? String(r.stdout || "").trim() : "";
  };
  return { branch: read(["rev-parse", "--abbrev-ref", "HEAD"]) || "unknown", commit: read(["rev-parse", "HEAD"]) || "unknown" };
}

function probeEnvironment() {
  const env = {
    node: process.version,
    platform: process.platform,
    android: { sdkPresent: false, avdPresent: false, emulatorPresent: false, javaPresent: false },
    adb: { found: false, physicalDevices: 0, emulatorDevices: 0, questDevices: 0 },
    quest: { headsetConnected: false },
    labels: {},
  };
  const adb = spawnSync("adb", ["devices", "-l"], { encoding: "utf8", timeout: 10000, windowsHide: true });
  if (adb.status === 0) {
    env.adb.found = true;
    const lines = String(adb.stdout || "").split(/\r?\n/).slice(1).map((s) => s.trim()).filter(Boolean);
    for (const line of lines) {
      if (/^emulator-/.test(line)) env.adb.emulatorDevices++;
      else env.adb.physicalDevices++;
      if (/\bquest\b/i.test(line)) env.adb.questDevices++;
    }
  }
  const home = os.homedir();
  const sdkRoots = [process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT, path.join(home, "AppData", "Local", "Android", "Sdk")].filter(Boolean);
  env.android.sdkPresent = sdkRoots.some((p) => { try { return fs.existsSync(p) && fs.statSync(p).isDirectory(); } catch { return false; } });
  env.android.avdPresent = (() => { try { return fs.existsSync(path.join(home, ".android", "avd")); } catch { return false; } })();
  env.android.emulatorPresent = sdkRoots.some((p) => fs.existsSync(path.join(p, "emulator", process.platform === "win32" ? "emulator.exe" : "emulator")));
  const java = spawnSync("java", ["-version"], { encoding: "utf8", timeout: 10000, windowsHide: true });
  env.android.javaPresent = java.status === 0;
  env.quest.headsetConnected = env.adb.questDevices > 0;
  const emulatorAvailable = env.android.sdkPresent && env.android.avdPresent && env.android.emulatorPresent;
  env.labels = {
    androidEmulator: emulatorAvailable ? "emulator tooling present; not started by this check" : "none available (no Android SDK/AVD/emulator on this machine)",
    androidPhysical: env.adb.found
      ? (env.adb.physicalDevices ? `${env.adb.physicalDevices} physical device(s) seen by adb (not used by these checks)` : "none connected (`adb devices -l` shows no devices)")
      : "not checked (adb not found on PATH)",
    questHeadset: env.quest.headsetConnected ? `${env.adb.questDevices} Quest device(s) connected` : "none connected (no headset in adb; not tested on headset)",
    inAppBrowser: "page automation layer in headless Chromium; NOT the packaged Tauri/WebView2 window",
  };
  return env;
}

function cleanDeep(value) {
  if (typeof value === "string") return cleanText(value);
  if (Array.isArray(value)) return value.map(cleanDeep);
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = cleanDeep(v);
    return out;
  }
  return value;
}

const report = {
  generatedAt: new Date().toISOString(),
  syntheticOnly: true,
  git: gitInfo(),
  flags: { live: LIVE, full: FULL },
  environment: probeEnvironment(),
  existingChecks: [],
  browserChecks: [],
  live: { ran: false },
  fatals: [],
  screenshots: [],
};

function runExisting(name, command, args, timeout = 300000, envExtra = {}) {
  const started = Date.now();
  const useShell = process.platform === "win32" && command === "npm";
  const r = spawnSync(command, args, {
    cwd: ROOT, encoding: "utf8", timeout, windowsHide: true, shell: useShell,
    env: { ...process.env, ...envExtra },
  });
  const ok = r.status === 0 && !r.error;
  const combined = cleanText(`${r.stdout || ""}${r.stderr ? "\n" + r.stderr : ""}`);
  const lines = combined.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const summary = lines.slice(-4).map((s) => (s.length > 240 ? s.slice(0, 240) + "…" : s));
  const item = {
    name, ok, ms: Date.now() - started, exitCode: r.status,
    summary,
    ...(r.error ? { error: cleanText(r.error.message) } : {}),
  };
  report.existingChecks.push(item);
  console.log(`${ok ? "PASS" : "FAIL"} existing:${name} (${item.ms} ms)${ok ? "" : " — " + (item.error || summary[summary.length - 1] || "failed")}`);
  return item;
}

async function check(name, fn) {
  const started = Date.now();
  try {
    const details = await fn();
    report.browserChecks.push({ name, ok: true, ms: Date.now() - started, details: cleanDeep(details) });
    console.log(`PASS ${name} (${Date.now() - started} ms)`);
    return true;
  } catch (error) {
    const message = cleanText(error && error.message ? error.message : error);
    report.browserChecks.push({ name, ok: false, ms: Date.now() - started, error: message });
    console.error(`FAIL ${name}: ${message}`);
    return false;
  }
}

function assertLocalRequests(browser, mark, origin, allowedPrefixes = []) {
  const external = browser.requestsSince(mark).filter((r) => {
    if (r.url.startsWith(origin + "/")) return false;
    if (allowedPrefixes.some((prefix) => r.url.startsWith(prefix))) return false;
    if (r.url.startsWith("data:") || r.url.startsWith("blob:") || r.url === "about:blank") return false;
    if (r.url.startsWith("http://127.0.0.1:")) return false;
    return true;
  });
  assert.equal(external.length, 0, `unexpected external requests in a local scenario: ${external.slice(0, 4).map((r) => cleanText(r.url)).join(", ")}`);
}

function assertNoNewErrors(browser, mark) {
  const fresh = browser.errorsSince(mark);
  assert.equal(fresh.length, 0, `page JavaScript exceptions: ${fresh.slice(0, 3).join(" | ")}`);
}

async function fetchLocal(origin, route) {
  const res = await fetch(origin + route);
  return { status: res.status, text: await res.text() };
}

async function checkLocalWebsite({ origin, browser }) {
  return check("web: izukinova.ai local mobile layout, demo labels, download links", async () => {
    const errMark = browser.errors.length;
    const reqMark = browser.requests.length;
    const expectedSetup = "https://github.com/nova-izuki/izuki/releases/latest/download/Izuki-Setup.exe";
    const expectedApk = "https://github.com/nova-izuki/izuki/releases/latest/download/Izuki-Companion-Android-preview.apk";
    const expectedIpa = "https://github.com/nova-izuki/izuki/releases/latest/download/Izuki-Companion-iPhone-sideload.ipa";
    const expectedRelease = "https://github.com/nova-izuki/izuki/releases/latest";

    await browser.viewport(390, 844, true);
    await browser.navigate(origin + "/docs/", `document.readyState === "complete" && !!document.getElementById("features") && !!document.querySelector("header a.dl")`);
    await pause(1200);

    const layout = [];
    for (const [width, height, mobile] of [[320, 720, true], [360, 740, true], [390, 844, true], [768, 1024, false], [1024, 768, false]]) {
      await browser.viewport(width, height, mobile);
      await pause(300);
      const m = await browser.evaluate(`(() => {
        const hero = document.querySelector('#download a.dl') || document.querySelector('header a.dl');
        const r = hero ? hero.getBoundingClientRect() : null;
        const btn = document.getElementById('menu-btn');
        const b = btn ? btn.getBoundingClientRect() : null;
        return {
          innerWidth: window.innerWidth, scrollWidth: document.documentElement.scrollWidth,
          hero: r ? { left: r.left, right: r.right, width: r.width, height: r.height } : null,
          menuBtn: b ? { left: b.left, right: b.right, width: b.width, height: b.height, display: getComputedStyle(btn).display } : null
        };
      })()`);
      assert.ok(m.scrollWidth <= width + 1, `horizontal overflow at ${width}x${height}: ${m.scrollWidth}px > ${width + 1}px`);
      assert.ok(m.hero && m.hero.width > 0 && m.hero.height > 0 && m.hero.left >= -1 && m.hero.right <= width + 1, `download CTA clipped at ${width}x${height}`);
      if (width <= 900) assert.ok(m.menuBtn && m.menuBtn.width > 0 && m.menuBtn.display !== "none" && m.menuBtn.right <= width + 1, `mobile/tablet menu button not visible at ${width}`);
      else assert.ok(m.menuBtn && m.menuBtn.display === "none", "menu button should be hidden at desktop width");
      layout.push({ viewport: `${width}x${height}`, scrollWidth: m.scrollWidth, heroRight: Math.round(m.hero.right), menuButtonVisible: m.menuBtn?.display !== "none" });
    }

    await browser.viewport(390, 844, true);
    await browser.evaluate("window.scrollTo(0, 0); true");
    await pause(200);
    const menu = await browser.evaluate(`(() => {
      const btn = document.getElementById('menu-btn'), sheet = document.getElementById('menu-sheet');
      const before = { hidden: sheet.hidden, expanded: btn.getAttribute('aria-expanded') };
      btn.click();
      const opened = { hidden: sheet.hidden, expanded: btn.getAttribute('aria-expanded'), links: [...sheet.querySelectorAll('a')].map(a => a.textContent.replace(/\\s+/g,' ').trim()).filter(Boolean), right: sheet.getBoundingClientRect().right };
      btn.click();
      const closed = { hidden: sheet.hidden, expanded: btn.getAttribute('aria-expanded') };
      return { before, opened, closed, width: innerWidth };
    })()`);
    assert.equal(menu.before.hidden, true, "mobile menu starts closed");
    assert.equal(menu.opened.hidden, false, "mobile menu opens");
    assert.equal(menu.opened.expanded, "true", "mobile menu sets aria-expanded");
    assert.ok(menu.opened.links.length >= 4, "mobile menu has navigation links");
    assert.ok(menu.opened.right <= menu.width + 1, "mobile menu fits the viewport");
    assert.equal(menu.closed.hidden, true, "mobile menu closes");
    assert.equal(menu.closed.expanded, "false", "mobile menu resets aria-expanded");

    const demo = await browser.evaluate(`(() => {
      const text = (sel) => { const e = document.querySelector(sel); return e ? (e.innerText || '').replace(/\\s+/g, ' ').trim() : ''; };
      const screen = document.getElementById('screen');
      return {
        tryText: text('#try'),
        demoScreenLabel: screen ? screen.getAttribute('aria-label') || '' : '',
        demoText: text('#demo'),
        wakeText: text('#wake-demo'),
        wakeNote: text('#wake-demo-note'),
        wakeGroupLabel: document.querySelector('#wake-demo .wake-demo-actions')?.getAttribute('aria-label') || '',
        previewIframes: document.querySelectorAll('#try iframe, #demo iframe, #wake-demo iframe').length,
      };
    })()`);
    assert.match(demo.tryText, /Interactive preview/i, "#try must visibly say Interactive preview");
    assert.match(demo.tryText, /Voice preview/i, "#try must visibly say Voice preview");
    assert.match(demo.tryText, /Canned answers\. Nothing is sent\./i, "#try must say canned answers are not sent");
    assert.match(demo.demoScreenLabel, /animated example/i, "#screen must be labeled as an animated example");
    assert.match(demo.demoText, /See it work/i, "#demo must keep its See it work heading");
    assert.match(demo.demoText, /Not a chat window/i, "#demo must say it is not a live chat window");
    assert.equal(demo.previewIframes, 0, "demo previews must not embed external pages");
    assert.match(demo.wakeText, /Tap a preview/i, "#wake-demo must invite a preview tap");
    assert.match(demo.wakeGroupLabel, /Phone wake preview/i, "#wake-demo group must be labeled Phone wake preview");
    assert.match(demo.wakeNote, /A preview only/i, "#wake-demo note must say A preview only");
    assert.match(demo.wakeText, /Nothing is tapped, typed or sent from a locked phone/i, "#wake-demo must state lock-screen limits");

    const links = await browser.evaluate(`(() => {
      const text = (e) => (e.innerText || e.textContent || '').replace(/\\s+/g, ' ').trim();
      const anchors = [...document.querySelectorAll('a[href]')].map(a => ({ href: a.href, text: text(a), cls: typeof a.className === 'string' ? a.className : '' }));
      const rel = anchors.filter(a => /releases\\.github|github\\.com\\/nova-izuki\\/izuki\\/releases|\\/docs\\/app\\//.test(a.href));
      return {
        releaseLinks: (() => { const m = new Map(); for (const a of rel) { if (!m.has(a.href)) m.set(a.href, { href: a.href, texts: [] }); if (a.text && !m.get(a.href).texts.includes(a.text)) m.get(a.href).texts.push(a.text); } return [...m.values()]; })(),
        dlHrefs: anchors.filter(a => a.cls.split(/\\s+/).includes('dl')).map(a => a.href),
      };
    })()`);
    const findLink = (href) => links.releaseLinks.find((l) => l.href === href);
    assert.ok(findLink(expectedSetup), "homepage links to Izuki-Setup.exe");
    assert.ok(findLink(expectedSetup).texts.some((t) => /Download for Windows/i.test(t)), "Windows download label");
    assert.ok(links.dlHrefs.length >= 1 && links.dlHrefs.every((h) => h === expectedSetup), "every a.dl points at the Windows release asset");
    assert.ok(findLink(expectedApk), "homepage links to the Android preview APK");
    assert.ok(findLink(expectedApk).texts.some((t) => /Android preview/i.test(t)), "Android link visibly labeled preview");
    assert.ok(findLink(expectedIpa), "homepage links to the iPhone test IPA");
    assert.ok(findLink(expectedIpa).texts.some((t) => /iPhone test/i.test(t)), "iPhone link visibly labeled test");
    assert.ok(findLink(expectedRelease), "homepage links to the latest release page");
    const headerAppLink = links.releaseLinks.find((l) => l.href === origin + "/docs/app/");
    assert.ok(headerAppLink, "homepage links to the browser app at app/");
    assert.equal((await fetchLocal(origin, "/docs/app/")).status, 200, "local app link resolves");

    const help = await browser.navigate(origin + "/docs/help/", `document.readyState === "complete"`).then(async () => {
      return browser.evaluate(`(() => {
        const anchors = [...document.querySelectorAll('a[href]')].map(a => a.href);
        return { setup: anchors.some(h => h.endsWith('/Izuki-Setup.exe')), release: anchors.some(h => /github\\.com\\/nova-izuki\\/izuki\\/releases\\/latest/.test(h)) };
      })()`);
    });
    assert.ok(help.setup, "help page links to the Windows installer");
    assert.ok(help.release, "help page links to the latest release page");

    await browser.viewport(390, 844, true);
    await browser.navigate(origin + "/docs/", `document.readyState === "complete" && !!document.getElementById("features")`);
    await pause(1500);
    await browser.evaluate(`(() => { const root = document.documentElement; root.style.scrollBehavior = 'auto'; window.scrollTo(0, 0); return true; })()`);
    await pause(700);
    await browser.shot("site-mobile-hero-390x844.jpg");
    for (const [id, file] of [["try", "site-demo-labels-390x844.jpg"], ["wake-demo", "site-wake-preview-390x844.jpg"]]) {
      await browser.evaluate(`(() => { const el = document.getElementById(${JSON.stringify(id)}); if (!el) return false; window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 96); return true; })()`);
      await pause(1100);
      await browser.shot(file);
    }

    assertNoNewErrors(browser, errMark);
    assertLocalRequests(browser, reqMark, origin, ["https://api.github.com/repos/nova-izuki/izuki/releases"]);
    const blockedGithubMetadata = browser.requestsSince(reqMark).filter((r) => r.url.startsWith("https://api.github.com/repos/nova-izuki/izuki/releases")).map((r) => r.url);
    return {
      layout,
      offlineMode: { blockedGithubReleaseMetadataRequests: blockedGithubMetadata.length, urls: [...new Set(blockedGithubMetadata)] },
      mobileMenu: { opens: true, closes: true, linkCount: menu.opened.links.length, links: menu.opened.links.slice(0, 6) },
      demoLabels: {
        try: "Interactive preview / Voice preview / Canned answers. Nothing is sent.",
        animatedDemo: demo.demoScreenLabel,
        animatedDemoVisibleHeading: "See it work",
        wakeGroup: demo.wakeGroupLabel,
        wakeNote: demo.wakeNote,
        iframes: demo.previewIframes,
      },
      downloadLinks: links.releaseLinks.map((l) => ({ href: l.href, text: l.texts.join(" / ") })),
      helpPage: help,
      localAppLinkStatus: 200,
    };
  });
}

async function checkAndroidOnboarding({ origin, browser }) {
  return check("android web layer: onboarding, settings, screen-reading consent and pairing link", async () => {
    const errMark = browser.errors.length;
    const reqMark = browser.requests.length;
    await browser.call("Storage.clearDataForOrigin", { origin, storageTypes: "all" }).catch(() => {});
    await browser.viewport(390, 844, true);
    await browser.navigate(origin + "/docs/app/", `document.readyState === "complete" && !!document.querySelector(".welcome .fh-title")`);
    await pause(900);

    const home = await browser.evaluate(`(() => {
      const t = (sel) => { const e = document.querySelector(sel); return e ? (e.innerText || '').replace(/\\s+/g, ' ').trim() : ''; };
      const key = document.querySelector(".welcome .fh-key");
      return {
        title: t(".welcome .fh-title"),
        command: t(".welcome .fh-command"),
        keyText: key ? key.innerText.replace(/\\s+/g, ' ').trim() : "",
        keyHref: key ? key.href : "",
        starterNote: t(".welcome .starter-note"),
        setupGetHref: document.getElementById("setup-get")?.href || "",
        setupKeyType: document.getElementById("setup-key")?.getAttribute("type") || "",
        altBrain: [...document.querySelectorAll(".welcome .linkish")].some(b => /Use a different free AI instead/i.test(b.textContent)),
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
        width: innerWidth, scrollWidth: document.documentElement.scrollWidth
      };
    })()`);
    assert.match(home.title, /What should we do\?/i, "welcome heading");
    assert.match(home.keyText, /Get my free key/i, "free key link text");
    assert.match(home.keyText, /Free · about a minute/i, "free key link explains the step");
    assert.equal(home.keyHref, "https://aistudio.google.com/apikey", "free key link goes to Google AI Studio");
    assert.match(home.starterNote, /Free to use, no key needed/i, "free starter brain note");
    assert.match(home.setupGetHref, /aistudio\.google\.com\/apikey/, "setup card key link");
    assert.equal(home.setupKeyType, "password", "AI key field must be a password field");
    assert.equal(home.altBrain, true, "alternative free AI option present");
    assert.equal(home.overflow, false, `onboarding horizontal overflow: ${home.scrollWidth}px > ${home.width}px`);

    await browser.shot("android-onboarding-390x844.jpg");

    await browser.evaluate(`document.getElementById("open-settings").click(); true`);
    await browser.waitFor(`(() => { const s = document.getElementById("sheet"); const b = document.getElementById("close-settings"); return s && !s.hidden && !!b && b.getBoundingClientRect().width > 0; })()`);
    await pause(400);

    const settingsHeading = await browser.evaluate(`document.getElementById("sheet-title").textContent.trim()`);
    assert.equal(settingsHeading, "Settings");

    // Settings rows start folded. Open "What Izuki can see" through its heading.
    const screenFold = await browser.evaluate(`(() => {
      const sec = document.getElementById("screen-source-panel");
      const head = sec ? sec.querySelector("h3.fold-head") : null;
      if (!head) return { hasSection: false };
      const wasOpen = head.getAttribute("aria-expanded") === "true";
      if (!wasOpen) head.click();
      return { hasSection: true, wasOpen, heading: head.textContent.replace(/\\s+/g, ' ').trim() };
    })()`);
    assert.equal(screenFold.hasSection, true, "What Izuki can see section exists");
    await browser.waitFor(`document.getElementById("screen-source-panel").classList.contains("open")`);
    await pause(200);

    const consent = await browser.evaluate(`(() => {
      const sec = document.getElementById("screen-source-panel");
      const allow = document.getElementById("screen-allow"), pictures = document.getElementById("screen-pictures");
      const more = [...sec.querySelectorAll(".note-more")];
      const beforeNotes = {
        allow: (sec.querySelector("#screen-allow-row + p.note")?.innerText || '').replace(/\\s+/g, ' ').trim(),
        pictures: (sec.querySelector("#screen-pictures + p.note")?.innerText || '').replace(/\\s+/g, ' ').trim(),
        moreButtons: more.length,
      };
      for (const b of more) if (b.getAttribute("aria-expanded") === "false") b.click();
      const allowRow = document.getElementById("screen-allow-row");
      const allowRect = allowRow ? allowRow.getBoundingClientRect() : null;
      return {
        allowRowText: allowRow ? allowRow.innerText.replace(/\\s+/g, ' ').trim() : "",
        allowVisible: !!allowRect && allowRect.width > 0 && allowRect.height > 0,
        allowChecked: allow ? allow.checked : null,
        picturesChecked: pictures ? pictures.checked : null,
        screenCopy: sec.innerText.replace(/\\s+/g, ' ').trim(),
        noteButtonsExpanded: more.filter(b => b.getAttribute("aria-expanded") === "true").length,
        beforeNotes,
      };
    })()`);
    const settings = {
      heading: settingsHeading,
      allowRowText: consent.allowRowText,
      allowChecked: consent.allowChecked,
      picturesChecked: consent.picturesChecked,
      screenCopy: consent.screenCopy,
      screenLinks: [],
    };
    assert.equal(consent.allowVisible, true, "screen-reading consent row is visible once its Settings row is open");
    assert.match(settings.allowRowText, /Allow Izuki to read this phone's screen/i, "explicit screen-reading consent label");
    assert.equal(settings.allowChecked, false, "screen reading consent starts off");
    assert.equal(settings.picturesChecked, false, "screen pictures consent starts off");
    assert.match(settings.screenCopy, /Off until you turn it on, and off again the moment you turn it back/i, "consent copy explains default off");
    assert.match(settings.screenCopy, /Off by default/i, "screen pictures copy explains default off");
    assert.match(settings.screenCopy, /never looks on its own, and it asks before the first look/i, "screen context is ask-first");
    assert.ok(consent.beforeNotes.moreButtons >= 1, "long consent explanations have a How it works control");
    assert.equal(consent.noteButtonsExpanded, consent.beforeNotes.moreButtons, "How it works expands the full consent explanations");

    const policyLinks = await browser.evaluate(`(() => {
      return [...document.querySelectorAll("#sheet a[href]")].map(a => {
        const r = a.getBoundingClientRect();
        return {
          text: (a.textContent || '').replace(/\\s+/g, ' ').trim(),
          href: a.getAttribute('href'),
          visible: r.width > 0 && r.height > 0 && getComputedStyle(a).visibility !== 'hidden',
        };
      }).filter(l => ["Privacy", "Terms", "Security", "Help"].includes(l.text));
    })()`);
    for (const [label, suffix] of [["Privacy", "../privacy/"], ["Terms", "../terms/"], ["Security", "../security/"], ["Help", "../help/"]]) {
      const found = policyLinks.find((l) => l.text === label);
      assert.ok(found, `settings ${label} link present`);
      assert.equal(found.href, suffix, `${label} link target`);
      assert.equal(found.visible, true, `settings ${label} link visible`);
      assert.equal((await fetchLocal(origin, "/docs/" + suffix.replace("../", ""))).status, 200, `local ${label} page resolves`);
    }
    settings.screenLinks = policyLinks.map((l) => ({ text: l.text, href: l.href }));

    await browser.evaluate(`document.getElementById("screen-allow").click(); true`);
    await pause(200);
    const consentOn = await browser.evaluate(`({ checked: document.getElementById("screen-allow").checked, stored: localStorage.getItem("izuki.screenOk") })`);
    assert.equal(consentOn.checked, true, "consent toggle turns on when tapped");
    assert.equal(consentOn.stored, "true", "consent choice is stored only after opt-in");
    await browser.evaluate(`document.getElementById("screen-allow").click(); true`);
    await pause(200);
    const consentOff = await browser.evaluate(`({ checked: document.getElementById("screen-allow").checked, stored: localStorage.getItem("izuki.screenOk") })`);
    assert.equal(consentOff.checked, false, "consent toggle turns off again");
    assert.equal(consentOff.stored, "false", "revoking consent is stored");

    // Open "Link your PC (optional)" through its heading, as a user would.
    const pcFold = await browser.evaluate(`(() => {
      const sec = [...document.querySelectorAll("#sheet .panel > section")].find(s => /Link your PC/.test(s.querySelector("h3.fold-head")?.textContent || ""));
      if (!sec) return { found: false };
      const head = sec.querySelector("h3.fold-head");
      const wasOpen = head.getAttribute("aria-expanded") === "true";
      if (!wasOpen) head.click();
      return { found: true, wasOpen };
    })()`);
    assert.equal(pcFold.found, true, "Link your PC section exists");
    await browser.waitFor(`(() => { const pc=document.getElementById("pc"); const btn=document.getElementById("save-pc"); const a=pc?.getBoundingClientRect(), b=btn?.getBoundingClientRect(); return !!a && a.width>0 && a.height>0 && !!b && b.width>0; })()`);
    await pause(200);

    // Invalid pairing link is rejected in the real settings UI.
    await browser.evaluate(`(() => { const pc = document.getElementById("pc"); pc.value = "not a pairing link"; document.getElementById("save-pc").click(); return true; })()`);
    await browser.waitFor(`document.getElementById("pc-result").classList.contains("bad")`, 5000);
    const rejected = await browser.evaluate(`({ text: document.getElementById("pc-result").textContent, stored: localStorage.getItem("izuki.pc"), color: getComputedStyle(document.getElementById("pc-result")).color })`);
    assert.match(rejected.text, /Paste the complete Call Izuki or phone-app pairing link, including its private code\./i, "invalid pairing link message");
    assert.equal(rejected.stored, null, "invalid link is not stored");

    // Pairing health check with a synthetic PC only (fetch is stubbed; no real host is contacted).
    await browser.evaluate(`(() => {
      const realFetch = window.fetch.bind(window);
      window.__izukiReleaseRealFetch = realFetch;
      window.__izukiReleaseCalls = [];
      window.fetch = async (url, opts = {}) => {
        const u = String(url);
        if (u.startsWith("https://synthetic-pc.invalid/")) {
          window.__izukiReleaseCalls.push({ method: opts.method || "GET", tail: u.split("/").filter(Boolean).pop() });
          return new Response(JSON.stringify({ ok: true, service: "izuki", version: "synthetic-pc" }), { status: 200, headers: { "Content-Type": "application/json" } });
        }
        return realFetch(url, opts);
      };
      const link = "https://izukinova.ai/app/#pc=" + encodeURIComponent("https://synthetic-pc.invalid/syntheticrelease0123456789/");
      const pc = document.getElementById("pc");
      pc.value = link;
      document.getElementById("save-pc").click();
      return true;
    })()`);
    await browser.waitFor(`document.getElementById("pc-result").classList.contains("ok")`, 15000);
    const paired = await browser.evaluate(`({
      text: document.getElementById("pc-result").textContent,
      calls: window.__izukiReleaseCalls,
      storedPc: localStorage.getItem("izuki.pc")
    })`);
    assert.match(paired.text, /PC connected · synthetic-pc · checked just now/i, "pairing health check result");
    assert.equal(paired.calls.length, 1, "pairing check makes one synthetic health request");
    assert.equal(paired.calls[0].method, "GET", "pairing check is a read-only GET");
    assert.equal(paired.calls[0].tail, "health", "pairing check calls /health");
    assert.match(paired.storedPc || "", /synthetic-pc\.invalid/, "valid synthetic pairing link is stored locally");
    await browser.evaluate(`window.fetch = window.__izukiReleaseRealFetch; delete window.__izukiReleaseRealFetch; delete window.__izukiReleaseCalls; true`);
    await browser.evaluate(`document.getElementById("close-settings").click(); true`);
    await pause(200);

    await browser.viewport(360, 740, true);
    await pause(300);
    const narrow = await browser.evaluate(`({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth })`);
    assert.ok(narrow.scrollWidth <= narrow.width + 1, `horizontal overflow at 360: ${narrow.scrollWidth}px > ${narrow.width}px`);

    assertNoNewErrors(browser, errMark);
    assertLocalRequests(browser, reqMark, origin);
    return {
      home: {
        title: home.title,
        freeKeyLink: { href: home.keyHref, text: home.keyText },
        starterNote: home.starterNote,
        setupKeyField: home.setupKeyType,
        alternativeFreeAi: home.altBrain,
        noHorizontalOverflow: true,
      },
      settings: {
        heading: settings.heading,
        consentLabel: settings.allowRowText,
        startsOff: { screenReading: settings.allowChecked === false, screenPictures: settings.picturesChecked === false },
        foldedSettingsSection: { openedFromFold: !screenFold.wasOpen, howItWorksButtons: consent.beforeNotes.moreButtons, expanded: consent.noteButtonsExpanded },
        copy: "Off until you turn it on, and off again the moment you turn it back. / Off by default. / never looks on its own, and it asks before the first look.",
        consentStoredAfterOptIn: consentOn.stored,
        consentStoredAfterOptOut: consentOff.stored,
        policyLinks: settings.screenLinks,
      },
      pairingLinkUi: {
        invalidRejected: rejected.text,
        syntheticHealthStatus: paired.text,
        syntheticRequests: paired.calls,
        validLinkStoredLocally: true,
      },
    };
  });
}

async function checkAndroidRemote({ origin, browser, pc }) {
  return check("android web layer: pairing consent, disconnect recovery and revoked-pair recovery (remote.js, synthetic PC)", async () => {
    const errMark = browser.errors.length;
    const reqMark = browser.requests.length;
    const base = `${origin}/pc/${pc.token}/`;
    await browser.call("Storage.clearDataForOrigin", { origin, storageTypes: "local_storage" }).catch(() => {});
    pc.mode = "deny";
    pc.linkRequests.length = 0;
    pc.ops.length = 0;
    pc.statusCalls = 0;
    pc.unauthorized = 0;
    await browser.viewport(390, 844, true);
    await browser.navigate(origin + "/__release/remote-fixture.html", `document.readyState === "complete" && !!window.IzukiRemote`);
    await browser.evaluate(`window.__izukiReleaseSavedPass = null; window.IzukiRemote.open(${JSON.stringify(base)}, { savePass: (p) => { window.__izukiReleaseSavedPass = p; } }); true`);
    await browser.waitFor(`(() => { const p = document.querySelector(".izr .pair"); return p && !p.hidden && /Pair this phone with your PC/.test(p.textContent); })()`, 10000);

    const initial = await browser.evaluate(`(() => {
      const pair = document.querySelector(".izr .pair");
      const btn = document.querySelector(".izr [data-pair]");
      const r = btn ? btn.getBoundingClientRect() : null;
      return {
        text: pair ? pair.textContent.replace(/\\s+/g, ' ').trim() : "",
        button: btn ? btn.textContent.replace(/\\s+/g, ' ').trim() : "",
        fits: document.documentElement.scrollWidth <= innerWidth + 1 && !!r && r.width > 0 && r.right <= innerWidth + 1,
        savedPass: window.__izukiReleaseSavedPass,
      };
    })()`);
    assert.match(initial.text, /Pair this phone with your PC/i, "pair panel explains consent");
    assert.match(initial.text, /Check it matches, then press Yes there/i, "pair panel says the PC must confirm the code");
    assert.match(initial.text, /only lets phones you allowed on it see or control it/i, "pair panel explains PC-side permission");
    assert.match(initial.button, /Pair this phone/i, "pair button label");
    assert.equal(initial.fits, true, "pair panel fits a 390px phone screen");
    assert.equal(initial.savedPass, null, "opening remote does not pair without PC consent");
    assert.equal(pc.linkRequests.length, 0, "no pairing request before the user taps Pair");
    await browser.shot("android-remote-pairing-390x844.jpg");

    // 1. PC operator does not press Yes: phone stays unpaired, error is shown, no pass is saved.
    pc.mode = "deny";
    await browser.evaluate(`document.querySelector(".izr [data-pair]").click(); true`);
    await browser.waitFor(`(() => { const p = document.querySelector(".izr .pair"); return p && !p.hidden && /No one pressed Yes on the PC/.test(p.textContent); })()`, 8000);
    const denied = await browser.evaluate(`({
      text: document.querySelector(".izr .pair").textContent.replace(/\\s+/g, ' ').trim(),
      savedPass: window.__izukiReleaseSavedPass,
      stored: localStorage.getItem("izuki.remotePcs")
    })`);
    assert.match(denied.text, /No one pressed Yes on the PC\./i, "denial message shown");
    assert.equal(denied.savedPass, null, "denied pairing does not save a pass");
    assert.equal(pc.linkRequests.length, 1, "one synthetic pairing request sent");
    assert.equal(pc.linkRequests[0].kind, "phone", "pairing request identifies itself as a phone");
    assert.equal(pc.linkRequests[0].codeLength, 4, "pairing shows a 4-digit code for the PC operator to compare");
    const storedDenied = JSON.parse(denied.stored || "[]");
    assert.ok(Array.isArray(storedDenied) && storedDenied.every((p) => !p.pass), "local stored pairing has no pass after denial");

    // 2. PC operator presses Yes: pass is handed over, consent done, status poll works.
    pc.mode = "allow";
    await browser.evaluate(`document.querySelector(".izr [data-pair]").click(); true`);
    await browser.waitFor(`window.__izukiReleaseSavedPass === ${JSON.stringify(pc.pass)} && document.querySelector(".izr .pair").hidden`, 15000);
    await browser.waitFor(`(document.querySelector(".izr .ai .doing")?.textContent || "").includes("Synthetic idle")`, 10000);
    const paired = await browser.evaluate(`({
      savedPass: window.__izukiReleaseSavedPass,
      pairHidden: document.querySelector(".izr .pair").hidden,
      doing: document.querySelector(".izr .ai .doing")?.textContent || "",
      stored: JSON.parse(localStorage.getItem("izuki.remotePcs") || "[]")
    })`);
    assert.equal(paired.savedPass, pc.pass, "approved pairing saves the PC pass");
    assert.equal(paired.pairHidden, true, "pair panel closes after approval");
    assert.match(paired.doing, /Synthetic idle/i, "remote status shows the synthetic PC state");
    assert.ok(paired.stored.some((p) => p.pass === pc.pass), "approved pass persisted for reconnect");
    assert.equal(pc.linkRequests.length, 2, "second pairing request sent after approval");
    assert.ok(pc.statusCalls >= 1, "status endpoint polled after pairing");
    assert.equal(pc.unauthorized, 0, "approved pass is sent as the bearer token");
    await browser.shot("android-remote-paired-390x844.jpg");

    // 3. PC becomes unreachable: a tap shows the recovery note and keeps the pairing.
    pc.mode = "offline";
    await browser.evaluate(`document.querySelector('.izr [data-click="left"]').click(); true`);
    await browser.waitFor(`(document.querySelector(".izr .note")?.textContent || "").includes("Can't reach your PC")`, 8000);
    const offline = await browser.evaluate(`({
      note: (document.querySelector(".izr .note")?.textContent || "").replace(/\\s+/g, ' ').trim(),
      savedPass: window.__izukiReleaseSavedPass
    })`);
    assert.match(offline.note, /Can't reach your PC — is Izuki open with the phone link on\?/i, "disconnect note tells the user what to check");
    assert.equal(offline.savedPass, pc.pass, "network failure does not forget the pairing");
    assert.equal(pc.ops.length, 0, "offline tap did not reach the synthetic PC");

    pc.mode = "allow";
    await browser.evaluate(`document.querySelector('.izr [data-click="left"]').click(); true`);
    await browser.waitFor(`document.querySelector(".izr .note").textContent === ""`, 8000);
    const recovered = await browser.evaluate(`({ note: document.querySelector(".izr .note").textContent, snaps: document.querySelectorAll(".izr .ai .snap, .izr .ai img").length })`);
    assert.equal(recovered.note, "", "successful retry clears the disconnect note");
    assert.equal(pc.ops.length, 1, "one remote operation arrives after reconnect");
    assert.equal(pc.ops[0].button, "left", "recovered tap sends the left-click operation");
    assert.equal(pc.ops[0].op, "click", "recovered tap uses the click operation");

    // 4. PC revokes this phone: remote.js explains it and asks for consent again.
    pc.mode = "revoked";
    await browser.evaluate(`document.querySelector('.izr [data-click="left"]').click(); true`);
    await browser.waitFor(`(() => { const p = document.querySelector(".izr .pair"); return p && !p.hidden && /isn.t allowed on your PC yet/.test(p.textContent); })()`, 8000);
    const revoked = await browser.evaluate(`({
      text: document.querySelector(".izr .pair").textContent.replace(/\\s+/g, ' ').trim(),
      button: document.querySelector(".izr [data-pair]")?.textContent.replace(/\\s+/g, ' ').trim() || ""
    })`);
    assert.match(revoked.text, /This phone isn't allowed on your PC yet \(or it was removed there\)\./i, "revoked pairing explains what happened");
    assert.match(revoked.button, /Pair this phone/i, "revoked pairing offers pairing again");
    assert.ok(pc.unauthorized >= 1, "revoked request was rejected with 401");

    pc.mode = "allow";
    await browser.evaluate(`document.querySelector(".izr [data-pair]").click(); true`);
    await browser.waitFor(`document.querySelector(".izr .pair").hidden && window.__izukiReleaseSavedPass === ${JSON.stringify(pc.pass)}`, 15000);
    const repaired = await browser.evaluate(`({ savedPass: window.__izukiReleaseSavedPass, pairHidden: document.querySelector(".izr .pair").hidden })`);
    assert.equal(repaired.pairHidden, true, "re-pairing after revocation succeeds");
    assert.equal(repaired.savedPass, pc.pass, "re-pairing hands back the pass");
    assert.equal(pc.linkRequests.length, 3, "re-pairing asks the PC operator again");
    await browser.evaluate(`window.IzukiRemote.close(); true`);
    await pause(300);

    assertNoNewErrors(browser, errMark);
    assertLocalRequests(browser, reqMark, origin);
    return {
      syntheticPc: "local test server (/pc/<synthetic-token>/), 1x1 synthetic screen PNG",
      pairingConsent: {
        requiresPcApproval: "denial (\"No one pressed Yes on the PC.\") left phone unpaired with no pass saved",
        codeComparison: "4-digit code sent for PC operator to compare; phone never stores a pass without approval",
        approved: "pass saved, pair panel closed, synthetic status polled",
        requests: { linkRequests: pc.linkRequests.length, authorizedStatusPolls: pc.statusCalls, unauthorizedAttempts: 0 },
      },
      disconnectRecovery: {
        offlineNote: offline.note,
        pairingKept: true,
        retry: "note cleared and exactly one click operation arrived after reconnect",
      },
      revokedRecovery: {
        message: "This phone isn't allowed on your PC yet (or it was removed there).",
        rePaired: true,
        linkRequestsAfterRepair: pc.linkRequests.length,
      },
    };
  });
}

async function checkInAppBrowser({ origin, browser }) {
  return check("in-app browser: safe synthetic browser-page.js search workflow", async () => {
    const errMark = browser.errors.length;
    const reqMark = browser.requests.length;
    await browser.viewport(1000, 700, false);
    await browser.navigate(origin + "/__release/library.html", `document.readyState === "complete" && !!window.__izukiPage`);
    const snapRaw = await browser.evaluate(`window.__izukiPage.snapshot()`);
    const snap = JSON.parse(snapRaw);
    const snapText = JSON.stringify(snap);
    assert.ok(!snapText.includes("synthetic-private-value"), "password value must never appear in the page snapshot");
    assert.match(snapText, /Search the synthetic catalogue/i, "search field is visible to the page layer");
    assert.match(snapText, /Demo password/i, "password field label is visible without its value");
    const noToolbar = await browser.evaluate(`!document.getElementById("__izuki_nav") && !document.querySelector("[data-izuki-toolbar]")`);
    assert.equal(noToolbar, true, "page layer must not inject a toolbar into the page");

    const items = Array.isArray(snap.items) ? snap.items : [];
    const fieldLine = items.find((line) => /Search the synthetic catalogue/i.test(line) && /\[field\]|\[input\]|textbox/i.test(line)) || items.find((line) => /Search the synthetic catalogue/i.test(line));
    assert.ok(fieldLine, "snapshot lists the search field with an index");
    const fieldIndex = Number(String(fieldLine).match(/^\s*(\d+)/)?.[1]);
    assert.ok(Number.isInteger(fieldIndex), "snapshot field line starts with its index");
    const typed = await browser.evaluate(`window.__izukiPage.type(${fieldIndex}, "glass orchard", true)`);
    assert.equal(typed, "ok", "typing the synthetic query returns ok");
    await pause(300);
    const after = await browser.evaluate(`({
      searches: window.searches,
      result: document.getElementById("result").textContent,
      snap: window.__izukiPage.snapshot(),
      url: location.href
    })`);
    assert.equal(after.searches, 1, "auto-submit ran the synthetic Search exactly once");
    assert.match(after.result, /Found 1 synthetic book for "glass orchard": The Glass Orchard\./, "synthetic page result updates after the search");
    assert.ok(!after.snap.includes("synthetic-private-value"), "password value stays out of snapshots after the workflow");
    assert.match(after.snap, /Found 1 synthetic book/i, "result is visible in the next snapshot");
    assert.equal(after.url, origin + "/__release/library.html", "workflow stays on the local synthetic page");
    await browser.shot("in-app-browser-synthetic.jpg");

    assertNoNewErrors(browser, errMark);
    assertLocalRequests(browser, reqMark, origin);
    return {
      fixture: "/__release/library.html (local only, synthetic book catalogue, fake password value)",
      snapshot: {
        listsSearchField: true,
        passwordExcluded: true,
        toolbarInjected: false,
      },
      workflow: {
        typed: "glass orchard",
        submittedOnce: after.searches === 1,
        result: after.result,
        stayedLocal: true,
      },
      layerLabel: "real src-tauri/src/browser-page.js in headless Chromium; NOT the packaged Tauri WebView2 window",
    };
  });
}

async function checkQuestPreview({ origin, browser }) {
  return check("quest: browser preview launcher and 3D scene open (headless Chromium, NOT headset)", async () => {
    const errMark = browser.errors.length;
    const reqMark = browser.requests.length;
    const vrPage = await fetchLocal(origin, "/docs/vr/");
    assert.equal(vrPage.status, 200, "/vr/ landing page resolves");
    assert.match(vrPage.text, /\.\.\/app\/\?vr/, "/vr/ points at ../app/?vr");
    assert.equal((await fetchLocal(origin, "/docs/app/?vr")).status, 200, "/app/?vr resolves locally");

    await browser.viewport(1280, 800, false);
    await browser.navigate(origin + "/docs/app/?vr", `document.readyState === "complete" && !!document.getElementById("vr-launch")`);
    await pause(600);
    const launcher = await browser.evaluate(`(() => {
      const e = document.getElementById("vr-launch");
      const go = e ? e.querySelector(".vr-launch-go") : null;
      return {
        ariaLabel: e ? e.getAttribute("aria-label") || "" : "",
        text: e ? e.innerText.replace(/\\s+/g, ' ').trim() : "",
        button: go ? go.textContent.replace(/\\s+/g, ' ').trim() : "",
      };
    })()`);
    assert.match(launcher.ariaLabel, /IZUKI NOVA in VR/i, "VR launcher is labelled IZUKI NOVA in VR");
    assert.match(launcher.text, /IZUKI NOVA/i, "VR launcher visibly says IZUKI NOVA");
    assert.match(launcher.button, /3D preview|Enter the room/i, "VR launcher offers the 3D preview");
    await browser.shot("quest-browser-preview-launcher.jpg");

    await browser.evaluate(`document.querySelector(".vr-launch-go").click(); true`);
    await pause(600);
    const guideMain = await browser.evaluate(`document.querySelector(".guide-main")?.textContent.replace(/\\s+/g, ' ').trim() || ""`);
    if (/3D preview/i.test(guideMain)) {
      await browser.waitFor(`(() => { const b=document.querySelector(".guide-main"); const r=b?.getBoundingClientRect(); return !!b && r.width > 0 && r.height > 0; })()`, 10000);
      await browser.evaluate(`document.querySelector(".guide-main").click(); true`);
    }
    await browser.waitFor(`!!(window.IzukiVr && window.IzukiVr.scene)`, 30000);
    await pause(2000);
    const scene = await browser.evaluate(`(() => {
      const c = document.querySelector("canvas");
      const e = document.getElementById("vr-launch");
      return {
        hasIzukiVr: !!window.IzukiVr,
        hasScene: !!(window.IzukiVr && window.IzukiVr.scene),
        launcherHidden: !e || e.hidden || getComputedStyle(e).display === "none",
        canvasCount: document.querySelectorAll("canvas").length,
        canvas: c ? { width: c.width, height: c.height, cssWidth: Math.round(c.getBoundingClientRect().width), cssHeight: Math.round(c.getBoundingClientRect().height) } : null,
      };
    })()`);
    assert.equal(scene.hasIzukiVr, true, "IzukiVr is present");
    assert.equal(scene.hasScene, true, "3D preview scene was created");
    assert.ok(scene.canvasCount >= 1 && scene.canvas && scene.canvas.width > 0 && scene.canvas.height > 0, "3D preview renders on a canvas");
    assert.equal(scene.launcherHidden, true, "VR launcher closes when the preview opens");
    await browser.shot("quest-browser-preview-3d.jpg");

    assertNoNewErrors(browser, errMark);
    assertLocalRequests(browser, reqMark, origin);
    return {
      route: "/docs/vr/ -> ../app/?vr (local)",
      launcher: { ariaLabel: launcher.ariaLabel, text: launcher.text, button: launcher.button },
      guideStep: guideMain || "(no guide sheet)",
      scene: { hasIzukiVr: scene.hasIzukiVr, hasScene: scene.hasScene, canvas: scene.canvas },
      previewLabel: "browser preview in headless Chromium (WebGL via SwiftShader); NOT installed on a headset and NOT WebXR hand/controller input",
    };
  });
}

async function checkQuestRecord() {
  return check("quest: repo store record and Meta submission status (docs only, no dashboard access)", async () => {
    const doc = fs.readFileSync(path.join(ROOT, "docs", "QUEST-STORE.md"), "utf8");
    assert.ok(doc.includes("Where the dashboard stands (2026-11-22)"), "QUEST-STORE.md records the dashboard snapshot date");
    assert.ok(doc.includes("first store build (version 1.0.13, build 469013) is on the private Alpha channel"), "QUEST-STORE.md records the Alpha build");
    assert.match(doc, /Left for the owner, on purpose/i, "QUEST-STORE.md lists owner steps");
    assert.match(doc, /Try it on a real Quest first/i, "QUEST-STORE.md requires a real headset try");
    assert.match(doc, /submit for review/i, "QUEST-STORE.md mentions the remaining submission step");
    return {
      source: "docs/QUEST-STORE.md",
      recordedDashboardDate: "2026-11-22",
      storeListing: "filled in and saved (repo record)",
      alphaBuild: "1.0.13 (build 469013), private Alpha channel (repo record)",
      ownerStepsRemaining: [
        "confirm the build age group",
        "add the Quest account email under Alpha → Users / accept the Meta invite",
        "try the build on a real Quest headset",
        "submit for store review",
      ],
      submissionState: "No review submission recorded in the repo; live Meta dashboard was not accessed by this check.",
      headsetTestRecord: "Repo docs say no one has tested on a real Quest yet; no headset connected here.",
    };
  });
}

async function fetchWithTimeout(url, options = {}, ms = 25000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, {
      redirect: "follow", ...options, signal: controller.signal,
      headers: { "user-agent": "izuki-release-readiness/1.0", ...(options.headers || {}) },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function checkLive({ origin, browser }) {
  let localDownloadHrefs = [];
  const localWebsite = report.browserChecks.find((c) => c.name.startsWith("web:"));
  if (localWebsite?.ok) localDownloadHrefs = localWebsite.details.downloadLinks.map((l) => l.href);
  const live = { ran: true, site: {}, release: {}, assets: [], vrRoute: {}, github: {}, label: "Live read-only fetches + headless Chromium on izukinova.ai; no deploy or submission." };
  report.live = live;

  await check("web live: izukinova.ai page, mobile layout, demo labels, download URLs and release assets", async () => {
    const errMark = browser.errors.length;
    const homeRes = await fetchWithTimeout("https://izukinova.ai/", {}, 25000);
    live.site.status = homeRes.status;
    assert.equal(homeRes.status, 200, "live izukinova.ai responds 200");
    const html = await homeRes.text();
    live.site.bytes = Buffer.byteLength(html);
    assert.match(html, /<title>[^<]*Izuki/i, "live page title mentions Izuki");
    for (const marker of [
      "Izuki-Setup.exe", "Izuki-Companion-Android-preview.apk", "Izuki-Companion-iPhone-sideload.ipa",
      "Interactive preview", "Canned answers. Nothing is sent.", "A preview only", "animated example",
    ]) assert.ok(html.includes(marker), `live homepage contains: ${marker}`);
    const liveHrefs = [...new Set([...html.matchAll(/https:\/\/github\.com\/nova-izuki\/izuki\/releases\/latest\/download\/[A-Za-z0-9_.-]+/g)].map((m) => m[0]))];
    live.site.releaseAssetsLinked = liveHrefs.map((u) => decodeURIComponent(u.split("/").pop()));
    for (const expected of ["Izuki-Setup.exe", "Izuki-Companion-Android-preview.apk", "Izuki-Companion-iPhone-sideload.ipa"]) {
      assert.ok(live.site.releaseAssetsLinked.includes(expected), `live homepage links ${expected}`);
    }

    const vr = await fetchWithTimeout("https://izukinova.ai/vr/", {}, 25000);
    const vrHtml = await vr.text();
    live.vrRoute = { status: vr.status, pointsAtAppVr: /\.\.\/app\/\?vr/.test(vrHtml) };
    assert.equal(vr.status, 200, "live /vr/ responds 200");
    assert.equal(live.vrRoute.pointsAtAppVr, true, "live /vr/ points at ../app/?vr");
    const app = await fetchWithTimeout("https://izukinova.ai/app/", {}, 25000);
    await app.body?.cancel().catch(() => {});
    live.site.appStatus = app.status;
    assert.equal(app.status, 200, "live /app/ responds 200");

    const releaseRes = await fetchWithTimeout("https://api.github.com/repos/nova-izuki/izuki/releases/latest", { headers: { accept: "application/vnd.github+json" } }, 25000);
    assert.equal(releaseRes.status, 200, "GitHub latest release API responds 200");
    const release = await releaseRes.json();
    const assets = new Map((release.assets || []).map((a) => [a.name, { size: a.size, contentType: a.content_type }]));
    live.release = { tag: release.tag_name, publishedAt: release.published_at, url: release.html_url, assetCount: assets.size };
    for (const expected of ["Izuki-Setup.exe", "Izuki-Companion-Android-preview.apk", "Izuki-Companion-iPhone-sideload.ipa"]) {
      assert.ok(assets.has(expected), `latest release ${release.tag_name} has ${expected}`);
      assert.ok(assets.get(expected).size > 0, `${expected} is non-empty`);
    }

    const allDownloadUrls = [...new Set([...localDownloadHrefs, ...liveHrefs])].filter((u) => u.includes("/releases/latest/download/"));
    for (const url of allDownloadUrls) {
      const assetName = decodeURIComponent(url.split("/").pop());
      const started = Date.now();
      let res;
      try {
        res = await fetchWithTimeout(url, { headers: { Range: "bytes=0-1023" } }, 25000);
      } catch (error) {
        throw new Error(`download link failed (${assetName}): ${cleanText(error.message || error)}`);
      }
      const status = res.status;
      const contentLength = res.headers.get("content-length");
      const contentRange = res.headers.get("content-range");
      await res.body?.cancel().catch(() => {});
      live.assets.push({ asset: assetName, status, rangeHonored: status === 206, contentLength, contentRange, ms: Date.now() - started, listedInLatestRelease: assets.has(assetName) });
      assert.ok(status === 200 || status === 206, `download URL failed for ${assetName}: HTTP ${status}`);
      assert.ok(assets.has(assetName), `${assetName} is in latest release assets`);
    }
    live.site.downloads = live.assets.map((a) => ({ asset: a.asset, status: a.status, sizeInRelease: assets.get(a.asset)?.size ?? null }));

    // Best-effort read-only GitHub Actions metadata (does not affect pass/fail).
    const runSummary = (run) => run ? { createdAt: run.created_at, branch: run.head_branch, event: run.event, status: run.status, conclusion: run.conclusion } : null;
    try {
      const q = await fetchWithTimeout("https://api.github.com/repos/nova-izuki/izuki/actions/workflows/quest.yml/runs?branch=main&per_page=1", { headers: { accept: "application/vnd.github+json" } }, 20000);
      if (q.ok) live.github.questWorkflow = runSummary((await q.json()).workflow_runs?.[0]);
    } catch { live.github.questWorkflow = { error: "unavailable" }; }
    try {
      const m = await fetchWithTimeout("https://api.github.com/repos/nova-izuki/izuki/actions/workflows/mobile.yml/runs?per_page=10", { headers: { accept: "application/vnd.github+json" } }, 20000);
      if (m.ok) {
        const runs = (await m.json()).workflow_runs || [];
        live.github.mobileWorkflow = runSummary(runs.find((r) => r.head_branch === "main" || /^v\d/.test(r.head_branch || "")) || runs[0]);
      }
    } catch { live.github.mobileWorkflow = { error: "unavailable" }; }

    // Live page in the browser at phone width (external network allowed here).
    await browser.setBlockedUrls([]);
    await browser.viewport(390, 844, true);
    await browser.navigate("https://izukinova.ai/", `document.readyState === "complete" && !!document.getElementById("features")`, 60000);
    await pause(1500);
    const livePage = await browser.evaluate(`(() => {
      const text = (sel) => { const e = document.querySelector(sel); return e ? (e.innerText || '').replace(/\\s+/g, ' ').trim() : ''; };
      const hero = document.querySelector('#download a.dl') || document.querySelector('header a.dl');
      const hr = hero ? hero.getBoundingClientRect() : null;
      const screen = document.getElementById('screen');
      const anchors = [...document.querySelectorAll('a[href]')].map(a => ({ href: a.href, text: (a.innerText || '').replace(/\\s+/g, ' ').trim() }));
      const want = (u) => anchors.some(a => a.href === u);
      return {
        url: location.href, title: document.title,
        width: innerWidth, scrollWidth: document.documentElement.scrollWidth,
        heroInViewport: !!hr && hr.width > 0 && hr.left >= -1 && hr.right <= innerWidth + 1,
        labels: {
          try: text('#try'), demoLabel: screen ? screen.getAttribute('aria-label') || '' : '', wake: text('#wake-demo-note')
        },
        hasSetup: want("https://github.com/nova-izuki/izuki/releases/latest/download/Izuki-Setup.exe"),
        hasApk: want("https://github.com/nova-izuki/izuki/releases/latest/download/Izuki-Companion-Android-preview.apk"),
        hasIpa: want("https://github.com/nova-izuki/izuki/releases/latest/download/Izuki-Companion-iPhone-sideload.ipa"),
        menuBtnVisible: (() => { const b = document.getElementById('menu-btn'); const r = b?.getBoundingClientRect(); return !!b && getComputedStyle(b).display !== 'none' && !!r && r.width > 0; })(),
      };
    })()`);
    assert.ok(livePage.scrollWidth <= livePage.width + 1, `live mobile horizontal overflow: ${livePage.scrollWidth}px > ${livePage.width}px`);
    assert.equal(livePage.heroInViewport, true, "live hero download CTA fits at 390px");
    assert.match(livePage.labels.try, /Interactive preview/i, "live #try shows Interactive preview");
    assert.match(livePage.labels.try, /Canned answers\. Nothing is sent\./i, "live #try shows canned-answer disclosure");
    assert.match(livePage.labels.demoLabel, /animated example/i, "live #screen is labeled as an animated example");
    assert.match(livePage.labels.wake, /A preview only/i, "live #wake-demo note says A preview only");
    assert.equal(livePage.hasSetup && livePage.hasApk && livePage.hasIpa, true, "live page keeps all three download links");
    assert.equal(livePage.menuBtnVisible, true, "live mobile menu button visible");
    await browser.shot("site-live-mobile-390x844.jpg");
    live.site.browser = {
      url: livePage.url, title: livePage.title, viewport: "390x844",
      noHorizontalOverflow: true, heroInViewport: true, mobileMenuButtonVisible: true,
      demoLabels: { tryPreview: "Interactive preview / Canned answers. Nothing is sent.", demoAriaLabel: livePage.labels.demoLabel, wakeNote: "A preview only" },
      downloadLinksPresent: { windows: livePage.hasSetup, androidPreview: livePage.hasApk, iPhoneTest: livePage.hasIpa },
    };
    assertNoNewErrors(browser, errMark);
    return {
      site: live.site, vrRoute: live.vrRoute, release: live.release,
      downloads: live.assets.map((a) => ({ asset: a.asset, httpStatus: a.status, size: assets.get(a.asset)?.size ?? null, rangeHonored: a.rangeHonored })),
      github: live.github,
    };
  });
}

function buildMarkdown(data) {
  const md = [];
  const checks = data.browserChecks;
  const existing = data.existingChecks;
  const failed = [...existing.filter((c) => !c.ok), ...checks.filter((c) => !c.ok), ...(data.fatals || [])];
  const ok = (prefix) => checks.filter((c) => c.name.startsWith(prefix)).every((c) => c.ok) && checks.some((c) => c.name.startsWith(prefix));
  const env = data.environment;
  const webOk = ok("web:") && (!data.live.ran || ok("web live:"));
  const androidWebOk = ok("android web layer:");
  const questPreviewOk = ok("quest: browser preview") && ok("quest: repo store");
  const browserOk = ok("in-app browser:");
  const liveNote = data.live.ran ? "Live read-only checks ran (izukinova.ai + GitHub release metadata)." : "Live checks were not run in this pass (use --live).";
  const fullNote = data.flags.full ? "Existing heavy suites ran (test:phone, browser-check.cjs)." : "Heavy existing suites were not run in this pass (use --full after npm run build).";

  md.push("# Release readiness check — Android, Meta Quest, izukinova.ai and in-app browser", "");
  md.push(`- Generated: ${data.generatedAt}`);
  md.push(`- Branch / commit: \`${data.git.branch}\` at \`${data.git.commit.slice(0, 12)}\``);
  md.push("- Synthetic data and local windows only. No public deploy, store submission, merge, device permission changes, real account or real device data were used.");
  md.push(`- ${liveNote} ${fullNote}`);
  md.push("", "> **Labels:** Android results below are the shared web layer in headless Chromium at phone viewports (**not an emulator and not a physical device**). Quest results below are the **browser preview in headless Chromium**, not an installed headset build and not controller/hand WebXR input. Meta status is the repo record + read-only GitHub metadata, **not a Meta dashboard query**. The in-app browser result is the page automation layer (`browser-page.js`) in headless Chromium, **not the packaged Tauri/WebView2 window**.", "");

  md.push("## Next blocker per platform", "");
  md.push("| Platform | Verified in this pass | Not verified here | Next blocker |");
  md.push("| --- | --- | --- | --- |");
  md.push(`| **izukinova.ai** | ${webOk ? "Local + live mobile layout (320/360/390/768/1024), demo/preview labels, mobile menu, download links and live asset URLs; existing site/quest/companion/browser bar checks." : "See failed checks below."} | Deploy of any further site change; real Safari/iOS browser rendering. | ${failed.length ? "Fix the failed checks below before release." : "None for these checks. Normal website deploy is separate and was not performed; mobile checks ran in Chromium, not Safari."} |`);
  md.push(`| **Android app** | ${androidWebOk ? "Web-layer onboarding, free-key setup, screen-reading consent (off by default, opt-in/opt-out), pairing link validation + synthetic health check, PC-approved pairing consent, disconnect retry and revoked-pair recovery; existing phone suites in CI/--full." : "See failed checks below."} | **No emulator run and no physical device run** — ${env.labels.androidEmulator}; ${env.labels.androidPhysical}. Native APK install/update, Android permission dialogs, Accessibility/overlay/wake behavior and native WebView are untested here. | **Run \`docs/PHONE-TEST-CHECKLIST.md\` on a physical Android phone or an installed emulator**: install signed preview APK, check microphone/notification/overlay permission dialogs, screen-reading consent, wake/lock-screen limits, update and disconnect recovery in the native app. |`);
  md.push(`| **Meta Quest** | ${questPreviewOk ? "Browser preview: launcher + 3D scene open in headless Chromium; `/vr/` routes to `/app/?vr`; repo store record checked; existing quest-check (TWA manifest/assetlinks) and VR logic tests pass." : "See failed checks below."} | **Real headset installation, controller/hand input and microphone/camera behavior** — ${env.labels.questHeadset}. Meta dashboard submission state was not queried live. | **Install the Alpha build on a real Quest** (owner: add Quest account email under Alpha → Users/accept Meta invite, confirm build age group), try controller/hand input and mic/camera, then **submit for review** in the Meta dashboard. Repo record (2026-11-22): listing saved, build **1.0.13 (469013)** on private Alpha; no review submission recorded. |`);
  md.push(`| **In-app browser** | ${browserOk ? "Safe synthetic workflow (open local Glass Orchard Library page, snapshot excludes fake password, search \"glass orchard\" submits once, result updates, no toolbar injected); address bar safety checks pass." : "See failed checks below."} | **Real packaged Tauri/WebView2 window**, real downloads/file pickers and real signed-in sites were not run. | **Verify the packaged desktop app's in-app browser** in a build (load a synthetic/local page, use address bar, check private fields and one submission) if release sign-off requires the packaged WebView2 window; no real sites or accounts needed. |`);
  md.push("");

  md.push("## Environment and labels", "");
  md.push(`- Android emulator: **${env.labels.androidEmulator}** (SDK: ${env.android.sdkPresent ? "present" : "absent"}, AVD: ${env.android.avdPresent ? "present" : "absent"}, emulator binary: ${env.android.emulatorPresent ? "present" : "absent"}, Java: ${env.android.javaPresent ? "present" : "absent"}).`);
  md.push(`- Android physical device: **${env.labels.androidPhysical}** (adb: ${env.adb.found ? "found" : "not found"}; physical=${env.adb.physicalDevices}, emulator=${env.adb.emulatorDevices}, Quest=${env.adb.questDevices}; no serials recorded).`);
  md.push(`- Meta Quest headset: **${env.labels.questHeadset}**.`);
  md.push(`- In-app browser: **${env.labels.inAppBrowser}**.`);
  md.push(`- Headless browser: \`${data.environment.browserProduct || "unknown"}\`; Node \`${data.environment.node}\`.`);
  md.push("");

  md.push("## Automated checks", "");
  md.push("| Check | Result | Time | Evidence |");
  md.push("| --- | --- | --- | --- |");
  for (const c of existing) {
    md.push(`| existing: ${c.name} | ${c.ok ? "PASS" : "FAIL"} | ${(c.ms / 1000).toFixed(1)} s | ${c.ok ? (c.summary[c.summary.length - 1] || "passed").replace(/\|/g, "\\|") : (c.error || c.summary[c.summary.length - 1] || "failed").replace(/\|/g, "\\|")} |`);
  }
  for (const c of checks) {
    md.push(`| ${c.name} | ${c.ok ? "PASS" : "FAIL"} | ${(c.ms / 1000).toFixed(1)} s | ${c.ok ? "see details below" : (c.error || "").replace(/\|/g, "\\|")} |`);
  }
  if (!existing.length && !checks.length) md.push("| (none) | — | — | — |");
  md.push("");

  const web = checks.find((c) => c.name.startsWith("web:"));
  const webLive = checks.find((c) => c.name.startsWith("web live:"));
  md.push("## izukinova.ai (web surface)", "");
  if (web?.ok) {
    const d = web.details;
    md.push(`- Mobile layout: no horizontal overflow at ${d.layout.map((l) => `${l.viewport} (scrollWidth ${l.scrollWidth}px)`).join(", ")}; hero CTA stays in viewport; mobile menu opens (${d.mobileMenu.linkCount} links), fits and closes.`);
    md.push(`- Demo labels: \`#try\` = ${d.demoLabels.try}; \`#demo\` accessible label = "${d.demoLabels.animatedDemo}" with visible heading "See it work" and "Not a chat window" copy; \`#wake-demo\` group = "${d.demoLabels.wakeGroup}", note = "A preview only…"; zero iframes embedded in previews.`);
    md.push(`- Download links: Windows \`Izuki-Setup.exe\` (every \`a.dl\`), Android preview APK, iPhone test IPA and latest release page all present with visible labels; local \`app/\` resolves 200; help page links installer + release page.`);
    if (d.offlineMode?.blockedGithubReleaseMetadataRequests) md.push(`- Offline local mode: the homepage's own read-only GitHub release metadata fetch (${d.offlineMode.urls.join(", ")}) was blocked; the page still rendered with its fallback labels. Live mode allows this request.`);
  } else if (web) md.push(`- Local check failed: ${web.error}`);
  if (webLive?.ok) {
    const d = webLive.details;
    md.push(`- Live site: HTTP ${d.site.status} (${d.site.bytes} bytes); live Chromium at 390×844 has no horizontal overflow, hero CTA fits, mobile menu button visible; labels and all three download links still present. Live /vr/ HTTP ${d.vrRoute.status} (${d.vrRoute.pointsAtAppVr ? "points at ../app/?vr" : "missing app route"}); /app/ HTTP ${d.site.appStatus}.`);
    md.push(`- Latest GitHub release: \`${d.release.tag}\` (${d.release.publishedAt}), ${d.release.assetCount} assets. Referenced downloads checked with a 1 KiB range request: ${d.downloads.map((a) => `${a.asset} → HTTP ${a.httpStatus}${a.rangeHonored ? " (206 range)" : ""}, ${a.size} bytes in release`).join("; ")}.`);
    if (d.github.questWorkflow && !d.github.questWorkflow.error) md.push(`- Read-only CI metadata: latest \`quest.yml\` run on \`${d.github.questWorkflow.branch}\` at ${d.github.questWorkflow.createdAt} = ${d.github.questWorkflow.status}/${d.github.questWorkflow.conclusion}.`);
    if (d.github.mobileWorkflow && !d.github.mobileWorkflow.error) md.push(`- Read-only CI metadata: latest \`mobile.yml\` run on \`${d.github.mobileWorkflow.branch}\` at ${d.github.mobileWorkflow.createdAt} = ${d.github.mobileWorkflow.status}/${d.github.mobileWorkflow.conclusion}.`);
  } else if (webLive) md.push(`- Live check failed: ${webLive.error}`);
  else md.push("- Live checks not run (use `--live`).");
  md.push("");

  const onb = checks.find((c) => c.name.startsWith("android web layer: onboarding"));
  const remote = checks.find((c) => c.name.startsWith("android web layer: pairing consent"));
  md.push("## Android (web layer in mobile Chromium — NOT emulator / NOT physical device)", "");
  if (onb?.ok) {
    const d = onb.details;
    md.push(`- Onboarding: "${d.home.title}" heading; free-key link "${d.home.freeKeyLink.text}" → \`${d.home.freeKeyLink.href}\`; key field is a password field (${d.home.setupKeyField}); alternative free AI option present; no horizontal overflow at 390/360.`);
    md.push(`- Screen-reading consent: "${d.settings.consentLabel}" — starts off (screen reading and screen pictures); copy: ${d.settings.copy} Toggle stores \`izuki.screenOk=${d.settings.consentStoredAfterOptIn}\` on opt-in and \`${d.settings.consentStoredAfterOptOut}\` on opt-out. Policy links: ${d.settings.policyLinks.map((l) => l.text + "→" + l.href).join(", ")} (local pages 200).`);
    md.push(`- Pairing link UI: invalid link rejected with "${d.pairingLinkUi.invalidRejected}" and not stored; synthetic PC health check returns "${d.pairingLinkUi.syntheticHealthStatus}" via one read-only GET to \`${d.pairingLinkUi.syntheticRequests[0]?.tail}\` (fetch stubbed; no real PC contacted); valid link stored locally.`);
  } else if (onb) md.push(`- Onboarding/pairing UI check failed: ${onb.error}`);
  if (remote?.ok) {
    const d = remote.details;
    md.push(`- Pairing consent (\`docs/app/remote.js\` + local synthetic PC): opening remote does not pair; tapping Pair sends a 4-digit-comparable code (${d.pairingConsent.codeComparison}). PC denial shows "No one pressed Yes on the PC." and leaves no pass stored. PC approval saves the pass, closes the pair panel and polls synthetic status.`);
    md.push(`- Disconnect recovery: with the synthetic PC offline, tapping left shows "${d.disconnectRecovery.offlineNote}" and keeps the pairing; reconnecting clears the note and delivers exactly one click operation.`);
    md.push(`- Revoked pairing recovery: 401 pair error shows "${d.revokedRecovery.message}"; pairing again asks the PC operator again and succeeds.`);
  } else if (remote) md.push(`- Pairing consent/disconnect check failed: ${remote.error}`);
  md.push("- **Not run:** native Android install, system permission dialogs, foreground service/notification, Accessibility/overlay/wake word, native WebView update/disconnect, Play/internal-track signing. No emulator or physical device is available here.");
  md.push("");

  const questPreview = checks.find((c) => c.name.startsWith("quest: browser preview"));
  const questRecord = checks.find((c) => c.name.startsWith("quest: repo store"));
  md.push("## Meta Quest (browser preview vs headset vs Meta submission)", "");
  md.push("- **Browser preview (verified here, headless Chromium):**");
  if (questPreview?.ok) {
    const d = questPreview.details;
    md.push(`  - \`${d.route}\` launcher shows "${d.launcher.text}" with button "${d.launcher.button}"; guide step: ${d.guideStep}; 3D scene created (\`window.IzukiVr.scene\` present) on a ${d.scene.canvas?.width}×${d.scene.canvas?.height} canvas. No page JS exceptions; all requests stayed local.`);
  } else if (questPreview) md.push(`  - Failed: ${questPreview.error}`);
  md.push("- **Real headset installation / controller / hand input (NOT verified here):** no Quest connected; no install, WebXR session, controller, hand tracking, mic or camera check on a real headset. Repo docs state no one has tried a build on a real Quest yet.");
  md.push("- **Meta submission status (repo record + read-only metadata, NOT live dashboard):**");
  if (questRecord?.ok) {
    const d = questRecord.details;
    md.push(`  - Source: \`${d.source}\` recorded ${d.recordedDashboardDate}; listing ${d.storeListing}; first store build ${d.alphaBuild}.`);
    md.push(`  - ${d.submissionState}`);
    md.push(`  - Owner steps remaining: ${d.ownerStepsRemaining.map((s) => s).join("; ")}.`);
  } else if (questRecord) md.push(`  - Record check failed: ${questRecord.error}`);
  if (data.live.ran) {
    if (data.live.github?.questWorkflow && !data.live.github.questWorkflow.error) md.push(`  - GitHub Actions \`quest.yml\` latest main run: ${data.live.github.questWorkflow.createdAt}, ${data.live.github.questWorkflow.status}/${data.live.github.questWorkflow.conclusion}. This is workflow metadata, not store review status.`);
    if (data.live.release?.tag) md.push(`  - Latest public release is \`${data.live.release.tag}\` (${data.live.release.publishedAt}); the Alpha store build noted in docs is 1.0.13 (469013) and is separate from the public release tag.`);
  }
  md.push("- VR work already in flight was not edited or duplicated: #353 (VR quiz) is merged; #352 (VR preview fixes) remains open/conflicting. This pass reuses `quest-check.cjs`, `vr.test.cjs` (in `test:phone`) and `quest-store-art.cjs` browser flags.");
  md.push("");

  const inApp = checks.find((c) => c.name.startsWith("in-app browser:"));
  md.push("## In-app browser (safe workflow with synthetic data)", "");
  if (inApp?.ok) {
    const d = inApp.details;
    md.push(`- Fixture: ${d.fixture}.`);
    md.push(`- Snapshot: lists the search field; fake password value excluded (${d.snapshot.passwordExcluded}); no toolbar injected (${!d.snapshot.toolbarInjected}).`);
    md.push(`- Workflow: typed "${d.workflow.typed}" into the search field with submit=true → synthetic Search ran once (${d.workflow.submittedOnce}), result "${d.workflow.result}", URL stayed local (${d.workflow.stayedLocal}).`);
    md.push(`- Layer label: ${d.layerLabel}.`);
  } else if (inApp) md.push(`- Failed: ${inApp.error}`);
  md.push("- Existing address-bar checks (`tools/browser-bar-check.mjs`, 15 cases) and existing `tools/browser-check.cjs` browser fixtures confirm address routing, private fields, stale targets, one submission and no toolbar in the page when `--full` is run.");
  md.push("");

  md.push("## Notes and limits", "");
  md.push("- `--full` runs `npm run -s test:phone` and `node tools/browser-check.cjs`; build first with `npm run build` if `dist/` is absent (CI builds before these suites).");
  md.push("- No public deploy, store submission, merge, version bump, or device permission change was made.");
  md.push("- All synthetic PC tokens/passes and fixture names in this report are local test values; no real PC, account, API key, or device serial is included.");
  if (data.fatals?.length) md.push(`- Fatal harness errors: ${data.fatals.map((f) => f.error).join(" | ")}`);
  md.push("");

  if (data.screenshots.length) {
    md.push("## Screenshots", "");
    for (const name of data.screenshots) md.push(`- [${name}](shots/${name})`);
    md.push("");
  }
  md.push(`_Result: ${failed.length ? failed.length + " failed check(s) — see table" : "all automated checks passed"}. ${data.syntheticOnly ? "Synthetic data only." : ""}_`);
  return md.join("\n") + "\n";
}

async function main() {
  console.log(`Release readiness: synthetic/local${LIVE ? " + live read-only" : ""}${FULL ? " + full existing suites" : ""}`);
  console.log("Android label: " + ANDROID);
  const browserExecutable = findBrowser();

  runExisting("quest-check", "node", ["tools/quest-check.cjs"], 120000);
  runExisting("companion-check", "node", ["tools/companion-check.mjs"], 120000);
  runExisting("browser-bar-check", "node", ["tools/browser-bar-check.mjs"], 120000);
  runExisting("site-check-local", "node", ["tools/site-check.cjs"], 120000);
  if (LIVE) runExisting("site-check-live", "node", ["tools/site-check.cjs", "--live"], 180000);
  if (FULL) {
    runExisting("phone-tests", "npm", ["run", "-s", "test:phone"], 300000);
    const distIndex = path.join(ROOT, "dist", "index.html");
    if (!fs.existsSync(distIndex)) {
      const item = { name: "browser-check-existing", ok: false, ms: 0, exitCode: null, summary: ["dist/index.html is missing — run npm run build first (CI builds before browser-check.cjs)."] };
      report.existingChecks.push(item);
      console.error("FAIL existing:browser-check-existing — dist/index.html missing; run npm run build first");
    } else {
      runExisting("browser-check-existing", "node", ["tools/browser-check.cjs"], 360000, { IZUKI_TEST_BROWSER: browserExecutable });
    }
  }

  const pc = {
    token: "synthetic-release-readiness-token",
    pass: "synthetic-pass-value-0123456789",
    mode: "deny",
    linkRequests: [],
    ops: [],
    statusCalls: 0,
    unauthorized: 0,
  };
  let server;
  let browser;
  try {
    server = await startTestServer(ROOT, pc);
    browser = await launchBrowser(browserExecutable, { shotsDir: SHOTS });
    report.environment.browserProduct = browser.product;
    await browser.setBlockedUrls(["https://*", "wss://*"]);
    await checkLocalWebsite({ origin: server.origin, browser });
    await checkAndroidOnboarding({ origin: server.origin, browser });
    await checkAndroidRemote({ origin: server.origin, browser, pc });
    await checkInAppBrowser({ origin: server.origin, browser });
    await checkQuestPreview({ origin: server.origin, browser });
    await checkQuestRecord();
    if (LIVE) await checkLive({ origin: server.origin, browser });
  } catch (error) {
    const message = cleanText(error && error.message ? error.message : error);
    report.fatals.push({ error: message });
    console.error("FATAL harness error: " + message);
  } finally {
    if (browser) {
      for (const name of browser.shotsWritten) if (!report.screenshots.includes(name)) report.screenshots.push(name);
      await browser.close();
    }
    if (server) await new Promise((resolve) => server.server.close(resolve));
  }

  report.screenshots = [...new Set(report.screenshots)];
  const failures = [...report.existingChecks.filter((c) => !c.ok), ...report.browserChecks.filter((c) => !c.ok), ...report.fatals];
  report.summary = { ok: failures.length === 0, failedChecks: failures.length, totalChecks: report.existingChecks.length + report.browserChecks.length };
  const json = JSON.stringify(report, null, 2) + "\n";
  assertSanitized(json);
  if (OUT) {
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, json);
    console.log(`Wrote ${OUT.startsWith(ROOT + path.sep) ? path.relative(ROOT, OUT) : path.basename(OUT)}`);
  }
  if (MD) {
    const markdown = buildMarkdown(report);
    assertSanitized(markdown);
    fs.mkdirSync(path.dirname(MD), { recursive: true });
    fs.writeFileSync(MD, markdown);
    console.log(`Wrote ${MD.startsWith(ROOT + path.sep) ? path.relative(ROOT, MD) : path.basename(MD)}`);
  }
  console.log(`Summary: ${report.summary.totalChecks} checks, ${failures.length} failed${LIVE ? " (live)" : ""}${FULL ? " (full)" : ""}`);
  for (const c of failures) console.error(`- FAILED: ${c.name}: ${c.error || c.summary?.[c.summary.length - 1] || "failed"}`);
  process.exit(failures.length ? 1 : 0);
}

await main();

// Smart Connect for the phone and web app: the same reader as the PC's
// keys.rs (read_setup), line for line. A pasted setup (a key, a cURL or code
// example, an .env, JSON/YAML/TOML) becomes: which AI service, its address,
// model and key, plus what's missing. It reads text only: nothing in it is
// run, opened or sent. Both readers pass tools/connect-cases.json
// (tools/phone-check/connect.test.cjs here, a Rust test on the PC).
(() => {
  "use strict";

  const API_HOSTS = [
    ["generativelanguage.googleapis.com", "gemini"],
    ["api.groq.com", "groq"],
    ["openrouter.ai", "openrouter"],
    ["integrate.api.nvidia.com", "nvidia"],
    ["ai.api.nvidia.com", "nvidia"],
    ["api.mistral.ai", "mistral"],
    ["api.openai.com", "openai"],
    ["api.anthropic.com", "anthropic"],
    ["api.x.ai", "xai"],
    ["api.llama.com", "meta"],
  ];
  const BRAIN_KEYS = ["gemini", "groq", "openrouter", "anthropic", "xai", "nvidia", "openai"];
  const LABELS = { gemini: "Google Gemini key", groq: "Groq key", openrouter: "OpenRouter key", anthropic: "Anthropic (Claude) key", xai: "Grok (xAI) key", nvidia: "NVIDIA key", openai: "OpenAI key" };

  const tokenish = (s) => /^[A-Za-z0-9_-]*$/.test(s);
  /** keys.rs `recognise`, for AI keys: what kind of key this word is. */
  function recognise(text) {
    let t = String(text || "").trim();
    if (t.startsWith("Authorization:")) t = t.slice(14).trim();
    if (t.startsWith("Bearer ")) t = t.slice(7).trim();
    t = t.replace(/^["']+|["']+$/g, "");
    if (t.length < 20 || t.length > 300 || /\s/.test(t)) return null;
    if (t.startsWith("AIza") && t.length === 39 && tokenish(t)) return "gemini";
    if (t.startsWith("AQ.") && t.length - 3 >= 40 && t.length - 3 <= 80 && tokenish(t.slice(3))) return "gemini";
    if (t.startsWith("gsk_") && t.length >= 40 && tokenish(t)) return "groq";
    if (t.startsWith("sk-or-") && t.length >= 40 && tokenish(t)) return "openrouter";
    if (t.startsWith("sk-ant-") && t.length >= 40 && tokenish(t)) return "anthropic";
    if (t.startsWith("xai-") && t.length >= 40 && tokenish(t)) return "xai";
    if (t.startsWith("nvapi-") && t.length >= 40 && tokenish(t)) return "nvidia";
    if (t.startsWith("sk-") && t.length >= 40 && tokenish(t)) return "openai";
    return null;
  }

  /** ext.rs `host_of`. */
  function hostOf(url) {
    const i = url.indexOf("://");
    const rest = i < 0 ? "" : url.slice(i + 3);
    const authority = rest.split(/[/?#]/)[0] || "";
    const host = (authority.split("@").pop() || "").split(":")[0].toLowerCase();
    return host.startsWith("www.") ? host.slice(4) : host;
  }

  const ipv4 = (h) => {
    const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(h);
    return m && m.slice(1).every((n) => Number(n) <= 255) ? m.slice(1).map(Number) : null;
  };
  /** transport.rs `is_local`: the address names this PC/phone itself. */
  function isLocal(url) {
    let h;
    try { h = new URL(/:\/\//.test(url) ? url : "http://" + url).hostname; } catch { return false; }
    h = h.replace(/^\[|\]$/g, "").toLowerCase();
    const v4 = ipv4(h);
    return h === "localhost" || h === "::1" || h === "::" || (v4 && (v4[0] === 127 || v4.every((n) => n === 0)));
  }

  /** Every `name: value` / `name = value`, in order. */
  function pairs(text) {
    const out = [];
    const isName = (c) => /[A-Za-z0-9_.-]/.test(c);
    const read = (from) => {
      const q = text[from];
      if (q === '"' || q === "'" || q === "`") {
        const stop = text.indexOf(q, from + 1);
        const end = stop < 0 ? text.length : stop;
        return [text.slice(from + 1, end), end];
      }
      let end = from;
      while (end < text.length && !/\s/.test(text[end]) && !",;)}".includes(text[end])) end++;
      return [text.slice(from, end).replace(/^["'`]+|["'`]+$/g, ""), end];
    };
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (c !== ":" && c !== "=") continue;
      const next = text[i + 1] || " ";
      if (next === "=" || next === ">" || (c === ":" && (next === "/" || next === ":")) || (i > 0 && "=!<>:".includes(text[i - 1]))) continue;
      let j = i;
      while (j > 0 && text[j - 1] === " ") j--;
      if (j > 0 && (text[j - 1] === '"' || text[j - 1] === "'")) j--;
      const end = j;
      while (j > 0 && isName(text[j - 1])) j--;
      if (j === end) continue;
      const name = text.slice(j, end).split(".").pop().toLowerCase();
      let k = i + 1;
      while (k < text.length && text[k] === " ") k++;
      if (k >= text.length) continue;
      let [value, stop] = read(k);
      if (value.startsWith("Bearer ") || value.startsWith("bearer ")) value = value.slice(7).trim();
      else if (value.toLowerCase() === "bearer") {
        let m = stop;
        while (m < text.length && text[m] === " ") m++;
        if (m < text.length) value = read(m)[0];
      }
      out.push([name, value.trim()]);
    }
    return out;
  }

  function urls(text) {
    const out = [];
    const re = /https?:\/\/[^\s"'`<>)\]},\\]*/g;
    let m;
    while ((m = re.exec(text))) out.push(m[0].replace(/[.;]+$/, ""));
    return out;
  }

  const looksLikeApi = (url) => {
    const u = url.toLowerCase();
    const host = hostOf(u);
    return API_HOSTS.some(([h]) => h === host) || host.startsWith("api.") || u.includes(":11434") ||
      ["/v1", "/v1beta", "/api/", "/openai", "/chat/completions", "/inference"].some((p) => u.includes(p));
  };
  const providerOf = (url) => {
    const host = hostOf(url);
    const known = API_HOSTS.find(([h]) => h === host);
    if (known) return known[1];
    if (url.includes(":11434") && isLocal(url)) return "ollama";
    return "custom";
  };

  /** keys.rs `safe_base`: https, or http to this device; never a sign-in in the address or the local network. */
  function safeBase(url) {
    let u;
    try { u = new URL(url); } catch { return { err: "That web address isn't complete." }; }
    const host = u.hostname.toLowerCase();
    const local = isLocal(url);
    if (u.username || u.password) return { err: "That address has a sign-in inside it. Izuki won't use addresses like that." };
    const bare = host.replace(/^\[|\]$/g, "");
    const v4 = ipv4(bare);
    let inward;
    if (v4) inward = v4[0] === 10 || (v4[0] === 172 && v4[1] >= 16 && v4[1] <= 31) || (v4[0] === 192 && v4[1] === 168) || (v4[0] === 169 && v4[1] === 254) || v4.every((n) => n === 0) || (v4[0] === 100 && (v4[1] & 0xc0) === 64);
    else if (bare.includes(":")) inward = /^f[cd]/i.test(bare) || /^fe[89ab]/i.test(bare);
    else inward = [".local", ".internal", ".lan", ".home", ".corp"].some((t) => host.endsWith(t));
    if (inward && !local) return { err: "That address is on a local network, not the internet or this PC. Add it by hand under Settings → Custom endpoint if you meant it." };
    if (u.protocol !== "https:" && !(u.protocol === "http:" && local)) return { err: "Izuki only connects to an online AI over a secure (https) address." };
    let path = u.pathname;
    for (const end of ["/chat/completions", "/completions", "/responses", "/embeddings", "/messages", "/models"]) {
      const at = path.indexOf(end);
      if (at >= 0) path = path.slice(0, at);
    }
    return { base: `${u.protocol.slice(0, -1)}://${host}${u.port ? ":" + u.port : ""}${path.replace(/\/+$/, "")}` };
  }

  const modelInUrl = (url) => {
    const at = url.indexOf("/models/");
    if (at < 0) return null;
    const m = url.slice(at + 8).split(/[:/?#]/)[0].trim();
    return m || null;
  };
  const keyName = (n) => !n.endsWith("tokens") &&
    (n === "key" || n === "authorization" || n === "apikey" || n.endsWith("_key") || n.endsWith("-key") || n.endsWith("apikey") || n.endsWith("token"));
  const modelName = (n) => ["model", "model_name", "model_id", "modelname", "modelid"].includes(n) || n.endsWith("_model") || n.endsWith("-model");
  const placeholder = (v) => {
    const l = v.toLowerCase();
    return !v || /^[$<{%[]/.test(v) ||
      ["environ", "getenv", "process.env", "env(", "your", "xxxx", "...", "…", "required", "replace_", "insert_", "_here", "-here", " here"].some((w) => l.includes(w)) ||
      (v.includes("_") && /^[A-Z0-9_]+$/.test(v));
  };
  const envName = (v) => {
    const words = v.split(/[^A-Z0-9_]/).filter((w) => w.length >= 3 && /[A-Z]/.test(w));
    if (!words.length) return null;
    const rank = (w) => (/KEY|TOKEN/.test(w) ? 1000 : 0) + w.length;
    return words.reduce((best, w) => (rank(w) >= rank(best) ? w : best));
  };
  const plausibleKey = (v) => v.length >= 16 && v.length <= 300 && !v.startsWith("http") && /^[A-Za-z0-9\-_.|:+/=]+$/.test(v) && /\d/.test(v) && /[A-Za-z]/.test(v);

  /** Read a pasted setup. Never throws: what it can't find is in `missing`. */
  function read(input) {
    const text = Array.from(String(input || "")).slice(0, 64 * 1024).join("");
    const s = { provider: null, base_url: null, model: null, key: null, key_shown: null, sends_to: null, missing: [], problems: [], notes: [] };
    const ps = pairs(text);
    const us = urls(text);

    let env = null, key = null;
    for (const [name, value] of ps) {
      if (!keyName(name)) continue;
      if (placeholder(value)) env = env || envName(value);
      else if (key === null && plausibleKey(value)) key = value;
    }
    if (key === null) key = text.split(/[\s"'`,;()[\]{}<>=\\]/).find((w) => BRAIN_KEYS.includes(recognise(w))) || null;
    const keyKind = key && BRAIN_KEYS.includes(recognise(key)) ? recognise(key) : null;

    const api = us.find(looksLikeApi) || null;
    const named = us.map((u) => (API_HOSTS.find(([h]) => hostOf(u) === h) || [])[1]).find(Boolean) || null;
    const words = text.split(/\s+/).filter(Boolean);
    let ollamaModel = null;
    for (let i = 0; i + 2 < words.length; i++) if (words[i] === "ollama" && (words[i + 1] === "run" || words[i + 1] === "pull")) { ollamaModel = words[i + 2]; break; }
    const fromHost = api ? providerOf(api) : null;
    const provider = fromHost || named || keyKind || (ollamaModel ? "ollama" : null);

    const pm = ps.find(([n, v]) => modelName(n) && !placeholder(v) && v && v.length <= 200 && !/\s/.test(v));
    let cli = null;
    for (let i = 0; i + 1 < words.length; i++) if (words[i] === "--model") { cli = words[i + 1].replace(/^["']+|["']+$/g, ""); break; }
    s.model = (pm && pm[1]) || us.map(modelInUrl).find(Boolean) || cli || ollamaModel;

    if (provider === "meta") s.problems.push("Meta closed its Llama API in July 2026, so this can't connect. Llama models still work through Groq, NVIDIA or Ollama.");
    if (keyKind && fromHost && keyKind !== "openai" && keyKind !== fromHost) {
      s.problems.push(`That's a ${LABELS[keyKind] || "known"} key, but the address is ${hostOf(api)}. Izuki only sends a key to the service it belongs to.`);
      key = null;
    }
    if (provider === "custom") {
      if (api) {
        const r = safeBase(api);
        if (r.err) s.problems.push(r.err);
        else { s.sends_to = hostOf(r.base); s.base_url = r.base; }
      }
    } else if (provider) {
      s.sends_to = provider === "ollama" ? "this PC" : (API_HOSTS.find(([, id]) => id === provider) || [])[0] || null;
    }

    const local = provider === "ollama" || (s.base_url !== null && isLocal(s.base_url));
    if (!provider) s.missing.push("which AI service this is for (its web address or its key)");
    else if (provider === "custom" && s.base_url === null && !s.problems.length) s.missing.push("the service's API address (it often ends in /v1)");
    if (provider === "custom" && !s.model) s.missing.push("the model's name");
    if (key === null && !local && provider !== "meta") {
      s.missing.push(env ? `your key itself: the example reads it from ${env}, so copy the key from the service's website` : "your key");
    }
    const lower = text.toLowerCase();
    if (["pip install", "npm install", "npm i ", "npx ", "| sh", "| bash", "iex", "invoke-expression", "irm ", "iwr ", "winget install", "brew install", "curl -fssl"].some((w) => lower.includes(w))) {
      s.notes.push("It also has a command that installs or runs something. Izuki never runs pasted commands, and doesn't need it to connect.");
    }
    if (key !== null) {
      const c = Array.from(key);
      s.key_shown = c.length > 12 ? c.slice(0, 6).join("") + "…" + c.slice(-4).join("") : "…";
    }
    s.key = key;
    s.model = s.model || null;
    s.provider = provider;
    return s;
  }

  window.IzukiConnect = { read };
})();

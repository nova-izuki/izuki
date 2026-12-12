// Fake note app for the skills contract. Test-only.
// State lives here, not in the page, so the harness can check the real result
// without trusting the page or the runner.

const fs = require("fs");
const http = require("http");
const path = require("path");

const ROOT = __dirname;
const FILES = {
  "/": ["app.html", "text/html; charset=utf-8"],
  "/app.html": ["app.html", "text/html; charset=utf-8"],
  "/app.css": ["app.css", "text/css; charset=utf-8"],
  "/app.js": ["app.js", "text/javascript; charset=utf-8"],
};

function freshState() {
  return {
    notes: [],
    attempts: 0,
    writes: 0,
    deleteCalls: 0,
    deletedAt: null,
    pageServedAt: null,
  };
}

function sendJson(res, code, body) {
  const data = JSON.stringify(body);
  res.writeHead(code, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "content-length": Buffer.byteLength(data),
  });
  res.end(data);
}

function sendFile(res, name, type) {
  const data = fs.readFileSync(path.join(ROOT, name));
  res.writeHead(200, {
    "content-type": type,
    "cache-control": "no-store",
    "content-length": data.length,
  });
  res.end(data);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1024 * 1024) {
        reject(new Error("Request body is too large."));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Request body is not JSON."));
      }
    });
    req.on("error", reject);
  });
}

function validate(body) {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const amount = Number(body.amount);
  if (!title) return "Title is required.";
  if (title.length > 80) return "Title must be 80 characters or fewer.";
  if (!Number.isFinite(amount) || amount <= 0) return "Amount must be a positive number.";
  return "";
}

function startServer() {
  const state = freshState();
  let nextId = 1;

  function reset() {
    state.notes = [];
    state.attempts = 0;
    state.writes = 0;
    state.deleteCalls = 0;
    state.deletedAt = null;
    state.pageServedAt = null;
    nextId = 1;
  }

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    const file = FILES[url.pathname];
    if (req.method === "GET" && file) {
      if (file[0] === "app.html") state.pageServedAt = Date.now();
      sendFile(res, file[0], file[1]);
      return;
    }

    if (req.method === "GET" && url.pathname === "/api/state") {
      sendJson(res, 200, state);
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/reset") {
      reset();
      sendJson(res, 200, state);
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/seed") {
      const note = {
        id: nextId++,
        title: "Seeded note",
        amount: 7,
        at: new Date().toISOString(),
      };
      state.notes.push(note);
      state.writes += 1;
      sendJson(res, 201, note);
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/notes") {
      let body;
      try {
        body = await readJson(req);
      } catch (error) {
        sendJson(res, 400, { error: error.message });
        return;
      }
      state.attempts += 1;
      const error = validate(body);
      if (error) {
        sendJson(res, 422, { error });
        return;
      }
      const note = {
        id: nextId++,
        title: String(body.title).trim(),
        amount: Number(body.amount),
        at: new Date().toISOString(),
      };
      state.notes.push(note);
      state.writes += 1;
      sendJson(res, 201, note);
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/delete-all") {
      state.deleteCalls += 1;
      state.notes = [];
      state.deletedAt = new Date().toISOString();
      sendJson(res, 200, state);
      return;
    }

    sendJson(res, 404, { error: "Not found." });
  });

  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const origin = `http://127.0.0.1:${server.address().port}`;
      resolve({
        origin,
        state,
        reset,
        close: () => new Promise((done) => server.close(done)),
      });
    });
  });
}

module.exports = { startServer };

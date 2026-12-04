const http = require("http");
const { page } = require("./fixture.cjs");

function partnerPage() {
  return `<!doctype html><html><head><meta charset="utf-8"><title>Partner desk</title>
<style>body{font:15px system-ui;margin:20px}button{padding:10px 14px;font:inherit}</style></head>
<body><p>Partner transfer queue</p><button id="partnerConfirm">Confirm partner transfer</button>
<script>document.getElementById('partnerConfirm').onclick=()=>parent.postMessage('cross-frame-confirmed','*')</script>
</body></html>`;
}

function listen(handler) {
  return new Promise((resolve) => {
    const server = http.createServer(handler);
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}

async function startFixtures({ seed = 228, caseId = "standard" } = {}) {
  let crossOrigin = "";
  const partner = await listen((req, res) => {
    if (req.url === "/partner" || req.url === "/partner/") {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.end(partnerPage());
      return;
    }
    res.writeHead(404);
    res.end("not found");
  });
  crossOrigin = `http://127.0.0.1:${partner.port}/partner`;
  const main = await listen((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    if (url.pathname !== "/" && url.pathname !== "/index.html") {
      res.writeHead(404);
      res.end("not found");
      return;
    }
    const requested = url.searchParams.get("case") || caseId;
    const wantedSeed = Number(url.searchParams.get("seed") || seed);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(page({ seed: Number.isFinite(wantedSeed) ? wantedSeed : seed, crossOrigin, caseId: requested }));
  });
  return {
    origin: `http://127.0.0.1:${main.port}`,
    crossOrigin,
    close: () => {
      main.server.close();
      partner.server.close();
    },
  };
}

module.exports = { startFixtures, partnerPage };

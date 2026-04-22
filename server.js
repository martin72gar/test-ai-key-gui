// Simple static + proxy server (no external dependencies).
// Run with:  node server.js
// Then open: http://localhost:3000

const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const UPSTREAM_HOST = "ai.semutssh.com";
const UPSTREAM_PATH = "/v1/chat/completions";

const server = http.createServer((req, res) => {
  // --- API proxy ---
  if (req.method === "POST" && req.url === "/api/chat") {
    const options = {
      hostname: UPSTREAM_HOST,
      port: 443,
      path: UPSTREAM_PATH,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": req.headers["authorization"] || "",
      },
    };

    const upstream = https.request(options, (upstreamRes) => {
      res.writeHead(upstreamRes.statusCode || 500, {
        "Content-Type": upstreamRes.headers["content-type"] || "application/json",
      });
      upstreamRes.pipe(res);
    });

    upstream.on("error", (err) => {
      console.error("Upstream error:", err.message);
      res.writeHead(502, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: { message: "Upstream error: " + err.message } }));
    });

    req.pipe(upstream);
    return;
  }

  // --- Static files ---
  if (req.method === "GET") {
    let filePath = req.url === "/" ? "/index.html" : req.url;
    filePath = path.join(__dirname, filePath.split("?")[0]);

    // Prevent directory traversal
    if (!filePath.startsWith(__dirname)) {
      res.writeHead(403);
      return res.end("Forbidden");
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { "Content-Type": "text/plain" });
        return res.end("Not found");
      }
      const ext = path.extname(filePath).toLowerCase();
      const mime = {
        ".html": "text/html; charset=utf-8",
        ".js": "application/javascript",
        ".css": "text/css",
        ".json": "application/json",
        ".png": "image/png",
        ".ico": "image/x-icon",
      }[ext] || "application/octet-stream";
      res.writeHead(200, { "Content-Type": mime });
      res.end(data);
    });
    return;
  }

  res.writeHead(405);
  res.end("Method Not Allowed");
});

server.listen(PORT, () => {
  console.log(`\n  ✅ SemutSSH AI Chat GUI running at:`);
  console.log(`     http://localhost:${PORT}\n`);
  console.log(`  Proxying POST /api/chat -> https://${UPSTREAM_HOST}${UPSTREAM_PATH}\n`);
  console.log(`  Press Ctrl+C to stop.\n`);
});

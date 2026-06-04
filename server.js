const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT || 4317);
const ROOT = __dirname;
const sessions = new Set();

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon"
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, headers);
  res.end(body);
}

function sendJson(res, status, data) {
  send(res, status, JSON.stringify(data), { "Content-Type": "application/json; charset=utf-8" });
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 10000) {
        req.destroy();
        reject(new Error("Request body too large"));
      }
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
  });
}

function requestJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (apiRes) => {
        let body = "";
        apiRes.on("data", (chunk) => {
          body += chunk;
        });
        apiRes.on("end", () => {
          try {
            const data = JSON.parse(body);
            if (apiRes.statusCode < 200 || apiRes.statusCode >= 300) {
              reject(new Error(data.error?.message || "YouTube API request failed"));
              return;
            }
            resolve(data);
          } catch (error) {
            reject(error);
          }
        });
      })
      .on("error", reject);
  });
}

async function handleLogin(req, res) {
  try {
    const body = await readJson(req);
    const name = String(body.name || "").trim();
    const pin = String(body.pin || "").trim();
    if (!name || pin.length < 4) {
      sendJson(res, 400, { error: "Enter a name and a 4 digit PIN." });
      return;
    }
    const token = crypto.randomBytes(24).toString("hex");
    sessions.add(token);
    sendJson(res, 200, { token, name });
  } catch (error) {
    sendJson(res, 400, { error: "Could not read login details." });
  }
}

async function handleYoutubeSearch(req, res, url) {
  const apiKey = process.env.YOUTUBE_API_KEY;
  const q = String(url.searchParams.get("q") || "").trim();
  if (!apiKey) {
    sendJson(res, 503, { error: "YOUTUBE_API_KEY is not set on the backend." });
    return;
  }
  if (!q) {
    sendJson(res, 400, { error: "Search query is required." });
    return;
  }

  try {
    const endpoint = new URL("https://www.googleapis.com/youtube/v3/search");
    endpoint.searchParams.set("part", "snippet");
    endpoint.searchParams.set("type", "video");
    endpoint.searchParams.set("videoCategoryId", "10");
    endpoint.searchParams.set("maxResults", "8");
    endpoint.searchParams.set("q", q);
    endpoint.searchParams.set("key", apiKey);
    const data = await requestJson(endpoint);
    const items = (data.items || []).map((item) => ({
      videoId: item.id?.videoId || "",
      title: item.snippet?.title || "Untitled video",
      channel: item.snippet?.channelTitle || "YouTube",
      thumbnail: item.snippet?.thumbnails?.medium?.url || item.snippet?.thumbnails?.default?.url || ""
    }));
    sendJson(res, 200, { items });
  } catch (error) {
    sendJson(res, 502, { error: error.message || "YouTube search failed." });
  }
}

function serveStatic(req, res, url) {
  const requested = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const filePath = path.normalize(path.join(ROOT, requested));
  if (!filePath.startsWith(ROOT)) {
    send(res, 403, "Forbidden", { "Content-Type": "text/plain; charset=utf-8" });
    return;
  }
  fs.readFile(filePath, (error, data) => {
    if (error) {
      send(res, 404, "Not found", { "Content-Type": "text/plain; charset=utf-8" });
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    send(res, 200, data, {
      "Content-Type": types[ext] || "application/octet-stream",
      "Cache-Control": ext === ".html" ? "no-store" : "public, max-age=3600"
    });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (req.method === "GET" && url.pathname === "/api/health") {
    sendJson(res, 200, { ok: true, youtubeConfigured: Boolean(process.env.YOUTUBE_API_KEY) });
    return;
  }
  if (req.method === "POST" && url.pathname === "/api/login") {
    await handleLogin(req, res);
    return;
  }
  if (req.method === "GET" && url.pathname === "/api/youtube/search") {
    await handleYoutubeSearch(req, res, url);
    return;
  }
  if (req.method === "GET") {
    serveStatic(req, res, url);
    return;
  }
  sendJson(res, 405, { error: "Method not allowed." });
});

server.listen(PORT, () => {
  console.log(`Song Alarm App running at http://localhost:${PORT}`);
  if (!process.env.YOUTUBE_API_KEY) {
    console.log("YouTube search is disabled until YOUTUBE_API_KEY is set.");
  }
});

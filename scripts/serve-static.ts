import { readFile, stat } from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST_DIR = path.join(ROOT_DIR, "dist");
const HOST = process.env.HOST ?? "127.0.0.1";
const PORT = Number(process.env.PORT ?? "4321");

const MIME_TYPES: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

async function resolveSafeDistFile(urlPath: string): Promise<string | null> {
  const decoded = decodeURIComponent(urlPath.split("?")[0]?.split("#")[0] ?? "/");
  const normalizedRel = decoded.replace(/^\/+/, "");
  const candidate = path.resolve(DIST_DIR, normalizedRel);

  const relCheck = path.relative(DIST_DIR, candidate);
  if (relCheck.startsWith("..") || path.isAbsolute(relCheck)) {
    return null;
  }

  try {
    const info = await stat(candidate);
    if (info.isFile()) {
      return candidate;
    }
    if (info.isDirectory()) {
      const idx = path.join(candidate, "index.html");
      const idxInfo = await stat(idx);
      return idxInfo.isFile() ? idx : null;
    }
  } catch {
    const htmlFallback = path.join(candidate, "index.html");
    try {
      const idxInfo = await stat(htmlFallback);
      return idxInfo.isFile() ? htmlFallback : null;
    } catch {
      return null;
    }
  }
  return null;
}

const server = http.createServer(async (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Method Not Allowed");
    return;
  }

  const target = await resolveSafeDistFile(req.url ?? "/");
  if (!target) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
    return;
  }

  const ext = path.extname(target).toLowerCase();
  const contentType = MIME_TYPES[ext] ?? "application/octet-stream";
  const body = await readFile(target);

  res.writeHead(200, {
    "Content-Type": contentType,
    "Content-Length": body.byteLength,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-cache",
  });

  if (req.method === "HEAD") {
    res.end();
    return;
  }
  res.end(body);
});

server.listen(PORT, HOST, () => {
  console.log(`[serve-static] Serving ${DIST_DIR} at http://${HOST}:${PORT}/`);
});

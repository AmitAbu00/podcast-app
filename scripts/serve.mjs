// Serves the built site in out/ the way Vercel does: /drive -> drive.html, unknown -> 404.html.
// Usage: node scripts/serve.mjs [port]
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const root = join(import.meta.dirname, "..", "out");
const port = Number(process.argv[2] ?? 3400);
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2", ".txt": "text/plain", ".svg": "image/svg+xml", ".ico": "image/x-icon" };

async function file(path) {
  try {
    if ((await stat(path)).isFile()) return path;
  } catch {}
  return null;
}

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://x");
  const clean = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, "");
  const base = join(root, clean);
  const found = (await file(base)) ?? (await file(base + ".html")) ?? (await file(join(base, "index.html")));
  const path = found ?? join(root, "404.html");
  res.writeHead(found ? 200 : 404, { "content-type": types[extname(path)] ?? "application/octet-stream" });
  res.end(await readFile(path));
}).listen(port, () => console.log(`Serving out/ on http://localhost:${port}`));

#!/usr/bin/env node
// Servidor estático mínimo (sem dependências) para a pasta `out/` gerada por `next build`.
// Uso: node scripts/serve-static.mjs [porta]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "out");
const port = Number(process.argv[2] || process.env.PORT || 3000);

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".map": "application/json",
};

if (!fs.existsSync(root)) {
  console.error("Pasta out/ não encontrada. Execute `npm run build` primeiro.");
  process.exit(1);
}

function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0]);
  const target = path.normalize(path.join(root, clean));
  if (!target.startsWith(root)) return null; // bloqueia path traversal
  const candidates = [target, path.join(target, "index.html"), `${target}.html`];
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  }
  return null;
}

const securityHeaders = {
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
};

http
  .createServer((req, res) => {
    const file = resolveFile(req.url || "/");
    if (file) {
      res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream", ...securityHeaders });
      fs.createReadStream(file).pipe(res);
      return;
    }
    const notFound = path.join(root, "404.html");
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8", ...securityHeaders });
    if (fs.existsSync(notFound)) fs.createReadStream(notFound).pipe(res);
    else res.end("Não encontrado");
  })
  .listen(port, () => console.log(`CTG Breathe disponível em http://localhost:${port}`));

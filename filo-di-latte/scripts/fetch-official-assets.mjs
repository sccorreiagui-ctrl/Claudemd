#!/usr/bin/env node
// Baixa os arquivos listados em src/data/assets-manifest.json para public/media/.
// Uso:  npm run assets:fetch [-- --base=https://host --only=prefixo --dry-run]
// Não contorna controles de acesso: apenas lê URLs públicas listadas no manifesto.
// Não altera o campo "authorization": baixar não equivale a ter autorização; ela vem da proprietária (ver docs/ASSETS_PENDING.md).
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const manifestPath = join(root, "src/data/assets-manifest.json");
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? true];
  }),
);

export function imageSize(buf) {
  // PNG
  if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), format: "png" };
  }
  // WebP (RIFF....WEBP)
  if (buf.length > 30 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
    const kind = buf.toString("ascii", 12, 16);
    if (kind === "VP8X") {
      return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3), format: "webp" };
    }
    if (kind === "VP8 ") {
      return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff, format: "webp" };
    }
    if (kind === "VP8L") {
      const b = buf.readUInt32LE(21);
      return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1, format: "webp" };
    }
  }
  return { width: null, height: null, format: null };
}

async function main() {
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const base = args.base ?? manifest.origin;
  const outDir = join(root, "public/media");
  mkdirSync(outDir, { recursive: true });
  let ok = 0;
  let failed = 0;
  for (const asset of manifest.assets) {
    if (args.only && !asset.id.startsWith(args.only)) continue;
    const url = `${base}${encodeURI(asset.originalPath)}`;
    if (args["dry-run"]) {
      console.log(`[dry-run] ${asset.id} <- ${url}`);
      continue;
    }
    try {
      const res = await fetch(url, { headers: { "user-agent": "CTG-asset-audit/1.0" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const type = res.headers.get("content-type") ?? "";
      if (!type.startsWith("image/")) throw new Error(`content-type inesperado: ${type}`);
      const buf = Buffer.from(await res.arrayBuffer());
      const file = `${asset.id}${extname(asset.originalPath) || ".bin"}`;
      writeFileSync(join(outDir, file), buf);
      const dim = imageSize(buf);
      Object.assign(asset, {
        localPath: `/media/${file}`,
        bytes: buf.length,
        sha256: createHash("sha256").update(buf).digest("hex"),
        width: dim.width,
        height: dim.height,
        format: dim.format ?? asset.format,
      });
      ok++;
      console.log(`ok   ${asset.id} ${buf.length}B ${dim.width}x${dim.height}`);
    } catch (err) {
      failed++;
      console.error(`FAIL ${asset.id}: ${err.message}`);
    }
  }
  if (!args["dry-run"]) {
    writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
    console.log(`\n${ok} baixados, ${failed} falhas. Manifesto atualizado.`);
    console.log("Lembrete: arquive o comprovante da autorização da proprietária (ver docs/ASSETS_PENDING.md).");
  }
  if (failed) process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();

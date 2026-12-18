// Baixa a sequência 360° do hero para public/media/seq/... durante o build (as fotos não são versionadas).
// Uso: SEQUENCE_BASE_URL=https://armazenamento-privado/seq node scripts/fetch-sequence.mjs
// Sem `enabled` no manifesto ou sem SEQUENCE_BASE_URL, não faz nada. Falha (exit 1) se faltar algum quadro,
// para nunca publicar uma sequência incompleta; o build usa `;`, então o site cai para a foto estática.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(await readFile(join(root, "src/data/sequence.json"), "utf8"));
const base = (process.env.SEQUENCE_BASE_URL ?? "").replace(/\/$/, "");

if (!cfg.enabled) {
  console.log("[sequence] desabilitada no manifesto — nada a baixar");
  process.exit(0);
}
if (!base) {
  console.log(`[sequence] SEQUENCE_BASE_URL ausente — usando os quadros já presentes em public${cfg.dir}`);
  process.exit(0);
}

const out = join(root, "public", cfg.dir);
await mkdir(out, { recursive: true });
let ok = 0;
const bad = [];
for (let i = 0; i < cfg.count; i++) {
  const name = cfg.pattern.replace("{n}", String(i + 1).padStart(cfg.pad, "0"));
  try {
    const res = await fetch(`${base}/${name}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await writeFile(join(out, name), Buffer.from(await res.arrayBuffer()));
    ok++;
  } catch (e) {
    bad.push(`${name} (${e instanceof Error ? e.message : e})`);
  }
}
console.log(`[sequence] ${ok}/${cfg.count} quadros baixados`);
if (bad.length) {
  console.error(`[sequence] falhas: ${bad.slice(0, 5).join(", ")}${bad.length > 5 ? "…" : ""}`);
  process.exit(1);
}

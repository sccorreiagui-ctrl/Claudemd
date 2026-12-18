import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

type Result = { code: number; out: string };
const run = (cwd: string, env: Record<string, string>): Promise<Result> =>
  new Promise((resolve) => {
    execFile("node", [join(cwd, "scripts/fetch-sequence.mjs")], { env: { ...process.env, ...env } }, (err, stdout, stderr) =>
      resolve({ code: err ? ((err as { code?: number }).code ?? 1) : 0, out: stdout + stderr }),
    );
  });

function sandbox(enabled: boolean, count = 4) {
  const tmp = mkdtempSync(join(tmpdir(), "fdl-seq-"));
  const root = new URL("..", import.meta.url).pathname;
  cpSync(join(root, "scripts"), join(tmp, "scripts"), { recursive: true });
  cpSync(join(root, "src/data"), join(tmp, "src/data"), { recursive: true });
  writeFileSync(join(tmp, "package.json"), '{"type":"module"}');
  const cfgPath = join(tmp, "src/data/sequence.json");
  writeFileSync(cfgPath, JSON.stringify({ ...JSON.parse(readFileSync(cfgPath, "utf8")), enabled, count }));
  return tmp;
}

test("seq:fetch baixa todos os quadros quando habilitado", async () => {
  const server = createServer((_req, res) => res.writeHead(200).end("x"));
  await new Promise<void>((r) => server.listen(0, r));
  const base = `http://127.0.0.1:${(server.address() as { port: number }).port}/seq`;
  const tmp = sandbox(true);
  try {
    const r = await run(tmp, { SEQUENCE_BASE_URL: base });
    assert.equal(r.code, 0, r.out);
    assert.deepEqual(readdirSync(join(tmp, "public/media/seq/hero")).sort(), ["001.webp", "002.webp", "003.webp", "004.webp"]);
  } finally {
    server.close();
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("seq:fetch falha (exit 1) se faltar um quadro, para não publicar sequência incompleta", async () => {
  const server = createServer((req, res) => (req.url?.endsWith("003.webp") ? res.writeHead(404).end() : res.writeHead(200).end("x")));
  await new Promise<void>((r) => server.listen(0, r));
  const base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  const tmp = sandbox(true);
  try {
    const r = await run(tmp, { SEQUENCE_BASE_URL: base });
    assert.equal(r.code, 1);
    assert.match(r.out, /003\.webp/);
  } finally {
    server.close();
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("seq:fetch não faz nada quando desabilitado ou sem URL", async () => {
  const off = sandbox(false);
  const noUrl = sandbox(true);
  try {
    assert.equal((await run(off, { SEQUENCE_BASE_URL: "http://127.0.0.1:1" })).code, 0);
    assert.equal(existsSync(join(off, "public")), false);
    assert.equal((await run(noUrl, { SEQUENCE_BASE_URL: "" })).code, 0);
    assert.equal(existsSync(join(noUrl, "public")), false);
  } finally {
    rmSync(off, { recursive: true, force: true });
    rmSync(noUrl, { recursive: true, force: true });
  }
});

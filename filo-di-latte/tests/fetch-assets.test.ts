import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

// PNG 1x1 e WebP VP8X 640x480 mínimos para validar leitura de dimensões e hash.
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");
const webp = Buffer.alloc(32);
webp.write("RIFF", 0); webp.writeUInt32LE(24, 4); webp.write("WEBP", 8); webp.write("VP8X", 12);
webp.writeUIntLE(639, 24, 3); webp.writeUIntLE(479, 27, 3);

test("assets:fetch baixa, mede e registra hash/dimensões sem tocar na autorização", async () => {
  const server = createServer((req, res) => {
    const isPng = req.url?.endsWith(".png");
    res.writeHead(200, { "content-type": "image/" + (isPng ? "png" : "webp") });
    res.end(isPng ? png : webp);
  });
  await new Promise<void>((r) => server.listen(0, r));
  const port = (server.address() as { port: number }).port;
  const tmp = mkdtempSync(join(tmpdir(), "fdl-"));
  try {
    const root = new URL("..", import.meta.url).pathname;
    cpSync(join(root, "scripts"), join(tmp, "scripts"), { recursive: true });
    cpSync(join(root, "src/data"), join(tmp, "src/data"), { recursive: true });
    writeFileSync(join(tmp, "package.json"), '{"type":"module"}');
    await new Promise<void>((resolve, reject) => {
      execFile("node", [join(tmp, "scripts/fetch-official-assets.mjs"), `--base=http://127.0.0.1:${port}`], (err) =>
        err ? reject(err) : resolve(),
      );
    });
    const m = JSON.parse(readFileSync(join(tmp, "src/data/assets-manifest.json"), "utf8"));
    const logo = m.assets.find((a: { id: string }) => a.id === "brand-logo");
    assert.equal(logo.width, 1);
    assert.equal(logo.height, 1);
    assert.match(logo.sha256, /^[0-9a-f]{64}$/);
    assert.equal(logo.localPath, "/media/brand-logo.png");
    const g = m.assets.find((a: { id: string }) => a.id === "galeria-balcao");
    assert.equal(g.width, 640);
    assert.equal(g.height, 480);
    assert.ok(m.assets.every((a: { authorization: string }) => /aguardando/i.test(a.authorization)));
  } finally {
    server.close();
    rmSync(tmp, { recursive: true, force: true });
  }
});

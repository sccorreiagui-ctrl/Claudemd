import assert from "node:assert/strict";
import { test } from "node:test";
import { frameIndex, frameUrl } from "../src/lib/sequence";

test("frameUrl numera a partir de 1 com zeros à esquerda", () => {
  const cfg = { dir: "/media/seq/hero", pattern: "{n}.webp", pad: 3 };
  assert.equal(frameUrl(cfg, 0), "/media/seq/hero/001.webp");
  assert.equal(frameUrl(cfg, 35), "/media/seq/hero/036.webp");
  assert.equal(frameUrl({ ...cfg, pattern: "gelato-{n}.jpg", pad: 2 }, 8), "/media/seq/hero/gelato-09.jpg");
});

test("frameIndex: uma volta começa e termina de frente (quadro 0)", () => {
  assert.equal(frameIndex(0, 36, 1), 0);
  assert.equal(frameIndex(1, 36, 1), 0);
  assert.equal(frameIndex(0.5, 36, 1), 18);
  assert.equal(frameIndex(0.999, 36, 1), 35);
});

test("frameIndex: várias voltas, limites e entradas inválidas", () => {
  assert.equal(frameIndex(0.25, 36, 2), 18);
  assert.equal(frameIndex(1, 36, 2), 0);
  assert.equal(frameIndex(-3, 36, 1), 0);
  assert.equal(frameIndex(7, 36, 1), 0);
  assert.equal(frameIndex(Number.NaN, 36, 1), 0);
  assert.equal(frameIndex(0.5, 0, 1), 0);
  for (let i = 0; i <= 1000; i++) {
    const k = frameIndex(i / 1000, 36, 1.5);
    assert.ok(k >= 0 && k < 36);
  }
});

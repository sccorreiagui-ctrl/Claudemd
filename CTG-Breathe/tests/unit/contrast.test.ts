import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../../src/styles/tokens.css", import.meta.url), "utf8");

function block(startMarker: string): Record<string, string> {
  const start = css.indexOf(startMarker);
  const open = css.indexOf("{", start);
  const close = css.indexOf("}", open);
  const out: Record<string, string> = {};
  for (const m of css.slice(open, close).matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\b/g)) out[m[1]!] = m[2]!;
  return out;
}

const light = block("@theme static");
const dark = { ...light, ...block('[data-theme="dark"]') };

const lin = (c: number) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
};
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

const themes = { claro: light, escuro: dark } as const;

describe("CTG Serenity — paleta aprovada", () => {
  it("Serenity Night (escuro) segue exatamente a paleta do documento", () => {
    expect(dark).toMatchObject({
      "color-background": "#101F23",
      "color-surface": "#192D30",
      "color-primary": "#91C7B9",
      "color-accent": "#578F83",
      "color-text": "#E7F2EF",
      "color-muted": "#A7BCB7",
      "color-on-primary": "#101F23",
    });
  });
  it("Serenity Light (claro) segue exatamente a paleta do documento", () => {
    expect(light).toMatchObject({
      "color-background": "#F5F8F6",
      "color-surface": "#FFFFFF",
      "color-primary": "#2D6D65",
      "color-accent": "#7CB5AA",
      "color-text": "#20352F",
      "color-muted": "#50665F",
      "color-elevated": "#DEEEEA", // Soft Surface
      "color-border": "#D4E3DE",
      "color-on-primary": "#FFFFFF",
    });
  });
  it("as cores de tema do navegador (layout/manifest) coincidem com o fundo de cada tema", () => {
    const layout = readFileSync(new URL("../../src/app/layout.tsx", import.meta.url), "utf8");
    expect(layout).toContain(light["color-background"]!);
    expect(layout).toContain(dark["color-background"]!);
    const manifest = readFileSync(new URL("../../public/manifest.json", import.meta.url), "utf8");
    expect(manifest).toContain(dark["color-background"]!);
  });
  it("nenhum componente ou CSS fora dos tokens usa HEX arbitrário", () => {
    const files = [
      "../../src/styles/globals.css",
      ...["components/home/HomeCatalog.tsx", "components/home/FeelingCard.tsx", "components/home/ExerciseItem.tsx", "components/breathing/BloomVisual.tsx", "components/session/SessionLauncher.tsx", "components/session/SessionRunner.tsx"].map((f) => `../../src/${f}`),
    ];
    for (const f of files) expect(readFileSync(new URL(f, import.meta.url), "utf8"), f).not.toMatch(/#[0-9a-fA-F]{6}\b/);
  });
});

describe.each(Object.entries(themes))("contraste WCAG 2.2 AA — tema %s", (_name, t) => {
  const c = (a: string, b: string) => contrast(t[`color-${a}`]!, t[`color-${b}`]!);

  it("o muted especificado só é usado em fundo/superfície (nunca sobre a superfície elevada)", () => {
    expect(c("muted", "background")).toBeGreaterThanOrEqual(4.5);
    expect(c("muted", "surface")).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ["text", "background"],
    ["text", "surface"],
    ["text", "elevated"],
    ["muted", "background"],
    ["muted", "surface"],
    ["muted-on-elevated", "elevated"],
    ["primary", "background"],
    ["primary", "surface"],
    ["primary", "elevated"],
    ["on-primary", "primary"],
    ["safety", "safety-bg"],
    ["error", "surface"],
    ["error", "background"],
  ])("texto %s sobre %s ≥ 4,5:1", (fg, bg) => {
    expect(c(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ["focus", "background"],
    ["focus", "surface"],
    ["focus", "elevated"],
    ["border-strong", "surface"],
    ["border-strong", "background"],
    ["primary", "surface"],
    ["primary", "elevated"],
  ])("componente/indicador %s sobre %s ≥ 3:1", (fg, bg) => {
    expect(c(fg, bg)).toBeGreaterThanOrEqual(3);
  });
});

describe("accent (decorativo)", () => {
  it("o accent aprovado nunca é usado como texto: só realce da animação e do núcleo", () => {
    const css2 = readFileSync(new URL("../../src/styles/globals.css", import.meta.url), "utf8");
    expect(css2).not.toMatch(/color:\s*var\(--color-accent\)/);
    expect(css2).not.toMatch(/border[^;]*var\(--color-accent\)/);
  });
});

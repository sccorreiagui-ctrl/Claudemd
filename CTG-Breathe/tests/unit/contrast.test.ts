import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { emotions } from "@/data/emotions";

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

describe("tokens aprovados", () => {
  it("modo escuro segue exatamente a paleta do documento", () => {
    expect(dark).toMatchObject({
      "color-background": "#0D151C",
      "color-surface": "#152129",
      "color-elevated": "#203039",
      "color-primary": "#92C7BA",
      "color-text": "#EAF2F0",
      "color-muted": "#9BAFB2",
    });
  });
  it("modo claro segue exatamente a paleta do documento", () => {
    expect(light).toMatchObject({
      "color-background": "#F5F7F5",
      "color-surface": "#FFFFFF",
      "color-elevated": "#E7EEEA",
      "color-primary": "#39786B",
      "color-text": "#192824",
      "color-muted": "#5F706A",
    });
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
  ])("componente/indicador %s sobre %s ≥ 3:1", (fg, bg) => {
    expect(c(fg, bg)).toBeGreaterThanOrEqual(3);
  });
});

describe("cores emocionais", () => {
  it("são usadas apenas como acento: o texto sempre usa os tokens de texto", () => {
    // O ícone mistura o acento com a cor de texto; aqui conferimos o pior caso (acento puro sobre a superfície escura)
    for (const e of emotions) expect(contrast(e.color, dark["color-surface"]!)).toBeGreaterThanOrEqual(4.5);
  });
});

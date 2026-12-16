import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import manifest from "../src/data/assets-manifest.json" with { type: "json" };
import { groups, parents, products } from "../src/data/catalog";
import { isProduct, loadProducts } from "../src/lib/remote-catalog";
import { haystack, matches, normalize, sortProducts } from "../src/lib/search";

const assetIds = new Set(manifest.assets.map((a) => a.id));

test("os 10 grupos comerciais exigidos existem e pertencem a uma categoria principal", () => {
  assert.equal(groups.length, 10);
  const parentIds = new Set(parents.map((p) => p.id));
  for (const g of groups) assert.ok(parentIds.has(g.parent), `parent inválido em ${g.id}`);
  for (const nome of ["Bebidas Especiais", "Bebidas Quentes e Geladas", "Bebidas Refrescantes", "Casquinha com Café", "Edição Kids", "Gelatos de frutas", "Croissants salgados"]) {
    assert.ok(groups.some((g) => g.name === nome), `grupo ausente: ${nome}`);
  }
});

test("nenhum dado comercial é inventado: preço, porção e alergênico seguem nulos até confirmação", () => {
  for (const p of products) {
    assert.equal(p.priceInCents, null, p.id);
    assert.equal(p.sizes, null, p.id);
    assert.equal(p.allergens, null, p.id);
    assert.equal(p.availability, "unconfirmed", p.id);
    assert.ok(p.source.length > 10, `fonte ausente em ${p.id}`);
  }
});

test("integridade referencial: grupos, ids únicos e recursos existentes no manifesto", () => {
  const ids = new Set<string>();
  for (const p of products) {
    assert.ok(!ids.has(p.id), `id duplicado ${p.id}`);
    ids.add(p.id);
    assert.ok(groups.some((g) => g.id === p.groupId), `grupo inválido ${p.id}`);
    for (const a of p.assetIds) assert.ok(assetIds.has(a), `recurso ${a} ausente do manifesto (${p.id})`);
  }
  for (const g of groups) if (g.assetId) assert.ok(assetIds.has(g.assetId), g.assetId);
});

test("manifesto: campos obrigatórios e nenhum recurso marcado como autorizado sem prova", () => {
  assert.ok(manifest.assets.length >= 37);
  for (const a of manifest.assets) {
    for (const k of ["id", "name", "officialUrl", "sourcePage", "company", "consultedAt", "alt", "authenticity", "authorization"] as const) {
      assert.ok(a[k], `${a.id}: campo ${k} vazio`);
    }
    assert.match(a.officialUrl, /^https:\/\/www\.gelateriafilodilatte\.com\.br\//);
    assert.ok(!/^autorizado/i.test(a.authorization), `${a.id} declarado autorizado sem prova`);
  }
});

test("busca ignora acentos, caixa e exige todos os termos", () => {
  assert.equal(normalize("  Café  EXPRESSO "), "cafe expresso");
  const p = products.find((x) => x.id === "croissant-ganache-pistache-morango");
  assert.ok(p);
  const hay = haystack(p, "Croissants");
  assert.ok(matches("croissant pistache", hay));
  assert.ok(matches("GANACHE", hay));
  assert.ok(!matches("croissant chocolate", hay));
  const cafe = products.find((x) => x.id === "espresso");
  assert.ok(cafe && matches("cafe", haystack(cafe, "x")));
});

test("ordenação por destaque coloca destaques primeiro", () => {
  const s = sortProducts(products, "destaque", () => 0);
  const firstNon = s.findIndex((p) => !p.featured);
  assert.ok(s.slice(firstNon).every((p) => !p.featured));
});

test("catálogo remoto: sem credenciais usa estático; falha de rede usa estático; dados válidos são aceitos", async () => {
  assert.equal((await loadProducts({})).source, "static");
  const boom = (async () => { throw new Error("rede"); }) as unknown as typeof fetch;
  assert.equal((await loadProducts({ url: "https://x", key: "k" }, boom)).source, "static");
  const ok = (async () => new Response(JSON.stringify([{ payload: products[0] }]), { status: 200 })) as unknown as typeof fetch;
  const r = await loadProducts({ url: "https://x", key: "k" }, ok);
  assert.equal(r.source, "remote");
  assert.equal(r.products.length, 1);
  const bad = (async () => new Response(JSON.stringify([{ payload: { x: 1 } }]), { status: 200 })) as unknown as typeof fetch;
  assert.equal((await loadProducts({ url: "https://x", key: "k" }, bad)).source, "static");
  assert.equal(isProduct(products[0]), true);
});

test("segredos: nenhum arquivo versionado referencia service_role", () => {
  for (const f of ["../src/lib/remote-catalog.ts", "../.env.example"]) {
    const txt = readFileSync(new URL(f, import.meta.url), "utf8");
    assert.ok(!/service_role\s*=\s*\S+/.test(txt), f);
  }
});

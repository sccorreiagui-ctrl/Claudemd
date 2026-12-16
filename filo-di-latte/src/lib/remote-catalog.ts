import { products as staticProducts, type Product } from "@/data/catalog";

/**
 * Leitura do banco remoto (Supabase/PostgREST) com RLS somente-leitura.
 * Sem variáveis de ambiente, ou em qualquer falha, devolve o catálogo estático versionado.
 * Nunca escreve no banco a partir do site público.
 */
export type CatalogSource = "remote" | "static";

export function isProduct(x: unknown): x is Product {
  if (!x || typeof x !== "object") return false;
  const p = x as Record<string, unknown>;
  return typeof p.id === "string" && typeof p.name === "string" && typeof p.groupId === "string" && Array.isArray(p.assetIds);
}

export async function loadProducts(
  env: { url?: string; key?: string } = { url: process.env.NEXT_PUBLIC_SUPABASE_URL, key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY },
  fetchImpl: typeof fetch = fetch,
): Promise<{ products: Product[]; source: CatalogSource }> {
  if (!env.url || !env.key) return { products: staticProducts, source: "static" };
  try {
    const res = await fetchImpl(`${env.url}/rest/v1/catalog_products?select=payload&published=eq.true`, {
      headers: { apikey: env.key, authorization: `Bearer ${env.key}` },
      next: { revalidate: 300 },
    } as RequestInit);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = (await res.json()) as { payload: unknown }[];
    const list = rows.map((r) => r.payload).filter(isProduct);
    if (list.length === 0) throw new Error("catálogo remoto vazio ou inválido");
    return { products: list, source: "remote" };
  } catch {
    return { products: staticProducts, source: "static" };
  }
}

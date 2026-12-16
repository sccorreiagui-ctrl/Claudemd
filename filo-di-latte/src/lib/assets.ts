import manifest from "@/data/assets-manifest.json";

export type AssetRecord = (typeof manifest.assets)[number];

const byId = new Map<string, AssetRecord>(manifest.assets.map((a) => [a.id, a]));

export function getAsset(id: string): AssetRecord | undefined {
  return byId.get(id);
}

export function assetsFor(productId: string): AssetRecord[] {
  return manifest.assets.filter((a) => a.product === productId);
}

export type AssetMode = "local" | "official-remote";

export function currentMode(): AssetMode {
  return process.env.NEXT_PUBLIC_ASSET_MODE === "official-remote" ? "official-remote" : "local";
}

/**
 * Resolve a URL exibível de um recurso.
 * - Arquivo local existente → usa o local.
 * - Modo `official-remote` (demonstração interna) → URL pública oficial.
 * - Caso contrário → null (a interface mostra um espaço de fotografia identificado, nunca uma foto falsa).
 */
export function assetSrc(id: string, mode: AssetMode = currentMode()): string | null {
  const a = byId.get(id);
  if (!a) return null;
  if (a.localPath) return a.localPath;
  if (mode === "official-remote") return a.officialUrl;
  return null;
}

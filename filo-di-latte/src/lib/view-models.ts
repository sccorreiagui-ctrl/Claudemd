import { groupById, groups, type Product, productById, sensory } from "@/data/catalog";
import type { FlavorItem } from "@/components/flavor-experience";
import type { GalleryItem } from "@/components/gallery";
import type { MenuGroup, MenuProduct } from "@/components/menu-explorer";
import { assetSrc, getAsset } from "./assets";

export const photoOf = (assetId: string | null) => {
  if (!assetId) return { src: null, alt: "" };
  const a = getAsset(assetId);
  return { src: assetSrc(assetId), alt: a?.alt ?? "" };
};

export function toMenuProducts(list: Product[]): MenuProduct[] {
  return list.map((p) => {
    const g = groupById(p.groupId);
    return {
      ...p,
      groupName: g?.name ?? "Cardápio",
      groupOrder: g?.order ?? 99,
      photos: p.assetIds.map((id) => ({ src: assetSrc(id), alt: getAsset(id)?.alt ?? p.name })),
    };
  });
}

export function toMenuGroups(list: Product[]): MenuGroup[] {
  return groups.map((g) => ({
    id: g.id,
    name: g.name,
    evidence: g.evidence,
    photo: { ...photoOf(g.assetId), focus: g.photoFocus },
    count: list.filter((p) => p.groupId === g.id).length,
  }));
}

const FLAVORS: { productId: string; label: string; sensoryOverride?: keyof typeof sensory }[] = [
  { productId: "bebida-pistache-chocolate-branco", label: "Pistache" },
  { productId: "croissant-morango-nutella", label: "Morango & Nutella" },
  { productId: "espresso", label: "Espresso" },
  { productId: "bebida-iogurte-frutas-vermelhas", label: "Frutas vermelhas" },
  { productId: "cascao-artigianale", label: "Cascão" },
];

export function toFlavorItems(list: Product[]): FlavorItem[] {
  return FLAVORS.flatMap((f) => {
    const p = list.find((x) => x.id === f.productId) ?? productById(f.productId);
    if (!p) return [];
    const s = sensory[p.sensory];
    const first = p.assetIds[0] ?? null;
    return [
      {
        id: p.id,
        name: p.name,
        label: f.label,
        src: first ? assetSrc(first) : null,
        alt: first ? (getAsset(first)?.alt ?? p.name) : p.name,
        components: p.statedComponents,
        bg: s.bg,
        ink: s.ink,
        accent: s.accent,
      },
    ];
  });
}

export function galleryItems(ids: string[]): GalleryItem[] {
  return ids.map((id) => ({ id, src: assetSrc(id), alt: getAsset(id)?.alt ?? "Fotografia da Filo di Latte" }));
}

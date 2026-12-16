import type { Product } from "@/data/catalog";

/** Remove acentos, normaliza caixa e espaços. */
export function normalize(input: string): string {
  return input
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function haystack(p: Product, groupName: string): string {
  return normalize([p.name, p.description, groupName, ...p.statedComponents].join(" "));
}

/** Todos os termos da consulta precisam aparecer (AND), sem distinção de acentos. */
export function matches(query: string, hay: string): boolean {
  const terms = normalize(query).split(" ").filter(Boolean);
  return terms.every((t) => hay.includes(t));
}

export type Sort = "destaque" | "nome" | "grupo";

export function sortProducts<T extends Product>(list: T[], sort: Sort, groupOrder: (id: string) => number): T[] {
  const copy = [...list];
  if (sort === "nome") return copy.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  if (sort === "grupo") return copy.sort((a, b) => groupOrder(a.groupId) - groupOrder(b.groupId) || a.name.localeCompare(b.name, "pt-BR"));
  return copy.sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name, "pt-BR"));
}

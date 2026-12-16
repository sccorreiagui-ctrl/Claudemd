import type { Metadata } from "next";
import { MenuExplorer } from "@/components/menu-explorer";
import { RotatingText, SplitText } from "@/components/motion";
import { loadProducts } from "@/lib/remote-catalog";
import { toMenuGroups, toMenuProducts } from "@/lib/view-models";

export const metadata: Metadata = {
  title: "Cardápio",
  description: "Gelatos, cafés, croissants e bebidas da Filo di Latte, com busca e filtros.",
};
export const revalidate = 300;

export default async function CardapioPage() {
  const { products } = await loadProducts();
  const menu = toMenuProducts(products);
  const groups = toMenuGroups(products);
  return (
    <>
      <section className="menu-open" aria-labelledby="menu-h">
        <div className="wrap" style={{ position: "relative" }}>
          <p className="eyebrow">Gelatos · Cafés · Croissants</p>
          <h1 id="menu-h">
            <SplitText text="O cardápio da casa" eager />
          </h1>
          <p className="lede" style={{ marginTop: 18 }}>
            Gelatos artesanais, cafés especiais e sobremesas italianas. Busque, filtre e guarde seus favoritos.
          </p>
          <div className="spinner" style={{ position: "absolute", right: 0, top: -10, color: "var(--ink)", opacity: 0.85 }} aria-hidden="true">
            <RotatingText text="Filo di Latte · Águas Claras" size={150} />
          </div>
        </div>
      </section>
      <section className="wrap" style={{ paddingBottom: 100 }}>
        <MenuExplorer products={menu} groups={groups} />
      </section>
    </>
  );
}

import { GlassLink } from "@/components/glass";

export default function NotFound() {
  return (
    <section className="scene wrap" style={{ minHeight: "80svh", display: "grid", alignContent: "center", gap: 20 }}>
      <p className="eyebrow">Erro 404</p>
      <h1 style={{ fontSize: "clamp(2.6rem,7vw,5rem)" }}>Essa página derreteu.</h1>
      <p className="lede">Não encontramos o endereço. Volte ao início ou vá direto ao cardápio.</p>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <GlassLink href="/" solid>Início</GlassLink>
        <GlassLink href="/cardapio">Cardápio</GlassLink>
      </div>
    </section>
  );
}

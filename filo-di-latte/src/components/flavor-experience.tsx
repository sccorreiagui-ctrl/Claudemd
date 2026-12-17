"use client";
import { type CSSProperties, useRef, useState } from "react";
import { GlassButton, GlassLink } from "./glass";
import { useVisibility } from "./hooks";
import { LiquidDivider, Parallax, SplitText } from "./motion";
import { Photo } from "./photo";

export type FlavorItem = {
  id: string;
  name: string;
  label: string;
  src: string | null;
  alt: string;
  components: string[];
  bg: string;
  ink: string;
  accent: string;
};

/** Cena 2 — Sensory Flavor Experience (2.5D): troca produto, atmosfera, componentes e link contextual com transição interpolada (M07). */
export function FlavorExperience({ items }: { items: FlavorItem[] }) {
  const [n, setN] = useState(0);
  const ref = useRef<HTMLElement>(null);
  const { active } = useVisibility(ref, "0px");
  const cur = items[n];
  const style = { "--fx-bg": cur.bg, "--fx-ink": cur.ink, "--fx-accent": cur.accent } as CSSProperties;
  return (
    <section ref={ref} className="scene flavor" id="sabores" data-active={active} style={style} aria-labelledby="flavor-h">
      <LiquidDivider flip to="var(--paper)" className="top" />
      <div className="wrap grid">
        <div>
          <p className="eyebrow">Sensory Flavor Experience</p>
          <h2 id="flavor-h">
            <SplitText text="Escolha um sabor e sinta a mesa mudar" />
          </h2>
          <fieldset className="tabs">
            <legend className="sr">Sabores e combinações</legend>
            {items.map((it, i) => (
              <GlassButton key={it.id} aria-pressed={i === n} onClick={() => setN(i)}>
                {it.label}
              </GlassButton>
            ))}
          </fieldset>
          <h3 style={{ fontSize: "2rem" }}>{cur.name}</h3>
          {cur.components.length > 0 && (
            <p className="lede" style={{ marginTop: 10 }}>
              Componentes citados pela casa: {cur.components.join(", ")}.
            </p>
          )}
          <div style={{ marginTop: 26 }}>
            <GlassLink href="/cardapio" solid>Ver no cardápio</GlassLink>
          </div>
          <p className="note">
            As formas e cores de fundo são atmosferas artísticas da CTG. A fotografia do produto é sempre a oficial da casa.
          </p>
        </div>
        <div className="stage" aria-live="polite">
          <div className="layer blob" />
          <div className="layer bit float" style={{ top: "2%", left: "0%", ["--t" as string]: "8s" }} />
          <div className="layer bit float" style={{ bottom: "4%", right: "2%", width: "30%", ["--t" as string]: "10s", ["--dl" as string]: "-3s" }} />
          <Parallax speed={0.08} className="layer main" style={{ position: "absolute" }}>
            <Photo key={cur.id} src={cur.src} alt={cur.alt} label={cur.name} sizes="(max-width: 900px) 90vw, 560px" />
          </Parallax>
        </div>
      </div>
      <LiquidDivider from="transparent" to="var(--paper)" className="bottom" />
    </section>
  );
}

"use client";
import { useEffect, useState } from "react";
import { GlassBar, GlassLink, useTransitionNav } from "./glass";
import { Brand } from "./photo";

/** M15 Navegação adaptativa: compacta ao rolar, recolhe ao descer e reaparece ao subir. Máx. 4 opções. */
export function SiteNav({ logoSrc }: { logoSrc: string | null }) {
  const [hidden, setHidden] = useState(false);
  const [compact, setCompact] = useState(false);
  const go = useTransitionNav();
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setCompact(y > 40);
      if (Math.abs(y - last) > 8) {
        setHidden(y > last && y > 240);
        last = y;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <GlassBar className="nav lg-refract" data-hidden={hidden} data-compact={compact} role="presentation">
      <a
        className="brand"
        href="/"
        aria-label="Filo di Latte — início"
        onClick={(e) => {
          e.preventDefault();
          go("/", e);
        }}
      >
        <Brand logoSrc={logoSrc} priority />
      </a>
      <nav aria-label="Principal">
        <ul>
          <li className="hide-sm"><GlassLink href="/" magnetic={false}>Início</GlassLink></li>
          <li><GlassLink href="/cardapio" solid>Cardápio</GlassLink></li>
          <li><GlassLink href="/#experiencia" magnetic={false}>Galeria</GlassLink></li>
          <li><GlassLink href="/#visite-nos" magnetic={false}>Visite-nos</GlassLink></li>
        </ul>
      </nav>
    </GlassBar>
  );
}

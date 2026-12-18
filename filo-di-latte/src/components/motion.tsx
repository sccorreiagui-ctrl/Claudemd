"use client";
import Lenis from "lenis";
import { type CSSProperties, type ElementType, type ReactNode, createContext, useEffect, useMemo, useRef } from "react";
import { isCoarsePointer, prefersReducedMotion, useVisibility } from "./hooks";

/** Base: marca `data-in` (entrou) e `data-active` (visível agora). */
export function InView({
  as: Tag = "div",
  className = "",
  delay = 0,
  children,
  style,
  ...rest
}: {
  as?: ElementType;
  className?: string;
  delay?: number;
  children?: ReactNode;
  style?: CSSProperties;
  [k: string]: unknown;
}) {
  const ref = useRef<HTMLElement>(null);
  const { seen, active } = useVisibility(ref);
  return (
    <Tag
      ref={ref}
      className={className}
      data-in={seen}
      data-active={active}
      style={{ "--d": `${delay}ms`, ...style } as CSSProperties}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/** M05 Scroll Reveal */
export function Reveal(props: Parameters<typeof InView>[0]) {
  return <InView {...props} className={`reveal ${props.className ?? ""}`} />;
}

/** M10 Mask Reveal + M13 Cinematic Image Zoom aplicados a uma fotografia */
export function MaskZoom({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  // O observador fica no invólucro: um alvo totalmente cortado por clip-path nunca é reportado como visível.
  return (
    <InView className={`maskwrap ${className}`} delay={delay}>
      <div className="mask zoom">{children}</div>
    </InView>
  );
}

/** M06 Split Text Animation (por palavra, com máscara de linha) */
export function SplitText({
  text,
  as: Tag = "span",
  className = "",
  base = 0,
  eager = false,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  base?: number;
  /** Acima da dobra: anima por CSS ao carregar, sem depender da hidratação (melhora o LCP). */
  eager?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const { seen } = useVisibility(ref, "0px");
  const words = text.split(" ");
  return (
    <Tag ref={ref} className={`split ${eager ? "on-load" : ""} ${className}`} data-in={seen}>
      <span className="sr">{text}</span>
      {words.map((w, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: lista estática de palavras; a ordem nunca muda
        <span className="w" aria-hidden="true" key={`${w}-${i}`}>
          <span style={{ "--i": i + base } as CSSProperties}>{w}</span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}

/** M02 Magnetic: o filho se desloca levemente em direção ao ponteiro */
export function Magnetic({ children, strength = 0.28 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || isCoarsePointer()) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * strength;
      const y = (e.clientY - (r.top + r.height / 2)) * strength;
      el.style.transform = `translate(${x}px, ${y}px)`;
    };
    const leave = () => {
      el.style.transform = "";
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [strength]);
  return (
    <span ref={ref} style={{ display: "inline-block", transition: "transform .35s cubic-bezier(.22,1,.36,1)" }}>
      {children}
    </span>
  );
}

/** M12 Tilt Card */
export function Tilt({ children, className = "", max = 9 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || isCoarsePointer()) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `rotateY(${px * max * 2}deg) rotateX(${-py * max * 2}deg)`;
    };
    const leave = () => {
      el.style.transform = "";
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [max]);
  return (
    <div ref={ref} className={`tilt ${className}`}>
      {children}
    </div>
  );
}

/** M04 Multi-layer Parallax: cada camada usa `speed` (negativo sobe mais devagar). Só processa quando visível. */
export function Parallax({ speed = 0.12, children, className = "", style }: { speed?: number; children: ReactNode; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const { active } = useVisibility(ref, "20% 0px 20% 0px");
  useEffect(() => {
    const el = ref.current;
    if (!el || !active || prefersReducedMotion()) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const center = r.top + r.height / 2 - window.innerHeight / 2;
      el.style.transform = `translate3d(0, ${(-center * speed).toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [active, speed]);
  return (
    <div ref={ref} className={className} style={{ willChange: "transform", ...style }}>
      {children}
    </div>
  );
}

/** M14 Rotating Circular Text — letras HTML em círculo (evita um único <text> SVG gigante como candidato a LCP). */
export function RotatingText({ text, size, className = "" }: { text: string; size?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { active } = useVisibility(ref, "0px");
  const chars = [...`${text} · ${text} · `];
  return (
    <div
      ref={ref}
      role="img"
      aria-label={text}
      className={`ring-text ${className}`}
      data-active={active}
      style={{ ...(size ? { width: size, height: size } : {}), "--fs": `${(235 / chars.length).toFixed(2)}cqw` } as CSSProperties}
    >
      <div className="ring-spin" aria-hidden="true">
        {chars.map((c, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: caracteres posicionados por índice; lista estática
          <span key={i} style={{ "--a": `${(360 / chars.length) * i}deg` } as CSSProperties}>
            {c === " " ? "\u00a0" : c}
          </span>
        ))}
      </div>
    </div>
  );
}

/** M08 Organic Liquid Transition: divisor cuja borda ondula/escorre ao entrar na viewport */
export function LiquidDivider({ from = "var(--paper)", to = "var(--paper)", flip = false, className = "" }: { from?: string; to?: string; flip?: boolean; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const { seen } = useVisibility(ref, "0px");
  const a = "M0,60 C180,10 330,110 520,70 C700,30 860,100 1040,60 C1200,28 1330,70 1440,40 L1440,120 L0,120 Z";
  const b = "M0,80 C160,100 340,20 540,50 C720,80 880,20 1060,70 C1220,110 1340,40 1440,70 L1440,120 L0,120 Z";
  return (
    <svg ref={ref} className={`liquid ${className}`} viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true" style={{ transform: flip ? "scaleY(-1)" : undefined, background: flip ? "transparent" : from, "--to": to } as CSSProperties}>
      <path d={seen ? b : a} />
    </svg>
  );
}

/** Progresso do hero para quem precisa acompanhar a rolagem (ex.: sequência de quadros). `spin` = progresso do giro (0..1). */
export type HeroProgressFn = (p: number, spin: number) => void;
export const HeroProgressContext = createContext<{ subscribe: (fn: HeroProgressFn) => () => void } | null>(null);

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * M19 Hero Scroll Expansion — a rolagem conduz a entrada: o disco dourado do hero se expande até virar o fundo da seção seguinte.
 * - Desktop (≥861px, ≥700px de altura): hero fixado com `position: sticky` dentro de uma trilha alta (sem scroll-lock; a página rola livremente).
 * - Demais telas: sem pin; o disco se expande enquanto o hero rola para fora.
 * - `prefers-reduced-motion` e sem JS: tudo estático (o CSS só ativa o efeito em `no-preference`).
 * Anima só transform/opacity/clip-path; o medalhão da foto gira 720° em Y. O hero é completo em scroll 0 (não depende desta animação).
 */
export function HeroScrub({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const listeners = useRef(new Set<HeroProgressFn>());
  const progress = useMemo(
    () => ({
      subscribe: (fn: HeroProgressFn) => {
        listeners.current.add(fn);
        return () => {
          listeners.current.delete(fn);
        };
      },
    }),
    [],
  );
  useEffect(() => {
    const track = ref.current;
    if (!track || prefersReducedMotion()) return;
    const hero = track.querySelector<HTMLElement>(".hero");
    const stage = track.querySelector<HTMLElement>(".hero .stage");
    if (!hero || !stage) return;
    const pinQuery = window.matchMedia("(min-width: 861px) and (min-height: 700px)");
    let pin = pinQuery.matches;
    let raf = 0;
    const set = (k: string, v: number | string) => track.style.setProperty(k, String(v));

    // Medida por geometria de layout (offset*): ignora transform, então não é afetada pelo zoom/deslocamento do palco.
    const measure = () => {
      pin = pinQuery.matches;
      let cx = stage.offsetWidth / 2;
      let cy = stage.offsetHeight / 2;
      for (let node: HTMLElement | null = stage; node && node !== hero; node = node.offsetParent as HTMLElement | null) {
        cx += node.offsetLeft;
        cy += node.offsetTop;
      }
      const w = hero.offsetWidth;
      const h = hero.offsetHeight;
      const rmax = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) + 4;
      set("--cx", `${cx.toFixed(1)}px`);
      set("--cy", `${cy.toFixed(1)}px`);
      set("--r0", `${Math.max(0, stage.offsetWidth * 0.43 - 2).toFixed(1)}px`); // disco = inset 7% do palco
      set("--rmax", `${rmax.toFixed(1)}px`);
      // No desktop o disco migra para o centro da tela enquanto cresce.
      set("--dx", `${pin ? ((w / 2 - cx) * 0.8).toFixed(1) : 0}px`);
    };

    const update = () => {
      raf = 0;
      let p: number;
      if (pin) {
        const r = track.getBoundingClientRect();
        p = clamp01(-r.top / Math.max(1, r.height - window.innerHeight));
      } else {
        const r = hero.getBoundingClientRect();
        p = clamp01(-r.top / Math.max(1, r.height * 0.8));
      }
      const e = easeInOut(clamp01(p / 0.7));
      const lead = easeInOut(clamp01(p / 0.55)); // onda que antecede a expansão principal
      const fo = pin ? clamp01((p - 0.03) / 0.24) : 0;
      set("--p", p.toFixed(4));
      set("--e", e.toFixed(4));
      set("--el", lead.toFixed(4));
      // Giro do medalhão da foto no eixo vertical (2 voltas, como uma moeda de dois lados). Entre 90° e 270° o lado de trás
      // é espelhado de volta (`--flip`), então a foto e o logotipo nunca aparecem invertidos; termina de frente.
      const spin = easeInOut(clamp01(p / 0.55));
      const ry = spin * 720;
      const turn = ry % 360;
      set("--ry", ry.toFixed(1));
      set("--flip", turn > 90 && turn < 270 ? -1 : 1);
      set("--fo", fo.toFixed(4));
      set("--so", pin ? (1 - clamp01((p - 0.4) / 0.22)).toFixed(4) : 1);
      set("--cm", clamp01((p - 0.3) / 0.5).toFixed(4));
      set("--a2", pin ? clamp01((p - 0.6) / 0.3).toFixed(4) : 0);
      set("--cue", (1 - clamp01(p / 0.06)).toFixed(4));
      // Texto já invisível sai da ordem de tabulação e dos cliques.
      track.dataset.gone = pin && fo >= 1 ? "true" : "false";
      for (const fn of listeners.current) fn(p, spin);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    update();
    track.dataset.scrub = "on";
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    // Fontes e imagem do hero podem mudar o tamanho depois do primeiro quadro.
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    ro?.observe(hero);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
      if (raf) cancelAnimationFrame(raf);
      delete track.dataset.scrub;
    };
  }, []);
  return (
    <HeroProgressContext.Provider value={progress}>
      <div ref={ref} className="hero-track">
        {children}
      </div>
    </HeroProgressContext.Provider>
  );
}

/** M17 Smooth Scrolling (Lenis). Desligado com movimento reduzido. */
export function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true, anchors: true });
    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);
  return null;
}

"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useRef,
} from "react";
import { prefersReducedMotion } from "./hooks";
import { Magnetic } from "./motion";

/** Define o filtro SVG usado pela refração do Liquid Glass (Chromium; demais navegadores usam o fallback de desfoque). */
export function LiquidGlassDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        <filter id="lg-refract" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="7" result="n" />
          <feGaussianBlur in="n" stdDeviation="2" result="nb" />
          <feDisplacementMap in="SourceGraphic" in2="nb" scale="14" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

function useSpecular() {
  return useCallback((e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  }, []);
}

/** M18 Transição de página cinematográfica via View Transitions API (com fallback para navegação normal). */
export function useTransitionNav() {
  const router = useRouter();
  return useCallback(
    (href: string, e?: MouseEvent) => {
      const doc = document as Document & { startViewTransition?: (cb: () => Promise<void> | void) => unknown };
      if (!doc.startViewTransition || prefersReducedMotion()) {
        router.push(href);
        return;
      }
      if (e) {
        document.documentElement.style.setProperty("--tx", `${e.clientX}px`);
        document.documentElement.style.setProperty("--ty", `${e.clientY}px`);
      }
      doc.startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            router.push(href);
            setTimeout(resolve, 420);
          }),
      );
    },
    [router],
  );
}

type Common = { children: ReactNode; solid?: boolean; refract?: boolean; className?: string; magnetic?: boolean };

export function GlassLink({
  href,
  children,
  solid,
  refract,
  className = "",
  magnetic = true,
  ...rest
}: Common & { href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className">) {
  const spec = useSpecular();
  const go = useTransitionNav();
  const internal = href.startsWith("/") && !href.startsWith("//");
  const cls = `lg ${refract ? "lg-refract" : ""} ${className}`;
  const inner = internal ? (
    <Link
      href={href}
      className={cls}
      data-solid={solid ? "true" : undefined}
      onPointerMove={spec}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        go(href, e);
      }}
      {...rest}
    >
      {children}
    </Link>
  ) : (
    <a
      href={href}
      className={cls}
      data-solid={solid ? "true" : undefined}
      onPointerMove={spec}
      {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...rest}
    >
      {children}
    </a>
  );
  return magnetic ? <Magnetic>{inner}</Magnetic> : inner;
}

export function GlassButton({
  children,
  solid,
  className = "",
  magnetic = false,
  ...rest
}: Common & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className">) {
  const spec = useSpecular();
  const btn = (
    <button type="button" className={`lg ${className}`} data-solid={solid ? "true" : undefined} onPointerMove={spec} {...rest}>
      {children}
    </button>
  );
  return magnetic ? <Magnetic>{btn}</Magnetic> : btn;
}

/** Barra de controles/filtros com Liquid Glass */
export function GlassBar({ children, className = "", ...rest }: { children: ReactNode; className?: string } & Record<string, unknown>) {
  const spec = useSpecular();
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className={`lg lg-bar ${className}`} onPointerMove={spec} {...rest}>
      {children}
    </div>
  );
}

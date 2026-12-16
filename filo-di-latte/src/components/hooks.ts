"use client";
import { type RefObject, useEffect, useState } from "react";

/** `seen`: já entrou na viewport (uma vez). `active`: está na viewport agora (para pausar animações contínuas). */
export function useVisibility<T extends Element>(ref: RefObject<T | null>, margin = "0px 0px -8% 0px") {
  const [seen, setSeen] = useState(false);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      setActive(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        setActive(e.isIntersecting);
        if (e.isIntersecting) setSeen(true);
      },
      { rootMargin: margin, threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return { seen, active };
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isCoarsePointer(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
}

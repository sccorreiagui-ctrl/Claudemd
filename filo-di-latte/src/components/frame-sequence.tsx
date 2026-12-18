"use client";
import { useContext, useEffect, useRef } from "react";
import sequence from "@/data/sequence.json";
import { type SequenceConfig, frameIndex, frameUrl } from "@/lib/sequence";
import { prefersReducedMotion } from "./hooks";
import { HeroProgressContext } from "./motion";

const cfg = sequence as unknown as SequenceConfig;

/**
 * Giro 360° por sequência de fotografias, controlado pela rolagem do hero (substitui o giro de moeda quando pronto).
 * - Desligado por padrão (`src/data/sequence.json` → `enabled`). Enquanto desligado, incompleto ou carregando, a foto estática
 *   (candidata a LCP) e o giro de moeda continuam em cena; nada muda para o visitante.
 * - Só carrega no desktop com pin, sem movimento reduzido e sem "economizar dados"; só começa depois do evento load (fora do LCP).
 * - Se qualquer quadro falhar, a sequência inteira é descartada (nunca exibe giro quebrado).
 * - Aria: a imagem estática segue como conteúdo acessível; o canvas é decorativo.
 */
export function FrameSequence() {
  const progress = useContext(HeroProgressContext);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const c2d = canvas?.getContext("2d");
    if (!canvas || !c2d || !progress || !cfg.enabled || cfg.count < 2) return;
    if (prefersReducedMotion() || !window.matchMedia("(min-width: 861px) and (min-height: 700px)").matches) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (conn?.saveData || /(^|-)[23]g$/.test(conn?.effectiveType ?? "")) return;
    const track = canvas.closest<HTMLElement>(".hero-track");

    let cancelled = false;
    let ready = false;
    let spin = 0;
    let shown = -1;
    const frames: HTMLImageElement[] = [];

    const fit = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      // O palco chega a 1,5× por CSS; rasteriza nessa escala, limitado pela resolução real dos quadros.
      const scale = Math.min((window.devicePixelRatio || 1) * 1.5, cfg.width / w);
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      shown = -1;
    };
    const draw = (i: number) => {
      const img = frames[i];
      if (!img) return;
      const cw = canvas.width;
      const ch = canvas.height;
      const ratio = cfg.shape === "circle" ? Math.max(cw / img.naturalWidth, ch / img.naturalHeight) : Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
      const dw = img.naturalWidth * ratio;
      const dh = img.naturalHeight * ratio;
      c2d.clearRect(0, 0, cw, ch);
      c2d.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
      shown = i;
    };
    const update = () => {
      if (!ready) return;
      const i = frameIndex(spin, cfg.count, cfg.turns);
      if (i !== shown) draw(i);
    };

    const unsubscribe = progress.subscribe((_p, s) => {
      spin = s;
      update();
    });
    const onResize = () => {
      if (!ready) return;
      fit();
      update();
    };

    const loadOne = (i: number) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(frameUrl(cfg, i)));
        img.src = frameUrl(cfg, i);
      });

    let failed = false;
    const run = async () => {
      try {
        // Quadro 0 primeiro: valida a existência da sequência antes de gastar banda com o resto.
        frames[0] = await loadOne(0);
        let next = 1;
        const worker = async () => {
          while (!cancelled && !failed && next < cfg.count) {
            const i = next++;
            try {
              frames[i] = await loadOne(i);
            } catch (e) {
              failed = true; // um quadro ausente invalida a sequência: para de gastar banda
              throw e;
            }
          }
        };
        await Promise.all(Array.from({ length: 6 }, worker));
        if (cancelled) return;
        await Promise.all(frames.map((f) => f.decode().catch(() => undefined)));
        if (cancelled) return;
        fit();
        ready = true;
        update();
        canvas.dataset.ready = "true";
        if (track) track.dataset.seq = "on";
      } catch {
        // Falta de quadro/erro de rede: descarta tudo e mantém foto estática + giro de moeda.
        frames.length = 0;
      }
    };

    let started = false;
    const start = () => {
      if (started || cancelled) return;
      started = true;
      const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
      if (idle) idle(() => void run());
      else setTimeout(() => void run(), 800);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    window.addEventListener("resize", onResize);

    return () => {
      cancelled = true;
      unsubscribe();
      window.removeEventListener("load", start);
      window.removeEventListener("resize", onResize);
      if (track) delete track.dataset.seq;
    };
  }, [progress]);

  if (!cfg.enabled) return null;
  // biome-ignore lint/a11y/noAriaHiddenOnFocusable: canvas decorativo e não focável (o Biome o trata como interativo)
  return <canvas ref={canvasRef} className={`seq seq-${cfg.shape}`} aria-hidden="true" />;
}

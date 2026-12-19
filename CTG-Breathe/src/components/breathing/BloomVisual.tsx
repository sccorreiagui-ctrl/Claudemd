"use client";

import { useId, useRef } from "react";
import type { SessionController } from "@/engines/runtime";
import { useVisualFrame } from "@/hooks/useVisualFrame";

interface Props {
  controller: SessionController | null;
  reducedMotion: boolean;
  /** Escurece levemente (categoria de sono). */
  dim?: boolean;
  /** Tamanho do componente; o padrão se adapta à tela. */
  size?: "default" | "compact";
}

interface LayerSpec {
  petals: number;
  /** Rotação inicial do conjunto (graus), para que as camadas se intercalem. */
  offset: number;
  cy: number;
  rx: number;
  ry: number;
  opacity: number;
  /** Escala em repouso e amplitude da expansão. */
  base: number;
  amp: number;
  /** Rotação (graus) acumulada ao expandir; sinais opostos dão profundidade. */
  spin: number;
}

const LAYERS: LayerSpec[] = [
  { petals: 8, offset: 22.5, cy: 46, rx: 29, ry: 50, opacity: 0.3, base: 0.5, amp: 0.46, spin: 14 },
  { petals: 6, offset: 0, cy: 54, rx: 28, ry: 44, opacity: 0.42, base: 0.42, amp: 0.48, spin: -18 },
  { petals: 5, offset: 36, cy: 64, rx: 23, ry: 35, opacity: 0.58, base: 0.34, amp: 0.46, spin: 24 },
];

/**
 * Flor respiratória do CTG Breathe: pétalas translúcidas sobrepostas que se expandem e se contraem.
 *
 * Apenas LÊ o quadro emitido pelo motor (`useVisualFrame`): nunca mede tempo nem anima por conta própria
 * durante a prática. Em respiração natural / orientações sem cadência o motor informa `ambient`, e a
 * forma fica em repouso com uma rotação lentíssima — sem sugerir ritmo. Movimento reduzido: sem rotação
 * e com amplitude pequena.
 */
export function BloomVisual({ controller, reducedMotion, dim, size = "default" }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const root = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const core = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);

  useVisualFrame(
    controller,
    ({ level, frame }) => {
      LAYERS.forEach((l, i) => {
        const el = layers.current[i];
        if (!el) return;
        const scale = reducedMotion ? 0.86 + 0.14 * level : l.base + l.amp * level;
        const rotate = reducedMotion ? 0 : l.spin * level;
        el.style.transform = `rotate(${rotate.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      });
      if (glow.current) {
        glow.current.style.transform = `scale(${(0.78 + 0.22 * level).toFixed(4)})`;
        glow.current.style.opacity = String((0.4 + 0.5 * level).toFixed(3));
      }
      if (core.current) core.current.style.transform = `scale(${(0.7 + 0.5 * level).toFixed(4)})`;
      // Sem controlador (tela inicial) ou em respiração natural: repouso com deriva lentíssima.
      if (root.current) root.current.dataset.ambient = String(!controller || frame.ambient);
    },
    { level: 0.5 },
  );

  return (
    <div ref={root} className="bloom" data-size={size} data-dim={dim ? "true" : undefined} aria-hidden="true" data-testid="bloom">
      <div ref={glow} className="bloom-glow" />
      {LAYERS.map((l, i) => (
        <div
          key={i}
          ref={(el) => {
            layers.current[i] = el;
          }}
          className="bloom-layer"
        >
          <svg viewBox="0 0 200 200" className="bloom-drift" data-dir={i % 2 === 0 ? "cw" : "ccw"} focusable="false">
            <defs>
              <radialGradient id={`${uid}-g${i}`} cx="50%" cy="82%" r="85%">
                <stop offset="0%" style={{ stopColor: "var(--orb-center)", stopOpacity: 0.95 }} />
                <stop offset="58%" style={{ stopColor: "var(--orb-mid)", stopOpacity: 0.85 }} />
                <stop offset="100%" style={{ stopColor: "var(--orb-edge)", stopOpacity: 0.6 }} />
              </radialGradient>
            </defs>
            <g fill={`url(#${uid}-g${i})`} fillOpacity={l.opacity} className="bloom-petals">
              {Array.from({ length: l.petals }, (_, k) => (
                <ellipse key={k} cx="100" cy={l.cy} rx={l.rx} ry={l.ry} transform={`rotate(${(l.offset + (360 / l.petals) * k).toFixed(2)} 100 100)`} />
              ))}
            </g>
          </svg>
        </div>
      ))}
      <div ref={core} className="bloom-core" />
    </div>
  );
}

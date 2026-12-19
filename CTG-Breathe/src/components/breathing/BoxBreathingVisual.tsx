"use client";

import { useRef } from "react";
import type { SessionController } from "@/engines/runtime";
import { useVisualFrame } from "@/hooks/useVisualFrame";

interface Props {
  controller: SessionController | null;
}

const A = 34; // margem
const B = 166;
const SIDES: [number, number, number, number][] = [
  [A, B, A, A], // lado esquerdo, de baixo para cima (inspirar)
  [A, A, B, A], // topo (pausa / continuação)
  [B, A, B, B], // lado direito, de cima para baixo (expirar)
  [B, B, A, B], // base
];

/** Posição no perímetro (0..1), iniciando no canto inferior esquerdo, no sentido horário. */
export function pointOnBox(trace: number): { x: number; y: number; side: number } {
  const t = ((trace % 1) + 1) % 1;
  const side = Math.min(3, Math.floor(t * 4));
  const f = t * 4 - side;
  const [x1, y1, x2, y2] = SIDES[side]!;
  return { x: x1 + (x2 - x1) * f, y: y1 + (y2 - y1) * f, side };
}

/** Traçado quadrangular da respiração em caixa (BR-04). Não depende da cor para informar a fase. */
export function BoxBreathingVisual({ controller }: Props) {
  const dot = useRef<SVGCircleElement>(null);
  const sides = useRef<(SVGLineElement | null)[]>([]);

  useVisualFrame(controller, ({ frame }) => {
    const p = pointOnBox(frame.trace);
    if (dot.current) {
      dot.current.setAttribute("cx", String(p.x));
      dot.current.setAttribute("cy", String(p.y));
    }
    sides.current.forEach((el, i) => el?.setAttribute("data-active", String(i === p.side)));
  });

  return (
    <div className="visual-box" aria-hidden="true" data-testid="box-visual">
      <svg viewBox="0 0 200 200" width="100%" height="100%" focusable="false">
        {SIDES.map(([x1, y1, x2, y2], i) => (
          <line
            key={i}
            ref={(el) => {
              sides.current[i] = el;
            }}
            className="box-side"
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            data-active={i === 0}
          />
        ))}
        <circle ref={dot} cx={A} cy={B} r="9" fill="var(--color-primary)" stroke="var(--color-background)" strokeWidth="3" />
      </svg>
    </div>
  );
}

"use client";

import { useId, useRef } from "react";
import type { SessionController } from "@/engines/runtime";
import { useVisualFrame } from "@/hooks/useVisualFrame";

interface Props {
  controller: SessionController | null;
  reducedMotion: boolean;
}

const W = 300;
const H = 200;
const POINTS = 40;

function wavePath(base: number, amp: number, cycles: number, phase: number): string {
  let d = `M0 ${H}`;
  for (let i = 0; i <= POINTS; i++) {
    const x = (i / POINTS) * W;
    const y = base + amp * Math.sin((x / W) * cycles * Math.PI * 2 + phase * Math.PI * 2);
    d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return `${d} L${W} ${H} Z`;
}

/**
 * Ondas contínuas (BR-05). O nível da água acompanha inspiração/expiração; a fase da onda
 * usa números inteiros de ciclos por respiração, então não há "salto" ao recomeçar o ciclo.
 */
export function BreathingWave({ controller, reducedMotion }: Props) {
  const id = useId();
  const layers = useRef<(SVGPathElement | null)[]>([]);
  const range = reducedMotion ? 28 : 84;
  const amp = reducedMotion ? 3 : 9;

  useVisualFrame(
    controller,
    ({ level, frame }) => {
      const base = 148 - range * level;
      const t = reducedMotion ? 0 : frame.cycleProgress;
      const defs: [number, number, number, number][] = [
        [base, amp, 1, t],
        [base + 10, amp * 0.8, 2, -t * 2 + 0.3],
        [base + 22, amp * 0.6, 1, t + 0.55],
      ];
      layers.current.forEach((el, i) => {
        const [b, a, c, p] = defs[i]!;
        el?.setAttribute("d", wavePath(b, a, c, p));
      });
    },
    { level: 0.5 },
  );

  const fills = ["var(--orb-center)", "var(--orb-mid)", "var(--orb-edge)"];
  const opacities = [0.55, 0.7, 0.85];

  return (
    <div className="visual-box" style={{ aspectRatio: "3 / 2" }} aria-hidden="true" data-testid="wave-visual">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" focusable="false">
        <defs>
          <clipPath id={`${id}-clip`}>
            <rect x="0" y="0" width={W} height={H} rx="22" />
          </clipPath>
        </defs>
        <rect x="0" y="0" width={W} height={H} rx="22" fill="var(--color-surface)" stroke="var(--color-border)" />
        <g clipPath={`url(#${id}-clip)`}>
          {fills.map((fill, i) => (
            <path
              key={i}
              ref={(el) => {
                layers.current[i] = el;
              }}
              d={wavePath(100, amp, 1, 0)}
              fill={fill}
              opacity={opacities[i]}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}

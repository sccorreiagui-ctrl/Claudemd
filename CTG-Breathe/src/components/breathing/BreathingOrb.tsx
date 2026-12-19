"use client";

import { useRef } from "react";
import type { SessionController } from "@/engines/runtime";
import { useVisualFrame } from "@/hooks/useVisualFrame";

interface Props {
  controller: SessionController | null;
  reducedMotion: boolean;
  /** BR-02: marca o nível da primeira etapa da inspiração. */
  twoStep?: boolean;
  /** Nível exibido quando não há sessão (pré-visualização). */
  idleLevel?: number;
}

const FIRST_STEP_LEVEL = 0.62;

/** Esfera respiratória. Apenas LÊ o quadro do motor; nunca controla o tempo. */
export function BreathingOrb({ controller, reducedMotion, twoStep = false, idleLevel = 0.5 }: Props) {
  const core = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  const base = reducedMotion ? 0.84 : 0.56;
  const amp = reducedMotion ? 0.16 : 0.44;
  const scaleFor = (level: number) => base + amp * level;

  useVisualFrame(
    controller,
    ({ level }) => {
      const s = scaleFor(level);
      if (core.current) core.current.style.transform = `scale(${s})`;
      if (glow.current) {
        glow.current.style.transform = `scale(${0.92 + 0.28 * level})`;
        glow.current.style.opacity = String(0.45 + 0.55 * level);
      }
      if (ring.current) ring.current.style.transform = `scale(${s * 1.12})`;
    },
    { level: idleLevel },
  );

  return (
    <div className="visual-box" aria-hidden="true" data-testid="breathing-orb">
      <div ref={glow} className="orb-glow" />
      {twoStep ? <div className="orb-marker" style={{ transform: `scale(${scaleFor(FIRST_STEP_LEVEL)})` }} /> : null}
      <div ref={ring} className="orb-ring" />
      <div ref={core} className="orb-core" />
    </div>
  );
}

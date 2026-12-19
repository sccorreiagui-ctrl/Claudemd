"use client";

import { useEffect, useRef } from "react";
import type { SessionController } from "@/engines/runtime";
import type { VisualFrame } from "@/types";

export interface DisplayFrame {
  /** Nível suavizado (limitado por `frame.slew`) — nunca salta abruptamente. */
  level: number;
  frame: VisualFrame;
}

const IDLE: VisualFrame = {
  level: 0.5,
  slew: 1,
  phase: "natural",
  phaseProgress: 0,
  trace: 0,
  cycleProgress: 0,
  running: false,
  ambient: false,
};

/**
 * Liga um visual ao controlador SEM renderizações React por quadro: o callback `apply`
 * atualiza o DOM diretamente (via refs). A animação apenas LÊ o relógio do motor; nunca o controla.
 * A variação do nível é limitada por `frame.slew`, garantindo transições controladas na retomada,
 * na troca para respiração natural e nas mudanças de configuração.
 */
export function useVisualFrame(
  controller: SessionController | null | undefined,
  apply: (d: DisplayFrame) => void,
  staticFrame?: Partial<VisualFrame>,
): void {
  const applyRef = useRef(apply);
  useEffect(() => {
    applyRef.current = apply;
  });

  const staticLevel = staticFrame?.level;
  const staticTrace = staticFrame?.trace;

  useEffect(() => {
    if (!controller) {
      applyRef.current({ level: staticLevel ?? 0.5, frame: { ...IDLE, level: staticLevel ?? 0.5, trace: staticTrace ?? 0 } });
      return;
    }
    let shown: number | null = null;
    let last = performance.now();
    let raf: number | null = null;

    const step = (frame: VisualFrame) => {
      const now = performance.now();
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      if (shown === null) shown = frame.level;
      else {
        const max = frame.slew * dt;
        shown += Math.max(-max, Math.min(max, frame.level - shown));
      }
      applyRef.current({ level: shown, frame });
    };

    // Fora da prática o controlador não emite quadros: este assentamento visual (que só termina quando
    // a forma alcança o nível informado pelo motor) evita que ela fique "congelada" no meio de uma fase.
    // Nunca roda durante a prática e nunca determina o tempo.
    const settle = (frame: VisualFrame) => {
      raf = requestAnimationFrame(() => {
        raf = null;
        step(frame);
        if (shown !== null && Math.abs(frame.level - shown) > 0.002) settle(frame);
      });
    };

    const handle = (frame: VisualFrame) => {
      if (raf !== null) {
        cancelAnimationFrame(raf);
        raf = null;
      }
      step(frame);
      if (!frame.running && shown !== null && Math.abs(frame.level - shown) > 0.002) settle(frame);
    };

    handle(controller.getFrame());
    const unsubscribe = controller.subscribeFrame(handle);
    return () => {
      unsubscribe();
      if (raf !== null) cancelAnimationFrame(raf);
    };
  }, [controller, staticLevel, staticTrace]);
}

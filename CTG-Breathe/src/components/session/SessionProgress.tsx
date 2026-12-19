"use client";

import { useRef } from "react";
import type { SessionController } from "@/engines/runtime";
import { useVisualFrame } from "@/hooks/useVisualFrame";

interface Props {
  controller: SessionController | null;
  /** Progresso em 1 s (para tecnologia assistiva). */
  value: number;
}

/** Barra de progresso fluida: atualizada por quadro, sem renderização React. */
export function SessionProgress({ controller, value }: Props) {
  const fill = useRef<HTMLDivElement>(null);
  useVisualFrame(controller, () => {
    if (fill.current && controller) fill.current.style.transform = `scaleX(${controller.progress})`;
  });
  return (
    <div
      className="progress-track w-full"
      role="progressbar"
      aria-label="Progresso da sessão"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
    >
      <div ref={fill} className="progress-fill" />
    </div>
  );
}

"use client";

import type { SessionController } from "@/engines/runtime";
import type { AnimationType, SessionRuntime } from "@/types";
import { BloomVisual } from "./BloomVisual";
import { BreathCounter } from "./BreathCounter";

interface Props {
  animation: AnimationType;
  controller: SessionController | null;
  runtime: SessionRuntime | null;
  reducedMotion: boolean;
  dim?: boolean;
}

/**
 * Visual único do CTG Breathe: a flor de pétalas acompanha o quadro do motor em qualquer técnica.
 * Técnicas sem cadência (respiração natural, orientações sequenciais) recebem a forma em repouso.
 * Única exceção: a contagem interativa (BR-08), que precisa mostrar a sequência de 1 a 9.
 */
export function BreathVisual({ animation, controller, runtime, reducedMotion, dim }: Props) {
  if (animation === "none") return null;
  if (runtime?.count?.interactive) return <BreathCounter count={runtime.count} />;
  return <BloomVisual controller={controller} reducedMotion={reducedMotion} dim={dim} />;
}

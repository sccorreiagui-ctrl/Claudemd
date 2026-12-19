"use client";

import type { SessionController } from "@/engines/runtime";
import type { AnimationType, SessionRuntime } from "@/types";
import { AmbientVisual } from "./AmbientVisual";
import { BodyRelaxationMap } from "./BodyRelaxationMap";
import { BoxBreathingVisual } from "./BoxBreathingVisual";
import { BreathCounter } from "./BreathCounter";
import { BreathingOrb } from "./BreathingOrb";
import { BreathingWave } from "./BreathingWave";

interface Props {
  animation: AnimationType;
  controller: SessionController | null;
  runtime: SessionRuntime | null;
  reducedMotion: boolean;
  dim?: boolean;
}

/** Seleciona o visual do protocolo. Os visuais são intercambiáveis e não afetam o tempo. */
export function BreathVisual({ animation, controller, runtime, reducedMotion, dim }: Props) {
  switch (animation) {
    case "orb":
      return <BreathingOrb controller={controller} reducedMotion={reducedMotion} />;
    case "orb-two-step":
      return <BreathingOrb controller={controller} reducedMotion={reducedMotion} twoStep />;
    case "box":
      return <BoxBreathingVisual controller={controller} />;
    case "wave":
      return <BreathingWave controller={controller} reducedMotion={reducedMotion} />;
    case "counter":
      return runtime?.count ? <BreathCounter count={runtime.count} /> : null;
    case "body-map":
      return <BodyRelaxationMap active={runtime?.step?.region} />;
    case "none":
      return null;
    case "ambient":
    default:
      return <AmbientVisual dim={dim} />;
  }
}

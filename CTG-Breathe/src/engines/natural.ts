import { phaseLabels } from "@/data/labels";
import type { EngineContext, EngineLogic, EngineView } from "./types";

const ROTATION_SEC = 60;

/**
 * M03 — Motor de respiração natural (BR-07).
 * Cronometra e espaça instruções. Não impõe ritmo, não conta ciclos e não sincroniza animação.
 */
export function createNaturalLogic(ctx: EngineContext): EngineLogic {
  const timeline = [...ctx.content.instructions].filter((i) => i.atSec !== undefined).sort((a, b) => a.atSec! - b.atSec!);
  if (timeline.length === 0) throw new Error("Motor M03 requer instruções temporais");

  const textAt = (effMs: number): string => {
    const sec = effMs / 1000;
    let idx = 0;
    timeline.forEach((item, i) => {
      if (sec >= item.atSec!) idx = i;
    });
    const last = timeline.length - 1;
    // Depois da última instrução, alterna suavemente entre as demais (sem repetir a de abertura).
    if (last >= 1 && sec >= timeline[last]!.atSec!) {
      const extra = Math.floor((sec - timeline[last]!.atSec!) / ROTATION_SEC);
      idx = 1 + ((last - 1 + extra) % last);
    }
    return timeline[idx]!.text;
  };

  return {
    engine: "M03",
    begin: () => undefined,
    update: () => undefined,
    act: () => false,
    view(eff): EngineView {
      return {
        phase: "natural",
        phaseLabel: phaseLabels.natural,
        instruction: textAt(eff),
        completedCycles: 0,
        cyclesApplicable: false,
        holdsActive: false,
        pacing: "natural",
        frame: { level: 0.5, slew: 0.5, phase: "natural", phaseProgress: 0, trace: 0, cycleProgress: 0, ambient: true },
      };
    },
    completedCycles: () => 0,
    isDone: () => false,
  };
}

import { phaseLabels } from "@/data/labels";
import type { PacingType } from "@/types";
import { allowedPacings, getRhythm } from "./config";
import { PhaseCycler, phaseLevel } from "./cycler";
import type { EngineAction, EngineContext, EngineLogic, EngineView } from "./types";

/**
 * M01 — Motor de ciclos temporizados (BR-01, BR-03, BR-05).
 * Inspiração e expiração temporizadas. A respiração natural é sempre uma alternativa segura;
 * a troca para natural acontece no próximo limite de fase (transição controlada).
 */
export function createTimedLogic(ctx: EngineContext): EngineLogic {
  const rhythm = getRhythm(ctx.protocol, ctx.config.rhythmId);
  if (!rhythm) throw new Error(`Protocolo ${ctx.protocol.id} sem ritmo configurável`);

  const cycler = new PhaseCycler([
    { type: "inhale", ms: rhythm.inhale * 1000 },
    { type: "exhale", ms: rhythm.exhale * 1000 },
  ]);
  const permitted = allowedPacings({ session: ctx.session, protocol: ctx.protocol });
  let pacing: PacingType = ctx.config.pacing;
  let pending: PacingType | null = null;

  const textFor = (type: string) => ctx.content.instructions.find((i) => i.phase === type)?.text ?? "";
  const naturalText = ctx.protocol.naturalInstruction ?? "Respire no seu próprio ritmo.";

  return {
    engine: "M01",

    begin(eff) {
      if (pending) {
        pacing = pending;
        pending = null;
      }
      cycler.reset(eff);
    },

    update(eff) {
      if (pacing !== "timed") return;
      const before = cycler.serial;
      cycler.update(eff);
      if (pending && cycler.serial !== before) {
        pacing = pending;
        pending = null;
      }
    },

    act(action: EngineAction, eff) {
      if (action.type !== "set-pacing") return false;
      if (!permitted.includes(action.pacing)) return false; // nunca fora do autorizado
      if (action.pacing === pacing) {
        pending = null;
        return true;
      }
      if (action.pacing === "timed") {
        pacing = "timed"; // retomar o guia é escolha explícita; começa uma fase nova
        pending = null;
        cycler.reset(eff);
      } else {
        pending = action.pacing; // aplicado no próximo limite de fase
      }
      return true;
    },

    view(eff): EngineView {
      if (pacing === "natural") {
        return {
          phase: "natural",
          phaseLabel: phaseLabels.natural,
          instruction: naturalText,
          completedCycles: cycler.completed,
          cyclesApplicable: false,
          holdsActive: false,
          pacing: "natural",
          frame: { level: 0.5, slew: 0.6, phase: "natural", phaseProgress: 0, trace: 0, cycleProgress: 0, ambient: true },
        };
      }
      const p = cycler.progress(eff);
      const type = cycler.phase.type;
      return {
        phase: type,
        phaseLabel: phaseLabels[type],
        phaseRemainingMs: cycler.remainingMs(eff),
        instruction: textFor(type),
        completedCycles: cycler.completed,
        cyclesApplicable: true,
        holdsActive: false,
        pacing: "timed",
        frame: {
          level: phaseLevel(type, p),
          slew: 1.6,
          phase: type,
          phaseProgress: p,
          trace: cycler.trace(eff),
          cycleProgress: cycler.cycleProgress(eff),
          ambient: false,
        },
      };
    },

    completedCycles: () => cycler.completed,
    isDone: () => false,
  };
}

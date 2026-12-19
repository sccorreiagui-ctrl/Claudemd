import { phaseLabels } from "@/data/labels";
import type { PhaseType } from "@/types";
import { getRhythm } from "./config";
import { PhaseCycler, phaseLevel, type TimedPhase } from "./cycler";
import type { EngineAction, EngineContext, EngineLogic, EngineView } from "./types";

/**
 * M02 — Motor de múltiplas fases.
 *  • BR-02 (suspiro fisiológico cíclico): progressão MANUAL, sem tempos rígidos, sem retenção.
 *    Modalidades: breve (por ciclos) e regular (por tempo) — a condição de término vem do contexto.
 *  • BR-04 (respiração em caixa): progressão TEMPORIZADA, com retenções opcionais e consentidas.
 */
export function createMultiphaseLogic(ctx: EngineContext): EngineLogic {
  return ctx.protocol.pacing === "manual" ? createManualLogic(ctx) : createBoxLogic(ctx);
}

/* ------------------------------ BR-02 (manual) ------------------------------ */

const MANUAL_ORDER: PhaseType[] = ["inhale", "supplementary-inhale", "exhale", "natural"];
const MANUAL_LEVEL = [0.62, 1, 0, 0.3]; // expansão em duas etapas, depois contração prolongada
const MANUAL_SLEW = [0.5, 0.5, 0.2, 0.25];
const MANUAL_NEXT = [
  "Fazer a inspiração complementar",
  "Iniciar a expiração lenta",
  "Concluir ciclo",
  "Iniciar o próximo ciclo",
];

function createManualLogic(ctx: EngineContext): EngineLogic {
  let idx = 0;
  let completed = 0;
  const instructionOf = (i: number) =>
    i === 3
      ? "Respire normalmente. Quando quiser, inicie o próximo ciclo."
      : (ctx.content.instructions.find((x) => x.phase === MANUAL_ORDER[i])?.text ?? "");

  return {
    engine: "M02",
    // Após pausa, o ciclo incompleto é descartado e recomeça em uma fase confortável.
    begin: () => {
      idx = 0;
    },
    update: () => undefined,
    act(action: EngineAction) {
      if (action.type !== "advance") return false;
      if (idx < 2) idx++;
      else if (idx === 2) {
        completed++;
        idx = 3; // pausa entre ciclos: nunca encadeia repetições rápidas
      } else idx = 0;
      return true;
    },
    view(): EngineView {
      const type = MANUAL_ORDER[idx]!;
      return {
        phase: type,
        phaseLabel: idx === 3 ? "Respire normalmente" : phaseLabels[type],
        instruction: instructionOf(idx),
        completedCycles: completed,
        cyclesApplicable: true,
        holdsActive: false,
        pacing: "manual",
        manualNextLabel: MANUAL_NEXT[idx],
        frame: {
          level: MANUAL_LEVEL[idx]!,
          slew: MANUAL_SLEW[idx]!,
          phase: type,
          phaseProgress: 0,
          trace: 0,
          cycleProgress: 0,
          ambient: false,
        },
      };
    },
    completedCycles: () => completed,
    isDone: () => ctx.targetCycles !== undefined && completed >= ctx.targetCycles,
  };
}

/* ------------------------------ BR-04 (caixa) ------------------------------ */

function createBoxLogic(ctx: EngineContext): EngineLogic {
  const rhythm = getRhythm(ctx.protocol, ctx.config.rhythmId);
  if (!rhythm || rhythm.holdIn === undefined || rhythm.holdOut === undefined) {
    throw new Error("Ritmo de respiração em caixa inválido");
  }
  let holds = ctx.config.holds === true;

  const withHolds = (): TimedPhase[] => [
    { type: "inhale", ms: rhythm.inhale * 1000 },
    { type: "hold-in", ms: rhythm.holdIn! * 1000 },
    { type: "exhale", ms: rhythm.exhale * 1000 },
    { type: "hold-out", ms: rhythm.holdOut! * 1000 },
  ];
  // Sem retenções: respiração regular simétrica (4–4 ou 3–3 s) — uma adaptação, não o protocolo completo.
  const symmetric = (): TimedPhase[] => [
    { type: "inhale", ms: rhythm.inhale * 1000 },
    { type: "exhale", ms: rhythm.inhale * 1000 },
  ];

  const cycler = new PhaseCycler(holds ? withHolds() : symmetric());
  const textFor = (type: string) => ctx.content.instructions.find((i) => i.phase === type)?.text ?? "";

  return {
    engine: "M02",
    begin: (eff) => cycler.reset(eff),
    update: (eff) => cycler.update(eff, ctx.targetMs),
    act(action: EngineAction, eff) {
      // Só é possível REMOVER retenções durante a sessão; nunca introduzi-las.
      if (action.type !== "disable-holds") return false;
      if (!holds) return true;
      holds = false;
      const cur = cycler.phase.type;
      if (cur === "hold-in") cycler.replace(symmetric(), 1, eff, false);
      else if (cur === "hold-out") cycler.replace(symmetric(), 0, eff, true);
      else cycler.setPending(symmetric());
      return true;
    },
    view(eff): EngineView {
      const type = cycler.phase.type;
      const p = cycler.progress(eff);
      return {
        phase: type,
        phaseLabel: phaseLabels[type],
        phaseRemainingMs: cycler.remainingMs(eff),
        instruction: textFor(type),
        completedCycles: cycler.completed,
        cyclesApplicable: true,
        holdsActive: holds,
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

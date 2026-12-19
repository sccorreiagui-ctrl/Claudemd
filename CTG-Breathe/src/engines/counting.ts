import type { EngineAction, EngineContext, EngineLogic, EngineView } from "./types";

export const COUNT_MAX = 9;
const MIN_TAP_INTERVAL_MS = 700; // evita registros duplicados por toque repetido
const NOTICE_MS = 3500;

/**
 * M04 — Motor de contagem (BR-08). Contagem de 1 a 9, modalidade mental ou interativa.
 * O cronômetro é independente. Sem pontuação, ranking, penalidade ou competição.
 */
export function createCountingLogic(ctx: EngineContext): EngineLogic {
  const interactive = (ctx.config.countingMode ?? "interactive") === "interactive";
  let current = 0;
  let sequences = 0;
  let breaths = 0;
  let lastTap = -Infinity;
  let notice: { text: string; until: number; kind: "sequence" | "reset" } | null = null;

  const main = ctx.content.instructions.find((i) => i.id === "main")?.text ?? "";
  const lost = ctx.content.instructions.find((i) => i.id === "lost")?.text ?? "";

  return {
    engine: "M04",
    begin: (_eff, reason) => {
      if (reason === "resume") current = 0; // sequência incompleta é descartada
    },
    update: () => undefined,
    act(action: EngineAction, eff) {
      if (action.type === "count") {
        if (!interactive) return false;
        if (eff - lastTap < MIN_TAP_INTERVAL_MS) return false;
        lastTap = eff;
        breaths++;
        current++;
        if (current >= COUNT_MAX) {
          sequences++;
          current = 0;
          notice = { text: "Sequência concluída. Recomece a contagem.", until: eff + NOTICE_MS, kind: "sequence" };
        }
        return true;
      }
      if (action.type === "reset-count") {
        current = 0;
        notice = { text: "Contagem reiniciada. Sem problema: recomece em 1.", until: eff + NOTICE_MS, kind: "reset" };
        return true;
      }
      return false;
    },
    view(eff): EngineView {
      const showNotice = notice && eff < notice.until ? notice.text : undefined;
      return {
        phase: "natural",
        phaseLabel: interactive ? "Registre cada respiração" : "Conte mentalmente",
        instruction: main,
        notice: showNotice ?? lost,
        completedCycles: sequences,
        cyclesApplicable: true,
        holdsActive: false,
        pacing: "natural",
        count: {
          current,
          sequences,
          breaths,
          interactive,
          flash: Boolean(notice && notice.kind === "sequence" && eff < notice.until),
        },
        frame: { level: 0.5, slew: 0.6, phase: "natural", phaseProgress: 0, trace: 0, cycleProgress: 0, ambient: true },
      };
    },
    completedCycles: () => sequences,
    isDone: () => false,
  };
}


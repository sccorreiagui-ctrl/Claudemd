import { phaseLabels } from "@/data/labels";
import type { EngineType, PacingType, SequenceStep } from "@/types";
import { getRhythm, resolveSteps } from "./config";
import { PhaseCycler, phaseLevel } from "./cycler";
import { StepSchedule } from "./schedule";
import type { EngineAction, EngineContext, EngineLogic, EngineView } from "./types";

/**
 * Núcleo de orientações sequenciais, compartilhado por M05 e M06.
 * Distribui as etapas proporcionalmente ao tempo escolhido; etapas podem ser puladas
 * (o tempo restante é redistribuído, preservando a duração efetiva).
 */
export class StepEngine implements EngineLogic {
  protected readonly steps: SequenceStep[];
  protected readonly schedule: StepSchedule;
  protected readonly cycler: PhaseCycler | null;
  private readonly pacing: PacingType;

  constructor(
    protected readonly ctx: EngineContext,
    readonly engine: EngineType,
  ) {
    const steps = resolveSteps(ctx.protocol, ctx.config.completion);
    if (steps.length === 0) throw new Error(`Protocolo ${ctx.protocol.id} sem etapas`);
    if (ctx.targetMs === undefined) throw new Error(`${engine} requer sessão por tempo`);
    this.steps = steps;
    this.schedule = new StepSchedule(
      steps.map((s) => s.weight ?? 1),
      ctx.targetMs,
    );
    this.pacing = ctx.config.pacing;

    // Ritmo opcional: apenas em variantes autorizadas (BR-11 padrão) e nunca em categorias natural-only.
    const rhythm = getRhythm(ctx.protocol, ctx.config.rhythmId);
    this.cycler =
      this.pacing === "timed" && ctx.protocol.optionalRhythm && rhythm
        ? new PhaseCycler([
            { type: "inhale", ms: rhythm.inhale * 1000 },
            { type: "exhale", ms: rhythm.exhale * 1000 },
          ])
        : null;
  }

  begin(eff: number, reason: "start" | "resume"): void {
    if (reason === "resume") this.schedule.replan(eff); // a etapa atual recomeça com sua parcela do tempo restante
    this.cycler?.reset(eff);
  }

  update(eff: number): void {
    this.schedule.update(eff);
    this.cycler?.update(eff);
  }

  act(action: EngineAction, eff: number): boolean {
    if (action.type === "advance") return this.schedule.skip(eff);
    return false;
  }

  protected stepInfo() {
    const step = this.steps[this.schedule.index]!;
    return {
      step,
      info: { index: this.schedule.index, count: this.schedule.count, title: step.title, region: step.region },
    };
  }

  view(eff: number): EngineView {
    const { step, info } = this.stepInfo();
    const c = this.cycler;
    const type = c ? c.phase.type : "instruction";
    const p = c ? c.progress(eff) : 0;
    return {
      phase: type,
      phaseLabel: c ? phaseLabels[type] : step.title,
      phaseRemainingMs: c ? c.remainingMs(eff) : undefined,
      instruction: step.instruction,
      completedCycles: c?.completed ?? 0,
      cyclesApplicable: Boolean(c),
      holdsActive: false,
      pacing: this.pacing,
      step: info,
      manualNextLabel: this.schedule.isLast ? undefined : "Pular esta etapa",
      frame: {
        level: c ? phaseLevel(type, p) : 0.5,
        slew: 1.2,
        phase: type,
        phaseProgress: p,
        trace: 0,
        cycleProgress: c ? c.cycleProgress(eff) : 0,
        ambient: !c,
      },
    };
  }

  completedCycles(): number {
    return this.cycler?.completed ?? 0;
  }
  isDone(): boolean {
    return false;
  }
}

/** M05 — Motor de orientações sequenciais (BR-09, BR-11). */
export function createSequentialLogic(ctx: EngineContext): EngineLogic {
  return new StepEngine(ctx, "M05");
}

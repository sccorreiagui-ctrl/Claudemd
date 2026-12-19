import type { EngineAction, EngineContext, EngineLogic, EngineView } from "./types";
import { StepEngine } from "./sequential";

export const GROUNDING_TEXT =
  "Observe três objetos ao seu redor e perceba os pontos de apoio do corpo. Você pode retomar a prática ou encerrar quando quiser.";

/**
 * M06 — Motor combinado (BR-12): respiração natural + etapas contemplativas.
 * Permite pular etapas, voltar ao ambiente externo e encerrar sem pressão por melhora emocional.
 */
class CombinedEngine extends StepEngine {
  private grounding = false;

  constructor(ctx: EngineContext) {
    super(ctx, "M06");
  }

  override begin(eff: number, reason: "start" | "resume"): void {
    super.begin(eff, reason);
    if (reason === "resume") this.grounding = false;
  }

  override act(action: EngineAction, eff: number): boolean {
    if (action.type === "toggle-grounding") {
      this.grounding = !this.grounding;
      return true;
    }
    if (action.type === "advance") this.grounding = false;
    return super.act(action, eff);
  }

  override view(eff: number): EngineView {
    const base = super.view(eff);
    return {
      ...base,
      phase: "natural",
      phaseLabel: this.grounding ? "Apoio do ambiente" : base.step!.title,
      instruction: this.grounding ? GROUNDING_TEXT : base.instruction,
      groundingActive: this.grounding,
      frame: { ...base.frame, phase: "natural", ambient: true },
    };
  }
}

export function createCombinedLogic(ctx: EngineContext): EngineLogic {
  return new CombinedEngine(ctx);
}


import { RETURN_TO_NATURAL } from "@/data/labels";
import type {
  PauseReason,
  SessionConfiguration,
  SessionRuntime,
  SessionState,
  SessionSummary,
  VisualFrame,
} from "@/types";
import { systemClock, type Clock } from "./clock";
import { createEngineLogic } from "./factory";
import { assertConfigurationSafe } from "./safety";
import type { EngineAction, EngineContext, EngineLogic } from "./types";

/** Diferença máxima aceita entre dois ticks. Acima disso a aba foi suspensa (ex.: tela bloqueada). */
export const MAX_TICK_MS = 2000;
export const TRANSITION_MS = 5000;
export const CLOSING_MS = 5000;

type Listener = () => void;
type FrameListener = (frame: VisualFrame) => void;
type Resumable = "running" | "initial-transition";

const TICKING: SessionState[] = ["running", "initial-transition", "closing"];

/**
 * Controlador de sessão: máquina de estados + relógio monotônico + motor.
 *
 *  - O tempo efetivo de prática (`effectiveMs`) só avança em `running`, a partir de diferenças
 *    de um relógio monotônico. Preparação, pausa e encerramento nunca contam.
 *  - A animação NUNCA controla o cronômetro: os visuais apenas leem o quadro emitido aqui.
 *  - Há no máximo um controlador ativo por vez (o anterior é descartado).
 *  - Nenhum timer próprio: quem chama `tick()` (FrameDriver) decide quando; dispose() limpa tudo.
 */
export class SessionController {
  private static active: SessionController | null = null;
  static get current(): SessionController | null {
    return SessionController.active && !SessionController.active.disposed ? SessionController.active : null;
  }

  private _state: SessionState = "configuration";
  private _config: SessionConfiguration;
  private ctx!: EngineContext;
  private logic!: EngineLogic;

  private effMs = 0;
  private lastNow: number | null = null;
  private transitionMs = 0;
  private closingMs = 0;
  private pauseReason: PauseReason | undefined;
  private pausedFrom: Resumable | undefined;
  private discomfort = false;
  private ended: "completed" | "interrupted" | null = null;
  private disposed = false;

  private listeners = new Set<Listener>();
  private frameListeners = new Set<FrameListener>();
  private snapshot: SessionRuntime;
  private signature = "";

  constructor(
    config: SessionConfiguration,
    private readonly clock: Clock = systemClock,
  ) {
    SessionController.active?.dispose();
    SessionController.active = this;
    this._config = config;
    this.build(config, false);
    this.snapshot = this.buildSnapshot();
    this.signature = this.computeSignature(this.snapshot);
  }

  /* ----------------------------- construção ----------------------------- */

  private build(config: SessionConfiguration, requireConsent: boolean): void {
    const { ctx, logic } = createEngineLogic(config, requireConsent);
    this.ctx = ctx;
    this.logic = logic;
  }

  get state(): SessionState {
    return this._state;
  }
  get config(): SessionConfiguration {
    return this._config;
  }
  get isDisposed(): boolean {
    return this.disposed;
  }
  get protocolEngine() {
    return this.ctx.protocol.engine;
  }
  get effectiveMs(): number {
    return this.effMs;
  }
  /** Progresso ao vivo (0..1), lido pela barra de progresso a cada quadro, sem passar pelo React. */
  get progress(): number {
    if (this._state === "completed") return 1;
    if (this.ctx.targetMs !== undefined) return Math.min(1, this.effMs / this.ctx.targetMs);
    if (this.ctx.targetCycles !== undefined) return Math.min(1, this.logic.completedCycles() / this.ctx.targetCycles);
    return 0;
  }
  /** Verdadeiro enquanto o relógio precisa ser consultado (loop de quadros ativo). */
  get isTicking(): boolean {
    return !this.disposed && TICKING.includes(this._state);
  }

  /** Altera a configuração apenas antes do início (estado "configuration"). */
  configure(patch: Partial<SessionConfiguration>): void {
    if (this._state !== "configuration") throw new Error("A configuração só pode ser alterada antes do início");
    const next = { ...this._config, ...patch };
    this.build(next, false);
    this._config = next;
    this.refresh();
  }

  /** Valida (inclusive consentimento de retenções) e congela a configuração. */
  prepare(): void {
    if (this._state !== "configuration") return;
    assertConfigurationSafe(this._config, true);
    this.build(this._config, true);
    this._state = "preparation";
    this.refresh();
  }

  /** Inicia a sessão. Idempotente: chamadas repetidas não criam outro fluxo de execução. */
  start(): void {
    if (this.disposed) return;
    if (this._state === "configuration") this.prepare();
    if (this._state !== "preparation") return;
    this.lastNow = this.clock.now();
    if (this._config.skipTransition) this.enterRunning("start");
    else {
      this._state = "initial-transition";
      this.transitionMs = 0;
    }
    this.refresh();
  }

  /** Pula os cinco segundos opcionais de acomodação. */
  skipTransition(): void {
    if (this._state === "initial-transition") {
      this.lastNow = this.clock.now();
      this.enterRunning("start");
      this.refresh();
    }
  }

  private enterRunning(reason: "start" | "resume"): void {
    this._state = "running";
    this.logic.begin(this.effMs, reason);
  }

  /* ------------------------------- relógio ------------------------------- */

  tick(): void {
    if (this.disposed) return;
    const now = this.clock.now();
    const last = this.lastNow;
    this.lastNow = now;
    if (!TICKING.includes(this._state) || last === null) return;
    const dt = Math.max(0, now - last);

    // Lacuna anormal (tela bloqueada, aba congelada): não conta o intervalo e exige retomada voluntária.
    if (dt > MAX_TICK_MS) {
      if (this._state === "closing") this.finish("completed");
      else this.pause("suspended");
      return;
    }

    if (this._state === "initial-transition") {
      this.transitionMs += dt;
      if (this.transitionMs >= TRANSITION_MS) this.enterRunning("start");
    } else if (this._state === "running") {
      const target = this.ctx.targetMs;
      this.effMs = target !== undefined ? Math.min(target, this.effMs + dt) : this.effMs + dt;
      this.logic.update(this.effMs);
      this.checkEnd();
    } else if (this._state === "closing") {
      this.closingMs += dt;
      if (this.closingMs >= CLOSING_MS) this.finish("completed");
    }
    this.refresh();
    this.emitFrame();
  }

  private checkEnd(): void {
    const timeUp = this.ctx.targetMs !== undefined && this.effMs >= this.ctx.targetMs;
    if (timeUp || this.logic.isDone()) {
      this._state = "closing";
      this.closingMs = 0;
    }
  }

  /* --------------------------- pausa e interrupção -------------------------- */

  pause(reason: Exclude<PauseReason, "discomfort"> = "user"): void {
    if (this._state !== "running" && this._state !== "initial-transition") return;
    this.pausedFrom = this._state;
    this._state = "paused";
    this.pauseReason = reason;
    this.refresh();
  }

  /** Retomada voluntária: inicia uma fase nova e confortável; nunca no meio de uma retenção. */
  resume(): void {
    if (this._state !== "paused" || this.pauseReason === "discomfort") return;
    this.doResume();
  }

  private doResume(): void {
    const from = this.pausedFrom ?? "running";
    this.pauseReason = undefined;
    this.pausedFrom = undefined;
    this.lastNow = this.clock.now();
    if (from === "running") this.enterRunning("resume");
    else this._state = "initial-transition";
    this.refresh();
  }

  /** "Estou sentindo desconforto": interrompe tudo imediatamente e nunca reinicia sozinho. */
  reportDiscomfort(): void {
    if (this.disposed || (this._state === "paused" && this.pauseReason === "discomfort")) return;
    if (this._state === "closing") {
      this.finish("completed");
      this.refresh();
      return;
    }
    if (this._state === "running" || this._state === "initial-transition") this.pausedFrom = this._state;
    else if (this._state !== "paused") return;
    this.discomfort = true;
    this._state = "paused";
    this.pauseReason = "discomfort";
    this.refresh();
  }

  /** Retomada após desconforto: retenções são removidas e a prática recomeça em fase confortável. */
  resumeAfterDiscomfort(): void {
    if (this._state !== "paused" || this.pauseReason !== "discomfort") return;
    this.logic.act({ type: "disable-holds" }, this.effMs);
    this.doResume();
  }

  /** Encerra imediatamente. Sessões interrompidas não carregam julgamento. */
  end(): void {
    if (this.disposed || this.ended) return;
    if (this._state === "closing") this.finish("completed");
    else if (["running", "paused", "initial-transition", "preparation", "configuration"].includes(this._state)) this.finish("interrupted");
    this.refresh();
  }

  /** Conclui o período de encerramento sem esperar. */
  finishClosing(): void {
    if (this._state === "closing") {
      this.finish("completed");
      this.refresh();
    }
  }

  private finish(kind: "completed" | "interrupted"): void {
    this.ended = kind;
    this._state = kind;
    this.pauseReason = undefined;
    this.pausedFrom = undefined;
  }

  /* ------------------------------ ações do motor ----------------------------- */

  /**
   * Ações do usuário (próxima fase, contagem, etc.). Só valem com a sessão em andamento.
   * Mudanças de configuração em execução passam pelo motor e nunca introduzem retenções.
   */
  act(action: EngineAction): boolean {
    if (this._state !== "running") return false;
    // Jamais introduzir retenções ou trocar para cadência não autorizada durante a execução.
    const accepted = this.logic.act(action, this.effMs);
    if (accepted) {
      this.checkEnd();
      this.refresh();
      this.emitFrame();
    }
    return accepted;
  }

  /* ------------------------------- observação ------------------------------- */

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  subscribeFrame(listener: FrameListener): () => void {
    this.frameListeners.add(listener);
    return () => this.frameListeners.delete(listener);
  }

  getSnapshot = (): SessionRuntime => this.snapshot;

  getFrame(): VisualFrame {
    // Fora da prática (pausa, acomodação, encerramento) a forma volta suavemente ao repouso neutro:
    // nenhuma fase é "congelada" no meio e nenhuma cadência é sugerida.
    if (this._state !== "running") {
      return {
        level: 0.5,
        slew: 0.45,
        phase: "natural",
        phaseProgress: 0,
        trace: 0,
        cycleProgress: 0,
        running: this._state === "closing",
        ambient: true,
      };
    }
    return { ...this.logic.view(this.effMs).frame, running: true };
  }

  private emitFrame(): void {
    if (this.frameListeners.size === 0) return;
    const frame = this.getFrame();
    this.frameListeners.forEach((l) => l(frame));
  }

  /** Reconstrói o snapshot; só notifica a interface quando algo visível mudou. */
  private refresh(): void {
    const next = this.buildSnapshot();
    const sig = this.computeSignature(next);
    if (sig === this.signature) return;
    this.signature = sig;
    this.snapshot = next;
    this.listeners.forEach((l) => l());
    this.emitFrame();
  }

  private computeSignature(s: SessionRuntime): string {
    return [
      s.state,
      s.pauseReason,
      Math.floor(s.effectiveMs / 1000),
      s.phase,
      s.instruction,
      s.completedCycles,
      s.step?.index,
      s.count?.current,
      s.count?.sequences,
      s.count?.flash,
      s.notice,
      s.groundingActive,
      s.phaseRemainingSec,
      s.transitionRemainingSec,
      s.holdsActive,
      s.pacing,
    ].join("|");
  }

  private buildSnapshot(): SessionRuntime {
    const eff = this.effMs;
    const view = this.logic.view(eff);
    const targetMs = this.ctx.targetMs;
    const targetCycles = this.ctx.targetCycles;
    const st = this._state;

    let progress = 0;
    if (targetMs !== undefined) progress = Math.min(1, eff / targetMs);
    else if (targetCycles !== undefined) progress = Math.min(1, view.completedCycles / targetCycles);
    if (st === "completed") progress = 1;

    let phase = view.phase;
    let phaseLabel = view.phaseLabel;
    let instruction = view.instruction;
    let phaseRemainingSec = view.phaseRemainingMs !== undefined ? Math.ceil(view.phaseRemainingMs / 1000) : undefined;
    let transitionRemainingSec: number | undefined;

    if (st === "initial-transition") {
      phase = "natural";
      phaseLabel = "Acomode-se";
      instruction = "Não é necessário seguir nenhum ritmo agora. Respire naturalmente.";
      phaseRemainingSec = undefined;
      transitionRemainingSec = Math.max(0, Math.ceil((TRANSITION_MS - this.transitionMs) / 1000));
    } else if (st === "paused") {
      phase = "natural";
      phaseLabel = this.pauseReason === "discomfort" ? "Exercício interrompido" : "Sessão pausada";
      instruction = "Respire naturalmente. Continue somente quando se sentir confortável.";
      phaseRemainingSec = undefined;
    } else if (st === "closing" || st === "completed" || st === "interrupted") {
      phase = "natural";
      phaseLabel = RETURN_TO_NATURAL;
      instruction = "";
      phaseRemainingSec = undefined;
    }

    return {
      state: st,
      pauseReason: this.pauseReason,
      effectiveMs: eff,
      targetMs,
      remainingMs: targetMs !== undefined ? Math.max(0, targetMs - eff) : undefined,
      progress,
      phase,
      phaseLabel,
      phaseRemainingSec,
      instruction,
      completedCycles: view.completedCycles,
      cyclesApplicable: view.cyclesApplicable,
      targetCycles,
      holdsActive: view.holdsActive,
      pacing: view.pacing,
      step: view.step,
      count: view.count,
      notice: view.notice,
      manualNextLabel: view.manualNextLabel,
      groundingActive: view.groundingActive,
      transitionRemainingSec,
    };
  }

  /* ------------------------------ resultado ------------------------------ */

  getSummary(): SessionSummary | null {
    if (!this.ended) return null;
    const view = this.logic.view(this.effMs);
    return {
      sessionId: this._config.sessionId,
      categoryId: this._config.categoryId,
      protocolId: this._config.protocolId,
      state: this.ended,
      effectiveSec: Math.round(this.effMs / 1000),
      plannedSec: this.ctx.targetMs !== undefined ? Math.round(this.ctx.targetMs / 1000) : undefined,
      plannedCycles: this.ctx.targetCycles,
      completedCycles: view.cyclesApplicable ? view.completedCycles : undefined,
      sequences: view.count?.sequences,
      breaths: view.count?.breaths,
      discomfortReported: this.discomfort,
    };
  }

  /** Libera listeners e o registro global. Idempotente. Não deixa processos residuais. */
  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.listeners.clear();
    this.frameListeners.clear();
    if (SessionController.active === this) SessionController.active = null;
  }
}

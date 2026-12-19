import type {
  BreathingProtocol,
  EngineType,
  ExerciseSession,
  Instruction,
  PacingType,
  PhaseType,
  SequenceStep,
  SessionConfiguration,
  SessionRuntime,
  VisualFrame,
} from "@/types";

/** Conteúdo textual efetivo (protocolo + variante da sessão). */
export interface ResolvedContent {
  preparation: string[];
  instructions: Instruction[];
  closing: string[];
  safetyNotes: string[];
}

export interface EngineContext {
  protocol: BreathingProtocol;
  session: ExerciseSession;
  config: SessionConfiguration;
  content: ResolvedContent;
  /** Meta de tempo efetivo em ms (sessões por tempo). */
  targetMs?: number;
  /** Meta de ciclos (sessões por ciclos). */
  targetCycles?: number;
}

export type EngineAction =
  | { type: "advance" } // próxima fase manual / pular etapa
  | { type: "count" } // registrar respiração (M04 interativo)
  | { type: "reset-count" }
  | { type: "set-pacing"; pacing: PacingType }
  | { type: "disable-holds" }
  | { type: "toggle-grounding" };

/** O que um motor informa ao controlador a cada momento. */
export interface EngineView {
  phase: PhaseType;
  phaseLabel: string;
  phaseRemainingMs?: number;
  instruction: string;
  completedCycles: number;
  cyclesApplicable: boolean;
  holdsActive: boolean;
  pacing: PacingType;
  step?: SessionRuntime["step"];
  count?: SessionRuntime["count"];
  notice?: string;
  manualNextLabel?: string;
  groundingActive?: boolean;
  frame: Omit<VisualFrame, "running">;
}

/** Contrato comum dos seis motores. O controlador cuida de estado, relógio e ciclo de vida. */
export interface EngineLogic {
  readonly engine: EngineType;
  /** Inicia a prática (ou a retoma): sempre começa em uma fase nova e confortável. */
  begin(effMs: number, reason: "start" | "resume"): void;
  /** Avança o motor até o instante efetivo informado (nunca retrocede). */
  update(effMs: number): void;
  /** Ações do usuário. Retorna verdadeiro se foi aceita. */
  act(action: EngineAction, effMs: number): boolean;
  view(effMs: number): EngineView;
  completedCycles(): number;
  /** Condição de término própria do motor (ex.: meta de ciclos atingida). */
  isDone(): boolean;
}

export type StepLike = SequenceStep;

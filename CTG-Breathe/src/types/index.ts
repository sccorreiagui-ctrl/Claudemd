/**
 * Modelo de dados do CTG Breathe.
 * Dados (src/data) são completamente separados dos componentes visuais.
 * Tempos nos dados estão em SEGUNDOS; o runtime trabalha em milissegundos.
 */

export type EngineType = "M01" | "M02" | "M03" | "M04" | "M05" | "M06";

export type PacingType = "timed" | "natural" | "manual";

export type SessionState =
  | "configuration"
  | "preparation"
  | "initial-transition"
  | "running"
  | "paused"
  | "closing"
  | "completed"
  | "interrupted";

export type PhaseType =
  | "inhale"
  | "supplementary-inhale"
  | "exhale"
  | "hold-in"
  | "hold-out"
  | "natural"
  | "instruction";

/** Padrões de orientação visual disponíveis. */
export type AnimationType =
  | "orb" // esfera respiratória
  | "orb-two-step" // esfera com expansão em duas etapas (BR-02)
  | "box" // traçado geométrico quadrangular
  | "wave" // ondas contínuas
  | "ambient" // campo ambiental sem cadência
  | "counter" // indicadores circulares sequenciais
  | "body-map" // mapa corporal vetorial
  | "none";

export interface BreathingPhase {
  type: PhaseType;
  /** Duração em segundos. Ausente em fases de progressão manual. */
  duration?: number;
  instruction?: string;
}

/** Ritmo respiratório autorizado por um protocolo (pré-definição). */
export interface BreathingPreset {
  id: string;
  label: string;
  /** Segundos de cada fase; omitido = fase inexistente. */
  inhale: number;
  holdIn?: number;
  exhale: number;
  holdOut?: number;
  introductory?: boolean;
  description?: string;
}

export interface Instruction {
  id: string;
  text: string;
  /** Fase respiratória à qual a instrução se aplica (motores de ciclos). */
  phase?: PhaseType;
  /** Segundos desde o início em que a instrução passa a valer (motor natural). */
  atSec?: number;
}

/** Etapa de uma prática sequencial (M05/M06). */
export interface SequenceStep {
  id: string;
  title: string;
  instruction: string;
  /** Peso relativo na distribuição do tempo. Padrão 1. */
  weight?: number;
  /** Região do mapa corporal destacada (BR-11). */
  region?: BodyRegionId;
}

export type BodyRegionId = "face" | "neck" | "shoulders" | "arms" | "abdomen" | "legs" | "feet";

export interface SafetyConfiguration {
  breathHolding: boolean;
  allowNaturalPacing: boolean;
  allowImmediateStop: true;
  /** Categorias (ids) nas quais o protocolo NÃO pode ser executado. */
  restrictedCategories: string[];
  /** Categorias nas quais apenas respiração natural é permitida. */
  naturalOnlyCategories?: string[];
  requiresExplicitRetentionConsent?: boolean;
}

export type EvidenceKind = "direct" | "indirect" | "adaptation" | "none";

export interface EvidenceReference {
  id: string;
  title: string;
  authors?: string;
  year?: number;
  journal?: string;
  doi?: string;
  url?: string;
  limitations?: string;
  /** Situação da verificação dos metadados. */
  verification: "verified" | "pending";
  verifiedOn?: string;
}

/** Classificação honesta do respaldo de evidência de um protocolo. */
export interface EvidenceSummary {
  kind: EvidenceKind;
  note: string;
}

export type CompletionKind = "time" | "cycles";

/** União discriminada: sessão por tempo ou por número de ciclos. */
export type SessionCompletionCondition =
  | { kind: "time"; durationSec: number }
  | { kind: "cycles"; cycles: number };

export type CountingMode = "mental" | "interactive";

export interface ProtocolVariant {
  preparation?: string[];
  instructions?: Instruction[];
  closing?: string[];
  safetyNotes?: string[];
}

export interface BreathingProtocol {
  /** Ex.: "BR-01". BR-06 e BR-10 permanecem reservados. */
  id: string;
  technicalName: string;
  shortName: string;
  engine: EngineType;
  /** Durações em minutos. */
  availableDurations: number[];
  defaultDuration: number;
  /** Para protocolos com modalidade por ciclos (BR-02). */
  cycleOptions?: number[];
  defaultCycles?: number;
  pacing: PacingType;
  /** Modelo de fases (durações do ritmo padrão, quando aplicável). */
  phases?: BreathingPhase[];
  rhythms: BreathingPreset[];
  defaultRhythmId?: string;
  /** Ritmo opcional (BR-11): o padrão é natural. */
  optionalRhythm?: boolean;
  preparation: string[];
  instructions: Instruction[];
  steps?: SequenceStep[];
  /**
   * Etapas usadas nas versões breves (30 s / 1 min) de protocolos sequenciais: ids em ordem.
   * Reduz o NÚMERO DE ETAPAS (não há cadência respiratória a preservar nesses motores) para que cada
   * orientação continue legível. Ausente = usa todas as etapas.
   */
  quickSteps?: Partial<Record<30 | 60, string[]>>;
  closing: string[];
  naturalInstruction?: string;
  comfortNote?: string;
  safetyNotes: string[];
  animation: AnimationType;
  animationOptions?: AnimationType[];
  difficulty: "beginner" | "intermediate";
  safety: SafetyConfiguration;
  countingModes?: CountingMode[];
  variants?: Partial<Record<"adapted" | "soft", ProtocolVariant>>;
  /** Frase curta, sem alegação clínica, descrevendo o que a prática é. */
  summary: string;
  evidence: EvidenceReference[];
  evidenceSummary: EvidenceSummary;
}

export interface EmotionCategory {
  id: string;
  name: string;
  short: string;
  icon: "Waves" | "Flame" | "Zap" | "CloudRain" | "Cloud" | "HeartPulse" | "Moon" | "Target";
  color: string;
  guidance: string;
  order: number;
  note?: string;
}

export type SessionVariant = "standard" | "soft" | "adapted";

export interface ExerciseSession {
  id: string;
  categoryId: string;
  order: number;
  name: string;
  protocolId: string;
  variant: SessionVariant;
  completion: SessionCompletionCondition;
  /** Sobrescritas permitidas (somente dentro do que o protocolo autoriza). */
  defaultRhythmId?: string;
  defaultPacing?: PacingType;
  /** Restrições adicionais (apenas estreitam o protocolo). */
  constraints?: { rhythmIds?: string[]; pacing?: PacingType[] };
  suggestedFirst?: boolean;
  blurb?: string;
}

/** Configuração escolhida (ou padrão) para uma execução. */
export interface SessionConfiguration {
  sessionId: string;
  protocolId: string;
  categoryId: string;
  variant: SessionVariant;
  completion: SessionCompletionCondition;
  rhythmId?: string;
  pacing: PacingType;
  /** BR-04: undefined = ainda não escolhido (escolha explícita obrigatória). */
  holds?: boolean;
  countingMode?: CountingMode;
  animation: AnimationType;
  reducedMotion: boolean;
  skipTransition: boolean;
}

export type PauseReason = "user" | "hidden" | "suspended" | "discomfort";

/** Estado observável (snapshot) de uma execução. */
export interface SessionRuntime {
  state: SessionState;
  pauseReason?: PauseReason;
  effectiveMs: number;
  /** Alvo em ms para sessões por tempo. */
  targetMs?: number;
  remainingMs?: number;
  /** 0..1 */
  progress: number;
  phase: PhaseType;
  phaseLabel: string;
  /** Segundos restantes na fase (inteiro, arredondado para cima). */
  phaseRemainingSec?: number;
  instruction: string;
  completedCycles: number;
  cyclesApplicable: boolean;
  targetCycles?: number;
  holdsActive: boolean;
  pacing: PacingType;
  step?: { index: number; count: number; title: string; region?: BodyRegionId };
  count?: { current: number; sequences: number; breaths: number; interactive: boolean; flash: boolean };
  notice?: string;
  manualNextLabel?: string;
  groundingActive?: boolean;
  transitionRemainingSec?: number;
}

export interface SessionSummary {
  sessionId: string;
  categoryId: string;
  protocolId: string;
  state: "completed" | "interrupted";
  effectiveSec: number;
  plannedSec?: number;
  plannedCycles?: number;
  completedCycles?: number;
  sequences?: number;
  breaths?: number;
  discomfortReported: boolean;
}

export interface EmotionalAssessment {
  /** 0 = nenhum desconforto; 10 = desconforto muito intenso. */
  before?: number;
  after?: number;
}

export interface UserPreferences {
  theme: "dark" | "light" | "system";
  /** Minutos; null = padrão de cada sessão. */
  preferredDuration: 3 | 5 | 10 | null;
  /** null = seguir o sistema. */
  reducedMotion: boolean | null;
  assessmentEnabled: boolean;
  historyEnabled: boolean;
}

export interface LocalHistoryEntry {
  id: string;
  sessionId: string;
  categoryId: string;
  date: string;
  effectiveSec: number;
  state: "completed" | "interrupted";
  completedCycles?: number;
  assessment?: EmotionalAssessment;
}

/** Quadro de visualização emitido a cada frame (sem passar pelo React). */
export interface VisualFrame {
  /** 0 (contraído) .. 1 (expandido). */
  level: number;
  /** Velocidade máxima de variação visual, em nível/segundo. */
  slew: number;
  phase: PhaseType;
  /** 0..1 dentro da fase. */
  phaseProgress: number;
  /** Posição 0..1 no perímetro (traçado quadrangular). */
  trace: number;
  /** 0..1 ao longo do ciclo (ondas). */
  cycleProgress: number;
  running: boolean;
  ambient: boolean;
}

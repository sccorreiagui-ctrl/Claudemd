import type { PhaseType } from "@/types";

export interface TimedPhase {
  type: PhaseType;
  /** Duração em milissegundos (> 0). */
  ms: number;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Interpolação suave (senoidal) — evita movimentos abruptos. */
export const smooth = (p: number): number => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(p));

/** Nível visual (0 contraído … 1 expandido) de uma fase com progresso p. */
export function phaseLevel(type: PhaseType, p: number): number {
  switch (type) {
    case "inhale":
      return smooth(p);
    case "exhale":
      return 1 - smooth(p);
    case "hold-in":
      return 1;
    case "hold-out":
      return 0;
    default:
      return 0.5;
  }
}

const isHold = (t: PhaseType) => t === "hold-in" || t === "hold-out";

/**
 * Percorre fases temporizadas em função do tempo EFETIVO de prática.
 * - Conta apenas ciclos completos (ciclos incompletos nunca são contabilizados).
 * - Não inicia novas retenções quando o tempo restante é insuficiente.
 * - Mudanças de fases são aplicadas apenas em limites de ciclo (transição controlada).
 */
export class PhaseCycler {
  private phases: TimedPhase[];
  private pending: TimedPhase[] | null = null;
  private index = 0;
  private phaseStart = 0;
  private cycleStart = 0;
  private degraded = false;
  completed = 0;
  /** Incrementa a cada troca de fase; permite detectar limites de fase. */
  serial = 0;

  constructor(phases: TimedPhase[]) {
    if (phases.length === 0 || phases.some((p) => !(p.ms > 0))) {
      throw new Error("Fases inválidas: todas devem ter duração positiva");
    }
    this.phases = phases;
  }

  get phase(): TimedPhase {
    return this.phases[this.index]!;
  }
  get phaseIndex(): number {
    return this.index;
  }
  get phaseCount(): number {
    return this.phases.length;
  }
  get cycleMs(): number {
    return this.phases.reduce((s, p) => s + p.ms, 0);
  }

  /** Inicia (ou reinicia) um ciclo novo e confortável a partir de `eff`. Descarta o ciclo incompleto. */
  reset(eff: number): void {
    if (this.pending) {
      this.phases = this.pending;
      this.pending = null;
    }
    this.index = 0;
    this.phaseStart = eff;
    this.cycleStart = eff;
    this.degraded = false;
    this.serial++;
  }

  /** Agenda novas fases para o próximo início de ciclo. */
  setPending(phases: TimedPhase[]): void {
    this.pending = phases;
  }

  /** Troca imediata (usada ao remover retenções: nunca ao introduzi-las). */
  replace(phases: TimedPhase[], index: number, eff: number, degraded: boolean): void {
    this.phases = phases;
    this.pending = null;
    this.index = Math.min(index, phases.length - 1);
    this.phaseStart = eff;
    this.degraded = this.degraded || degraded;
    this.serial++;
  }

  progress(eff: number): number {
    return clamp01((eff - this.phaseStart) / this.phase.ms);
  }
  remainingMs(eff: number): number {
    return Math.max(0, this.phaseStart + this.phase.ms - eff);
  }
  cycleProgress(eff: number): number {
    return clamp01((eff - this.cycleStart) / this.cycleMs);
  }
  /** Posição 0..1 no perímetro (cada fase ocupa uma fração igual). */
  trace(eff: number): number {
    return (this.index + this.progress(eff)) / this.phases.length;
  }

  update(eff: number, targetMs?: number): void {
    let guard = 0;
    while (eff - this.phaseStart >= this.phase.ms && guard++ < 10_000) {
      this.phaseStart += this.phase.ms;
      this.advanceIndex();
      this.skipUnsafeHolds(targetMs);
    }
  }

  private advanceIndex(): void {
    this.index++;
    this.serial++;
    if (this.index >= this.phases.length) {
      if (!this.degraded) this.completed++;
      this.degraded = false;
      this.index = 0;
      this.cycleStart = this.phaseStart;
      if (this.pending) {
        this.phases = this.pending;
        this.pending = null;
      }
    }
  }

  /** Não inicia retenção se faltar tempo para ela e para a fase seguinte. */
  private skipUnsafeHolds(targetMs?: number): void {
    let guard = 0;
    while (targetMs !== undefined && isHold(this.phase.type) && guard++ < this.phases.length) {
      const next = this.phases[(this.index + 1) % this.phases.length]!;
      if (targetMs - this.phaseStart >= this.phase.ms + next.ms) return;
      this.degraded = true;
      this.advanceIndex();
    }
  }
}

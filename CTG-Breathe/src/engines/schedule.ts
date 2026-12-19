/**
 * Distribui um tempo total entre etapas sequenciais, proporcionalmente aos pesos.
 * Ao pular uma etapa ou retomar após pausa, replaneja o tempo restante entre as etapas
 * que faltam — a duração efetiva escolhida pelo usuário continua sendo respeitada.
 */
export class StepSchedule {
  private bounds: number[] = [];
  private idx = 0;

  constructor(
    private readonly weights: number[],
    private readonly totalMs: number,
  ) {
    if (weights.length === 0 || weights.some((w) => !(w > 0))) throw new Error("Pesos de etapas inválidos");
    this.replan(0);
  }

  get index(): number {
    return this.idx;
  }
  get count(): number {
    return this.weights.length;
  }
  get isLast(): boolean {
    return this.idx >= this.weights.length - 1;
  }

  /** Fim (em ms de tempo efetivo) de cada etapa a partir da etapa atual. */
  get ends(): readonly number[] {
    return this.bounds;
  }

  /** Redistribui o tempo restante entre a etapa atual e as seguintes. */
  replan(eff: number): void {
    const remaining = Math.max(0, this.totalMs - eff);
    const rest = this.weights.slice(this.idx);
    const total = rest.reduce((s, w) => s + w, 0);
    let acc = 0;
    rest.forEach((w, i) => {
      acc += w;
      this.bounds[this.idx + i] = i === rest.length - 1 ? this.totalMs : Math.round(eff + (remaining * acc) / total);
    });
  }

  update(eff: number): void {
    while (this.idx < this.weights.length - 1 && eff >= this.bounds[this.idx]!) this.idx++;
  }

  /** Avança para a próxima etapa (retorna falso na última). */
  skip(eff: number): boolean {
    if (this.isLast) return false;
    this.idx++;
    this.replan(eff);
    return true;
  }

  stepRemainingMs(eff: number): number {
    return Math.max(0, this.bounds[this.idx]! - eff);
  }
}

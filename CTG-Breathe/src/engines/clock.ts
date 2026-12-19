/**
 * Fonte de tempo monotônica. O runtime nunca usa Date nem decrementos de setInterval
 * como fonte de verdade: apenas diferenças entre leituras de um relógio monotônico.
 */
export interface Clock {
  now(): number;
}

export const systemClock: Clock = {
  now: () => (typeof performance !== "undefined" ? performance.now() : Date.now()),
};

/** Relógio simulado para testes: avança apenas quando solicitado. */
export class FakeClock implements Clock {
  private t: number;
  constructor(start = 1000) {
    this.t = start;
  }
  now(): number {
    return this.t;
  }
  advance(ms: number): void {
    if (ms < 0) throw new Error("O tempo não retrocede");
    this.t += ms;
  }
}

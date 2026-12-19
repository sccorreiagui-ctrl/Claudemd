import { defaultConfiguration } from "@/engines/config";
import { FakeClock } from "@/engines/clock";
import { SessionController } from "@/engines/runtime";
import type { SessionConfiguration } from "@/types";

export interface Harness {
  c: SessionController;
  clock: FakeClock;
}

/** Cria um controlador com relógio simulado (sem transição inicial, por padrão). */
export function setup(sessionId: string, patch: Partial<SessionConfiguration> = {}): Harness {
  const clock = new FakeClock();
  const config: SessionConfiguration = { ...defaultConfiguration(sessionId), skipTransition: true, ...patch };
  const c = new SessionController(config, clock);
  return { c, clock };
}

/** Avança o relógio em passos pequenos, chamando tick() a cada passo (como o loop de quadros). */
export function run(h: Harness, ms: number, step = 100): void {
  let left = ms;
  while (left > 0) {
    const d = Math.min(step, left);
    h.clock.advance(d);
    h.c.tick();
    left -= d;
  }
}

export function startRunning(sessionId: string, patch: Partial<SessionConfiguration> = {}): Harness {
  const h = setup(sessionId, patch);
  h.c.start();
  return h;
}

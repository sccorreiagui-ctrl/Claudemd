import { describe, expect, it, vi } from "vitest";
import { FrameDriver, attachLifecycle, type RafApi } from "@/engines/driver";
import { MAX_TICK_MS, SessionController, TRANSITION_MS } from "@/engines/runtime";
import { defaultConfiguration } from "@/engines/config";
import { FakeClock } from "@/engines/clock";
import { SafetyViolationError } from "@/engines/safety";
import { run, setup, startRunning } from "./helpers";

describe("máquina de estados", () => {
  it("percorre configuração → preparação → transição inicial → execução → encerramento → conclusão", () => {
    const h = setup("ansiedade-desacelerar", { skipTransition: false });
    const seen: string[] = [h.c.state];
    h.c.subscribe(() => {
      if (seen[seen.length - 1] !== h.c.state) seen.push(h.c.state);
    });
    h.c.prepare();
    h.c.start();
    run(h, TRANSITION_MS);
    run(h, 300_000, 500);
    run(h, 5_000);
    expect(seen).toEqual(["configuration", "preparation", "initial-transition", "running", "closing", "completed"]);
  });

  it("a transição inicial não impõe ritmo, não conta como prática e pode ser pulada", () => {
    const h = setup("ansiedade-desacelerar", { skipTransition: false });
    h.c.start();
    run(h, 3000);
    expect(h.c.state).toBe("initial-transition");
    expect(h.c.effectiveMs).toBe(0);
    expect(h.c.getSnapshot().phase).toBe("natural");
    expect(h.c.getSnapshot().transitionRemainingSec).toBe(2);
    h.c.skipTransition();
    expect(h.c.state).toBe("running");
    expect(h.c.effectiveMs).toBe(0);
  });

  it("start() repetido não reinicia nem cria outro fluxo", () => {
    const h = setup("ansiedade-desacelerar");
    h.c.start();
    run(h, 2000);
    const before = h.c.effectiveMs;
    h.c.start();
    h.c.start();
    expect(h.c.effectiveMs).toBe(before);
    expect(h.c.state).toBe("running");
  });

  it("pausa suspende cronômetro e fases; retomada começa em fase nova e preserva ciclos", () => {
    const h = startRunning("ansiedade-desacelerar");
    run(h, 12_000); // 1 ciclo completo + 2 s do seguinte
    h.c.pause();
    expect(h.c.state).toBe("paused");
    const eff = h.c.effectiveMs;
    h.clock.advance(60_000);
    h.c.tick();
    expect(h.c.effectiveMs).toBe(eff); // pausa não conta
    h.c.resume();
    expect(h.c.state).toBe("running");
    expect(h.c.getSnapshot().phase).toBe("inhale"); // fase nova e confortável
    expect(h.c.getSnapshot().completedCycles).toBe(1); // ciclos anteriores preservados
    run(h, 9_900);
    expect(h.c.getSnapshot().completedCycles).toBe(1); // ciclo parcial anterior foi descartado
    run(h, 200);
    expect(h.c.getSnapshot().completedCycles).toBe(2);
  });

  it("tempo efetivo exclui preparação, pausa e encerramento", () => {
    const h = setup("ansiedade-desacelerar", { skipTransition: false });
    h.c.start();
    run(h, TRANSITION_MS);
    run(h, 10_000);
    h.c.pause();
    h.clock.advance(120_000);
    h.c.resume();
    run(h, 5_000);
    h.c.end();
    expect(h.c.getSummary()?.effectiveSec).toBe(15);
  });

  it("lacuna anormal entre ticks (tela bloqueada) pausa e exige retomada voluntária", () => {
    const h = startRunning("ansiedade-desacelerar");
    run(h, 3000);
    h.clock.advance(MAX_TICK_MS + 1);
    h.c.tick();
    expect(h.c.state).toBe("paused");
    expect(h.c.getSnapshot().pauseReason).toBe("suspended");
    expect(h.c.effectiveMs).toBe(3000); // o intervalo suspenso não conta
  });

  it("pausa não pode ocorrer fora da execução", () => {
    const h = setup("ansiedade-desacelerar");
    h.c.pause();
    expect(h.c.state).toBe("configuration");
  });
});

describe("desconforto e encerramento", () => {
  it("'Estou sentindo desconforto' interrompe tudo imediatamente e não reinicia sozinho", () => {
    const h = startRunning("ansiedade-desacelerar");
    run(h, 5_000);
    h.c.reportDiscomfort();
    expect(h.c.state).toBe("paused");
    expect(h.c.getSnapshot().pauseReason).toBe("discomfort");
    const eff = h.c.effectiveMs;
    h.clock.advance(1000);
    h.c.tick();
    expect(h.c.effectiveMs).toBe(eff);
    h.c.resume(); // retomada comum é recusada após desconforto
    expect(h.c.state).toBe("paused");
    h.c.end();
    expect(h.c.getSummary()).toMatchObject({ state: "interrupted", discomfortReported: true });
  });

  it("encerrar é sempre imediato e é diferente de concluir", () => {
    const h = startRunning("ansiedade-desacelerar");
    run(h, 1000);
    h.c.end();
    expect(h.c.state).toBe("interrupted");
    expect(h.c.getSummary()?.state).toBe("interrupted");
    const done = startRunning("ansiedade-desacelerar");
    run(done, 300_000, 500);
    run(done, 5000);
    expect(done.c.getSummary()?.state).toBe("completed");
  });

  it("depois de encerrada, a sessão ignora novos ticks e ações", () => {
    const h = startRunning("ansiedade-desacelerar");
    run(h, 1000);
    h.c.end();
    const eff = h.c.effectiveMs;
    run(h, 5000);
    expect(h.c.effectiveMs).toBe(eff);
    expect(h.c.act({ type: "advance" })).toBe(false);
  });
});

describe("recursos, loops e isolamento", () => {
  const fakeRaf = () => {
    const queue = new Map<number, () => void>();
    let next = 1;
    const api: RafApi = {
      request: (cb) => {
        queue.set(next, cb);
        return next++;
      },
      cancel: (id) => void queue.delete(id),
    };
    const flush = () => {
      const cbs = [...queue.values()];
      queue.clear();
      cbs.forEach((cb) => cb());
    };
    return { api, queue, flush };
  };

  it("cliques repetidos não criam múltiplos loops de execução", () => {
    const h = setup("ansiedade-desacelerar");
    const raf = fakeRaf();
    const driver = new FrameDriver(h.c, raf.api);
    driver.start();
    driver.start();
    expect(raf.queue.size).toBe(0);
    h.c.start();
    h.c.start();
    h.c.start();
    expect(raf.queue.size).toBe(1);
    for (let i = 0; i < 10; i++) {
      h.clock.advance(16);
      raf.flush();
      expect(raf.queue.size).toBe(1);
    }
    expect(driver.scheduled).toBe(1);
  });

  it("loop para na pausa e volta uma única vez ao retomar", () => {
    const h = setup("ansiedade-desacelerar");
    const raf = fakeRaf();
    const driver = new FrameDriver(h.c, raf.api);
    driver.start();
    h.c.start();
    h.c.pause();
    expect(raf.queue.size).toBe(0);
    h.c.resume();
    h.c.resume();
    expect(raf.queue.size).toBe(1);
  });

  it("stop() e dispose() cancelam animações e removem listeners", () => {
    const h = setup("ansiedade-desacelerar");
    const raf = fakeRaf();
    const driver = new FrameDriver(h.c, raf.api);
    driver.start();
    h.c.start();
    expect(raf.queue.size).toBe(1);
    driver.stop();
    h.c.dispose();
    expect(raf.queue.size).toBe(0);
    raf.flush();
    h.c.tick();
    expect(h.c.isDisposed).toBe(true);
    expect(SessionController.current).toBeNull();
  });

  it("não permite múltiplos motores simultâneos", () => {
    const a = setup("ansiedade-desacelerar");
    const b = setup("ansiedade-soltar-a-tensao");
    expect(a.c.isDisposed).toBe(true);
    expect(b.c.isDisposed).toBe(false);
    expect(SessionController.current).toBe(b.c);
  });

  it("pausa automática em segundo plano e remoção dos listeners ao sair da rota", () => {
    const h = startRunning("ansiedade-desacelerar");
    const doc = new EventTarget() as unknown as Document & { visibilityState: string };
    (doc as { visibilityState: string }).visibilityState = "visible";
    const win = new EventTarget() as unknown as Window;
    const detach = attachLifecycle(h.c, doc, win);
    (doc as { visibilityState: string }).visibilityState = "hidden";
    doc.dispatchEvent(new Event("visibilitychange"));
    expect(h.c.state).toBe("paused");
    expect(h.c.getSnapshot().pauseReason).toBe("hidden");
    h.c.resume();
    detach();
    (doc as { visibilityState: string }).visibilityState = "hidden";
    doc.dispatchEvent(new Event("visibilitychange"));
    win.dispatchEvent(new Event("pagehide"));
    expect(h.c.state).toBe("running"); // listeners removidos
    const spy = vi.fn();
    h.c.subscribe(spy);
    h.c.dispose();
    run(h, 1000);
    expect(spy).not.toHaveBeenCalled();
  });

  it("pagehide pausa a sessão (bloqueio de tela / navegação)", () => {
    const h = startRunning("ansiedade-desacelerar");
    const doc = new EventTarget() as unknown as Document;
    const win = new EventTarget() as unknown as Window;
    attachLifecycle(h.c, doc, win);
    win.dispatchEvent(new Event("pagehide"));
    expect(h.c.state).toBe("paused");
  });

  it("alterar configuração depois do início é recusado (transição controlada apenas por ações seguras)", () => {
    const h = startRunning("ansiedade-desacelerar");
    expect(() => h.c.configure({ rhythmId: "3-4" })).toThrow();
    // pacing não autorizado é recusado
    expect(h.c.act({ type: "set-pacing", pacing: "manual" })).toBe(false);
  });

  it("falha fechada: configuração insegura nunca cria motor", () => {
    const base = defaultConfiguration("ansiedade-desacelerar");
    expect(() => new SessionController({ ...base, holds: true }, new FakeClock())).toThrow(SafetyViolationError);
    expect(() => new SessionController({ ...base, completion: { kind: "time", durationSec: 7 * 60 } }, new FakeClock())).toThrow(SafetyViolationError);
  });
});

import { describe, expect, it } from "vitest";
import { PhaseCycler } from "@/engines/cycler";
import { run, startRunning } from "./helpers";

describe("PhaseCycler", () => {
  const cyc = () =>
    new PhaseCycler([
      { type: "inhale", ms: 4000 },
      { type: "exhale", ms: 6000 },
    ]);

  it("percorre fases e conta ciclos completos", () => {
    const c = cyc();
    c.reset(0);
    c.update(3999);
    expect([c.phase.type, c.completed]).toEqual(["inhale", 0]);
    c.update(4000);
    expect([c.phase.type, c.completed]).toEqual(["exhale", 0]);
    c.update(10_000);
    expect([c.phase.type, c.completed]).toEqual(["inhale", 1]);
    c.update(35_000);
    expect(c.completed).toBe(3);
  });

  it("lida com saltos grandes de tempo sem perder ciclos", () => {
    const c = cyc();
    c.reset(0);
    c.update(95_000);
    expect(c.completed).toBe(9);
    expect(c.phase.type).toBe("exhale");
  });

  it("rejeita fases inválidas", () => {
    expect(() => new PhaseCycler([])).toThrow();
    expect(() => new PhaseCycler([{ type: "inhale", ms: 0 }])).toThrow();
  });

  it("não inicia retenção quando o tempo restante é insuficiente", () => {
    const c = new PhaseCycler([
      { type: "inhale", ms: 4000 },
      { type: "hold-in", ms: 4000 },
      { type: "exhale", ms: 4000 },
      { type: "hold-out", ms: 4000 },
    ]);
    c.reset(0);
    // meta de 10 s: ao fim da inspiração (4 s) restam 6 s < 4 (pausa) + 4 (expiração)
    c.update(4000, 10_000);
    expect(c.phase.type).toBe("exhale");
  });

  it("um ciclo com retenção descartada não é contabilizado como completo", () => {
    const c = new PhaseCycler([
      { type: "inhale", ms: 4000 },
      { type: "hold-in", ms: 4000 },
      { type: "exhale", ms: 4000 },
      { type: "hold-out", ms: 4000 },
    ]);
    c.reset(0);
    c.update(16_000, 100_000); // ciclo completo normal
    expect(c.completed).toBe(1);
    c.update(28_000, 30_000); // novo ciclo: expiração termina em 28 s; restam 2 s -> retenção final descartada
    expect(c.completed).toBe(1);
  });
});

describe("M01 — BR-01 Respiração diafragmática", () => {
  it("segue o ritmo 4–6 (ciclo de 10 s, 6 ciclos/min)", () => {
    const h = startRunning("ansiedade-desacelerar");
    expect(h.c.getSnapshot().phase).toBe("inhale");
    run(h, 3900);
    expect(h.c.getSnapshot().phase).toBe("inhale");
    run(h, 200);
    expect(h.c.getSnapshot().phase).toBe("exhale");
    run(h, 5900);
    expect(h.c.getSnapshot().completedCycles).toBe(1);
    run(h, 50_000);
    expect(h.c.getSnapshot().completedCycles).toBe(6);
  });

  it("aceita o ritmo alternativo 3–4 (ciclo de 7 s)", () => {
    const h = startRunning("ansiedade-desacelerar", { rhythmId: "3-4" });
    run(h, 2900);
    expect(h.c.getSnapshot().phase).toBe("inhale");
    run(h, 200);
    expect(h.c.getSnapshot().phase).toBe("exhale");
    run(h, 7000 * 3);
    expect(h.c.getSnapshot().completedCycles).toBe(3);
  });

  it("não aceita ritmo não autorizado", () => {
    expect(() => startRunning("ansiedade-desacelerar", { rhythmId: "9-9" })).toThrow();
  });

  it("cronômetro: 5 minutos efetivos exatos, depois encerramento e conclusão", () => {
    const h = startRunning("ansiedade-desacelerar");
    run(h, 299_900);
    expect(h.c.state).toBe("running");
    expect(h.c.effectiveMs).toBe(299_900); // tempo vivo; o snapshot da interface tem granularidade de 1 s
    expect(h.c.getSnapshot().remainingMs).toBe(1000);
    run(h, 100);
    expect(h.c.state).toBe("closing");
    expect(h.c.getSnapshot().phaseLabel).toBe("Retorne à sua respiração natural.");
    expect(h.c.getSnapshot().completedCycles).toBe(30);
    run(h, 5000);
    expect(h.c.state).toBe("completed");
    expect(h.c.getSummary()).toMatchObject({ state: "completed", effectiveSec: 300, plannedSec: 300, completedCycles: 30 });
  });

  it("tempo restante nunca fica negativo e o tempo efetivo nunca ultrapassa a meta", () => {
    const h = startRunning("ansiedade-desacelerar");
    run(h, 400_000, 500);
    expect(h.c.getSnapshot().remainingMs).toBe(0);
    expect(h.c.effectiveMs).toBe(300_000);
  });

  it("ciclos incompletos não são contabilizados", () => {
    const h = startRunning("ansiedade-desacelerar");
    run(h, 15_000);
    expect(h.c.getSnapshot().completedCycles).toBe(1);
    h.c.end();
    expect(h.c.getSummary()).toMatchObject({ state: "interrupted", effectiveSec: 15, completedCycles: 1 });
  });

  it("respiração natural: sem cadência nem ciclos, escolha segura", () => {
    const h = startRunning("ansiedade-desacelerar");
    run(h, 2000);
    expect(h.c.act({ type: "set-pacing", pacing: "natural" })).toBe(true);
    run(h, 3000); // aplica no próximo limite de fase
    const s = h.c.getSnapshot();
    expect(s.pacing).toBe("natural");
    expect(s.phase).toBe("natural");
    expect(h.c.getFrame().ambient).toBe(true);
    run(h, 30_000);
    expect(h.c.getSnapshot().completedCycles).toBe(0);
  });
});

describe("M01 — BR-03 e BR-05", () => {
  it("BR-03 usa 4–6 por padrão e 3–5 como introdutório", () => {
    const a = startRunning("ansiedade-soltar-a-tensao");
    run(a, 4100);
    expect(a.c.getSnapshot().phase).toBe("exhale");
    const b = startRunning("ansiedade-soltar-a-tensao", { rhythmId: "3-5" });
    run(b, 3100);
    expect(b.c.getSnapshot().phase).toBe("exhale");
    run(b, 7900);
    expect(b.c.getSnapshot().completedCycles).toBe(1); // ciclos de 8 s; 11 s decorridos
  });

  it("BR-05 valida 5–5 e 4–4", () => {
    const a = startRunning("ansiedade-encontrar-equilibrio");
    run(a, 4900);
    expect(a.c.getSnapshot().phase).toBe("inhale");
    run(a, 200);
    expect(a.c.getSnapshot().phase).toBe("exhale");
    const b = startRunning("ansiedade-encontrar-equilibrio", { rhythmId: "4-4" });
    run(b, 3900);
    expect(b.c.getSnapshot().phase).toBe("inhale");
    run(b, 200);
    expect(b.c.getSnapshot().phase).toBe("exhale");
  });

  it("BR-05 expõe o visual em ondas e permite esfera como alternativa", () => {
    const h = startRunning("ansiedade-encontrar-equilibrio", { animation: "orb" });
    expect(h.c.config.animation).toBe("orb");
    expect(() => startRunning("ansiedade-encontrar-equilibrio", { animation: "box" })).toThrow();
  });
});

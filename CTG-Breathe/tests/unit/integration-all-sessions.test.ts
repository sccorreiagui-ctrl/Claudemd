import { describe, expect, it } from "vitest";
import { sessions } from "@/data/sessions";
import { StepSchedule } from "@/engines/schedule";
import { allowedPacings, defaultConfiguration } from "@/engines/config";
import { mustGetBundle } from "@/engines/config";
import { CLOSING_MS } from "@/engines/runtime";
import { run, setup } from "./helpers";

/** Conduz uma sessão manual (BR-02 por ciclos) como um usuário faria. */
function driveManual(h: ReturnType<typeof setup>): void {
  let guard = 0;
  while (h.c.state === "running" && guard++ < 200) {
    run(h, 2000);
    h.c.act({ type: "advance" });
  }
}

describe("integração — as 32 sessões executam do início ao fim", () => {
  for (const s of sessions) {
    it(`${s.id} (${s.protocolId})`, () => {
      const { protocol } = mustGetBundle(s.id);
      const patch = protocol.safety.requiresExplicitRetentionConsent ? { holds: true } : {};
      const h = setup(s.id, patch);
      h.c.start();
      expect(h.c.state).toBe("running");

      const safe = new Set<string>();
      if (s.completion.kind === "cycles") {
        driveManual(h);
      } else {
        const total = s.completion.durationSec * 1000;
        let t = 0;
        while (h.c.state === "running" && t <= total + 2000) {
          run(h, 500, 250);
          t += 500;
          const snap = h.c.getSnapshot();
          expect(snap.remainingMs ?? 0).toBeGreaterThanOrEqual(0);
          safe.add(snap.phase);
        }
        expect(h.c.effectiveMs).toBe(total);
      }

      expect(h.c.state).toBe("closing");
      run(h, CLOSING_MS);
      expect(h.c.state).toBe("completed");
      const summary = h.c.getSummary()!;
      expect(summary.state).toBe("completed");
      expect(summary.discomfortReported).toBe(false);
      if (s.completion.kind === "time") expect(summary.effectiveSec).toBe(s.completion.durationSec);
      else expect(summary.completedCycles).toBe(s.completion.cycles);

      // categoria de medo: nunca retenção, nunca fases de retenção
      if (s.categoryId === "medo-ansiedade-intensa") {
        expect(safe.has("hold-in")).toBe(false);
        expect(safe.has("hold-out")).toBe(false);
        expect(h.c.getSnapshot().holdsActive).toBe(false);
      }
      h.c.dispose();
    });

    it(`${s.id}: desconforto interrompe imediatamente em qualquer ponto`, () => {
      const { protocol } = mustGetBundle(s.id);
      const h = setup(s.id, protocol.safety.requiresExplicitRetentionConsent ? { holds: true } : {});
      h.c.start();
      run(h, 7_300);
      h.c.reportDiscomfort();
      expect(h.c.state).toBe("paused");
      expect(h.c.getSnapshot().pauseReason).toBe("discomfort");
      const eff = h.c.effectiveMs;
      run(h, 30_000);
      expect(h.c.effectiveMs).toBe(eff);
      h.c.end();
      expect(h.c.getSummary()).toMatchObject({ state: "interrupted", discomfortReported: true });
      h.c.dispose();
    });
  }
});

describe("cadências autorizadas por sessão", () => {
  it("toda cadência padrão está entre as permitidas e nenhuma sessão fica sem opção", () => {
    for (const s of sessions) {
      const b = mustGetBundle(s.id);
      const allowed = allowedPacings(b);
      expect(allowed.length, s.id).toBeGreaterThan(0);
      expect(allowed, s.id).toContain(defaultConfiguration(s.id).pacing);
    }
  });
});

describe("StepSchedule", () => {
  it("distribui o tempo total entre etapas e termina exatamente no total", () => {
    const sch = new StepSchedule([1, 1, 1, 1, 1, 1, 1, 0.7], 600_000);
    expect(sch.ends.at(-1)).toBe(600_000);
    expect(sch.ends[0]).toBeCloseTo(600_000 / 7.7, -1);
  });

  it("replaneja o tempo restante ao pular etapas", () => {
    const sch = new StepSchedule([1, 1, 1, 1], 400_000);
    sch.update(50_000);
    sch.skip(50_000);
    expect(sch.index).toBe(1);
    expect(sch.ends[1]).toBeCloseTo(50_000 + 350_000 / 3, -1);
    expect(sch.ends[3]).toBe(400_000);
  });

  it("rejeita pesos inválidos", () => {
    expect(() => new StepSchedule([], 1000)).toThrow();
    expect(() => new StepSchedule([1, 0], 1000)).toThrow();
  });
});

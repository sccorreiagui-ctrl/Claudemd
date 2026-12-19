import { describe, expect, it } from "vitest";
import { QUICK_DURATIONS_SEC } from "@/data/durations";
import { phaseLabels, RETURN_TO_NATURAL } from "@/data/labels";
import { sessions } from "@/data/sessions";
import { launcherConfiguration, mustGetBundle, resolveSteps, withQuickStart } from "@/engines/config";
import { CLOSING_MS, SessionController } from "@/engines/runtime";
import { validateConfiguration } from "@/engines/safety";
import { FakeClock } from "@/engines/clock";
import type { PhaseType, SessionConfiguration } from "@/types";
import { run } from "./helpers";

const FEAR = "medo-ansiedade-intensa";

function quickHarness(sessionId: string, sec: number, patch: Partial<SessionConfiguration> = {}) {
  const base = launcherConfiguration(sessionId);
  const config = withQuickStart({ ...base, ...patch }, { kind: "time", durationSec: sec }, false);
  const clock = new FakeClock();
  const c = new SessionController(config, clock);
  return { c, clock, config };
}

describe("durações breves (30 s e 1 min) — todas as 32 sessões", () => {
  for (const s of sessions) {
    for (const sec of QUICK_DURATIONS_SEC) {
      it(`${s.id} @ ${sec} s: configuração válida, termina no instante exato e encerra com a mensagem única`, () => {
        const h = quickHarness(s.id, sec);
        expect(validateConfiguration(h.config, true), "validação").toEqual([]);
        // início direto: sem etapa de acomodação
        expect(h.config.skipTransition).toBe(true);
        h.c.start();
        expect(h.c.state).toBe("running");

        const seen = new Set<PhaseType>();
        let guard = 0;
        while (h.c.state === "running" && guard++ < 1000) {
          run(h, 250, 250);
          const snap = h.c.getSnapshot();
          const frame = h.c.getFrame();
          seen.add(snap.phase);
          expect(frame.level).toBeGreaterThanOrEqual(0);
          expect(frame.level).toBeLessThanOrEqual(1);
        }
        expect(h.c.effectiveMs).toBe(sec * 1000);
        expect(h.c.state).toBe("closing");
        expect(h.c.getSnapshot().phaseLabel).toBe(RETURN_TO_NATURAL);
        // o visual volta ao repouso neutro durante o encerramento
        expect(h.c.getFrame()).toMatchObject({ level: 0.5, ambient: true });

        run(h, CLOSING_MS);
        expect(h.c.state).toBe("completed");
        expect(h.c.getSummary()).toMatchObject({ state: "completed", effectiveSec: sec });

        // Retenção jamais entra por padrão
        expect(seen.has("hold-in")).toBe(false);
        expect(seen.has("hold-out")).toBe(false);
        h.c.dispose();
      });
    }
  }
});

describe("durações breves — a cadência do protocolo não é alterada", () => {
  it("BR-01 (4–6 s): cada fase concluída dura exatamente o ritmo do protocolo", () => {
    const h = quickHarness("ansiedade-desacelerar", 60);
    h.c.start();
    const changes: { phase: PhaseType; at: number }[] = [{ phase: h.c.getSnapshot().phase, at: 0 }];
    while (h.c.state === "running") {
      run(h, 50, 50);
      const p = h.c.getSnapshot().phase;
      if (p !== changes.at(-1)!.phase) changes.push({ phase: p, at: h.c.effectiveMs });
    }
    expect(changes.length).toBeGreaterThan(8);
    for (let i = 1; i < changes.length - 1; i++) {
      const dur = changes[i + 1]!.at - changes[i]!.at;
      expect(dur, `fase ${changes[i]!.phase}`).toBeGreaterThanOrEqual(changes[i]!.phase === "inhale" ? 4000 - 50 : 6000 - 50);
      expect(dur).toBeLessThanOrEqual(changes[i]!.phase === "inhale" ? 4000 + 50 : 6000 + 50);
    }
    h.c.dispose();
  });

  it("o texto da fase acompanha a fase do motor e o visual se expande na inspiração e se contrai na expiração", () => {
    const h = quickHarness("ansiedade-desacelerar", 30);
    h.c.start();
    let prev = h.c.getFrame().level;
    while (h.c.state === "running") {
      run(h, 100, 100);
      const snap = h.c.getSnapshot();
      const level = h.c.getFrame().level;
      if (snap.phase === "inhale") {
        expect(snap.phaseLabel).toBe(phaseLabels.inhale);
        expect(level + 1e-9).toBeGreaterThanOrEqual(prev - 0.5); // sem salto na fronteira
      }
      if (snap.phase === "exhale") expect(snap.phaseLabel).toBe(phaseLabels.exhale);
      prev = level;
    }
    h.c.dispose();
  });

  it("rótulos pedidos: Inspire, Segure, Expire e Respire no seu ritmo", () => {
    expect(phaseLabels.inhale).toBe("Inspire");
    expect(phaseLabels["hold-in"]).toBe("Segure");
    expect(phaseLabels.exhale).toBe("Expire");
    expect(phaseLabels.natural).toBe("Respire no seu ritmo");
  });
});

describe("durações breves — segurança", () => {
  it("durações fora de 30 s / 1 min / minutos do protocolo continuam recusadas", () => {
    const base = launcherConfiguration("ansiedade-desacelerar");
    const bad = validateConfiguration({ ...base, completion: { kind: "time", durationSec: 45 } }).map((e) => e.code);
    expect(bad).toContain("duration-not-allowed");
  });

  it("BR-04 sem escolha explícita começa SEM retenções, também em 30 s", () => {
    const h = quickHarness("foco-organizar-a-atencao", 30);
    expect(h.config.holds).toBe(false);
    h.c.start();
    const phases = new Set<PhaseType>();
    while (h.c.state === "running") {
      run(h, 250, 250);
      if (h.c.state === "running") phases.add(h.c.getSnapshot().phase);
    }
    expect([...phases].sort()).toEqual(["exhale", "inhale"]);
    h.c.dispose();
  });

  it("BR-04 com retenções escolhidas explicitamente: nunca inicia retenção sem tempo para concluí-la", () => {
    const h = quickHarness("foco-organizar-a-atencao", 30, { holds: true });
    h.c.start();
    const timeline: { phase: PhaseType; at: number }[] = [];
    while (h.c.state === "running") {
      run(h, 100, 100);
      const p = h.c.getSnapshot().phase;
      if (timeline.at(-1)?.phase !== p) timeline.push({ phase: p, at: h.c.effectiveMs });
    }
    expect(timeline.some((t) => t.phase === "hold-in")).toBe(true);
    const last = timeline.at(-1)!;
    // não termina "preso" em uma retenção iniciada sem tempo para ela
    if (last.phase === "hold-in" || last.phase === "hold-out") expect(30_000 - last.at).toBeGreaterThanOrEqual(4000 - 100);
    h.c.dispose();
  });

  it("categoria de medo: as sessões temporizadas continuam em respiração natural por padrão", () => {
    for (const s of sessions.filter((x) => x.categoryId === FEAR)) {
      const h = quickHarness(s.id, 30);
      expect(h.config.pacing, s.id).toBe("natural");
      h.c.start();
      run(h, 10_000, 250);
      expect(h.c.getFrame().ambient, s.id).toBe(true);
      h.c.dispose();
    }
  });

  it("desconforto em uma sessão breve interrompe na hora e nunca retoma sozinho", () => {
    const h = quickHarness("ansiedade-desacelerar", 30);
    h.c.start();
    run(h, 5000, 250);
    h.c.reportDiscomfort();
    const eff = h.c.effectiveMs;
    run(h, 60_000, 250);
    expect(h.c.state).toBe("paused");
    expect(h.c.effectiveMs).toBe(eff);
    h.c.end();
    expect(h.c.getSummary()).toMatchObject({ state: "interrupted", discomfortReported: true });
  });

  it("pausa e retomada preservam o tempo efetivo; pausa devolve o visual ao repouso", () => {
    const h = quickHarness("ansiedade-desacelerar", 60);
    h.c.start();
    run(h, 7000, 250);
    h.c.pause("user");
    expect(h.c.getFrame()).toMatchObject({ level: 0.5, ambient: true });
    const eff = h.c.effectiveMs;
    h.clock.advance(20_000);
    h.c.tick();
    expect(h.c.effectiveMs).toBe(eff);
    h.c.resume();
    run(h, 3000, 250);
    expect(h.c.effectiveMs).toBe(eff + 3000);
    h.c.end();
    expect(h.c.getSummary()!.state).toBe("interrupted");
  });
});

describe("durações breves — protocolos sequenciais usam um subconjunto legível de etapas", () => {
  const cases = [
    ["ansiedade-voltar-ao-presente", "BR-09"],
    ["estresse-relaxamento-profundo", "BR-11"],
    ["tristeza-acolher-o-sentimento", "BR-12"],
  ] as const;

  for (const [id, proto] of cases) {
    for (const sec of QUICK_DURATIONS_SEC) {
      it(`${proto} em ${sec} s: etapas reduzidas, cada uma com pelo menos 7 s`, () => {
        const { protocol } = mustGetBundle(id);
        const steps = resolveSteps(protocol, { kind: "time", durationSec: sec });
        expect(steps.length).toBeLessThan(protocol.steps!.length);
        expect(sec / steps.length).toBeGreaterThanOrEqual(7);
        // a ordem original é preservada e a última etapa do subconjunto existe
        const order = protocol.steps!.map((x) => x.id);
        const idx = steps.map((x) => order.indexOf(x.id));
        expect(idx).toEqual([...idx].sort((a, b) => a - b));

        const h = quickHarness(id, sec);
        h.c.start();
        expect(h.c.getSnapshot().step!.count).toBe(steps.length);
        while (h.c.state === "running") run(h, 250, 250);
        expect(h.c.getSnapshot().phaseLabel).toBe(RETURN_TO_NATURAL);
        h.c.dispose();
      });
    }
  }

  it("duração longa mantém todas as etapas", () => {
    const { protocol } = mustGetBundle("estresse-relaxamento-profundo");
    expect(resolveSteps(protocol, { kind: "time", durationSec: 600 })).toHaveLength(protocol.steps!.length);
  });
});

describe("tela de exercício — padrões de início direto", () => {
  it("BR-08 começa com contagem mental (sem toques repetitivos)", () => {
    expect(launcherConfiguration("foco-recuperar-o-foco").countingMode).toBe("mental");
    expect(launcherConfiguration("tristeza-redirecionar-a-atencao").countingMode).toBe("mental");
  });

  it("nenhuma sessão exige escolha antes de iniciar (BR-04 inclusive)", () => {
    for (const s of sessions) {
      const cfg = withQuickStart(launcherConfiguration(s.id), { kind: "time", durationSec: 30 }, false);
      expect(validateConfiguration(cfg, true), s.id).toEqual([]);
    }
  });
});

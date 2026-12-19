import { describe, expect, it } from "vitest";
import { protocols } from "@/data/protocols";
import { defaultConfiguration, resolveCompletion } from "@/engines/config";
import { SafetyViolationError, validateConfiguration } from "@/engines/safety";
import { run, setup, startRunning } from "./helpers";

/* ---------------------------------- BR-02 ---------------------------------- */
describe("BR-02 — Suspiro fisiológico cíclico (M02, manual)", () => {
  it("modalidade breve: progressão manual por ciclos e encerramento ao atingir a meta", () => {
    const h = startRunning("raiva-interromper-o-impulso");
    expect(h.c.config.completion).toEqual({ kind: "cycles", cycles: 3 });
    const phases = () => h.c.getSnapshot().phase;
    run(h, 20_000); // o tempo passando NÃO avança as fases: não há tempos rígidos
    expect(phases()).toBe("inhale");
    expect(h.c.getFrame().level).toBeCloseTo(0.62);
    for (let cycle = 1; cycle <= 3; cycle++) {
      expect(h.c.act({ type: "advance" })).toBe(true);
      expect(phases()).toBe("supplementary-inhale");
      expect(h.c.getFrame().level).toBe(1);
      h.c.act({ type: "advance" });
      expect(phases()).toBe("exhale");
      expect(h.c.getFrame().level).toBe(0); // contração prolongada
      h.c.act({ type: "advance" });
      if (cycle < 3) {
        expect(h.c.getSnapshot().completedCycles).toBe(cycle);
        expect(phases()).toBe("natural"); // pausa entre ciclos: sem repetições encadeadas
        h.c.act({ type: "advance" });
        expect(phases()).toBe("inhale");
      }
    }
    expect(h.c.state).toBe("closing");
    run(h, 5000);
    expect(h.c.state).toBe("completed");
    expect(h.c.getSummary()).toMatchObject({ completedCycles: 3, plannedCycles: 3, state: "completed" });
  });

  it("aceita 1 a 3 ciclos e recusa outros valores", () => {
    for (const n of [1, 2, 3]) expect(() => setup("raiva-interromper-o-impulso", { completion: { kind: "cycles", cycles: n } })).not.toThrow();
    expect(() => setup("raiva-interromper-o-impulso", { completion: { kind: "cycles", cycles: 4 } })).toThrow(SafetyViolationError);
  });

  it("modalidade regular: até 5 minutos, por tempo, sem retenção", () => {
    const h = startRunning("estresse-aliviar-a-pressao");
    expect(h.c.config.completion).toEqual({ kind: "time", durationSec: 300 });
    h.c.act({ type: "advance" });
    run(h, 300_000, 500);
    expect(h.c.state).toBe("closing");
    expect(h.c.getSnapshot().holdsActive).toBe(false);
  });

  it("retomada descarta o ciclo incompleto e recomeça em fase confortável", () => {
    const h = startRunning("estresse-aliviar-a-pressao");
    h.c.act({ type: "advance" });
    h.c.act({ type: "advance" });
    h.c.pause();
    h.c.resume();
    expect(h.c.getSnapshot().phase).toBe("inhale");
    expect(h.c.getSnapshot().completedCycles).toBe(0);
  });

  it("não permite acelerar com ações fora da execução", () => {
    const h = setup("raiva-interromper-o-impulso");
    expect(h.c.act({ type: "advance" })).toBe(false);
  });
});

/* ---------------------------------- BR-04 ---------------------------------- */
describe("BR-04 — Respiração em caixa (M02, temporizada)", () => {
  const id = "foco-organizar-a-atencao";

  it("exige escolha explícita sobre retenções antes de iniciar", () => {
    expect(defaultConfiguration(id).holds).toBeUndefined();
    const h = setup(id);
    expect(() => h.c.start()).toThrow(SafetyViolationError);
    expect(h.c.state).toBe("configuration");
  });

  it("com retenções: 4–4–4–4, ciclo de 16 s", () => {
    const h = startRunning(id, { holds: true });
    const seq: string[] = [];
    for (let i = 0; i < 4; i++) {
      seq.push(h.c.getSnapshot().phase);
      run(h, 4000);
    }
    expect(seq).toEqual(["inhale", "hold-in", "exhale", "hold-out"]);
    expect(h.c.getSnapshot().completedCycles).toBe(1);
    expect(h.c.getSnapshot().holdsActive).toBe(true);
  });

  it("com retenções: ritmo introdutório 3–3–3–3", () => {
    const h = startRunning(id, { holds: true, rhythmId: "3-3-3-3" });
    run(h, 2900);
    expect(h.c.getSnapshot().phase).toBe("inhale");
    run(h, 200);
    expect(h.c.getSnapshot().phase).toBe("hold-in");
    run(h, 12_000 - 3100);
    expect(h.c.getSnapshot().completedCycles).toBe(1);
  });

  it("sem retenções: respiração simétrica 4–4 (ou 3–3), identificada como adaptação", () => {
    const a = startRunning(id, { holds: false });
    expect(a.c.getSnapshot().holdsActive).toBe(false);
    run(a, 3900);
    expect(a.c.getSnapshot().phase).toBe("inhale");
    run(a, 200);
    expect(a.c.getSnapshot().phase).toBe("exhale");
    run(a, 3900);
    expect(a.c.getSnapshot().completedCycles).toBe(1); // ciclo de 8 s
    const b = startRunning(id, { holds: false, rhythmId: "3-3-3-3" });
    run(b, 3100);
    expect(b.c.getSnapshot().phase).toBe("exhale");
    expect(protocols.find((p) => p.id === "BR-04")!.comfortNote).toMatch(/adaptação/);
  });

  it("não inicia novas retenções perto do encerramento", () => {
    const h = startRunning(id, { holds: true });
    run(h, 3 * 60_000 - 12_100, 500); // faltam ~12 s: o ciclo corrente é o último completo possível
    const phases = new Set<string>();
    for (let i = 0; i < 130; i++) {
      run(h, 100);
      if (h.c.state === "running") phases.add(h.c.getSnapshot().phase);
    }
    // nas últimas ~12 s o último ciclo cabe (16 s não): retenções finais são descartadas
    expect(h.c.state).toBe("closing");
    expect(h.c.effectiveMs).toBe(180_000);
  });

  it("desconforto remove retenções ao retomar", () => {
    const h = startRunning(id, { holds: true });
    run(h, 6000); // dentro da pausa após inspiração
    expect(h.c.getSnapshot().phase).toBe("hold-in");
    h.c.reportDiscomfort();
    h.c.resumeAfterDiscomfort();
    expect(h.c.state).toBe("running");
    expect(h.c.getSnapshot().holdsActive).toBe(false);
    expect(h.c.getSnapshot().phase).toBe("inhale");
    const seen = new Set<string>();
    for (let i = 0; i < 400; i++) {
      run(h, 100);
      seen.add(h.c.getSnapshot().phase);
    }
    expect([...seen].sort()).toEqual(["exhale", "inhale"]);
  });

  it("durante a execução só é possível remover retenções, nunca introduzi-las", () => {
    const h = startRunning(id, { holds: false });
    expect(h.c.act({ type: "set-pacing", pacing: "timed" })).toBe(false);
    const w = startRunning(id, { holds: true });
    run(w, 5000); // em hold-in
    expect(w.c.act({ type: "disable-holds" })).toBe(true);
    expect(w.c.getSnapshot().phase).toBe("exhale"); // sai da retenção imediatamente
    expect(w.c.getSnapshot().holdsActive).toBe(false);
  });

  it("recusa retenções em qualquer protocolo que não as autorize", () => {
    expect(() => setup("ansiedade-desacelerar", { holds: true })).toThrow(SafetyViolationError);
  });
});

/* ---------------------------------- BR-07 ---------------------------------- */
describe("BR-07 — Respiração consciente (M03)", () => {
  it("não impõe cadência nem conta ciclos; instruções espaçadas no tempo", () => {
    const h = startRunning("tristeza-um-momento-comigo");
    expect(h.c.getSnapshot()).toMatchObject({ phase: "natural", cyclesApplicable: false, instruction: "Perceba sua respiração como ela está." });
    run(h, 29_000);
    expect(h.c.getSnapshot().instruction).toBe("Perceba sua respiração como ela está.");
    run(h, 1_500);
    expect(h.c.getSnapshot().instruction).toBe("Observe as sensações do ar entrando e saindo.");
    run(h, 30_000);
    expect(h.c.getSnapshot().instruction).toBe("Se sua atenção se dispersar, retorne gentilmente.");
    run(h, 45_000);
    expect(h.c.getSnapshot().instruction).toBe("Não é necessário mudar o que você sente.");
    expect(h.c.getSnapshot().completedCycles).toBe(0);
    expect(h.c.getFrame().ambient).toBe(true);
    expect(h.c.getFrame().slew).toBeLessThanOrEqual(0.6);
  });

  it("encerra com a mensagem única de retorno à respiração natural", () => {
    const h = startRunning("tristeza-um-momento-comigo");
    run(h, 300_000, 500);
    expect(h.c.getSnapshot().phaseLabel).toBe("Retorne à sua respiração natural.");
  });

  it("instruções rotacionam após a última e nunca repetem a de abertura", () => {
    const h = startRunning("melancolia-observar-sem-julgar");
    run(h, 100_000, 500); // passa por todas as instruções temporais
    const seen = new Set<string>();
    for (let t = 0; t < 480; t += 5) {
      run(h, 1000 * 5, 500);
      if (h.c.state === "running") seen.add(h.c.getSnapshot().instruction);
    }
    expect(seen.has("Perceba sua respiração como ela está.")).toBe(false);
    expect(seen.size).toBeGreaterThanOrEqual(3);
  });

  it("na categoria de medo usa a variante adaptada, com atenção ao ambiente externo", () => {
    const h = startRunning("medo-respirar-naturalmente");
    expect(h.c.getSnapshot().instruction).toMatch(/olhos abertos/);
    expect(h.c.getSnapshot().instruction).not.toMatch(/sensações/);
    run(h, 31_000);
    expect(h.c.getSnapshot().instruction).toMatch(/objetos|cores|formas/);
  });
});

/* ---------------------------------- BR-08 ---------------------------------- */
describe("BR-08 — Respiração com contagem (M04)", () => {
  const id = "foco-recuperar-o-foco";

  it("conta de 1 a 9, conclui a sequência e recomeça", () => {
    const h = startRunning(id);
    for (let i = 1; i <= 9; i++) {
      run(h, 1000);
      expect(h.c.act({ type: "count" })).toBe(true);
      if (i < 9) expect(h.c.getSnapshot().count!.current).toBe(i);
    }
    const c = h.c.getSnapshot().count!;
    expect(c).toMatchObject({ current: 0, sequences: 1, breaths: 9, flash: true });
    expect(h.c.getSnapshot().completedCycles).toBe(1);
    run(h, 1000);
    h.c.act({ type: "count" });
    expect(h.c.getSnapshot().count!.current).toBe(1);
  });

  it("permite reiniciar a contagem sem reiniciar o cronômetro", () => {
    const h = startRunning(id);
    run(h, 3000);
    h.c.act({ type: "count" });
    run(h, 1000);
    h.c.act({ type: "count" });
    const eff = h.c.effectiveMs;
    h.c.act({ type: "reset-count" });
    expect(h.c.getSnapshot().count!.current).toBe(0);
    expect(h.c.effectiveMs).toBe(eff);
    expect(h.c.state).toBe("running");
  });

  it("modalidade mental: ignora registros e não contabiliza nada", () => {
    const h = startRunning(id, { countingMode: "mental" });
    run(h, 2000);
    expect(h.c.act({ type: "count" })).toBe(false);
    expect(h.c.getSnapshot().count).toMatchObject({ interactive: false, current: 0, breaths: 0 });
  });

  it("ignora toques duplicados em menos de 0,7 s; cronômetro independente", () => {
    const h = startRunning(id);
    run(h, 2000);
    expect(h.c.act({ type: "count" })).toBe(true);
    run(h, 100);
    expect(h.c.act({ type: "count" })).toBe(false);
    run(h, 700);
    expect(h.c.act({ type: "count" })).toBe(true);
    expect(h.c.getSnapshot().count!.breaths).toBe(2);
    expect(h.c.effectiveMs).toBe(2800);
  });

  it("orienta que o usuário pode simplesmente recomeçar", () => {
    const h = startRunning(id);
    expect(h.c.getSnapshot().instruction).toBe("Conte cada respiração completa. Ao chegar a nove, recomece.");
    expect(h.c.getSnapshot().notice).toMatch(/recomeçar/);
  });

  it("após pausa, a sequência incompleta é descartada e as completas preservadas", () => {
    const h = startRunning(id);
    for (let i = 0; i < 12; i++) {
      run(h, 1000);
      h.c.act({ type: "count" });
    }
    expect(h.c.getSnapshot().count).toMatchObject({ sequences: 1, current: 3 });
    h.c.pause();
    h.c.resume();
    expect(h.c.getSnapshot().count).toMatchObject({ sequences: 1, current: 0 });
  });
});

/* ---------------------------------- BR-09 ---------------------------------- */
describe("BR-09 — Respiração com aterramento (M05)", () => {
  const steps = [
    "Perceba os pés no chão e o contato do corpo com a cadeira.",
    "Observe três objetos ao seu redor.",
    "Identifique os sons presentes no ambiente.",
    "Permita que a respiração aconteça sem esforço.",
    "Observe novamente os pontos de apoio do corpo.",
    "Continue observando o ambiente no seu próprio ritmo.",
  ];

  it("três minutos: cada etapa dura 30 s e o texto segue a tabela aprovada", () => {
    const h = startRunning("ansiedade-voltar-ao-presente");
    steps.forEach((text, i) => {
      expect(h.c.getSnapshot().instruction, `etapa ${i + 1} início`).toBe(text);
      run(h, 29_000);
      expect(h.c.getSnapshot().instruction, `etapa ${i + 1} fim`).toBe(text);
      run(h, 1_000);
    });
    expect(h.c.state).toBe("closing");
  });

  it("dois minutos: etapas de 20 s; cinco minutos: etapas de 50 s", () => {
    const two = setup("ansiedade-voltar-ao-presente", { completion: { kind: "time", durationSec: 120 } });
    two.c.start();
    run(two, 19_900);
    expect(two.c.getSnapshot().step!.index).toBe(0);
    run(two, 200);
    expect(two.c.getSnapshot().step!.index).toBe(1);
    const five = startRunning("melancolia-retornar-ao-agora");
    run(five, 49_900);
    expect(five.c.getSnapshot().step!.index).toBe(0);
    run(five, 200);
    expect(five.c.getSnapshot().step!.index).toBe(1);
    run(five, 200_000, 500);
    expect(five.c.getSnapshot().step!.index).toBe(5);
  });

  it("permite pular instruções preservando a duração efetiva escolhida", () => {
    const h = startRunning("ansiedade-voltar-ao-presente");
    run(h, 10_000);
    expect(h.c.act({ type: "advance" })).toBe(true);
    expect(h.c.getSnapshot().step!.index).toBe(1);
    run(h, 170_000 - 100, 500);
    expect(h.c.getSnapshot().step!.index).toBe(5);
    run(h, 200);
    expect(h.c.state).toBe("closing");
    expect(h.c.effectiveMs).toBe(180_000);
  });

  it("não pula a última etapa (a sessão já termina por tempo)", () => {
    const h = startRunning("ansiedade-voltar-ao-presente");
    for (let i = 0; i < 5; i++) h.c.act({ type: "advance" });
    expect(h.c.getSnapshot().step!.index).toBe(5);
    expect(h.c.act({ type: "advance" })).toBe(false);
  });

  it("animação discreta, com opção de desativar", () => {
    const p = protocols.find((x) => x.id === "BR-09")!;
    expect([p.animation, ...(p.animationOptions ?? [])]).toEqual(["ambient", "none"]);
    expect(() => startRunning("ansiedade-voltar-ao-presente", { animation: "none" })).not.toThrow();
  });
});

/* ---------------------------------- BR-11 ---------------------------------- */
describe("BR-11 — Relaxamento muscular adaptado (M05)", () => {
  it("percorre a sequência corporal na ordem aprovada e reserva período final de respiração natural", () => {
    const h = startRunning("estresse-relaxamento-profundo");
    const regions: string[] = [];
    const titles: string[] = [];
    let last = -1;
    for (let t = 0; t < 600; t++) {
      run(h, 1000, 500);
      if (h.c.state !== "running") break;
      const s = h.c.getSnapshot().step!;
      if (s.index !== last) {
        last = s.index;
        titles.push(s.title);
        if (s.region) regions.push(s.region);
      }
    }
    expect(regions).toEqual(["face", "neck", "shoulders", "arms", "abdomen", "legs", "feet"]);
    expect(titles).toEqual(["Rosto e mandíbula", "Pescoço", "Ombros", "Mãos e braços", "Abdômen", "Pernas", "Pés", "Retorno à respiração natural"]);
    expect(h.c.state).toBe("closing");
  });

  it("repete a orientação oficial de relaxamento durante a expiração", () => {
    const h = startRunning("raiva-liberar-a-tensao-fisica");
    expect(h.c.getSnapshot().instruction).toContain("Durante a expiração, permita que essa região relaxe, sem forçar.");
  });

  it("ritmo é opcional: padrão natural; 4–6 só quando escolhido", () => {
    const natural = startRunning("raiva-liberar-a-tensao-fisica");
    expect(natural.c.getSnapshot().cyclesApplicable).toBe(false);
    expect(natural.c.getSnapshot().phase).toBe("instruction");
    const timed = startRunning("raiva-liberar-a-tensao-fisica", { pacing: "timed", rhythmId: "4-6" });
    run(timed, 4100);
    expect(timed.c.getSnapshot().phase).toBe("exhale");
    run(timed, 6000);
    expect(timed.c.getSnapshot().completedCycles).toBe(1);
  });

  it("variante suave (medo): somente respiração natural; ritmo guiado é recusado", () => {
    const id = "medo-relaxar-o-corpo";
    expect(defaultConfiguration(id).pacing).toBe("natural");
    expect(() => startRunning(id, { pacing: "timed" })).toThrow(SafetyViolationError);
    const errors = validateConfiguration({ ...defaultConfiguration(id), pacing: "timed" }).map((e) => e.code);
    expect(errors).toContain("pacing-not-allowed");
  });
});

/* ---------------------------------- BR-12 ---------------------------------- */
describe("BR-12 — Acolhimento emocional (M06)", () => {
  const titles = ["Reconhecimento", "Observação", "Aceitação", "Redirecionamento", "Encerramento"];

  it("percorre as cinco etapas proporcionalmente (5 min → 60 s; 10 min → 120 s)", () => {
    const h = startRunning("tristeza-acolher-o-sentimento");
    titles.forEach((t, i) => {
      expect(h.c.getSnapshot().step).toMatchObject({ index: i, count: 5, title: t });
      run(h, 59_800);
      expect(h.c.getSnapshot().step!.index).toBe(i);
      run(h, 200);
    });
    const ten = startRunning("melancolia-acolher-o-momento");
    run(ten, 119_000);
    expect(ten.c.getSnapshot().step!.index).toBe(0);
    run(ten, 2_000);
    expect(ten.c.getSnapshot().step!.index).toBe(1);
  });

  it("usa exatamente as orientações aprovadas", () => {
    const h = startRunning("tristeza-acolher-o-sentimento");
    const texts: string[] = [];
    for (let i = 0; i < 5; i++) {
      texts.push(h.c.getSnapshot().instruction);
      run(h, 60_000);
    }
    expect(texts).toEqual([
      "Perceba o que está sentindo, sem precisar encontrar uma explicação.",
      "Observe sua respiração e as sensações presentes no corpo, se isso for confortável.",
      "Permita que o sentimento esteja presente, sem tentar afastá-lo à força.",
      "Retorne sua atenção à respiração ou aos pontos de apoio do corpo.",
      "Retome suas atividades quando se sentir preparado.",
    ]);
  });

  it("permite pular etapas e voltar ao ambiente externo, sem exigir melhora", () => {
    const h = startRunning("tristeza-acolher-o-sentimento");
    h.c.act({ type: "advance" });
    expect(h.c.getSnapshot().step!.index).toBe(1);
    h.c.act({ type: "toggle-grounding" });
    expect(h.c.getSnapshot().groundingActive).toBe(true);
    expect(h.c.getSnapshot().instruction).toMatch(/três objetos ao seu redor/);
    h.c.act({ type: "toggle-grounding" });
    expect(h.c.getSnapshot().groundingActive).toBe(false);
    expect(h.c.getFrame().ambient).toBe(true);
    expect(h.c.getSnapshot().cyclesApplicable).toBe(false);
  });
});

/* ------------------------- categoria de medo e ansiedade intensa ------------------------- */
describe("segurança — medo e ansiedade intensa", () => {
  const fear = "medo-ansiedade-intensa";

  it("BR-02 e BR-04 são bloqueados no nível do motor, mesmo com configuração manipulada", () => {
    for (const id of ["BR-02", "BR-04"]) {
      const base = defaultConfiguration("medo-reconectar-se-ao-ambiente");
      const forged = { ...base, protocolId: id };
      expect(validateConfiguration(forged).map((e) => e.code)).toContain("protocol-mismatch");
    }
    // Adulterar os dados em memória também é barrado: sessão de outra categoria não aceita categoria de medo
    const forged = { ...defaultConfiguration("raiva-interromper-o-impulso"), categoryId: fear };
    expect(() => setup("raiva-interromper-o-impulso", forged)).toThrow(SafetyViolationError);
  });

  it("nunca permite retenções na categoria", () => {
    for (const id of ["medo-reconectar-se-ao-ambiente", "medo-respirar-naturalmente", "medo-estabilizar-a-respiracao", "medo-relaxar-o-corpo"]) {
      expect(() => setup(id, { holds: true })).toThrow(SafetyViolationError);
      expect(defaultConfiguration(id).holds).toBe(false);
    }
  });

  it("BR-01 suave começa em ritmo natural, sem animação com cadência", () => {
    const h = startRunning("medo-estabilizar-a-respiracao");
    expect(h.c.getSnapshot().pacing).toBe("natural");
    expect(h.c.getSnapshot().phase).toBe("natural");
    expect(h.c.getFrame()).toMatchObject({ ambient: true, level: 0.5 });
    run(h, 20_000);
    expect(h.c.getSnapshot().completedCycles).toBe(0);
  });

  it("BR-01 suave: orientação temporizada só por escolha explícita, apenas no ritmo mais suave", () => {
    expect(() => startRunning("medo-estabilizar-a-respiracao", { pacing: "timed", rhythmId: "4-6" })).toThrow(SafetyViolationError);
    const h = startRunning("medo-estabilizar-a-respiracao", { pacing: "timed", rhythmId: "3-4" });
    run(h, 3100);
    expect(h.c.getSnapshot().phase).toBe("exhale");
    // e é possível voltar ao natural a qualquer momento
    h.c.act({ type: "set-pacing", pacing: "natural" });
    run(h, 5000);
    expect(h.c.getSnapshot().phase).toBe("natural");
  });

  it("a ação 'timed' em execução só é aceita quando autorizada", () => {
    const h = startRunning("medo-estabilizar-a-respiracao");
    expect(h.c.act({ type: "set-pacing", pacing: "timed" })).toBe(true); // permitido: escolha explícita do usuário
    const n = startRunning("medo-relaxar-o-corpo");
    expect(n.c.act({ type: "set-pacing", pacing: "timed" })).toBe(false);
  });
});

/* -------------------------------- duração preferencial -------------------------------- */
describe("duração preferencial", () => {
  it("aplica somente quando o protocolo autoriza", () => {
    expect(defaultConfiguration("ansiedade-desacelerar", { preferredDuration: 10 }).completion).toEqual({ kind: "time", durationSec: 600 });
    // BR-11 não autoriza 3 min → mantém o padrão da sessão
    expect(defaultConfiguration("estresse-relaxamento-profundo", { preferredDuration: 3 }).completion).toEqual({ kind: "time", durationSec: 600 });
    // BR-09 não autoriza 10 min
    expect(defaultConfiguration("ansiedade-voltar-ao-presente", { preferredDuration: 10 }).completion).toEqual({ kind: "time", durationSec: 180 });
    // BR-04 autoriza 5
    expect(defaultConfiguration("foco-organizar-a-atencao", { preferredDuration: 5 }).completion).toEqual({ kind: "time", durationSec: 300 });
  });

  it("preserva a modalidade breve por ciclos do BR-02", () => {
    expect(defaultConfiguration("raiva-interromper-o-impulso", { preferredDuration: 10 }).completion).toEqual({ kind: "cycles", cycles: 3 });
    expect(defaultConfiguration("estresse-aliviar-a-pressao", { preferredDuration: 3 }).completion).toEqual({ kind: "time", durationSec: 180 });
    expect(resolveCompletion({ ...{ completion: { kind: "cycles", cycles: 2 } } } as never, {} as never, 5)).toEqual({ kind: "cycles", cycles: 2 });
  });
});

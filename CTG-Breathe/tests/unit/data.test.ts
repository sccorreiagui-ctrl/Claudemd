import { describe, expect, it } from "vitest";
import { emotions } from "@/data/emotions";
import { protocols, RESERVED_PROTOCOL_IDS } from "@/data/protocols";
import { references } from "@/data/references";
import { sessions } from "@/data/sessions";
import { defaultConfiguration } from "@/engines/config";
import { validateConfiguration } from "@/engines/safety";

type Row = [name: string, protocol: string, duration: string];
const SPEC: Record<string, Row[]> = {
  ansiedade: [
    ["Desacelerar", "BR-01", "5"],
    ["Soltar a tensão", "BR-03", "5"],
    ["Encontrar equilíbrio", "BR-05", "5"],
    ["Voltar ao presente", "BR-09", "3"],
  ],
  "raiva-irritabilidade": [
    ["Reduzir a intensidade", "BR-03", "5"],
    ["Liberar a tensão física", "BR-11", "5"],
    ["Recuperar a calma", "BR-01", "5"],
    ["Interromper o impulso", "BR-02", "ciclos"],
  ],
  estresse: [
    ["Aliviar a pressão", "BR-02", "5"],
    ["Restabelecer o ritmo", "BR-05", "5"],
    ["Desacelerar o corpo", "BR-01", "5"],
    ["Relaxamento profundo", "BR-11", "10"],
  ],
  tristeza: [
    ["Acolher o sentimento", "BR-12", "5"],
    ["Um momento comigo", "BR-07", "5"],
    ["Reconectar-se ao presente", "BR-09", "3"],
    ["Redirecionar a atenção", "BR-08", "5"],
  ],
  "melancolia-ruminacao": [
    ["Redirecionar os pensamentos", "BR-08", "5"],
    ["Observar sem julgar", "BR-07", "10"],
    ["Retornar ao agora", "BR-09", "5"],
    ["Acolher o momento", "BR-12", "10"],
  ],
  "medo-ansiedade-intensa": [
    ["Reconectar-se ao ambiente", "BR-09", "3"],
    ["Respirar naturalmente", "BR-07", "3"],
    ["Estabilizar a respiração", "BR-01", "5"],
    ["Relaxar o corpo", "BR-11", "5"],
  ],
  "dificuldade-dormir": [
    ["Desacelerar para dormir", "BR-03", "5"],
    ["Ritmo noturno", "BR-05", "10"],
    ["Relaxamento noturno", "BR-11", "10"],
    ["Descansar a mente", "BR-07", "10"],
  ],
  "dispersao-concentracao": [
    ["Recuperar o foco", "BR-08", "5"],
    ["Organizar a atenção", "BR-04", "3"],
    ["Atenção ao presente", "BR-07", "5"],
    ["Preparar-se para começar", "BR-01", "5"],
  ],
};

describe("catálogo — contagens", () => {
  it("possui exatamente 8 categorias, 10 protocolos e 32 sessões", () => {
    expect(emotions).toHaveLength(8);
    expect(protocols).toHaveLength(10);
    expect(sessions).toHaveLength(32);
  });

  it("possui exatamente 4 sessões por categoria", () => {
    for (const e of emotions) expect(sessions.filter((s) => s.categoryId === e.id)).toHaveLength(4);
  });

  it("identificadores são únicos (categorias, protocolos, sessões)", () => {
    for (const list of [emotions.map((e) => e.id), protocols.map((p) => p.id), sessions.map((s) => s.id)]) {
      expect(new Set(list).size).toBe(list.length);
    }
  });

  it("BR-06 e BR-10 estão reservados e ausentes do catálogo", () => {
    expect(RESERVED_PROTOCOL_IDS).toEqual(["BR-06", "BR-10"]);
    expect(protocols.map((p) => p.id)).toEqual(["BR-01", "BR-02", "BR-03", "BR-04", "BR-05", "BR-07", "BR-08", "BR-09", "BR-11", "BR-12"]);
    expect(sessions.some((s) => ["BR-06", "BR-10"].includes(s.protocolId))).toBe(false);
  });

  it("segue exatamente o catálogo definitivo aprovado", () => {
    for (const [cat, rows] of Object.entries(SPEC)) {
      const got = sessions.filter((s) => s.categoryId === cat).sort((a, b) => a.order - b.order);
      expect(got.map((s) => [s.name, s.protocolId])).toEqual(rows.map(([n, p]) => [n, p]));
      rows.forEach(([, , d], i) => {
        const c = got[i]!.completion;
        if (d === "ciclos") expect(c).toEqual({ kind: "cycles", cycles: 3 });
        else expect(c).toEqual({ kind: "time", durationSec: Number(d) * 60 });
      });
    }
  });

  it("a primeira sessão de cada categoria é a primeira opção sugerida", () => {
    for (const e of emotions) {
      const list = sessions.filter((s) => s.categoryId === e.id).sort((a, b) => a.order - b.order);
      expect(list.filter((s) => s.suggestedFirst).map((s) => s.order)).toEqual([1]);
    }
  });

  it("cores e ícones das categorias seguem a identidade aprovada", () => {
    const spec: Record<string, [string, string]> = {
      ansiedade: ["#789CCB", "Waves"],
      "raiva-irritabilidade": ["#C9877D", "Flame"],
      estresse: ["#C4A16B", "Zap"],
      tristeza: ["#829EAE", "CloudRain"],
      "melancolia-ruminacao": ["#A395BE", "Cloud"],
      "medo-ansiedade-intensa": ["#BD91A6", "HeartPulse"],
      "dificuldade-dormir": ["#858DBB", "Moon"],
      "dispersao-concentracao": ["#82AD95", "Target"],
    };
    for (const e of emotions) expect([e.color, e.icon]).toEqual(spec[e.id]);
  });
});

describe("integridade referencial e autorizações", () => {
  it("toda sessão referencia protocolo e categoria existentes", () => {
    for (const s of sessions) {
      expect(protocols.some((p) => p.id === s.protocolId), s.id).toBe(true);
      expect(emotions.some((e) => e.id === s.categoryId), s.id).toBe(true);
    }
  });

  it("durações padrão e das sessões são autorizadas pelo protocolo", () => {
    for (const p of protocols) expect(p.availableDurations).toContain(p.defaultDuration);
    for (const s of sessions) {
      const p = protocols.find((x) => x.id === s.protocolId)!;
      if (s.completion.kind === "time") expect(p.availableDurations, s.id).toContain(s.completion.durationSec / 60);
      else expect(p.cycleOptions, s.id).toContain(s.completion.cycles);
    }
  });

  it("ritmos das sessões estão contidos nos ritmos do protocolo", () => {
    for (const s of sessions) {
      const p = protocols.find((x) => x.id === s.protocolId)!;
      const ids = p.rhythms.map((r) => r.id);
      if (s.defaultRhythmId) expect(ids).toContain(s.defaultRhythmId);
      s.constraints?.rhythmIds?.forEach((id) => expect(ids).toContain(id));
    }
  });

  it("ritmos e durações seguem as especificações dos protocolos", () => {
    const get = (id: string) => protocols.find((p) => p.id === id)!;
    const r = (id: string) => get(id).rhythms.map((x) => [x.id, x.inhale, x.holdIn, x.exhale, x.holdOut]);
    expect(r("BR-01")).toEqual([["4-6", 4, undefined, 6, undefined], ["3-4", 3, undefined, 4, undefined]]);
    expect(r("BR-03")).toEqual([["4-6", 4, undefined, 6, undefined], ["3-5", 3, undefined, 5, undefined]]);
    expect(r("BR-04")).toEqual([["4-4-4-4", 4, 4, 4, 4], ["3-3-3-3", 3, 3, 3, 3]]);
    expect(r("BR-05")).toEqual([["5-5", 5, undefined, 5, undefined], ["4-4", 4, undefined, 4, undefined]]);
    expect(get("BR-01").availableDurations).toEqual([3, 5, 10]);
    expect(get("BR-03").availableDurations).toEqual([1, 3, 5, 10]);
    expect(get("BR-04").availableDurations).toEqual([3, 5]);
    expect(get("BR-04").defaultDuration).toBe(3);
    expect(get("BR-05").availableDurations).toEqual([5, 10, 15]);
    expect(get("BR-07").availableDurations).toEqual([3, 5, 10, 15]);
    expect(get("BR-08").availableDurations).toEqual([3, 5, 10]);
    expect(get("BR-09").availableDurations).toEqual([2, 3, 5]);
    expect(get("BR-09").defaultDuration).toBe(3);
    expect(get("BR-11").availableDurations).toEqual([5, 10, 15]);
    expect(get("BR-12").availableDurations).toEqual([5, 10]);
  });

  it("a modalidade breve do BR-02 não é uma sessão obrigatória de um minuto", () => {
    const br02 = protocols.find((p) => p.id === "BR-02")!;
    expect(br02.availableDurations).not.toContain(1);
    expect(br02.cycleOptions).toEqual([1, 2, 3]);
  });

  it("toda configuração padrão é válida (BR-04 exige apenas a escolha explícita de retenções)", () => {
    for (const s of sessions) {
      const errors = validateConfiguration(defaultConfiguration(s.id)).map((e) => e.code);
      if (s.protocolId === "BR-04") expect(errors, s.id).toEqual(["holds-consent-required"]);
      else expect(errors, s.id).toEqual([]);
    }
  });
});

describe("restrições de segurança nos dados", () => {
  const fear = "medo-ansiedade-intensa";

  it("BR-02 e BR-04 são restritos na categoria de medo e ansiedade intensa", () => {
    for (const id of ["BR-02", "BR-04"]) {
      expect(protocols.find((p) => p.id === id)!.safety.restrictedCategories).toContain(fear);
    }
  });

  it("nenhuma sessão da categoria de medo usa protocolo restrito ou com retenção", () => {
    for (const s of sessions.filter((x) => x.categoryId === fear)) {
      const p = protocols.find((x) => x.id === s.protocolId)!;
      expect(p.safety.restrictedCategories).not.toContain(fear);
      expect(p.safety.breathHolding).toBe(false);
      expect(["BR-02", "BR-04"]).not.toContain(p.id);
    }
  });

  it("apenas o BR-04 admite retenção e exige consentimento explícito", () => {
    for (const p of protocols) {
      expect(p.safety.breathHolding, p.id).toBe(p.id === "BR-04");
      expect(Boolean(p.safety.requiresExplicitRetentionConsent), p.id).toBe(p.id === "BR-04");
      expect(p.safety.allowImmediateStop, p.id).toBe(true);
    }
  });

  it("BR-11 permite apenas respiração natural na categoria de medo", () => {
    expect(protocols.find((p) => p.id === "BR-11")!.safety.naturalOnlyCategories).toContain(fear);
  });

  it("variantes da categoria de medo estão declaradas", () => {
    const get = (id: string) => sessions.find((s) => s.id === id)!;
    expect(get("medo-respirar-naturalmente").variant).toBe("adapted");
    expect(get("medo-estabilizar-a-respiracao").variant).toBe("soft");
    expect(get("medo-estabilizar-a-respiracao").defaultPacing).toBe("natural");
    expect(get("medo-relaxar-o-corpo").variant).toBe("soft");
  });
});

describe("evidência e referências", () => {
  it("todas as referências possuem DOI ou URL oficial e status de verificação", () => {
    expect(references.map((r) => r.id).sort()).toEqual(["balban-2023", "fincham-2023", "who-2020"]);
    for (const r of references) {
      expect(r.doi || r.url, r.id).toBeTruthy();
      expect(["verified", "pending"]).toContain(r.verification);
      expect(r.limitations, r.id).toBeTruthy();
    }
  });

  it("cada protocolo classifica sua evidência e nunca promete resultados", () => {
    for (const p of protocols) {
      expect(["direct", "indirect", "adaptation", "none"]).toContain(p.evidenceSummary.kind);
      if (p.evidenceSummary.kind === "direct" || p.evidenceSummary.kind === "indirect") expect(p.evidence.length, p.id).toBeGreaterThan(0);
    }
    // Nenhum texto dos protocolos garante resultados ou promete cura.
    const text = JSON.stringify(protocols).toLowerCase();
    for (const banned of ["garante", "cura ", "comprovadamente", "elimina "]) expect(text).not.toContain(banned);
  });
});

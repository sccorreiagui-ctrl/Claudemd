import { describe, expect, it } from "vitest";
import { assessmentDelta, assessmentMessage } from "@/utils/assessment";
import { formatClock, formatCompletion, formatElapsed, spokenTime } from "@/utils/format";
import { createHistoryStore, MAX_HISTORY, sanitizeHistory } from "@/utils/history";
import { createPreferencesStore, DEFAULT_PREFERENCES, sanitizePreferences } from "@/utils/preferences";
import { MemoryStore, STORAGE_KEYS, readVersioned, writeVersioned, type KeyValueStore } from "@/utils/storage";

const blocked: KeyValueStore = {
  getItem: () => {
    throw new Error("SecurityError");
  },
  setItem: () => {
    throw new Error("QuotaExceeded");
  },
  removeItem: () => {
    throw new Error("SecurityError");
  },
};

describe("preferências", () => {
  it("padrões: tema automático, autoavaliação e histórico desativados", () => {
    expect(DEFAULT_PREFERENCES).toEqual({ theme: "system", preferredDuration: null, reducedMotion: null, assessmentEnabled: false, historyEnabled: false });
  });

  it("sanitiza valores inválidos para os padrões", () => {
    expect(sanitizePreferences({ theme: "neon", preferredDuration: 7, assessmentEnabled: "yes", historyEnabled: 1, reducedMotion: "x" })).toEqual(DEFAULT_PREFERENCES);
    expect(sanitizePreferences(null)).toEqual(DEFAULT_PREFERENCES);
    expect(sanitizePreferences({ theme: "light", preferredDuration: 10, assessmentEnabled: true, reducedMotion: true })).toMatchObject({
      theme: "light",
      preferredDuration: 10,
      assessmentEnabled: true,
      reducedMotion: true,
      historyEnabled: false,
    });
  });

  it("persiste com versão do esquema e restaura", () => {
    const mem = new MemoryStore();
    const a = createPreferencesStore(mem);
    a.hydrate();
    a.update({ theme: "light", historyEnabled: true });
    expect(JSON.parse(mem.getItem(STORAGE_KEYS.preferences)!)).toMatchObject({ v: 1, d: { theme: "light", historyEnabled: true } });
    const b = createPreferencesStore(mem);
    b.hydrate();
    expect(b.getSnapshot()).toMatchObject({ theme: "light", historyEnabled: true });
  });

  it("redefinir remove os dados", () => {
    const mem = new MemoryStore();
    const s = createPreferencesStore(mem);
    s.update({ theme: "system" });
    s.reset();
    expect(mem.getItem(STORAGE_KEYS.preferences)).toBeNull();
    expect(s.getSnapshot()).toEqual(DEFAULT_PREFERENCES);
  });

  it("continua funcionando quando o LocalStorage é bloqueado", () => {
    const s = createPreferencesStore(blocked);
    expect(() => s.hydrate()).not.toThrow();
    expect(() => s.update({ theme: "light" })).not.toThrow();
    expect(s.getSnapshot().theme).toBe("light"); // em memória
    expect(() => s.reset()).not.toThrow();
  });

  it("ignora versão desconhecida e JSON corrompido", () => {
    const mem = new MemoryStore();
    mem.setItem(STORAGE_KEYS.preferences, JSON.stringify({ v: 99, d: { theme: "light" } }));
    expect(readVersioned(mem, STORAGE_KEYS.preferences, sanitizePreferences)).toBeNull();
    mem.setItem(STORAGE_KEYS.preferences, "{não é json");
    expect(readVersioned(mem, STORAGE_KEYS.preferences, sanitizePreferences)).toBeNull();
    expect(writeVersioned(blocked, "k", { a: 1 })).toBe(false);
  });

  it("notifica assinantes a cada mudança", () => {
    const s = createPreferencesStore(new MemoryStore());
    let calls = 0;
    const off = s.subscribe(() => calls++);
    s.update({ theme: "light" });
    s.update({ theme: "dark" });
    off();
    s.update({ theme: "system" });
    expect(calls).toBe(2);
  });
});

describe("histórico local", () => {
  const entry = { sessionId: "ansiedade-desacelerar", categoryId: "ansiedade", effectiveSec: 300, state: "completed" as const, completedCycles: 30 };

  it("começa vazio, registra e atualiza avaliação", () => {
    const h = createHistoryStore(new MemoryStore());
    h.hydrate();
    expect(h.getSnapshot()).toEqual([]);
    const id = h.add(entry);
    expect(h.getSnapshot()[0]).toMatchObject({ id, sessionId: "ansiedade-desacelerar", state: "completed" });
    h.update(id, { assessment: { before: 7, after: 3 } });
    expect(h.getSnapshot()[0]!.assessment).toEqual({ before: 7, after: 3 });
  });

  it("armazena apenas os dados necessários (sem texto livre)", () => {
    const mem = new MemoryStore();
    const h = createHistoryStore(mem);
    h.add(entry);
    const stored = JSON.parse(mem.getItem(STORAGE_KEYS.history)!);
    expect(Object.keys(stored.d[0]).sort()).toEqual(["categoryId", "completedCycles", "date", "effectiveSec", "id", "sessionId", "state"]);
  });

  it("limita o tamanho e permite exclusão completa", () => {
    const mem = new MemoryStore();
    const h = createHistoryStore(mem);
    for (let i = 0; i < MAX_HISTORY + 20; i++) h.add(entry);
    expect(h.getSnapshot()).toHaveLength(MAX_HISTORY);
    h.clear();
    expect(h.getSnapshot()).toEqual([]);
    expect(mem.getItem(STORAGE_KEYS.history)).toBeNull();
  });

  it("descarta entradas corrompidas e valores fora da escala", () => {
    expect(sanitizeHistory("x")).toEqual([]);
    expect(sanitizeHistory([{ id: 1 }, null, { ...entry, id: "a", date: "ontem" }])).toEqual([]);
    const ok = sanitizeHistory([{ ...entry, id: "a", date: "2026-01-01T10:00:00Z", assessment: { before: 11, after: 4 } }]);
    expect(ok[0]!.assessment).toEqual({ before: undefined, after: 4 });
  });

  it("tolera armazenamento bloqueado", () => {
    const h = createHistoryStore(blocked);
    expect(() => h.hydrate()).not.toThrow();
    expect(() => h.add(entry)).not.toThrow();
    expect(() => h.clear()).not.toThrow();
  });
});

describe("autoavaliação", () => {
  it("calcula diferença somente quando ambos os valores existem", () => {
    expect(assessmentDelta({ before: 6 })).toBeNull();
    expect(assessmentDelta({ after: 2 })).toBeNull();
    expect(assessmentDelta({})).toBeNull();
    expect(assessmentDelta({ before: 0, after: 0 })).toBe(0);
    expect(assessmentMessage({ before: 6 })).toBeNull();
  });

  it("mensagens neutras aprovadas", () => {
    expect(assessmentMessage({ before: 7, after: 4 })).toBe("O desconforto relatado diminuiu.");
    expect(assessmentMessage({ before: 4, after: 4 })).toBe("O desconforto relatado permaneceu igual.");
    expect(assessmentMessage({ before: 3, after: 5 })).toBe("O desconforto relatado aumentou. Não é necessário insistir no exercício.");
  });

  it("zero é um valor válido (não confundir com ausente)", () => {
    expect(assessmentDelta({ before: 5, after: 0 })).toBe(-5);
  });
});

describe("formatação", () => {
  it("formata relógio sem valores negativos", () => {
    expect(formatClock(300_000)).toBe("05:00");
    expect(formatClock(299_001)).toBe("05:00");
    expect(formatClock(0)).toBe("00:00");
    expect(formatClock(-5000)).toBe("00:00");
    expect(formatClock(3_661_000)).toBe("1:01:01");
    expect(formatElapsed(59_999)).toBe("00:59");
  });
  it("leitura acessível do tempo", () => {
    expect(spokenTime(200_000)).toBe("3 minutos e 20 segundos");
    expect(spokenTime(60_000)).toBe("1 minuto");
    expect(spokenTime(1000)).toBe("1 segundo");
  });
  it("rotula duração ou ciclos", () => {
    expect(formatCompletion({ kind: "time", durationSec: 180 })).toBe("3 min");
    expect(formatCompletion({ kind: "time", durationSec: 30 })).toBe("30 s");
    expect(formatCompletion({ kind: "time", durationSec: 60 })).toBe("1 min");
    expect(formatCompletion({ kind: "cycles", cycles: 3 })).toBe("1–3 ciclos");
  });
});

import type { EmotionalAssessment, LocalHistoryEntry } from "@/types";
import { readVersioned, removeKey, resolveStore, STORAGE_KEYS, writeVersioned, type KeyValueStore } from "./storage";

export const MAX_HISTORY = 200;

const rating = (n: unknown): number | undefined =>
  typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= 10 ? n : undefined;

export function sanitizeAssessment(raw: unknown): EmotionalAssessment | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as Record<string, unknown>;
  const a: EmotionalAssessment = { before: rating(r.before), after: rating(r.after) };
  return a.before === undefined && a.after === undefined ? undefined : a;
}

export function sanitizeHistory(raw: unknown): LocalHistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: LocalHistoryEntry[] = [];
  for (const e of raw) {
    if (!e || typeof e !== "object") continue;
    const r = e as Record<string, unknown>;
    if (typeof r.id !== "string" || typeof r.sessionId !== "string" || typeof r.categoryId !== "string") continue;
    if (typeof r.date !== "string" || Number.isNaN(Date.parse(r.date))) continue;
    if (typeof r.effectiveSec !== "number" || r.effectiveSec < 0) continue;
    if (r.state !== "completed" && r.state !== "interrupted") continue;
    out.push({
      id: r.id,
      sessionId: r.sessionId,
      categoryId: r.categoryId,
      date: r.date,
      effectiveSec: Math.round(r.effectiveSec),
      state: r.state,
      completedCycles: typeof r.completedCycles === "number" ? r.completedCycles : undefined,
      assessment: sanitizeAssessment(r.assessment),
    });
  }
  return out.slice(0, MAX_HISTORY);
}

type Listener = () => void;
const EMPTY: LocalHistoryEntry[] = [];

/** Histórico local. Só grava quando o usuário o habilitou (quem chama decide). Nunca é transmitido. */
export function createHistoryStore(initialStore?: KeyValueStore) {
  let store: KeyValueStore | null = initialStore ?? null;
  let entries: LocalHistoryEntry[] = EMPTY;
  let hydrated = false;
  const listeners = new Set<Listener>();
  const emit = () => listeners.forEach((l) => l());
  const ensure = () => (store ??= resolveStore().store);
  const persist = () => writeVersioned(ensure(), STORAGE_KEYS.history, entries);

  return {
    hydrate(): void {
      if (hydrated) return;
      hydrated = true;
      const saved = readVersioned(ensure(), STORAGE_KEYS.history, sanitizeHistory);
      if (saved && saved.length) {
        entries = saved;
        emit();
      }
    },
    getSnapshot: () => entries,
    getServerSnapshot: () => EMPTY,
    subscribe(l: Listener): () => void {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    add(entry: Omit<LocalHistoryEntry, "id" | "date"> & { id?: string; date?: string }): string {
      const id = entry.id ?? newId();
      entries = [{ ...entry, id, date: entry.date ?? new Date().toISOString() }, ...entries].slice(0, MAX_HISTORY);
      persist();
      emit();
      return id;
    },
    update(id: string, patch: Partial<Pick<LocalHistoryEntry, "assessment">>): void {
      entries = entries.map((e) => (e.id === id ? { ...e, ...patch } : e));
      persist();
      emit();
    },
    clear(): void {
      entries = EMPTY;
      removeKey(ensure(), STORAGE_KEYS.history);
      emit();
    },
  };
}

function newId(): string {
  try {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  } catch {
    /* ignora */
  }
  return `h-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export const historyStore = createHistoryStore();

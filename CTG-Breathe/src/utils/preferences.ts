import type { UserPreferences } from "@/types";
import { readVersioned, removeKey, resolveStore, STORAGE_KEYS, writeVersioned, type KeyValueStore } from "./storage";

/** Padrões: tema automático (preferência do dispositivo); autoavaliação e histórico DESATIVADOS. */
export const DEFAULT_PREFERENCES: UserPreferences = Object.freeze({
  theme: "system",
  preferredDuration: null,
  reducedMotion: null,
  assessmentEnabled: false,
  historyEnabled: false,
}) as UserPreferences;

const THEMES = ["dark", "light", "system"] as const;
const DURATIONS = [3, 5, 10] as const;

/** Aceita apenas valores válidos; qualquer campo inválido volta ao padrão. */
export function sanitizePreferences(raw: unknown): UserPreferences {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    theme: THEMES.includes(r.theme as never) ? (r.theme as UserPreferences["theme"]) : DEFAULT_PREFERENCES.theme,
    preferredDuration: DURATIONS.includes(r.preferredDuration as never) ? (r.preferredDuration as 3 | 5 | 10) : null,
    reducedMotion: typeof r.reducedMotion === "boolean" ? r.reducedMotion : null,
    assessmentEnabled: r.assessmentEnabled === true,
    historyEnabled: r.historyEnabled === true,
  };
}

type Listener = () => void;

/** Loja externa de preferências (compatível com useSyncExternalStore). */
export function createPreferencesStore(initialStore?: KeyValueStore) {
  let store: KeyValueStore | null = initialStore ?? null;
  let persistent = Boolean(initialStore);
  let state: UserPreferences = DEFAULT_PREFERENCES;
  let hydrated = false;
  const listeners = new Set<Listener>();
  const emit = () => listeners.forEach((l) => l());

  const ensureStore = () => {
    if (!store) {
      const r = resolveStore();
      store = r.store;
      persistent = r.persistent;
    }
    return store;
  };

  return {
    /** Lê o armazenamento (somente no cliente, após a hidratação). Idempotente. */
    hydrate(): void {
      if (hydrated) return;
      hydrated = true;
      const saved = readVersioned(ensureStore(), STORAGE_KEYS.preferences, sanitizePreferences);
      if (saved) {
        state = saved;
        emit();
      }
    },
    getSnapshot: (): UserPreferences => state,
    getServerSnapshot: (): UserPreferences => DEFAULT_PREFERENCES,
    subscribe(l: Listener): () => void {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    update(patch: Partial<UserPreferences>): void {
      state = sanitizePreferences({ ...state, ...patch });
      writeVersioned(ensureStore(), STORAGE_KEYS.preferences, state);
      emit();
    },
    reset(): void {
      state = DEFAULT_PREFERENCES;
      removeKey(ensureStore(), STORAGE_KEYS.preferences);
      emit();
    },
    get persistent(): boolean {
      return persistent;
    },
  };
}

export const preferencesStore = createPreferencesStore();

/**
 * Armazenamento local versionado e tolerante a falhas.
 * - Nada é transmitido a servidores. LocalStorage NÃO é um cofre criptografado.
 * - Se o navegador bloquear o LocalStorage (modo privado, política, cota), a aplicação segue
 *   funcionando com armazenamento em memória durante a visita.
 */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const SCHEMA_VERSION = 1;
export const STORAGE_KEYS = {
  preferences: "ctg-breathe:preferences",
  history: "ctg-breathe:history",
} as const;

export class MemoryStore implements KeyValueStore {
  private data = new Map<string, string>();
  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
  removeItem(key: string): void {
    this.data.delete(key);
  }
}

/** Retorna o LocalStorage se utilizável; caso contrário, um armazenamento em memória. */
export function resolveStore(): { store: KeyValueStore; persistent: boolean } {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const probe = "ctg-breathe:probe";
      window.localStorage.setItem(probe, "1");
      window.localStorage.removeItem(probe);
      return { store: window.localStorage, persistent: true };
    }
  } catch {
    /* bloqueado: cai para memória */
  }
  return { store: new MemoryStore(), persistent: false };
}

interface Envelope<T> {
  v: number;
  d: T;
}

/** Lê e valida; qualquer erro, versão desconhecida ou JSON inválido resulta em `null`. */
export function readVersioned<T>(store: KeyValueStore, key: string, sanitize: (raw: unknown) => T | null): T | null {
  try {
    const raw = store.getItem(key);
    if (!raw) return null;
    const env = JSON.parse(raw) as Envelope<unknown>;
    if (!env || typeof env !== "object" || env.v !== SCHEMA_VERSION) return null;
    return sanitize(env.d);
  } catch {
    return null;
  }
}

/** Grava com versão do esquema. Retorna falso se a gravação falhar (sem lançar exceção). */
export function writeVersioned<T>(store: KeyValueStore, key: string, data: T): boolean {
  try {
    store.setItem(key, JSON.stringify({ v: SCHEMA_VERSION, d: data } satisfies Envelope<T>));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(store: KeyValueStore, key: string): void {
  try {
    store.removeItem(key);
  } catch {
    /* ignora */
  }
}

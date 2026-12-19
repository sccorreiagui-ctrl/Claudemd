"use client";

import { useState, useSyncExternalStore } from "react";

/**
 * Pequena loja externa de um valor. Permite que um efeito publique um objeto criado
 * fora da renderização (ex.: o controlador de sessão) sem `setState` dentro do efeito.
 */
export interface ExternalValue<T> {
  get(): T;
  set(next: T): void;
  subscribe(listener: () => void): () => void;
}

export function createExternalValue<T>(initial: T): ExternalValue<T> {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set(next) {
      if (Object.is(next, value)) return;
      value = next;
      listeners.forEach((l) => l());
    },
    subscribe(l) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
  };
}

export function useExternalValue<T>(initial: T): [T, ExternalValue<T>] {
  const [store] = useState(() => createExternalValue(initial));
  const value = useSyncExternalStore(store.subscribe, store.get, () => initial);
  return [value, store];
}

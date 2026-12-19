"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { SessionController } from "@/engines/runtime";
import type { SessionRuntime } from "@/types";

const noop = () => undefined;

/** Snapshot do controlador (atualizado no máximo 1x por segundo ou em mudanças visíveis). */
export function useSessionSnapshot(controller: SessionController | null): SessionRuntime | null {
  const subscribe = useCallback((l: () => void) => (controller ? controller.subscribe(l) : noop), [controller]);
  const get = useCallback(() => (controller ? controller.getSnapshot() : null), [controller]);
  return useSyncExternalStore(subscribe, get, () => null);
}

"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Assina uma media query do navegador. No servidor/hidratação usa `serverValue`. */
export function useMedia(query: string, serverValue: boolean): boolean {
  const subscribe = useCallback(
    (cb: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    [query],
  );
  const get = useCallback(() => window.matchMedia(query).matches, [query]);
  return useSyncExternalStore(subscribe, get, () => serverValue);
}

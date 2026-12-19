"use client";

import { useSyncExternalStore } from "react";
import type { LocalHistoryEntry, UserPreferences } from "@/types";
import { historyStore } from "@/utils/history";
import { preferencesStore } from "@/utils/preferences";

export function usePreferences(): UserPreferences {
  return useSyncExternalStore(preferencesStore.subscribe, preferencesStore.getSnapshot, preferencesStore.getServerSnapshot);
}

export const updatePreferences = preferencesStore.update;
export const resetPreferences = preferencesStore.reset;

export function useHistory(): LocalHistoryEntry[] {
  return useSyncExternalStore(historyStore.subscribe, historyStore.getSnapshot, historyStore.getServerSnapshot);
}

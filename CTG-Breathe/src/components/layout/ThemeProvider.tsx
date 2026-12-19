"use client";

import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import { useMedia } from "@/hooks/useMedia";
import { updatePreferences, usePreferences } from "@/hooks/usePreferences";
import type { UserPreferences } from "@/types";
import { historyStore } from "@/utils/history";
import { preferencesStore } from "@/utils/preferences";

interface ThemeContextValue {
  theme: UserPreferences["theme"];
  resolvedTheme: "dark" | "light";
  reducedMotion: boolean;
  setTheme: (t: UserPreferences["theme"]) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "system",
  resolvedTheme: "dark",
  reducedMotion: false,
  setTheme: () => undefined,
});

export const useTheme = () => useContext(ThemeContext);

/**
 * Tema (automático por padrão, claro ou escuro) e preferência de movimento.
 * O script inline do layout aplica o tema antes da pintura (sem "flash"); aqui o estado
 * persistido é hidratado depois da montagem e mantido em sincronia.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const prefs = usePreferences();
  const systemDark = useMedia("(prefers-color-scheme: dark)", true);
  const systemReduced = useMedia("(prefers-reduced-motion: reduce)", false);

  // 1) Hidrata o armazenamento local (apenas no cliente, depois da montagem).
  useEffect(() => {
    preferencesStore.hydrate();
    historyStore.hydrate();
  }, []);

  const resolvedTheme: "dark" | "light" = prefs.theme === "system" ? (systemDark ? "dark" : "light") : prefs.theme;
  const reducedMotion = prefs.reducedMotion ?? systemReduced;

  // 2) Aplica tema/movimento no <html>. Lê o valor já hidratado e o sistema diretamente, para não
  //    sobrescrever (nem por um quadro) o que o script inicial aplicou antes da pintura.
  useEffect(() => {
    const p = preferencesStore.getSnapshot();
    const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const reduced = p.reducedMotion ?? window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.dataset.theme = p.theme === "system" ? (dark ? "dark" : "light") : p.theme;
    document.documentElement.dataset.motion = reduced ? "reduced" : "full";
  }, [prefs, systemDark, systemReduced]);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme: prefs.theme, resolvedTheme, reducedMotion, setTheme: (theme) => updatePreferences({ theme }) }),
    [prefs.theme, resolvedTheme, reducedMotion],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

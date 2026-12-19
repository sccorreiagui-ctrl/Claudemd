"use client";

import type { ReactNode } from "react";
import { SettingsPanel } from "@/components/settings/SettingsPanel";
import { SettingsProvider } from "@/components/settings/SettingsContext";
import { ThemeProvider } from "./ThemeProvider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <SettingsProvider>
        {children}
        <SettingsPanel />
      </SettingsProvider>
    </ThemeProvider>
  );
}

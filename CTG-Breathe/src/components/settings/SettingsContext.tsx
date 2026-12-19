"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

interface SettingsContextValue {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

const SettingsContext = createContext<SettingsContextValue>({ isOpen: false, open: () => undefined, close: () => undefined });
export const useSettings = () => useContext(SettingsContext);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);
  const value = useMemo(() => ({ isOpen, open, close }), [isOpen, open, close]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

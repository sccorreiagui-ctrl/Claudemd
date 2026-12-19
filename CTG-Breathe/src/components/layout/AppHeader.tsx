"use client";

import Link from "next/link";
import { ArrowLeft, Settings } from "lucide-react";
import { useSettings } from "@/components/settings/SettingsContext";
import { Logo } from "./Logo";

interface Props {
  back?: { href: string; label: string };
}

export function AppHeader({ back }: Props) {
  const { open } = useSettings();
  return (
    <header className="container-app grid grid-cols-[1fr_auto_1fr] items-center gap-2 pt-[max(var(--space-3),env(safe-area-inset-top))] pb-3">
      <div className="justify-self-start">
        {back ? (
          <Link href={back.href} prefetch={false} className="btn btn-ghost -ml-3 px-3" aria-label={back.label}>
            <ArrowLeft size={20} aria-hidden="true" />
            <span className="max-[359px]:sr-only">Voltar</span>
          </Link>
        ) : null}
      </div>
      <Link href="/" prefetch={false} className="rounded-md px-1 py-2" aria-label="CTG Breathe — início">
        <Logo />
      </Link>
      <div className="justify-self-end">
        <button type="button" className="btn btn-ghost btn-icon -mr-2" onClick={open} aria-label="Configurações" aria-haspopup="dialog">
          <Settings size={22} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}

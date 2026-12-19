"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AppFooter } from "@/components/layout/AppFooter";
import { AppHeader } from "@/components/layout/AppHeader";
import { useTheme } from "@/components/layout/ThemeProvider";
import { getBundle, launcherConfiguration, withQuickStart } from "@/engines/config";
import { usePreferences } from "@/hooks/usePreferences";
import type { SessionCompletionCondition, SessionConfiguration } from "@/types";
import { SessionRunner } from "./SessionRunner";
import { SessionLauncher } from "./SessionLauncher";

/** Fluxo da sessão: configuração → execução → resumo. Rotas inválidas nunca chegam aqui. */
export function SessionScreen({ sessionId }: { sessionId: string }) {
  const bundle = getBundle(sessionId);
  const prefs = usePreferences();
  const { reducedMotion } = useTheme();

  // O que o usuário alterou fica separado dos padrões: a duração preferida vale enquanto ele não escolher outra.
  const [overrides, setOverrides] = useState<Partial<SessionConfiguration>>({});
  const [stage, setStage] = useState<"setup" | "run">("setup");
  const [before, setBefore] = useState<number | undefined>(undefined);
  const [runConfig, setRunConfig] = useState<SessionConfiguration | null>(null);

  // Ao trocar de etapa (configuração ⇄ execução) a página volta ao topo: o botão "Começar" fica no fim
  // de uma página longa e a execução não pode abrir já rolada (esfera cortada em telas baixas).
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [stage]);

  // Padrões da tela de exercício (início direto): retenções desligadas e contagem mental. Retenções só entram por
  // escolha explícita em "Informações e ajustes".
  const config = useMemo<SessionConfiguration | null>(() => {
    if (!bundle) return null;
    const merged: SessionConfiguration = { ...launcherConfiguration(sessionId, { preferredDuration: prefs.preferredDuration }), ...overrides };
    return { ...merged, holds: merged.holds ?? false };
  }, [bundle, sessionId, prefs.preferredDuration, overrides]);

  if (!bundle || !config) {
    return (
      <div className="container-narrow py-10">
        <p className="type-body">Exercício não encontrado.</p>
        <Link href="/" className="btn btn-primary mt-4" prefetch={false}>
          Início
        </Link>
      </div>
    );
  }

  const categoryHref = `/explorar/${bundle.category.id}/`;

  if (stage === "run" && runConfig) {
    return (
      <SessionRunner
        bundle={bundle}
        config={runConfig}
        before={prefs.assessmentEnabled ? before : undefined}
        categoryHref={categoryHref}
        onRepeat={() => {
          // Nova sessão sempre volta ao início: as retenções voltam a ser desligadas e exigem nova escolha explícita.
          if (bundle.protocol.safety.requiresExplicitRetentionConsent) setOverrides((o) => ({ ...o, holds: undefined }));
          setBefore(undefined);
          setStage("setup");
        }}
      />
    );
  }

  return (
    <>
      <AppHeader back={{ href: categoryHref, label: `Voltar para ${bundle.category.name}` }} />
      <main className="container-narrow flex flex-col gap-6 pb-6 pt-4" id="conteudo">
        <SessionLauncher
          bundle={bundle}
          config={config}
          onChange={(patch) => setOverrides((o) => ({ ...o, ...patch }))}
          assessmentEnabled={prefs.assessmentEnabled}
          before={before}
          onBeforeChange={setBefore}
          reducedMotion={reducedMotion}
          preferredDuration={prefs.preferredDuration}
          onStart={(completion: SessionCompletionCondition) => {
            // Começa direto: sem etapa de acomodação e sem configuração obrigatória.
            setRunConfig(withQuickStart(config, completion, reducedMotion));
            setStage("run");
          }}
        />
      </main>
      <AppFooter />
    </>
  );
}

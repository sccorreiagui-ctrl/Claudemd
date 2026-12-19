"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { BreathVisual } from "@/components/breathing/BreathVisual";
import { SafetyPanel } from "@/components/safety/SafetyPanel";
import { SLEEP_CATEGORY_ID } from "@/data/emotions";
import type { SessionBundle } from "@/engines/config";
import { attachLifecycle, FrameDriver } from "@/engines/driver";
import { SessionController } from "@/engines/runtime";
import { useExternalValue } from "@/hooks/useExternalValue";
import { useSessionSnapshot } from "@/hooks/useSession";
import { usePreferences } from "@/hooks/usePreferences";
import type { SessionConfiguration, SessionSummary as Summary } from "@/types";
import { historyStore } from "@/utils/history";
import { PhaseIndicator } from "./PhaseIndicator";
import { SessionControls } from "./SessionControls";
import { SessionProgress } from "./SessionProgress";
import { SessionSummary } from "./SessionSummary";
import { SessionTimer } from "./SessionTimer";

interface Props {
  bundle: SessionBundle;
  config: SessionConfiguration;
  before?: number;
  categoryHref: string;
  onRepeat: () => void;
}

/**
 * Executa uma sessão. O controlador é criado e destruído dentro de um efeito (seguro em Strict Mode):
 * ao sair da rota ou refazer a sessão, loops, listeners e o controlador são descartados.
 */
export function SessionRunner({ bundle, config, before, categoryHref, onRepeat }: Props) {
  const { protocol, category, session } = bundle;
  const prefs = usePreferences();
  const [held, holder] = useExternalValue<{ controller: SessionController | null; failure: string | null }>({ controller: null, failure: null });
  const [outcome, outcomeStore] = useExternalValue<{ summary: Summary | null; historySaved: boolean }>({ summary: null, historySaved: false });
  const entryId = useRef<string | null>(null);

  // Valores "mais recentes" lidos dentro do callback do controlador (sem recriar a sessão).
  const latest = useRef({ historyEnabled: prefs.historyEnabled, before });
  useEffect(() => {
    latest.current = { historyEnabled: prefs.historyEnabled, before };
  });

  useEffect(() => {
    let c: SessionController;
    try {
      c = new SessionController(config);
      c.start();
    } catch {
      // Falha segura: nenhuma prática acontece com configuração inválida.
      holder.set({ controller: null, failure: "Não foi possível iniciar esta sessão com a configuração escolhida." });
      return;
    }
    const driver = new FrameDriver(c);
    const detach = attachLifecycle(c, document, window);
    // Fim da sessão: gera o resumo e, SOMENTE se o usuário habilitou, grava no histórico local.
    let finished = false;
    const unsubscribe = c.subscribe(() => {
      const s = finished ? null : c.getSummary();
      if (!s) return;
      finished = true;
      let saved = false;
      if (latest.current.historyEnabled) {
        entryId.current = historyStore.add({
          sessionId: s.sessionId,
          categoryId: s.categoryId,
          effectiveSec: s.effectiveSec,
          state: s.state,
          completedCycles: s.completedCycles,
          assessment: latest.current.before !== undefined ? { before: latest.current.before } : undefined,
        });
        saved = true;
      }
      outcomeStore.set({ summary: s, historySaved: saved });
    });
    driver.start();
    holder.set({ controller: c, failure: null });
    return () => {
      unsubscribe();
      detach();
      driver.stop();
      c.dispose();
      holder.set({ controller: null, failure: null });
    };
  }, [config, holder, outcomeStore]);

  const { controller, failure } = held;
  const { summary, historySaved } = outcome;
  const runtime = useSessionSnapshot(controller);
  const ended = runtime?.state === "completed" || runtime?.state === "interrupted";

  if (failure) {
    return (
      <div className="container-narrow flex min-h-dvh flex-col items-center justify-center gap-4 py-10 text-center" role="alert">
        <AlertTriangle size={28} aria-hidden="true" />
        <p className="type-body">{failure}</p>
        <Link href={categoryHref} className="btn btn-primary" prefetch={false}>
          Voltar
        </Link>
      </div>
    );
  }

  const discomfort = runtime?.state === "paused" && runtime.pauseReason === "discomfort";
  const dim = category.id === SLEEP_CATEGORY_ID;
  const reduced = config.reducedMotion;

  return (
    <div className="run-shell" data-dim={dim} data-state={runtime?.state ?? "starting"} data-testid="run-shell">
      <header className="container-narrow flex items-center justify-between gap-3 py-4 pt-[max(var(--space-4),env(safe-area-inset-top))]">
        <p className="type-meta">
          {category.short} · {session.name}
        </p>
      </header>

      <main className="container-narrow flex flex-1 flex-col items-center justify-center gap-6 pb-4 text-center" id="conteudo">
        {runtime && controller ? (
          ended && summary ? (
            <SessionSummary
              summary={summary}
              categoryHref={categoryHref}
              assessmentEnabled={prefs.assessmentEnabled}
              before={before}
              historySaved={historySaved}
              onRepeat={onRepeat}
              onAfterChange={(after) => {
                if (entryId.current)
                  historyStore.update(entryId.current, { assessment: { before, after } });
              }}
            />
          ) : discomfort ? (
            <SafetyPanel
              variant="discomfort"
              canResume
              onResume={() => controller.resumeAfterDiscomfort()}
              onEnd={() => controller.end()}
            />
          ) : (
            <>
              <BreathVisual animation={config.animation} controller={controller} runtime={runtime} reducedMotion={reduced} dim={dim} />
              <PhaseIndicator runtime={runtime} engine={protocol.engine} />
              <SessionTimer runtime={runtime} />
              <SessionProgress controller={controller} value={runtime.progress} />
              <SessionControls controller={controller} runtime={runtime} protocol={protocol} onEnd={() => controller.end()} />
            </>
          )
        ) : (
          <p className="type-secondary" role="status">
            Preparando…
          </p>
        )}
      </main>

      {runtime && !ended ? (
        <footer className="container-narrow flex flex-col items-center gap-2 pb-2">
          {!discomfort ? (
            <button type="button" className="btn btn-safety w-full sm:w-auto" onClick={() => controller?.reportDiscomfort()} data-testid="discomfort-button">
              Estou sentindo desconforto
            </button>
          ) : null}
        </footer>
      ) : null}
    </div>
  );
}

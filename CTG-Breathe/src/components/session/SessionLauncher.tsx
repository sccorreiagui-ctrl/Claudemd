"use client";

import { useId, useState } from "react";
import { ChevronDown, ChevronUp, Info } from "lucide-react";
import { BloomVisual } from "@/components/breathing/BloomVisual";
import { GENERAL_SAFETY_NOTES } from "@/data/labels";
import { isQuickDuration, QUICK_DURATIONS_SEC, QUICK_DURATION_LABEL } from "@/data/durations";
import type { SessionBundle } from "@/engines/config";
import { validateConfiguration } from "@/engines/safety";
import type { SessionCompletionCondition, SessionConfiguration } from "@/types";
import { SessionDetails } from "./SessionDetails";

interface Props {
  bundle: SessionBundle;
  /** Configuração efetiva (padrões + escolhas do usuário). */
  config: SessionConfiguration;
  onChange: (patch: Partial<SessionConfiguration>) => void;
  /** Inicia IMEDIATAMENTE com a duração escolhida. */
  onStart: (completion: SessionCompletionCondition) => void;
  assessmentEnabled: boolean;
  before?: number;
  onBeforeChange: (v: number | undefined) => void;
  reducedMotion: boolean;
  /** Duração preferida (min) nas configurações, apenas sinalizada em "Mais durações". */
  preferredDuration: number | null;
}

/**
 * Tela de exercício antes da prática. O essencial: nome, forma em repouso e dois botões
 * (30 segundos / 1 minuto) que já iniciam a respiração. Durações maiores, preparação,
 * avisos, ajustes e evidências ficam em seções secundárias.
 */
export function SessionLauncher({ bundle, config, onChange, onStart, assessmentEnabled, before, onBeforeChange, reducedMotion, preferredDuration }: Props) {
  const { session, protocol, category } = bundle;
  const [moreOpen, setMoreOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const moreId = useId();
  const infoId = useId();

  const minuteOptions = protocol.availableDurations.filter((m) => !isQuickDuration(m * 60));
  const cycleOptions = protocol.cycleOptions ?? [];
  const hasMore = minuteOptions.length > 0 || cycleOptions.length > 0;

  const errorsFor = (completion: SessionCompletionCondition) => validateConfiguration({ ...config, completion }, true);
  const startProps = (completion: SessionCompletionCondition) => {
    const errors = errorsFor(completion);
    return { onClick: () => onStart(completion), disabled: errors.length > 0 };
  };

  const firstError = errorsFor({ kind: "time", durationSec: QUICK_DURATIONS_SEC[0] })[0];

  return (
    <div className="flex flex-col items-center gap-5 text-center" data-testid="session-launcher">
      <header className="flex flex-col items-center gap-1">
        <p className="type-meta">{category.name}</p>
        <h1 className="type-page" data-testid="session-title">
          {session.name}
        </h1>
      </header>

      <BloomVisual controller={null} reducedMotion={reducedMotion} dim={category.id === "dificuldade-dormir"} />

      <div className="flex w-full max-w-[28rem] flex-col items-center gap-3">
        <div role="group" aria-label="Escolha a duração para começar" className="grid w-full grid-cols-2 gap-3">
          {QUICK_DURATIONS_SEC.map((sec) => (
            <button
              key={sec}
              type="button"
              className="btn btn-primary btn-lg"
              {...startProps({ kind: "time", durationSec: sec })}
              data-testid={`start-${sec}`}
            >
              {QUICK_DURATION_LABEL[sec]}
            </button>
          ))}
        </div>

        {hasMore ? (
          <>
            <button
              type="button"
              className="btn btn-ghost"
              aria-expanded={moreOpen}
              aria-controls={moreId}
              onClick={() => setMoreOpen((v) => !v)}
              data-testid="more-durations"
            >
              Mais durações
              {moreOpen ? <ChevronUp size={18} aria-hidden="true" /> : <ChevronDown size={18} aria-hidden="true" />}
            </button>
            <div id={moreId} hidden={!moreOpen} className="flex flex-wrap justify-center gap-2" data-testid="more-durations-list">
              {minuteOptions.map((m) => (
                <button key={m} type="button" className="btn btn-secondary" {...startProps({ kind: "time", durationSec: m * 60 })} data-testid={`start-min-${m}`}>
                  {m} min{preferredDuration === m ? " · preferida" : ""}
                </button>
              ))}
              {cycleOptions.map((n) => (
                <button key={n} type="button" className="btn btn-secondary" {...startProps({ kind: "cycles", cycles: n })} data-testid={`start-cycles-${n}`}>
                  {n === 1 ? "1 ciclo" : `${n} ciclos`}
                </button>
              ))}
            </div>
          </>
        ) : null}
      </div>

      <div className="flex max-w-[30rem] flex-col items-center gap-2">
        {firstError ? (
          <p className="type-secondary" role="status" data-testid="start-blocked">
            {firstError.message}
          </p>
        ) : null}
        <p className="type-meta" data-testid="launcher-safety">
          {GENERAL_SAFETY_NOTES[0]} Se sentir desconforto, pare a qualquer momento: o botão &ldquo;Estou sentindo desconforto&rdquo; fica sempre visível.
        </p>
        {category.note ? <p className="type-meta">{category.note}</p> : null}
      </div>

      <button type="button" className="btn btn-ghost" aria-expanded={infoOpen} aria-controls={infoId} onClick={() => setInfoOpen((v) => !v)} data-testid="info-toggle">
        <Info size={18} aria-hidden="true" />
        Informações e ajustes
        {infoOpen ? <ChevronUp size={18} aria-hidden="true" /> : <ChevronDown size={18} aria-hidden="true" />}
      </button>
      {infoOpen ? (
        <div id={infoId} className="w-full">
          <SessionDetails bundle={bundle} config={config} onChange={onChange} assessmentEnabled={assessmentEnabled} before={before} onBeforeChange={onBeforeChange} />
        </div>
      ) : null}
    </div>
  );
}

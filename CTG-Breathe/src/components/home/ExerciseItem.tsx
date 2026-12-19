"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, Info } from "lucide-react";
import { isQuickDuration, QUICK_DURATIONS_SEC, QUICK_DURATION_LABEL } from "@/data/durations";
import { launcherConfiguration } from "@/engines/config";
import { validateConfiguration } from "@/engines/safety";
import type { BreathingProtocol, ExerciseSession, SessionCompletionCondition } from "@/types";
import { setPendingStart } from "@/utils/pendingStart";

interface Props {
  session: ExerciseSession;
  protocol: BreathingProtocol;
}

/**
 * Exercício do catálogo: nome, técnica (secundária) e dois botões que JÁ iniciam a sessão.
 * Durações maiores ficam em "Mais durações"; ajustes e informações, na tela do exercício.
 * Nada é obrigatório antes de respirar: as pausas (BR-04) começam desligadas.
 */
export function ExerciseItem({ session, protocol }: Props) {
  const router = useRouter();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreId = useId();

  const minuteOptions = protocol.availableDurations.filter((m) => !isQuickDuration(m * 60));
  const cycleOptions = protocol.cycleOptions ?? [];
  const hasMore = minuteOptions.length > 0 || cycleOptions.length > 0;

  // A mesma validação do motor decide se o botão existe habilitado (a interface não é a barreira de segurança).
  const base = launcherConfiguration(session.id, { preferredDuration: null });
  const allowed = (completion: SessionCompletionCondition) => validateConfiguration({ ...base, completion }, true).length === 0;
  const start = (completion: SessionCompletionCondition) => {
    setPendingStart(session.id, completion);
    router.push(`/sessao/${session.id}/`);
  };

  return (
    <li className="exercise-item" data-testid={`session-${session.id}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="type-component">{session.name}</h3>
          <p className="type-meta">{protocol.shortName}</p>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm -mr-2 -mt-1"
          aria-expanded={moreOpen}
          aria-controls={moreId}
          onClick={() => setMoreOpen((v) => !v)}
          data-testid={`more-${session.id}`}
        >
          Mais durações
          {moreOpen ? <ChevronUp size={18} aria-hidden="true" /> : <ChevronDown size={18} aria-hidden="true" />}
        </button>
      </div>

      <div role="group" aria-label={`Começar ${session.name}`} className="quick-row">
        {QUICK_DURATIONS_SEC.map((sec) => {
          const completion: SessionCompletionCondition = { kind: "time", durationSec: sec };
          return (
            <button
              key={sec}
              type="button"
              className="btn btn-primary"
              disabled={!allowed(completion)}
              onClick={() => start(completion)}
              data-testid={`quick-${sec}-${session.id}`}
            >
              {QUICK_DURATION_LABEL[sec]}
            </button>
          );
        })}
      </div>

      {/* Durações maiores e acesso aos ajustes: recolhidos por padrão */}
      <div className="contents">
        <div id={moreId} hidden={!moreOpen} className="flex flex-col gap-2" data-testid={`more-list-${session.id}`}>
          {hasMore ? (
            <div className="flex flex-wrap gap-2">
              {minuteOptions.map((m) => {
                const completion: SessionCompletionCondition = { kind: "time", durationSec: m * 60 };
                return (
                  <button key={m} type="button" className="btn btn-tonal btn-sm" disabled={!allowed(completion)} onClick={() => start(completion)} data-testid={`dur-min-${m}-${session.id}`}>
                    {m} min
                  </button>
                );
              })}
              {cycleOptions.map((n) => {
                const completion: SessionCompletionCondition = { kind: "cycles", cycles: n };
                return (
                  <button key={n} type="button" className="btn btn-tonal btn-sm" disabled={!allowed(completion)} onClick={() => start(completion)} data-testid={`dur-cycles-${n}-${session.id}`}>
                    {n === 1 ? "1 ciclo" : `${n} ciclos`}
                  </button>
                );
              })}
            </div>
          ) : null}
          <Link href={`/sessao/${session.id}/`} prefetch={false} className="btn btn-ghost btn-sm self-start -ml-2" data-testid={`details-${session.id}`}>
            <Info size={18} aria-hidden="true" />
            Informações e ajustes
          </Link>
        </div>
      </div>
    </li>
  );
}

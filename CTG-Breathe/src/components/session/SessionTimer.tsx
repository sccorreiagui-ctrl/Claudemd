"use client";

import { formatClock, formatElapsed, spokenTime } from "@/utils/format";
import type { SessionRuntime } from "@/types";

interface Props {
  runtime: SessionRuntime;
}

/**
 * Cronômetro apenas de leitura: exibe o tempo EFETIVO medido pelo controlador.
 * Sessões por ciclos (modalidade de 1–3 ciclos do BR-02) mostram o tempo decorrido e o ciclo atual.
 * Anúncio para leitores de tela: somente a cada minuto completo (sem ruído a cada segundo).
 */
export function SessionTimer({ runtime }: Props) {
  const byCycles = runtime.targetMs === undefined;
  const label = byCycles ? formatElapsed(runtime.effectiveMs) : formatClock(runtime.remainingMs ?? 0);

  const minute = Math.floor(runtime.effectiveMs / 60000);
  const announce =
    runtime.targetMs !== undefined && minute > 0 && runtime.state === "running"
      ? `Restam ${spokenTime(Math.max(0, runtime.targetMs - minute * 60000))}.`
      : "";

  return (
    <div className="flex flex-col items-center gap-1" data-testid="session-timer">
      <p className="type-clock" role="timer" aria-live="off" aria-label={byCycles ? "Tempo decorrido" : "Tempo restante"}>
        {label}
      </p>
      {byCycles && runtime.cyclesApplicable && runtime.targetCycles !== undefined ? (
        <p className="type-meta" data-testid="timer-caption">
          Ciclo {Math.min(runtime.completedCycles + 1, runtime.targetCycles)} de {runtime.targetCycles}
        </p>
      ) : null}
      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}

"use client";

import { formatClock, formatElapsed, spokenTime } from "@/utils/format";
import type { SessionRuntime } from "@/types";

interface Props {
  runtime: SessionRuntime;
}

/**
 * Cronômetro apenas de leitura: exibe o tempo EFETIVO medido pelo controlador.
 * Para sessões por ciclos, mostra ciclos concluídos e o tempo decorrido.
 * Anúncio para leitores de tela: somente a cada minuto completo (sem ruído a cada segundo).
 */
export function SessionTimer({ runtime }: Props) {
  const byCycles = runtime.targetMs === undefined;
  const label = byCycles ? formatElapsed(runtime.effectiveMs) : formatClock(runtime.remainingMs ?? 0);

  // Anúncio por minuto completo: o texto só muda uma vez por minuto (sem ruído a cada segundo).
  const minute = Math.floor(runtime.effectiveMs / 60000);
  const announce =
    runtime.targetMs !== undefined && minute > 0 && runtime.state === "running"
      ? `Restam ${spokenTime(Math.max(0, runtime.targetMs - minute * 60000))}.`
      : "";

  return (
    <div className="flex flex-col items-center gap-1" data-testid="session-timer">
      <p className="type-timer" role="timer" aria-live="off" aria-label={byCycles ? "Tempo decorrido" : "Tempo restante"}>
        {label}
      </p>
      <p className="type-meta" data-testid="timer-caption">
        {byCycles ? "Tempo decorrido" : "Tempo restante"}
        {runtime.cyclesApplicable && runtime.targetCycles !== undefined
          ? ` · ciclo ${Math.min(runtime.completedCycles + (runtime.state === "completed" ? 0 : 1), runtime.targetCycles)} de ${runtime.targetCycles}`
          : ""}
      </p>
      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}

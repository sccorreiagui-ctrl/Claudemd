"use client";

import type { EngineType, SessionRuntime } from "@/types";

interface Props {
  runtime: SessionRuntime;
  engine: EngineType;
}

const SLOW_ENGINES: EngineType[] = ["M03", "M05", "M06"];

/**
 * Fase e instrução. O texto é SEMPRE o canal principal (nunca só animação ou cor).
 * Leitores de tela: a fase é anunciada nos motores cronometrados; a instrução é anunciada
 * nos motores lentos (poucas mudanças). A contagem regressiva fica fora das regiões "live".
 */
export function PhaseIndicator({ runtime, engine }: Props) {
  const slow = SLOW_ENGINES.includes(engine);
  const showRemaining =
    runtime.state === "running" && runtime.phaseRemainingSec !== undefined && runtime.pacing === "timed" && !runtime.count;

  return (
    <div className="flex w-full flex-col items-center gap-3 text-center" data-testid="phase-indicator">
      <div className="flex items-baseline gap-3">
        <p
          className="type-phase fade-swap"
          key={`${runtime.phaseLabel}`}
          role="status"
          aria-live={slow ? "off" : "polite"}
          aria-atomic="true"
          data-testid="phase-label"
        >
          {runtime.phaseLabel}
        </p>
        {showRemaining ? (
          <span className="type-component tabular text-muted" aria-hidden="true" data-testid="phase-remaining">
            {runtime.phaseRemainingSec}
          </span>
        ) : null}
      </div>
      <p
        className="type-body max-w-[34rem] text-balance"
        aria-live={slow ? "polite" : "off"}
        aria-atomic="true"
        data-testid="instruction"
      >
        {runtime.instruction}
      </p>
      {runtime.notice ? (
        <p className="type-secondary max-w-[34rem]" data-testid="notice">
          {runtime.notice}
        </p>
      ) : null}
    </div>
  );
}

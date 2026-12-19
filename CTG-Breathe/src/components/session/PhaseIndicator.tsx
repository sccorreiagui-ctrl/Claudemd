"use client";

import type { EngineType, PhaseType, SessionRuntime } from "@/types";

interface Props {
  runtime: SessionRuntime;
  engine: EngineType;
}

const SLOW_ENGINES: EngineType[] = ["M03", "M05", "M06"];
/** Fases em que a palavra sozinha basta ("Inspire", "Expire"). Pausas e demais fases mantêm a orientação de conforto. */
const WORD_ONLY: PhaseType[] = ["inhale", "exhale"];

/**
 * Instrução atual: uma palavra grande ("Inspire", "Segure", "Expire", "Respire no seu ritmo") e, quando
 * agrega algo, uma única linha de apoio. O texto é SEMPRE o canal principal (nunca só animação ou cor).
 * Leitores de tela: a fase é anunciada nos motores cronometrados; a instrução, nos motores lentos.
 */
export function PhaseIndicator({ runtime, engine }: Props) {
  const slow = SLOW_ENGINES.includes(engine);
  const wordOnly = runtime.state === "running" && runtime.pacing === "timed" && WORD_ONLY.includes(runtime.phase);
  const support = wordOnly ? "" : runtime.instruction;

  return (
    <div className="flex w-full min-h-[7rem] flex-col items-center gap-2 text-center" data-testid="phase-indicator">
      <p
        className="type-phase fade-swap"
        key={runtime.phaseLabel}
        role="status"
        aria-live={slow ? "off" : "polite"}
        aria-atomic="true"
        data-testid="phase-label"
      >
        {runtime.phaseLabel}
      </p>
      {support ? (
        <p className="type-body max-w-[30rem] text-balance text-muted" aria-live={slow ? "polite" : "off"} aria-atomic="true" data-testid="instruction">
          {support}
        </p>
      ) : null}
      {runtime.notice && runtime.state === "running" ? (
        <p className="type-secondary max-w-[30rem] text-balance" data-testid="notice">
          {runtime.notice}
        </p>
      ) : null}
    </div>
  );
}

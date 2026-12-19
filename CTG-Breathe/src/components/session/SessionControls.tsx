"use client";

import { Pause, Play, SkipForward, Square, Wind } from "lucide-react";
import type { SessionController } from "@/engines/runtime";
import type { BreathingProtocol, SessionRuntime } from "@/types";

interface Props {
  controller: SessionController;
  runtime: SessionRuntime;
  protocol: BreathingProtocol;
  onEnd: () => void;
}

/** Controles contextuais. "Encerrar" é sempre imediato e sem confirmação. */
export function SessionControls({ controller, runtime, protocol, onEnd }: Props) {
  const { state } = runtime;
  const running = state === "running";
  const paused = state === "paused" && runtime.pauseReason !== "discomfort";
  const transition = state === "initial-transition";
  const engine = protocol.engine;

  const canSwitchNatural = engine === "M01" && running && runtime.pacing === "timed" && protocol.safety.allowNaturalPacing;

  return (
    <div className="flex w-full flex-col items-center gap-3" data-testid="session-controls">
      {/* Ação principal da prática (varia conforme o motor) */}
      {running && engine === "M04" && runtime.count?.interactive ? (
        <div className="flex w-full flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            className="btn btn-primary btn-lg w-full sm:w-auto"
            onClick={() => controller.act({ type: "count" })}
            data-testid="count-button"
          >
            Registrei uma respiração
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => controller.act({ type: "reset-count" })} data-testid="reset-count">
            Recomeçar a contagem
          </button>
        </div>
      ) : null}

      {running && runtime.manualNextLabel ? (
        <button
          type="button"
          className={`btn ${engine === "M02" ? "btn-primary btn-lg" : "btn-secondary"} w-full sm:w-auto`}
          onClick={() => controller.act({ type: "advance" })}
          data-testid="advance-button"
        >
          <SkipForward size={20} aria-hidden="true" />
          {runtime.manualNextLabel}
        </button>
      ) : null}

      {running && engine === "M06" ? (
        <button
          type="button"
          className="btn btn-secondary w-full sm:w-auto"
          aria-pressed={Boolean(runtime.groundingActive)}
          onClick={() => controller.act({ type: "toggle-grounding" })}
          data-testid="grounding-button"
        >
          {runtime.groundingActive ? "Retomar a prática" : "Voltar ao ambiente"}
        </button>
      ) : null}

      {running && engine === "M02" && runtime.holdsActive ? (
        <button type="button" className="btn btn-secondary w-full sm:w-auto" onClick={() => controller.act({ type: "disable-holds" })} data-testid="disable-holds">
          Continuar sem pausas
        </button>
      ) : null}

      {canSwitchNatural ? (
        <button
          type="button"
          className="btn btn-ghost w-full sm:w-auto"
          onClick={() => controller.act({ type: "set-pacing", pacing: "natural" })}
          data-testid="switch-natural"
        >
          <Wind size={20} aria-hidden="true" />
          Respirar no meu ritmo
        </button>
      ) : null}

      {transition ? (
        <button type="button" className="btn btn-secondary w-full sm:w-auto" onClick={() => controller.skipTransition()} data-testid="skip-transition">
          Começar agora
        </button>
      ) : null}

      <div className="flex w-full flex-col-reverse items-stretch gap-3 sm:flex-row sm:justify-center">
        <button type="button" className="btn btn-ghost" onClick={onEnd} data-testid="end-button">
          <Square size={18} aria-hidden="true" />
          Encerrar
        </button>
        {running || transition ? (
          <button type="button" className="btn btn-secondary" onClick={() => controller.pause("user")} data-testid="pause-button">
            <Pause size={20} aria-hidden="true" />
            Pausar
          </button>
        ) : null}
        {paused ? (
          <button type="button" className="btn btn-primary btn-lg" onClick={() => controller.resume()} data-testid="resume-button">
            <Play size={20} aria-hidden="true" />
            Retomar
          </button>
        ) : null}
      </div>
    </div>
  );
}

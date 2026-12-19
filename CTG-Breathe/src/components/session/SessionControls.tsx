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

/**
 * Controles da prática, no rodapé (alcance do polegar). Linha principal: Pausar/Retomar e Encerrar —
 * "Encerrar" é sempre imediato e sem confirmação. Ações específicas de cada técnica ficam em uma linha
 * secundária discreta; a técnica manual (BR-02) e a contagem interativa (BR-08) têm um botão principal.
 */
export function SessionControls({ controller, runtime, protocol, onEnd }: Props) {
  const { state } = runtime;
  const running = state === "running";
  const paused = state === "paused" && runtime.pauseReason !== "discomfort";
  const transition = state === "initial-transition";
  const closing = state === "closing";
  const engine = protocol.engine;

  const canSwitchNatural = engine === "M01" && running && runtime.pacing === "timed" && protocol.safety.allowNaturalPacing;
  const manualPrimary = running && engine === "M02" && runtime.pacing === "manual" && runtime.manualNextLabel;
  const skipStep = running && (engine === "M05" || engine === "M06") && runtime.manualNextLabel;
  const secondary = canSwitchNatural || skipStep || (running && engine === "M06") || (running && engine === "M02" && runtime.holdsActive);

  return (
    <div className="flex w-full flex-col items-center gap-3" data-testid="session-controls">
      {running && engine === "M04" && runtime.count?.interactive ? (
        <div className="flex w-full flex-col items-center gap-3">
          <button type="button" className="btn btn-primary btn-lg w-full max-w-[28rem]" onClick={() => controller.act({ type: "count" })} data-testid="count-button">
            Registrei uma respiração
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => controller.act({ type: "reset-count" })} data-testid="reset-count">
            Recomeçar a contagem
          </button>
        </div>
      ) : null}

      {manualPrimary ? (
        <button type="button" className="btn btn-primary btn-lg w-full max-w-[28rem]" onClick={() => controller.act({ type: "advance" })} data-testid="advance-button">
          <SkipForward size={20} aria-hidden="true" />
          {runtime.manualNextLabel}
        </button>
      ) : null}

      <div className="grid w-full max-w-[28rem] grid-cols-2 gap-3">
        {running || transition ? (
          <button type="button" className="btn btn-secondary btn-lg" onClick={() => controller.pause("user")} data-testid="pause-button">
            <Pause size={20} aria-hidden="true" />
            Pausar
          </button>
        ) : paused ? (
          <button type="button" className="btn btn-primary btn-lg" onClick={() => controller.resume()} data-testid="resume-button">
            <Play size={20} aria-hidden="true" />
            Retomar
          </button>
        ) : (
          <span aria-hidden="true" />
        )}
        <button type="button" className="btn btn-secondary btn-lg" onClick={onEnd} data-testid="end-button">
          <Square size={18} aria-hidden="true" />
          {closing ? "Concluir" : "Encerrar"}
        </button>
      </div>

      {secondary ? (
        <div className="flex flex-wrap justify-center gap-x-2 gap-y-1" data-testid="secondary-controls">
          {skipStep ? (
            <button type="button" className="btn btn-ghost" onClick={() => controller.act({ type: "advance" })} data-testid="advance-button">
              {runtime.manualNextLabel}
            </button>
          ) : null}
          {running && engine === "M06" ? (
            <button type="button" className="btn btn-ghost" aria-pressed={Boolean(runtime.groundingActive)} onClick={() => controller.act({ type: "toggle-grounding" })} data-testid="grounding-button">
              {runtime.groundingActive ? "Retomar a prática" : "Voltar ao ambiente"}
            </button>
          ) : null}
          {running && engine === "M02" && runtime.holdsActive ? (
            <button type="button" className="btn btn-ghost" onClick={() => controller.act({ type: "disable-holds" })} data-testid="disable-holds">
              Continuar sem pausas
            </button>
          ) : null}
          {canSwitchNatural ? (
            <button type="button" className="btn btn-ghost" onClick={() => controller.act({ type: "set-pacing", pacing: "natural" })} data-testid="switch-natural">
              <Wind size={20} aria-hidden="true" />
              Respirar no meu ritmo
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

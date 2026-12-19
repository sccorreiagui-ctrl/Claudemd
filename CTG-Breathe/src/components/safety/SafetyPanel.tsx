"use client";

import { HeartHandshake, PhoneCall } from "lucide-react";
import {
  ACTIVITY_WARNING,
  DISCOMFORT_MESSAGE,
  DISCOMFORT_OPTIONS,
  EMERGENCY_TEXT,
  MEDICAL_NOTE,
  SAFETY_SITUATIONS,
  SUICIDE_RISK_TEXT,
} from "@/data/safety";

interface DiscomfortProps {
  variant: "discomfort";
  canResume: boolean;
  onResume: () => void;
  onEnd: () => void;
}

interface ReferenceProps {
  variant: "reference";
}

type Props = DiscomfortProps | ReferenceProps;

/**
 * Painel de segurança. `discomfort` aparece quando o usuário aciona "Estou sentindo desconforto":
 * a prática já foi interrompida; o painel NUNCA reinicia nada sozinho e não culpa o usuário.
 */
export function SafetyPanel(props: Props) {
  if (props.variant === "reference") {
    return (
      <div className="flex flex-col gap-5" data-testid="safety-reference">
        <ul className="flex flex-col gap-3">
          {SAFETY_SITUATIONS.map((s) => (
            <li key={s.situation} className="inset">
              <p className="type-component">{s.situation}</p>
              <p className="type-secondary mt-1">{s.behavior}</p>
            </li>
          ))}
        </ul>
        <p className="type-body">{ACTIVITY_WARNING}</p>
        <p className="type-body">{MEDICAL_NOTE}</p>
      </div>
    );
  }

  return (
    <section
      role="alertdialog"
      aria-labelledby="discomfort-title"
      aria-describedby="discomfort-desc"
      className="panel flex w-full max-w-[36rem] flex-col gap-5 text-left"
      data-testid="discomfort-panel"
    >
      <div className="flex items-start gap-3">
        <span className="accent-badge" aria-hidden="true">
          <HeartHandshake size={22} />
        </span>
        <div className="flex flex-col gap-2">
          <h2 id="discomfort-title" className="type-component">
            Exercício interrompido
          </h2>
          <p id="discomfort-desc" className="type-body">
            {DISCOMFORT_MESSAGE}
          </p>
        </div>
      </div>

      <ul className="flex flex-col gap-3">
        {DISCOMFORT_OPTIONS.map((o) => (
          <li key={o.id} className="inset">
            <p className="type-body font-medium">{o.label}</p>
            <p className="type-secondary mt-1">{o.guidance}</p>
          </li>
        ))}
      </ul>

      <div className="flex items-start gap-3 rounded-[var(--radius-md)] bg-[var(--color-safety-bg)] p-4 text-[var(--color-safety)]">
        <PhoneCall size={20} className="mt-0.5 flex-none" aria-hidden="true" />
        <div className="flex flex-col gap-2">
          <p className="type-secondary" style={{ color: "inherit" }}>
            {EMERGENCY_TEXT}
          </p>
          <p className="type-secondary" style={{ color: "inherit" }}>
            {SUICIDE_RISK_TEXT}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row-reverse">
        {props.canResume ? (
          <button type="button" className="btn btn-secondary" onClick={props.onResume} data-testid="resume-after-discomfort">
            Continuar de forma mais suave
          </button>
        ) : null}
        <button type="button" className="btn btn-primary" onClick={props.onEnd} data-testid="end-after-discomfort">
          Encerrar sessão
        </button>
      </div>
      <p className="type-meta">Continuar remove qualquer pausa na respiração. Você pode encerrar a qualquer momento, sem julgamento.</p>
    </section>
  );
}

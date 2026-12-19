"use client";

import Link from "next/link";
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { RETURN_TO_NATURAL } from "@/data/labels";
import { EmotionAssessment } from "./EmotionAssessment";
import type { SessionSummary as Summary, EmotionalAssessment } from "@/types";
import { assessmentMessage } from "@/utils/assessment";
import { formatElapsed } from "@/utils/format";

interface Props {
  summary: Summary;
  categoryHref: string;
  assessmentEnabled: boolean;
  before?: number;
  /** Chamado quando o usuário informa/limpa a avaliação posterior. */
  onAfterChange: (value: number | undefined) => void;
  historySaved: boolean;
  onRepeat: () => void;
}

/** Fim da prática: uma mensagem simples. Sem pontuação, sem cobrança por melhora, sem linguagem clínica. */
export function SessionSummary({ summary, categoryHref, assessmentEnabled, before, onAfterChange, historySaved, onRepeat }: Props) {
  const [after, setAfter] = useState<number | undefined>(undefined);
  const completed = summary.state === "completed";
  const msg = assessmentMessage({ before, after } satisfies EmotionalAssessment);

  return (
    <section className="flex w-full max-w-[32rem] flex-col items-center gap-6 text-center" aria-labelledby="summary-title" data-testid="session-summary">
      <div className="flex flex-col items-center gap-3">
        <h2 id="summary-title" className="type-page">
          {RETURN_TO_NATURAL}
        </h2>
        <p className="type-secondary">
          {completed ? "Sessão concluída" : "Sessão encerrada — tudo bem encerrar quando quiser"} ·{" "}
          <span className="tabular" data-testid="summary-time">
            {formatElapsed(summary.effectiveSec * 1000)}
          </span>
        </p>
      </div>

      {assessmentEnabled ? (
        <div className="panel flex w-full flex-col gap-3 text-left">
          <EmotionAssessment
            name="after"
            legend="Como você está agora? (opcional)"
            hint="Pode pular. Esta resposta não avalia você nem a prática."
            value={after}
            onChange={(v) => {
              setAfter(v);
              onAfterChange(v);
            }}
          />
          {msg ? (
            <p className="type-body" role="status" data-testid="assessment-message">
              {msg}
            </p>
          ) : null}
        </div>
      ) : null}

      {historySaved ? <p className="type-meta">Registrado no histórico deste dispositivo. Você pode apagá-lo nas configurações.</p> : null}

      <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
        <button type="button" className="btn btn-primary btn-lg" onClick={onRepeat} data-testid="repeat-button">
          <RotateCcw size={18} aria-hidden="true" />
          Repetir
        </button>
        <Link href={categoryHref} prefetch={false} className="btn btn-secondary btn-lg" data-testid="back-to-category">
          Ver outros exercícios
        </Link>
      </div>
    </section>
  );
}

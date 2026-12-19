"use client";

import Link from "next/link";
import { useState } from "react";
import { RotateCcw } from "lucide-react";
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

/** Resumo neutro: sem pontuação, sem cobrança por melhora, sem linguagem clínica. */
export function SessionSummary({ summary, categoryHref, assessmentEnabled, before, onAfterChange, historySaved, onRepeat }: Props) {
  const [after, setAfter] = useState<number | undefined>(undefined);
  const completed = summary.state === "completed";
  const msg = assessmentMessage({ before, after } satisfies EmotionalAssessment);

  return (
    <section className="panel flex w-full max-w-[36rem] flex-col gap-5 text-left" aria-labelledby="summary-title" data-testid="session-summary">
      <div className="flex flex-col gap-2">
        <h2 id="summary-title" className="type-page">
          {completed ? "Sessão concluída" : "Sessão encerrada"}
        </h2>
        <p className="type-body">
          {completed
            ? "Retorne ao seu ritmo natural e retome suas atividades quando se sentir preparado."
            : "Tudo bem encerrar quando quiser. Retorne ao seu ritmo natural."}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3">
        <div className="inset">
          <dt className="type-meta">Tempo de prática</dt>
          <dd className="type-component tabular mt-1" data-testid="summary-time">
            {formatElapsed(summary.effectiveSec * 1000)}
          </dd>
        </div>
        {summary.completedCycles !== undefined ? (
          <div className="inset">
            <dt className="type-meta">{summary.sequences !== undefined ? "Sequências" : "Ciclos"}</dt>
            <dd className="type-component tabular mt-1" data-testid="summary-cycles">
              {summary.completedCycles}
            </dd>
          </div>
        ) : null}
      </dl>

      {assessmentEnabled ? (
        <div className="flex flex-col gap-3">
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

      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="button" className="btn btn-primary" onClick={onRepeat} data-testid="repeat-button">
          <RotateCcw size={18} aria-hidden="true" />
          Repetir
        </button>
        <Link href={categoryHref} prefetch={false} className="btn btn-secondary" data-testid="back-to-category">
          Ver outros exercícios
        </Link>
        <Link href="/" prefetch={false} className="btn btn-ghost">
          Início
        </Link>
      </div>
    </section>
  );
}

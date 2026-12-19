"use client";

import { useId } from "react";
import { ShieldAlert } from "lucide-react";
import { EvidencePanel } from "@/components/exercises/EvidencePanel";
import { allowedPacings, allowedRhythms, resolveContent, type SessionBundle } from "@/engines/config";
import { GENERAL_SAFETY_NOTES } from "@/data/labels";
import { FEAR_CATEGORY_ID } from "@/data/emotions";
import type { PacingType, SessionConfiguration } from "@/types";
import { EmotionAssessment } from "./EmotionAssessment";

interface Props {
  bundle: SessionBundle;
  config: SessionConfiguration;
  onChange: (patch: Partial<SessionConfiguration>) => void;
  assessmentEnabled: boolean;
  before?: number;
  onBeforeChange: (v: number | undefined) => void;
}

const PACING_LABEL: Record<PacingType, string> = {
  timed: "Ritmo guiado",
  natural: "No meu ritmo natural",
  manual: "No meu ritmo (manual)",
};

/**
 * Informações e ajustes — conteúdo SECUNDÁRIO da tela de exercício: preparação, avisos de segurança,
 * opções da técnica e evidências. Nada aqui é obrigatório para praticar.
 */
export function SessionDetails({ bundle, config, onChange, assessmentEnabled, before, onBeforeChange }: Props) {
  const { protocol, category } = bundle;
  const content = resolveContent(protocol, config.variant);
  const rhythms = allowedRhythms(bundle);
  const pacings = allowedPacings(bundle);
  const needsConsent = Boolean(protocol.safety.requiresExplicitRetentionConsent) && category.id !== FEAR_CATEGORY_ID;
  const helpId = useId();

  return (
    <div className="flex flex-col gap-6 text-left" data-testid="session-details">
      <section className="panel flex flex-col gap-4" aria-labelledby="prep-title">
        <h2 id="prep-title" className="type-component">
          Antes de começar
        </h2>
        <ul className="flex flex-col gap-2">
          {content.preparation.map((t) => (
            <li key={t} className="type-body">
              {t}
            </li>
          ))}
          {protocol.comfortNote ? <li className="type-body">{protocol.comfortNote}</li> : null}
        </ul>
        <div className="inset flex items-start gap-3" data-testid="safety-notes">
          <ShieldAlert size={20} className="mt-0.5 flex-none" aria-hidden="true" />
          <ul className="flex flex-col gap-2">
            {[...GENERAL_SAFETY_NOTES, ...content.safetyNotes].map((t) => (
              <li key={t} className="type-secondary">
                {t}
              </li>
            ))}
          </ul>
        </div>
        {category.note ? <p className="type-secondary">{category.note}</p> : null}
      </section>

      {(rhythms.length > 1 || pacings.length > 1 || protocol.countingModes || needsConsent) && (
        <section className="panel flex flex-col gap-6" aria-labelledby="options-title">
          <h2 id="options-title" className="type-component">
            Ajustes
          </h2>

          {pacings.length > 1 ? (
            <fieldset className="flex flex-col gap-2">
              <legend className="type-body mb-1 font-medium">Ritmo</legend>
              <div className="flex flex-wrap gap-2">
                {pacings.map((p) => (
                  <label key={p} className="chip">
                    <input type="radio" name="pacing" checked={config.pacing === p} onChange={() => onChange({ pacing: p })} />
                    <span>{PACING_LABEL[p]}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}

          {rhythms.length > 1 && config.pacing === "timed" ? (
            <fieldset className="flex flex-col gap-2">
              <legend className="type-body mb-1 font-medium">Cadência</legend>
              <div className="flex flex-col gap-2">
                {rhythms.map((r) => (
                  <label key={r.id} className="radio-card">
                    <input type="radio" name="rhythm" checked={config.rhythmId === r.id} onChange={() => onChange({ rhythmId: r.id })} />
                    <span className="flex flex-col gap-1">
                      <span className="type-body font-medium">{r.label}</span>
                      {r.description ? <span className="type-secondary">{r.description}</span> : null}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}

          {rhythms.length === 1 && config.pacing === "timed" ? (
            <p className="type-body" data-testid="single-rhythm">
              <span className="font-medium">Cadência:</span> {rhythms[0]!.label}
            </p>
          ) : null}

          {protocol.countingModes ? (
            <fieldset className="flex flex-col gap-2">
              <legend className="type-body mb-1 font-medium">Como contar</legend>
              <div className="flex flex-col gap-2">
                <label className="radio-card">
                  <input type="radio" name="counting" checked={config.countingMode === "interactive"} onChange={() => onChange({ countingMode: "interactive" })} />
                  <span className="flex flex-col gap-1">
                    <span className="type-body font-medium">Registrar cada respiração</span>
                    <span className="type-secondary">Você toca em um botão a cada respiração concluída.</span>
                  </span>
                </label>
                <label className="radio-card">
                  <input type="radio" name="counting" checked={config.countingMode === "mental"} onChange={() => onChange({ countingMode: "mental" })} />
                  <span className="flex flex-col gap-1">
                    <span className="type-body font-medium">Contar mentalmente</span>
                    <span className="type-secondary">Sem toques; o tempo corre normalmente.</span>
                  </span>
                </label>
              </div>
            </fieldset>
          ) : null}

          {needsConsent ? (
            <fieldset className="flex flex-col gap-2" aria-describedby={helpId} data-testid="holds-consent">
              <legend className="type-body mb-1 font-medium">Pausas na respiração</legend>
              <p id={helpId} className="type-secondary mb-1">
                Por padrão este exercício começa SEM pausas. Se quiser, você pode incluir breves pausas com os pulmões cheios ou vazios — escolha com consciência; é possível removê-las a qualquer momento.
              </p>
              <div className="flex flex-col gap-2">
                <label className="radio-card">
                  <input type="radio" name="holds" checked={config.holds === true} onChange={() => onChange({ holds: true })} data-testid="holds-yes" />
                  <span className="flex flex-col gap-1">
                    <span className="type-body font-medium">Incluir pausas</span>
                    <span className="type-secondary">Padrão completo da respiração em caixa.</span>
                  </span>
                </label>
                <label className="radio-card">
                  <input type="radio" name="holds" checked={config.holds !== true} onChange={() => onChange({ holds: false })} data-testid="holds-no" />
                  <span className="flex flex-col gap-1">
                    <span className="type-body font-medium">Sem pausas (padrão)</span>
                    <span className="type-secondary">Respiração regular e simétrica, sem retenções.</span>
                  </span>
                </label>
              </div>
            </fieldset>
          ) : null}
        </section>
      )}

      {assessmentEnabled ? (
        <section className="panel">
          <EmotionAssessment
            name="before"
            legend="Como você está agora? (opcional)"
            hint="Pode pular. Serve apenas para você comparar, se quiser."
            value={before}
            onChange={onBeforeChange}
          />
        </section>
      ) : null}

      <EvidencePanel protocol={protocol} />
    </div>
  );
}

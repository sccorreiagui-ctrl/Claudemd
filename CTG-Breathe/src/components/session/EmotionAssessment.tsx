"use client";

import { useId } from "react";
import { SCALE } from "@/utils/assessment";

interface Props {
  legend: string;
  hint: string;
  value?: number;
  onChange: (value: number | undefined) => void;
  name: string;
}

/** Escala opcional 0–10 (0 = nenhum desconforto). Sempre pulável; nunca usada para pontuar. */
export function EmotionAssessment({ legend, hint, value, onChange, name }: Props) {
  const hintId = useId();
  return (
    <fieldset className="flex flex-col gap-3" aria-describedby={hintId} data-testid={`assessment-${name}`}>
      <legend className="type-component">{legend}</legend>
      <p id={hintId} className="type-secondary">
        {hint}
      </p>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={legend}>
        {SCALE.map((n) => (
          <label key={n} className="chip tabular">
            <input type="radio" name={name} value={n} checked={value === n} onChange={() => onChange(n)} />
            <span>{n}</span>
          </label>
        ))}
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="type-meta">0 = nenhum desconforto · 10 = desconforto muito intenso</p>
        {value !== undefined ? (
          <button type="button" className="btn btn-ghost min-h-11 px-3" onClick={() => onChange(undefined)}>
            Limpar
          </button>
        ) : null}
      </div>
    </fieldset>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { Trash2, X } from "lucide-react";
import { emotions } from "@/data/emotions";
import { getSession } from "@/data/sessions";
import { resetPreferences, updatePreferences, useHistory, usePreferences } from "@/hooks/usePreferences";
import type { UserPreferences } from "@/types";
import { assessmentMessage } from "@/utils/assessment";
import { historyStore } from "@/utils/history";
import { formatElapsed } from "@/utils/format";
import { useSettings } from "./SettingsContext";

const THEMES: { value: UserPreferences["theme"]; label: string }[] = [
  { value: "light", label: "Claro" },
  { value: "dark", label: "Escuro" },
  { value: "system", label: "Automático" },
];
const MOTION: { value: "system" | "reduced" | "full"; label: string }[] = [
  { value: "system", label: "Seguir o sistema" },
  { value: "reduced", label: "Reduzir" },
  { value: "full", label: "Completo" },
];
const DURATIONS: { value: UserPreferences["preferredDuration"]; label: string }[] = [
  { value: null, label: "Padrão de cada exercício" },
  { value: 3, label: "3 min" },
  { value: 5, label: "5 min" },
  { value: 10, label: "10 min" },
];

function Segmented<T extends string | number | null>({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="type-body mb-1 font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={String(o.value)} className="chip">
            <input type="radio" name={name} checked={value === o.value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
  testId,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  testId: string;
}) {
  return (
    <label className="switch-row">
      <span className="flex flex-col gap-1">
        <span className="type-body font-medium">{label}</span>
        <span className="type-secondary">{description}</span>
      </span>
      <input type="checkbox" role="switch" className="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} data-testid={testId} />
    </label>
  );
}

/**
 * Configurações: sobreposição nativa (<dialog>) — folha inferior no celular, modal centralizado
 * no desktop. Foco preso, ESC fecha e o foco retorna ao elemento que abriu.
 * Só exibe o que está implementado: não há áudio, voz nem vibração.
 */
export function SettingsPanel() {
  const { isOpen, close } = useSettings();
  const ref = useRef<HTMLDialogElement>(null);
  const prefs = usePreferences();
  const history = useHistory();
  const [confirm, setConfirm] = useState<null | "history" | "all">(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (isOpen && !d.open) d.showModal();
    if (!isOpen && d.open) d.close();
  }, [isOpen]);

  const dismiss = () => {
    setConfirm(null);
    close();
  };

  const motionValue: "system" | "reduced" | "full" = prefs.reducedMotion === null ? "system" : prefs.reducedMotion ? "reduced" : "full";

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="settings-title"
      onClose={dismiss}
      onClick={(e) => {
        if (e.target === ref.current) dismiss();
      }}
      data-testid="settings-dialog"
    >
      <div className="sheet-grabber" aria-hidden="true" />
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3">
        <h2 id="settings-title" className="type-component">
          Configurações
        </h2>
        <button type="button" className="btn btn-ghost btn-icon" onClick={dismiss} aria-label="Fechar configurações" data-testid="settings-close">
          <X size={22} aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-col gap-6 overflow-y-auto px-5 py-5">
        <Segmented legend="Aparência" name="theme" options={THEMES} value={prefs.theme} onChange={(theme) => updatePreferences({ theme })} />
        <Segmented
          legend="Movimento"
          name="motion"
          options={MOTION}
          value={motionValue}
          onChange={(v) => updatePreferences({ reducedMotion: v === "system" ? null : v === "reduced" })}
        />
        <Segmented
          legend="Duração preferida"
          name="duration"
          options={DURATIONS}
          value={prefs.preferredDuration}
          onChange={(preferredDuration) => updatePreferences({ preferredDuration })}
        />
        <p className="type-meta -mt-3">Vale apenas onde o exercício permite essa duração.</p>

        <div className="flex flex-col divide-y divide-border border-y border-border">
          <Toggle
            testId="toggle-assessment"
            label="Autoavaliação opcional"
            description="Pergunta, antes e depois, como você se sente (0 a 10). Desativada por padrão."
            checked={prefs.assessmentEnabled}
            onChange={(assessmentEnabled) => updatePreferences({ assessmentEnabled })}
          />
          <Toggle
            testId="toggle-history"
            label="Histórico neste dispositivo"
            description="Guarda um registro simples das sessões apenas neste navegador. Desativado por padrão. Nada é enviado a servidores."
            checked={prefs.historyEnabled}
            onChange={(historyEnabled) => updatePreferences({ historyEnabled })}
          />
        </div>

        <section aria-labelledby="history-title" className="flex flex-col gap-3">
          <h3 id="history-title" className="type-body font-medium">
            Histórico local
          </h3>
          {history.length === 0 ? (
            <p className="type-secondary" data-testid="history-empty">
              Nenhum registro neste dispositivo.
            </p>
          ) : (
            <ul className="flex max-h-56 flex-col gap-2 overflow-y-auto" data-testid="history-list">
              {history.map((h) => {
                const s = getSession(h.sessionId);
                const cat = emotions.find((e) => e.id === h.categoryId);
                const msg = h.assessment ? assessmentMessage(h.assessment) : null;
                return (
                  <li key={h.id} className="inset">
                    <p className="type-body font-medium">{s?.name ?? h.sessionId}</p>
                    <p className="type-meta">
                      {cat?.short ?? ""} · {new Date(h.date).toLocaleDateString("pt-BR")} · {formatElapsed(h.effectiveSec * 1000)} ·{" "}
                      {h.state === "completed" ? "concluída" : "encerrada"}
                    </p>
                    {msg ? <p className="type-secondary mt-1">{msg}</p> : null}
                  </li>
                );
              })}
            </ul>
          )}

          {confirm === "history" ? (
            <div className="inset flex flex-col gap-3" role="alert">
              <p className="type-body">Apagar todo o histórico deste dispositivo? Esta ação não pode ser desfeita.</p>
              <div className="flex gap-3">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    historyStore.clear();
                    setConfirm(null);
                  }}
                  data-testid="confirm-delete-history"
                >
                  Apagar histórico
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setConfirm(null)}>
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <button type="button" className="btn btn-secondary self-start" disabled={history.length === 0} onClick={() => setConfirm("history")} data-testid="delete-history">
              <Trash2 size={18} aria-hidden="true" />
              Apagar histórico
            </button>
          )}
        </section>

        <section aria-labelledby="reset-title" className="flex flex-col gap-3 border-t border-border pt-5">
          <h3 id="reset-title" className="type-body font-medium">
            Restaurar padrões
          </h3>
          <p className="type-secondary">Volta a aparência (automática), movimento e preferências ao padrão e apaga o histórico local.</p>
          {confirm === "all" ? (
            <div className="inset flex flex-col gap-3" role="alert">
              <p className="type-body">Restaurar tudo e apagar os dados locais do CTG Breathe neste navegador?</p>
              <div className="flex gap-3">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    historyStore.clear();
                    resetPreferences();
                    setConfirm(null);
                  }}
                  data-testid="confirm-reset-all"
                >
                  Restaurar e apagar
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setConfirm(null)}>
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <button type="button" className="btn btn-secondary self-start" onClick={() => setConfirm("all")} data-testid="reset-all">
              Restaurar padrões
            </button>
          )}
        </section>

        <p className="type-meta">
          Os dados ficam somente neste navegador (LocalStorage). Se o armazenamento estiver bloqueado, as preferências valem apenas até fechar a página.
        </p>
      </div>
    </dialog>
  );
}

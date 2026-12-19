/**
 * Durações breves de acesso imediato (segundos). Valem para TODOS os exercícios.
 *
 * São adaptações para uso cotidiano — não equivalentes às sessões longas de cada protocolo.
 * A cadência respiratória nunca é alterada para "caber" no tempo: a sessão simplesmente termina
 * no instante escolhido (um ciclo incompleto não é contabilizado).
 */
export const QUICK_DURATIONS_SEC = [30, 60] as const;

export type QuickDurationSec = (typeof QUICK_DURATIONS_SEC)[number];

export const isQuickDuration = (sec: number): sec is QuickDurationSec => (QUICK_DURATIONS_SEC as readonly number[]).includes(sec);

export const QUICK_DURATION_LABEL: Record<QuickDurationSec, string> = {
  30: "30 segundos",
  60: "1 minuto",
};

import type { PhaseType } from "@/types";

/** Rótulos textuais de cada fase. Nunca dependemos só de animação ou cor. */
export const phaseLabels: Record<PhaseType, string> = {
  inhale: "Inspire",
  "supplementary-inhale": "Complete a inspiração",
  exhale: "Expire",
  "hold-in": "Pause",
  "hold-out": "Pause",
  natural: "Respire naturalmente",
  instruction: "Siga a orientação",
};

/** Aviso geral exibido antes de qualquer prática. */
export const GENERAL_SAFETY_NOTES: string[] = [
  "Não pratique enquanto dirige, opera máquinas, está na água ou realiza atividades que exigem atenção integral.",
  "É uma prática de bem-estar. Não é tratamento, diagnóstico nem substitui acompanhamento profissional.",
];

export const EMERGENCY = {
  samu: "192",
  cvv: "188",
} as const;

import type { PhaseType } from "@/types";

/** Rótulos textuais de cada fase. Nunca dependemos só de animação ou cor. */
export const phaseLabels: Record<PhaseType, string> = {
  inhale: "Inspire",
  "supplementary-inhale": "Complete a inspiração",
  exhale: "Expire",
  "hold-in": "Segure",
  "hold-out": "Pause",
  natural: "Respire no seu ritmo",
  instruction: "Siga a orientação",
};

/** Mensagem única de encerramento (fim da sessão ou interrupção). */
export const RETURN_TO_NATURAL = "Retorne à sua respiração natural.";

/** Aviso geral exibido antes de qualquer prática. */
export const GENERAL_SAFETY_NOTES: string[] = [
  "Não pratique enquanto dirige, opera máquinas, está na água ou realiza atividades que exigem atenção integral.",
  "É uma prática de bem-estar. Não é tratamento, diagnóstico nem substitui acompanhamento profissional.",
];

export const EMERGENCY = {
  samu: "192",
  cvv: "188",
} as const;

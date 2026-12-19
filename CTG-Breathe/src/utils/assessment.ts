import type { EmotionalAssessment } from "@/types";

export const SCALE = Array.from({ length: 11 }, (_, i) => i);

export const isValidRating = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= 10;

/** Diferença (depois − antes), somente quando AMBOS os valores foram informados. */
export function assessmentDelta(a: EmotionalAssessment): number | null {
  return isValidRating(a.before) && isValidRating(a.after) ? a.after - a.before : null;
}

/** Mensagem neutra e não diagnóstica. Nunca cobra melhora. */
export function assessmentMessage(a: EmotionalAssessment): string | null {
  const d = assessmentDelta(a);
  if (d === null) return null;
  if (d < 0) return "O desconforto relatado diminuiu.";
  if (d === 0) return "O desconforto relatado permaneceu igual.";
  return "O desconforto relatado aumentou. Não é necessário insistir no exercício.";
}

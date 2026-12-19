import type { SessionCompletionCondition } from "@/types";

const pad = (n: number) => String(n).padStart(2, "0");

/** mm:ss (ou h:mm:ss). Nunca negativo. */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/** Tempo decorrido (arredonda para baixo; evita mostrar tempo que ainda não passou). */
export function formatElapsed(ms: number): string {
  return formatClock(Math.floor(Math.max(0, ms) / 1000) * 1000);
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Leitura acessível: "3 minutos e 20 segundos". */
export function spokenTime(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  if (m > 0 && s > 0) return `${plural(m, "minuto", "minutos")} e ${plural(s, "segundo", "segundos")}`;
  if (m > 0) return plural(m, "minuto", "minutos");
  return plural(s, "segundo", "segundos");
}

export function formatCompletion(c: SessionCompletionCondition): string {
  if (c.kind === "cycles") return c.cycles === 1 ? "1 ciclo" : `1–${c.cycles} ciclos`;
  return c.durationSec < 60 || c.durationSec % 60 !== 0 ? `${c.durationSec} s` : `${c.durationSec / 60} min`;
}

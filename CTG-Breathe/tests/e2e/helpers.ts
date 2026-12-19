import { expect, type Page } from "@playwright/test";
import { QUICK_DURATIONS_SEC } from "../../src/data/durations";
import { sessions } from "../../src/data/sessions";

export const STORAGE_PREFS = "ctg-breathe:preferences";
export const STORAGE_HISTORY = "ctg-breathe:history";

export interface Catalog {
  categories: { id: string; name: string }[];
  sessions: { id: string; categoryId: string }[];
}

/** Controla o tempo da página (rAF, performance.now, timers) para testar sessões longas em segundos. */
export async function installClock(page: Page): Promise<void> {
  await page.clock.install({ time: new Date("2030-01-01T08:00:00") });
}

/** Congela o relógio ANTES de iniciar qualquer sessão (um salto com sessão ativa seria "suspensão" legítima). */
export async function freezeClock(page: Page): Promise<void> {
  await page.clock.pauseAt(new Date("2030-01-01T08:05:00"));
}

export async function openSession(page: Page, id: string): Promise<void> {
  await page.goto(`/sessao/${id}/`);
  await expect(page.getByTestId("session-title")).toBeVisible();
}

/** Abre "Informações e ajustes" (conteúdo secundário da tela de exercício). */
export async function openDetails(page: Page): Promise<void> {
  const toggle = page.getByTestId("info-toggle");
  if ((await toggle.getAttribute("aria-expanded")) !== "true") await toggle.click();
  await expect(page.getByTestId("session-details")).toBeVisible();
}

/** Duração a iniciar: 30 s / 1 min (botões principais), minutos ou ciclos ("Mais durações"). */
export type Duration = { sec: 30 | 60 } | { min: number } | { cycles: number };

/** Duração padrão do catálogo para a sessão aberta (igual à que a tela tinha antes dos botões rápidos). */
function catalogDuration(page: Page): Duration {
  const id = new URL(page.url()).pathname.split("/").filter(Boolean).at(-1)!;
  const s = sessions.find((x) => x.id === id);
  if (!s) throw new Error(`Sessão desconhecida na URL: ${page.url()}`);
  if (s.completion.kind === "cycles") return { cycles: s.completion.cycles };
  const sec = s.completion.durationSec;
  return (QUICK_DURATIONS_SEC as readonly number[]).includes(sec) ? { sec: sec as 30 | 60 } : { min: sec / 60 };
}

/** Toca no botão da duração escolhida (inicia imediatamente). */
export async function pressDuration(page: Page, d: Duration, tap = false): Promise<void> {
  const press = (id: string) => (tap ? page.getByTestId(id).tap() : page.getByTestId(id).click());
  if ("sec" in d) return press(`start-${d.sec}`);
  await press("more-durations");
  await press("min" in d ? `start-min-${d.min}` : `start-cycles-${d.cycles}`);
}

/**
 * Inicia a sessão aberta. Sem `duration`, usa a duração padrão do catálogo (como o usuário faria em
 * "Mais durações"). Retenções (BR-04) e contagem interativa (BR-08) exigem escolha explícita em "Informações e ajustes".
 */
export async function startNow(page: Page, opts: { holds?: boolean; counting?: "interactive"; duration?: Duration } = {}): Promise<void> {
  if (opts.holds) {
    await openDetails(page);
    await page.getByTestId("holds-yes").check({ force: true });
  }
  if (opts.counting === "interactive") {
    await openDetails(page);
    await page.getByRole("radio", { name: /Registrar cada respiração/ }).check({ force: true });
  }
  await pressDuration(page, opts.duration ?? catalogDuration(page));
  await expect(page.getByTestId("run-shell")).toBeVisible();
  await expect(page.getByTestId("run-shell")).toHaveAttribute("data-state", "running");
}

export const timerText = (page: Page) => page.getByRole("timer").innerText();

export async function runState(page: Page): Promise<string | null> {
  return page.getByTestId("run-shell").getAttribute("data-state");
}

export function collectConsoleProblems(page: Page): string[] {
  const problems: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") problems.push(`${m.type()}: ${m.text()}`);
  });
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  return problems;
}

/** Grava, antes de qualquer script da página, um valor bruto no LocalStorage. */
export async function seedStorage(page: Page, entries: Record<string, string>): Promise<void> {
  await page.addInitScript((e: Record<string, string>) => {
    for (const [k, v] of Object.entries(e)) localStorage.setItem(k, v);
  }, entries);
}

/** Grava preferências versionadas válidas. */
export async function seedPrefs(page: Page, prefs: Record<string, unknown>): Promise<void> {
  await seedStorage(page, { [STORAGE_PREFS]: JSON.stringify({ v: 1, d: prefs }) });
}

const toSeconds = (t: string): number => t.split(":").map(Number).reduce((acc, n) => acc * 60 + n, 0);

/** O cronômetro mostra o último instante de 1 s do controlador: aceitamos ±1 s ao comparar. */
export async function expectTimerNear(page: Page, expected: string, toleranceSec = 1): Promise<void> {
  const actual = toSeconds(await timerText(page));
  expect(Math.abs(actual - toSeconds(expected)), `cronômetro ${await timerText(page)} vs ${expected}`).toBeLessThanOrEqual(toleranceSec);
}

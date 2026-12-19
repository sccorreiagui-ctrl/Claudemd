import { expect, type Page } from "@playwright/test";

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

/** Escolhe "sem pausas" quando o protocolo exige consentimento explícito. */
export async function chooseNoHolds(page: Page): Promise<void> {
  const no = page.getByTestId("holds-no");
  if (await no.count()) await no.check({ force: true });
}

export async function startNow(page: Page, opts: { holds?: boolean } = {}): Promise<void> {
  if (await page.getByTestId("holds-yes").count()) {
    await page.getByTestId(opts.holds ? "holds-yes" : "holds-no").check({ force: true });
  }
  await page.getByTestId("start-button").click();
  await expect(page.getByTestId("run-shell")).toBeVisible();
  const skip = page.getByTestId("skip-transition");
  if (await skip.count()) await skip.click();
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

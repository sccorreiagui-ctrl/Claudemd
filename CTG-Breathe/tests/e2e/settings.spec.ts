import { expect, test } from "@playwright/test";
import { freezeClock, installClock, openDetails, openSession, seedPrefs, seedStorage, startNow, STORAGE_HISTORY, STORAGE_PREFS } from "./helpers";

async function finishQuickSession(page: import("@playwright/test").Page, id = "ansiedade-desacelerar") {
  await installClock(page);
  await openSession(page, id);
  await freezeClock(page);
  await startNow(page);
  await page.clock.runFor(4000);
  await page.getByTestId("end-button").click();
  await expect(page.getByTestId("session-summary")).toBeVisible();
}

test.describe("configurações e privacidade", () => {
  test("padrão: tema automático (segue o dispositivo), nada gravado no armazenamento local", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.emulateMedia({ colorScheme: "light" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    expect(await page.evaluate((k) => localStorage.getItem(k), STORAGE_PREFS)).toBeNull();
    expect(await page.evaluate((k) => localStorage.getItem(k), STORAGE_HISTORY)).toBeNull();
  });

  test("painel abre, ESC fecha e o foco retorna ao botão de configurações", async ({ page }) => {
    await page.goto("/");
    const btn = page.getByRole("button", { name: "Configurações" });
    await btn.click();
    await expect(page.getByTestId("settings-dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("settings-dialog")).toBeHidden();
    await expect(btn).toBeFocused();
  });

  test("não exibe controles de áudio, voz ou vibração (não implementados)", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Configurações" }).click();
    const dlg = page.getByTestId("settings-dialog");
    await expect(dlg).not.toContainText(/\b(som|voz|vibra\w*)\b|áudio/i);
  });

  test("tema escolhido manualmente (Escuro) aplica e persiste após recarregar", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Configurações" }).click();
    await page.getByRole("radio", { name: "Escuro" }).check({ force: true });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });

  test("movimento reduzido: preferência explícita aplica data-motion", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Configurações" }).click();
    await page.getByRole("radio", { name: "Reduzir" }).check({ force: true });
    await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
  });

  test("histórico desativado: sessão concluída não grava nada", async ({ page }) => {
    await finishQuickSession(page);
    expect(await page.evaluate((k) => localStorage.getItem(k), STORAGE_HISTORY)).toBeNull();
  });

  test("histórico ativado: grava localmente, lista e permite apagar", async ({ page }) => {
    await seedPrefs(page, { theme: "dark", historyEnabled: true });
    await finishQuickSession(page);
    await expect(page.getByText("Registrado no histórico deste dispositivo")).toBeVisible();
    const raw = await page.evaluate((k) => localStorage.getItem(k), STORAGE_HISTORY);
    expect(raw).not.toBeNull();
    const parsed = JSON.parse(raw!);
    expect(parsed.v).toBe(1);
    expect(parsed.d).toHaveLength(1);
    expect(parsed.d[0].sessionId).toBe("ansiedade-desacelerar");

    await page.goto("/");
    await page.getByRole("button", { name: "Configurações" }).click();
    await expect(page.getByTestId("history-list")).toContainText("Desacelerar");
    await page.getByTestId("delete-history").click();
    await page.getByTestId("confirm-delete-history").click();
    await expect(page.getByTestId("history-empty")).toBeVisible();
    expect(await page.evaluate((k) => localStorage.getItem(k), STORAGE_HISTORY)).toBeNull();
  });

  test("autoavaliação é opcional: desativada por padrão e pulável quando ativada", async ({ page }) => {
    await page.goto("/sessao/ansiedade-desacelerar/");
    await expect(page.getByTestId("assessment-before")).toHaveCount(0);
    await seedPrefs(page, { assessmentEnabled: true });
    await installClock(page);
    await openSession(page, "ansiedade-desacelerar");
    // Autoavaliação nunca bloqueia nem aparece na frente da prática: fica em "Informações e ajustes".
    await expect(page.getByTestId("assessment-before")).toHaveCount(0);
    await openDetails(page);
    await expect(page.getByTestId("assessment-before")).toBeVisible();
    await freezeClock(page);
    // pode iniciar sem responder
    await startNow(page);
    await page.clock.runFor(3000);
    await page.getByTestId("end-button").click();
    await expect(page.getByTestId("assessment-after")).toBeVisible();
    await expect(page.getByTestId("assessment-message")).toHaveCount(0);
  });

  test("autoavaliação antes/depois produz mensagem neutra", async ({ page }) => {
    await seedPrefs(page, { assessmentEnabled: true });
    await installClock(page);
    await openSession(page, "ansiedade-desacelerar");
    await openDetails(page);
    await page.getByTestId("assessment-before").getByText("7", { exact: true }).click();
    await freezeClock(page);
    await startNow(page);
    await page.clock.runFor(3000);
    await page.getByTestId("end-button").click();
    await page.getByTestId("assessment-after").getByText("3", { exact: true }).click();
    await expect(page.getByTestId("assessment-message")).toHaveText("O desconforto relatado diminuiu.");
  });

  test("restaurar padrões apaga preferências e histórico", async ({ page }) => {
    await seedPrefs(page, { theme: "light", historyEnabled: true });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.getByRole("button", { name: "Configurações" }).click();
    await page.emulateMedia({ colorScheme: "dark" });
    await page.getByTestId("reset-all").click();
    await page.getByTestId("confirm-reset-all").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark"); // volta ao automático = dispositivo (escuro)
    expect(await page.evaluate((k) => localStorage.getItem(k), STORAGE_PREFS)).toBeNull();
  });

  test("dados corrompidos no LocalStorage não quebram o app (voltam ao padrão)", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await seedStorage(page, { [STORAGE_PREFS]: "{isto não é json", [STORAGE_HISTORY]: JSON.stringify({ v: 99, d: "x" }) });
    await page.goto("/");
    await expect(page.locator('[data-testid^="emotion-"]')).toHaveCount(8);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });

  test("LocalStorage bloqueado: o app continua funcionando", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("blocked", "SecurityError");
        },
      });
    });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await expect(page.locator('[data-testid^="emotion-"]')).toHaveCount(8);
    await page.getByRole("button", { name: "Configurações" }).click();
    await page.getByRole("radio", { name: "Escuro" }).check({ force: true });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(errors).toEqual([]);
  });
});

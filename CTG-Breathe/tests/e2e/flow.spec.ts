import { expect, test } from "@playwright/test";
import { expectTimerNear, freezeClock, installClock, openSession, runState, startNow } from "./helpers";

test.describe("fluxo principal", () => {
  test("três interações: categoria → exercício → começar", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("emotion-ansiedade").click(); // 1
    await page.getByTestId("session-ansiedade-desacelerar").click(); // 2
    await page.getByTestId("start-button").click(); // 3
    await expect(page.getByTestId("run-shell")).toBeVisible();
    // Configuração padrão já é segura e pronta para uso: nenhuma escolha extra foi exigida.
    await expect(page.getByTestId("phase-label")).toBeVisible();
  });

  test("a execução abre no topo da página mesmo em tela baixa (esfera não fica cortada)", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 560 });
    await installClock(page);
    await openSession(page, "ansiedade-desacelerar");
    await freezeClock(page);
    await page.getByTestId("start-button").scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(100); // pré-condição: página rolada
    await page.getByTestId("start-button").click();
    await expect(page.getByTestId("run-shell")).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.getByTestId("breathing-orb")).toBeInViewport();
  });

  test("sessão curta completa até o resumo, com tempo efetivo coerente", async ({ page }) => {
    await installClock(page);
    await openSession(page, "ansiedade-voltar-ao-presente"); // 3 min
    await freezeClock(page);
    await startNow(page);
    await page.clock.runFor(60_000);
    await expectTimerNear(page, "02:00");
    await page.clock.runFor(120_000);
    // encerramento de 5 s antes de concluir
    await expect.poll(() => runState(page)).toBe("closing");
    await page.clock.runFor(5_500);
    await expect(page.getByTestId("session-summary")).toBeVisible();
    await expect(page.getByTestId("summary-time")).toHaveText("03:00");
  });

  test("pausa não conta tempo e retomada continua de onde parou", async ({ page }) => {
    await installClock(page);
    await openSession(page, "ansiedade-desacelerar");
    await freezeClock(page);
    await startNow(page);
    await page.clock.runFor(10_000);
    await expectTimerNear(page, "04:50");
    await page.getByTestId("pause-button").click();
    await expect.poll(() => runState(page)).toBe("paused");
    await page.clock.runFor(30_000);
    await expectTimerNear(page, "04:50"); // 30 s de pausa NÃO contaram
    await page.getByTestId("resume-button").click();
    await page.clock.runFor(5_000);
    await expectTimerNear(page, "04:45");
  });

  test("encerrar é imediato e sem confirmação", async ({ page }) => {
    await installClock(page);
    await openSession(page, "ansiedade-desacelerar");
    await freezeClock(page);
    await startNow(page);
    await page.clock.runFor(2000);
    await page.getByTestId("end-button").click();
    await expect(page.getByTestId("session-summary")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Sessão encerrada" })).toBeVisible();
  });

  test("trocar de rota no meio da sessão não deixa o relógio rodando (sem erros)", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await installClock(page);
    await openSession(page, "ansiedade-desacelerar");
    await freezeClock(page);
    await startNow(page);
    await page.clock.runFor(2000);
    await page.goto("/");
    await page.clock.runFor(5000);
    expect(errors).toEqual([]);
  });

  test("tab em segundo plano pausa a sessão", async ({ page }) => {
    await installClock(page);
    await openSession(page, "ansiedade-desacelerar");
    await freezeClock(page);
    await startNow(page);
    await page.clock.runFor(3000);
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect.poll(() => runState(page)).toBe("paused");
    await expect(page.getByTestId("resume-button")).toBeVisible(); // retomada é voluntária
  });

  test("lacuna anormal de tempo (tela bloqueada) suspende e não conta o intervalo", async ({ page }) => {
    await installClock(page);
    await openSession(page, "ansiedade-desacelerar");
    await freezeClock(page);
    await startNow(page);
    await page.clock.runFor(3000);
    await page.clock.fastForward(60_000); // salto único, como uma aba congelada
    await page.clock.runFor(200);
    await expect.poll(() => runState(page)).toBe("paused");
    await expectTimerNear(page, "04:57", 2); // o salto de 60 s não foi contado
  });
});

import { expect, test } from "@playwright/test";
import { freezeClock, installClock, openSession, startNow } from "./helpers";

// Emulação de dispositivo no Chromium (toque, viewport). NÃO substitui teste em aparelho físico.
test("toque: fluxo completo no emulador móvel", async ({ page }) => {
  await installClock(page);
  await page.goto("/");
  await page.getByTestId("emotion-raiva-irritabilidade").tap();
  await freezeClock(page);
  await page.getByTestId("more-raiva-interromper-o-impulso").tap();
  await page.getByTestId("dur-cycles-3-raiva-interromper-o-impulso").tap();
  await expect(page.getByTestId("run-shell")).toHaveAttribute("data-state", "running");
  // BR-02 manual: avança sob controle do usuário
  await expect(page.getByTestId("advance-button")).toBeVisible();
  const first = await page.getByTestId("phase-label").innerText();
  await page.getByTestId("advance-button").tap();
  await expect.poll(() => page.getByTestId("phase-label").innerText()).not.toBe(first);
  await page.getByTestId("discomfort-button").tap();
  await expect(page.getByTestId("discomfort-panel")).toBeVisible();
});

test("BR-08 interativo: toque registra respiração e a sequência fecha em 9", async ({ page }) => {
  await installClock(page);
  await openSession(page, "tristeza-redirecionar-a-atencao");
  await freezeClock(page);
  await startNow(page, { counting: "interactive" });
  for (let i = 0; i < 9; i++) {
    await page.clock.runFor(900);
    await page.getByTestId("count-button").tap();
  }
  await page.clock.runFor(1000);
  await expect(page.getByTestId("count-totals")).toContainText("1");
});

test("toque: 30 segundos inicia direto e os controles ficam ao alcance do polegar", async ({ page }) => {
  await installClock(page);
  await openSession(page, "ansiedade-desacelerar");
  await freezeClock(page);
  await page.getByTestId("start-30").tap();
  await expect(page.getByTestId("run-shell")).toHaveAttribute("data-state", "running");
  const vh = page.viewportSize()!.height;
  for (const id of ["pause-button", "end-button", "discomfort-button"]) {
    const box = (await page.getByTestId(id).boundingBox())!;
    expect(box.y, `${id} na metade inferior`).toBeGreaterThan(vh / 2);
    expect(box.height, `${id} alvo de toque`).toBeGreaterThanOrEqual(44);
  }
});

import { expect, test } from "@playwright/test";
import { FEAR_CATEGORY_ID } from "../../src/data/emotions";
import { sessions } from "../../src/data/sessions";
import { freezeClock, installClock, openDetails, openSession, runState, startNow, timerText } from "./helpers";

test.describe("segurança", () => {
  test("Medo e ansiedade intensa: nenhuma sessão usa BR-02 ou BR-04", () => {
    const fear = sessions.filter((s) => s.categoryId === FEAR_CATEGORY_ID);
    expect(fear).toHaveLength(4);
    expect(fear.some((s) => ["BR-02", "BR-04"].includes(s.protocolId))).toBe(false);
  });

  for (const s of sessions.filter((x) => x.categoryId === FEAR_CATEGORY_ID)) {
    test(`${s.id}: sem retenção, sem consentimento de pausas e iniciando em respiração natural`, async ({ page }) => {
      await openSession(page, s.id);
      await openDetails(page);
      await expect(page.getByTestId("holds-consent")).toHaveCount(0);
      await expect(page.getByText("Pausas na respiração")).toHaveCount(0);
      // Nunca vem pré-selecionado um ritmo guiado: o padrão é respiração natural.
      const guided = page.getByRole("radio", { name: "Ritmo guiado" });
      if (await guided.count()) await expect(guided).not.toBeChecked();
    });
  }

  test("BR-01 suave (medo): o único ritmo guiado opcional é o mais suave (3–4 s), sem retenções", async ({ page }) => {
    await openSession(page, "medo-estabilizar-a-respiracao");
    await openDetails(page);
    await expect(page.getByRole("radio", { name: "Ritmo guiado" })).not.toBeChecked();
    await page.getByRole("radio", { name: "Ritmo guiado" }).check({ force: true });
    await expect(page.getByTestId("single-rhythm")).toContainText("Inspirar 3 s · Expirar 4 s");
    await expect(page.getByText(/Expirar 6 s/)).toHaveCount(0);
  });

  test("parâmetros de URL não alteram protocolo, retenções ou ritmo", async ({ page }) => {
    await openSession(page, "medo-reconectar-se-ao-ambiente");
    await page.goto("/sessao/medo-reconectar-se-ao-ambiente/?holds=true&protocol=BR-04&pacing=timed&rhythm=4-6");
    await openDetails(page);
    await expect(page.getByTestId("holds-consent")).toHaveCount(0);
    await expect(page.getByTestId("session-title")).toHaveText("Reconectar-se ao ambiente");
  });

  test("BR-04: começa SEM pausas por padrão; incluir pausas exige escolha explícita", async ({ page }) => {
    await openSession(page, "foco-organizar-a-atencao");
    await expect(page.getByTestId("start-30")).toBeEnabled();
    await expect(page.getByTestId("start-60")).toBeEnabled();
    await openDetails(page);
    await expect(page.getByTestId("holds-yes")).not.toBeChecked();
    await expect(page.getByTestId("holds-no")).toBeChecked();
    // Parâmetro de URL não liga as pausas
    await page.goto("/sessao/foco-organizar-a-atencao/?holds=true");
    await openDetails(page);
    await expect(page.getByTestId("holds-yes")).not.toBeChecked();
  });

  test("BR-04 iniciado direto não tem pausas (nem botão para removê-las)", async ({ page }) => {
    await installClock(page);
    await openSession(page, "foco-organizar-a-atencao");
    await freezeClock(page);
    await startNow(page, { duration: { sec: 30 } });
    await page.clock.runFor(10_000);
    await expect(page.getByTestId("disable-holds")).toHaveCount(0);
    const labels = new Set<string>();
    for (let i = 0; i < 30; i++) {
      await page.clock.runFor(500);
      labels.add(await page.getByTestId("phase-label").innerText());
    }
    expect(labels.has("Segure")).toBe(false);
    expect(labels.has("Pause")).toBe(false);
  });

  test("BR-04 com pausas: é possível removê-las durante a sessão", async ({ page }) => {
    await installClock(page);
    await openSession(page, "foco-organizar-a-atencao");
    await freezeClock(page);
    await startNow(page, { holds: true });
    await page.clock.runFor(1000);
    await page.getByTestId("disable-holds").click();
    await expect(page.getByTestId("disable-holds")).toHaveCount(0);
  });

  test("desconforto: interrompe na hora, não reinicia sozinho e para o tempo", async ({ page }) => {
    await installClock(page);
    await openSession(page, "ansiedade-desacelerar");
    await freezeClock(page);
    await startNow(page);
    await page.clock.runFor(6000);
    await page.getByTestId("discomfort-button").click();
    await expect(page.getByTestId("discomfort-panel")).toBeVisible();
    await expect(page.getByTestId("discomfort-panel")).toContainText("Respirar naturalmente");
    await expect(page.getByTestId("discomfort-panel")).toContainText("192");
    await expect(page.getByTestId("discomfort-panel")).toContainText("188");
    await page.clock.runFor(60_000);
    expect(await runState(page)).toBe("paused");
    await expect(page.getByTestId("discomfort-panel")).toBeVisible();
    // Encerrar leva ao resumo neutro
    await page.getByTestId("end-after-discomfort").click();
    await expect(page.getByTestId("session-summary")).toBeVisible();
  });

  test("desconforto → continuar de forma mais suave retoma sem pausas", async ({ page }) => {
    await installClock(page);
    await openSession(page, "foco-organizar-a-atencao");
    await freezeClock(page);
    await startNow(page, { holds: true });
    await page.clock.runFor(2000);
    await page.getByTestId("discomfort-button").click();
    await page.getByTestId("resume-after-discomfort").click();
    await expect.poll(() => runState(page)).toBe("running");
    await expect(page.getByTestId("disable-holds")).toHaveCount(0);
    const t0 = await timerText(page);
    await page.clock.runFor(4000);
    expect(await timerText(page)).not.toBe(t0);
  });

  test("/sobre traz SAMU 192 e CVV 188 e o aviso de que não é tratamento", async ({ page }) => {
    await page.goto("/sobre/");
    await expect(page.getByTestId("samu")).toContainText("192");
    await expect(page.getByTestId("cvv")).toContainText("188");
    await expect(page.getByText(/não é tratamento/i).first()).toBeVisible();
  });
});

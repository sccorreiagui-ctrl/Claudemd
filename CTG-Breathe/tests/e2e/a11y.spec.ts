import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { freezeClock, installClock, openSession, seedPrefs, startNow } from "./helpers";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/** Espera as animações CSS terminarem (axe mede contraste com a opacidade corrente). */
async function settle(page: Page) {
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))));
}

async function audit(page: Page, label: string) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`);
  expect(summary, `${label}: violações de acessibilidade`).toEqual([]);
}

for (const theme of ["dark", "light"] as const) {
  test.describe(`acessibilidade — tema ${theme}`, () => {
    test.beforeEach(async ({ page }) => {
      await seedPrefs(page, { theme });
    });

    for (const path of ["/", "/explorar/ansiedade/", "/explorar/medo-ansiedade-intensa/", "/sobre/", "/sessao/ansiedade-desacelerar/", "/sessao/foco-organizar-a-atencao/", "/rota-inexistente/"]) {
      test(`${path}`, async ({ page }) => {
        await page.goto(path);
        await expect(page.locator("h1").first()).toBeVisible();
        await audit(page, path);
      });
    }

    test("configurações abertas", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: "Configurações" }).click();
      await expect(page.getByTestId("settings-dialog")).toBeVisible();
      await settle(page); // o painel entra com animação de opacidade; auditar contraste só depois dela
      await audit(page, "configurações");
    });

    test("sessão em execução, desconforto e resumo", async ({ page }) => {
      await installClock(page);
      await openSession(page, "ansiedade-desacelerar");
      await freezeClock(page);
      await startNow(page);
      await page.clock.runFor(3000);
      await page.clock.resume(); // o axe usa timers internos: com o relógio congelado ele não termina
      await audit(page, "sessão em execução");
      await page.getByTestId("discomfort-button").click();
      await expect(page.getByTestId("discomfort-panel")).toBeVisible();
      await settle(page);
      await audit(page, "painel de desconforto");
      await page.getByTestId("end-after-discomfort").click();
      await expect(page.getByTestId("session-summary")).toBeVisible();
      await audit(page, "resumo");
    });
  });
}

test("navegação por teclado: Tab alcança Começar e Enter inicia", async ({ page }) => {
  await page.goto("/sessao/ansiedade-desacelerar/");
  const start = page.getByTestId("start-button");
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    if (await start.evaluate((el) => el === document.activeElement)) break;
  }
  await expect(start).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("run-shell")).toBeVisible();
});

test("movimento reduzido do sistema: data-motion=reduced e amplitude da esfera reduzida", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await installClock(page);
  await openSession(page, "ansiedade-desacelerar");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
  await freezeClock(page);
  await startNow(page);
  const scales: number[] = [];
  for (let i = 0; i < 10; i++) {
    await page.clock.runFor(1000);
    scales.push(
      await page.evaluate(() => {
        const m = /scale\(([\d.]+)\)/.exec((document.querySelector(".orb-core") as HTMLElement).style.transform);
        return m ? parseFloat(m[1]!) : 0;
      }),
    );
  }
  expect(Math.max(...scales) - Math.min(...scales)).toBeLessThan(0.2);
  expect(Math.min(...scales)).toBeGreaterThan(0.8);
  await ctx.close();
});

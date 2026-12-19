import { expect, test, type Page } from "@playwright/test";
import { freezeClock, installClock, openSession, startNow } from "./helpers";

const WIDTHS = [320, 375, 390, 430, 768, 1024, 1440, 1920];

async function noHorizontalOverflow(page: Page) {
  const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  expect(o.sw, `overflow horizontal: scrollWidth ${o.sw} > clientWidth ${o.cw}`).toBeLessThanOrEqual(o.cw);
}

for (const w of WIDTHS) {
  test.describe(`largura ${w}px`, () => {
    test.use({ viewport: { width: w, height: w < 700 ? 780 : 900 } });

    test("home, categoria, configuração e sobre sem overflow horizontal", async ({ page }) => {
      for (const path of ["/", "/explorar/medo-ansiedade-intensa/", "/sessao/foco-organizar-a-atencao/", "/sobre/"]) {
        await page.goto(path);
        await noHorizontalOverflow(page);
      }
    });

    test("catálogo integrado: sentimento selecionado e 'Mais durações' aberto sem overflow", async ({ page }) => {
      await page.goto("/");
      await page.getByTestId("emotion-dispersao-concentracao").click();
      await page.getByTestId("more-foco-organizar-a-atencao").click();
      await noHorizontalOverflow(page);
    });

    test("sessão em execução: sem overflow e botão de desconforto alcançável", async ({ page }) => {
      await installClock(page);
      await openSession(page, "estresse-aliviar-a-pressao"); // BR-02: o mais alto
      await freezeClock(page);
      await startNow(page);
      await page.clock.runFor(1500);
      await noHorizontalOverflow(page);
      const btn = page.getByTestId("discomfort-button");
      await btn.scrollIntoViewIfNeeded();
      await expect(btn).toBeInViewport();
      const box = await btn.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
    });

    test("painel de configurações cabe na tela", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: "Configurações" }).click();
      const box = await page.getByTestId("settings-dialog").boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(w + 1);
      await noHorizontalOverflow(page);
    });
  });
}

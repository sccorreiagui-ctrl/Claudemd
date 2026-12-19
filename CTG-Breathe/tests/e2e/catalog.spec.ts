import { expect, test } from "@playwright/test";
import { emotions } from "../../src/data/emotions";
import { sessions } from "../../src/data/sessions";
import { collectConsoleProblems, freezeClock, installClock, openSession, startNow } from "./helpers";

test.describe("catálogo completo", () => {
  test("home pergunta como a pessoa está e lista as 8 categorias, sem selecionar nenhuma", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Como você está se sentindo?");
    for (const e of emotions) {
      await expect(page.getByTestId(`emotion-${e.id}`)).toBeVisible();
      await expect(page.getByTestId(`emotion-${e.id}`)).toHaveAttribute("aria-pressed", "false");
    }
    await expect(page.locator('[data-testid^="emotion-"]')).toHaveCount(8);
    await expect(page.getByTestId("exercise-section")).toBeHidden();
  });

  for (const e of emotions) {
    test(`categoria ${e.id} lista 4 exercícios`, async ({ page }) => {
      await page.goto(`/explorar/${e.id}/`);
      await expect(page.getByTestId("category-title")).toHaveText(e.name);
      await expect(page.getByTestId(`emotion-${e.id}`)).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator('[data-testid^="session-"]')).toHaveCount(4);
    });
  }

  // As 32 sessões abrem, iniciam, exibem o botão de desconforto e encerram sem erros de console.
  for (const s of sessions) {
    test(`sessão ${s.id} abre, inicia e encerra`, async ({ page }) => {
      const problems = collectConsoleProblems(page);
      await installClock(page);
      await openSession(page, s.id);
      await freezeClock(page);
      await startNow(page);
      await expect(page.getByTestId("discomfort-button")).toBeVisible();
      await expect(page.getByTestId("phase-label")).not.toBeEmpty();
      await page.clock.runFor(3000);
      await expect(page.getByTestId("run-shell")).toHaveAttribute("data-state", "running");
      await page.getByTestId("end-button").click();
      await expect(page.getByTestId("session-summary")).toBeVisible();
      expect(problems).toEqual([]);
    });
  }

  // Homologação V1.1: as 32 sessões em 30 s e 1 min, do início ao resumo, com texto, cronômetro e flor coerentes.
  for (const s of sessions) {
    for (const sec of [30, 60] as const) {
      test(`sessão ${s.id} em ${sec} s: executa até a mensagem final`, async ({ page }) => {
        const problems = collectConsoleProblems(page);
        await installClock(page);
        await openSession(page, s.id);
        await freezeClock(page);
        await startNow(page, { duration: { sec } });
        await expect(page.getByTestId("bloom")).toBeVisible();
        for (let t = 0; t < sec; t += 5) {
          await expect(page.getByTestId("phase-label")).not.toBeEmpty();
          await page.clock.runFor(Math.min(5000, sec * 1000 - t * 1000));
        }
        await page.clock.runFor(600);
        await expect.poll(() => page.getByTestId("run-shell").getAttribute("data-state")).toBe("closing");
        await expect(page.getByTestId("phase-label")).toHaveText("Retorne à sua respiração natural.");
        await page.clock.runFor(5_500);
        await expect(page.getByTestId("session-summary")).toBeVisible();
        await expect(page.getByTestId("summary-time")).toHaveText(sec === 30 ? "00:30" : "01:00");
        expect(problems).toEqual([]);
      });
    }
  }
});

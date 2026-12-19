import { expect, test } from "@playwright/test";
import { emotions } from "../../src/data/emotions";
import { sessions } from "../../src/data/sessions";
import { collectConsoleProblems, freezeClock, installClock, openSession, startNow } from "./helpers";

test.describe("catálogo completo", () => {
  test("home lista as 8 categorias", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Respire");
    for (const e of emotions) await expect(page.getByTestId(`emotion-${e.id}`)).toBeVisible();
    await expect(page.locator('[data-testid^="emotion-"]')).toHaveCount(8);
  });

  for (const e of emotions) {
    test(`categoria ${e.id} lista 4 exercícios`, async ({ page }) => {
      await page.goto(`/explorar/${e.id}/`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(e.name);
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
});

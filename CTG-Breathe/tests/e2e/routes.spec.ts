import { expect, test } from "@playwright/test";

test.describe("rotas", () => {
  for (const path of ["/explorar/nao-existe/", "/sessao/nao-existe/", "/rota-inexistente/"]) {
    test(`${path} responde 404 com página amigável`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(404);
      await expect(page.getByRole("heading", { name: "Página não encontrada" })).toBeVisible();
      await expect(page.getByRole("link", { name: "Voltar ao início" })).toBeVisible();
    });
  }

  test("não há requisições externas durante a navegação principal", async ({ page }) => {
    const external: string[] = [];
    page.on("request", (r) => {
      const u = new URL(r.url());
      if (u.hostname !== "localhost") external.push(r.url());
    });
    await page.goto("/");
    await page.getByTestId("emotion-estresse").click();
    await page.getByTestId("session-estresse-desacelerar-o-corpo").click();
    await page.getByTestId("start-button").click();
    await page.waitForTimeout(500);
    expect(external).toEqual([]);
  });

  test("metadados: idioma pt-BR, título e manifesto", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page).toHaveTitle(/CTG Breathe/);
    const res = await page.request.get("/manifest.json");
    expect(res.ok()).toBe(true);
  });
});

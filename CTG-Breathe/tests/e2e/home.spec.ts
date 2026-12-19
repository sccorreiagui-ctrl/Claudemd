import { expect, test, type Page } from "@playwright/test";
import { emotions } from "../../src/data/emotions";
import { getProtocol } from "../../src/data/protocols";
import { sessions } from "../../src/data/sessions";
import { expectTimerNear, freezeClock, installClock, runState, seedPrefs } from "./helpers";

/** V1.2 — início mobile first: "Como você está se sentindo?" + catálogo integrado na mesma página. */

async function box(page: Page, testId: string) {
  const b = await page.getByTestId(testId).boundingBox();
  if (!b) throw new Error(`sem caixa: ${testId}`);
  return b;
}

test.describe("início e catálogo integrado", () => {
  test("selecionar um sentimento revela os 4 exercícios na mesma página, sem navegar", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("exercise-section")).toBeHidden();
    await page.getByTestId("emotion-estresse").click();
    await expect(page).toHaveURL(/\/explorar\/estresse\/$/); // endereço acompanha a escolha (sem recarregar)
    await expect(page.getByTestId("emotion-estresse")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("category-title")).toHaveText("Estresse");
    await expect(page.locator('[data-testid^="session-"]')).toHaveCount(4);
    // trocar de sentimento troca a lista e o estado selecionado
    await page.getByTestId("emotion-tristeza").click();
    await expect(page.getByTestId("emotion-estresse")).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByTestId("emotion-tristeza")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("category-title")).toHaveText("Tristeza");
    await expect(page.locator('[data-testid^="session-"]')).toHaveCount(4);
  });

  test("os exercícios aparecem na área visível depois da escolha e recebem o foco (leitor de tela)", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("emotion-ansiedade").click();
    await expect(page.getByTestId("category-title")).toBeFocused();
    await expect(page.getByTestId("category-title")).toBeInViewport();
  });

  test("cada exercício mostra nome, técnica (secundária), 30 segundos e 1 minuto; durações maiores ficam recolhidas", async ({ page }) => {
    await page.goto("/explorar/ansiedade/");
    const item = page.getByTestId("session-ansiedade-desacelerar");
    await expect(item.getByRole("heading", { name: "Desacelerar" })).toBeVisible();
    await expect(item).toContainText("Diafragmática");
    await expect(item.getByRole("button", { name: "30 segundos" })).toBeVisible();
    await expect(item.getByRole("button", { name: "1 minuto" })).toBeVisible();
    await expect(page.getByTestId("more-list-ansiedade-desacelerar")).toBeHidden();
    await page.getByTestId("more-ansiedade-desacelerar").click();
    await expect(page.getByTestId("more-ansiedade-desacelerar")).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByTestId("dur-min-5-ansiedade-desacelerar")).toBeVisible();
    await expect(page.getByTestId("details-ansiedade-desacelerar")).toBeVisible();
    // sem rótulos de volume/badges
    await expect(page.getByText(/\d+ exercícios/)).toHaveCount(0);
    await expect(page.getByText("Sugerido para começar")).toHaveCount(0);
  });

  test("30 segundos e 1 minuto iniciam DIRETO (sem tela intermediária) e o cronômetro parte da duração", async ({ page }) => {
    for (const [sec, start] of [[30, "00:30"], [60, "01:00"]] as const) {
      await installClock(page);
      await page.goto("/");
      await page.getByTestId("emotion-raiva-irritabilidade").click();
      await freezeClock(page);
      await page.getByTestId(`quick-${sec}-raiva-recuperar-a-calma`).click();
      await expect(page).toHaveURL(/\/sessao\/raiva-recuperar-a-calma\/$/);
      await expect(page.getByTestId("run-shell")).toHaveAttribute("data-state", "running");
      await expect(page.getByTestId("session-launcher")).toHaveCount(0);
      await expectTimerNear(page, start);
    }
  });

  test("'Mais durações' inicia direto com a duração escolhida", async ({ page }) => {
    await installClock(page);
    await page.goto("/explorar/ansiedade/");
    await freezeClock(page);
    await page.getByTestId("more-ansiedade-desacelerar").click();
    await page.getByTestId("dur-min-3-ansiedade-desacelerar").click();
    await expect(page.getByTestId("run-shell")).toHaveAttribute("data-state", "running");
    await expectTimerNear(page, "03:00");
  });

  test("voltar do navegador reabre a categoria escolhida (escolha da própria pessoa)", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("emotion-estresse").click();
    await page.getByTestId("quick-30-estresse-desacelerar-o-corpo").click();
    await expect(page.getByTestId("run-shell")).toBeVisible();
    await page.goBack();
    await expect(page.getByTestId("emotion-estresse")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("category-title")).toHaveText("Estresse");
  });

  test("abrir a URL de um exercício nunca inicia sozinho (nem por início direto anterior)", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("emotion-ansiedade").click();
    await page.getByTestId("quick-30-ansiedade-desacelerar").click();
    await expect(page.getByTestId("run-shell")).toBeVisible();
    await page.goto("/sessao/ansiedade-desacelerar/?duracao=30&holds=true");
    await expect(page.getByTestId("session-launcher")).toBeVisible();
    await expect(page.getByTestId("run-shell")).toHaveCount(0);
  });

  test("o 'Encerrar' leva de volta ao catálogo da mesma categoria", async ({ page }) => {
    await page.goto("/explorar/estresse/");
    await page.getByTestId("quick-30-estresse-desacelerar-o-corpo").click();
    await page.getByTestId("end-button").click();
    await page.getByTestId("back-to-category").click();
    await expect(page).toHaveURL(/\/explorar\/estresse\/$/);
    await expect(page.getByTestId("emotion-estresse")).toHaveAttribute("aria-pressed", "true");
  });

  test("nenhuma categoria tem cor própria: nome e ícone identificam (cartões usam só tokens)", async ({ page }) => {
    await page.goto("/");
    const colors = await page.evaluate(() =>
      [...document.querySelectorAll(".feel-card .feel-icon")].map((el) => getComputedStyle(el).color),
    );
    expect(new Set(colors).size).toBe(1);
    for (const e of emotions) await expect(page.getByTestId(`emotion-${e.id}`)).toContainText(e.name);
  });
});

test.describe("segurança no início direto", () => {
  test("Medo e ansiedade intensa: sem BR-02/BR-04, aviso visível e 30 s/1 min presentes", async ({ page }) => {
    await page.goto("/explorar/medo-ansiedade-intensa/");
    await expect(page.getByTestId("category-note")).toContainText("não inclui exercícios com retenção");
    const list = sessions.filter((s) => s.categoryId === "medo-ansiedade-intensa");
    expect(list).toHaveLength(4);
    for (const s of list) {
      expect(["BR-02", "BR-04"]).not.toContain(s.protocolId);
      await expect(page.getByTestId(`quick-30-${s.id}`)).toBeEnabled();
      await expect(page.getByTestId(`quick-60-${s.id}`)).toBeEnabled();
    }
  });

  test("BR-04 iniciado pelo catálogo não tem pausas (nem botão para removê-las)", async ({ page }) => {
    const br04 = sessions.find((s) => s.protocolId === "BR-04" && s.categoryId !== "medo-ansiedade-intensa")!;
    await installClock(page);
    await page.goto(`/explorar/${br04.categoryId}/`);
    await freezeClock(page);
    await page.getByTestId(`quick-60-${br04.id}`).click();
    await expect.poll(() => runState(page)).toBe("running");
    await expect(page.getByTestId("disable-holds")).toHaveCount(0);
    const labels = new Set<string>();
    for (let i = 0; i < 30; i++) {
      await page.clock.runFor(500);
      labels.add(await page.getByTestId("phase-label").innerText());
    }
    expect(labels.has("Segure")).toBe(false);
    expect(labels.has("Pause")).toBe(false);
  });

  test("botão de desconforto e encerramento continuam disponíveis em sessões iniciadas pelo catálogo", async ({ page }) => {
    await page.goto("/explorar/ansiedade/");
    await page.getByTestId("quick-60-ansiedade-desacelerar").click();
    await expect(page.getByTestId("discomfort-button")).toBeVisible();
    await expect(page.getByTestId("end-button")).toBeVisible();
    await expect(page.getByTestId("pause-button")).toBeVisible();
  });
});

// As 32 sessões × 30 s / 1 min, a partir do catálogo integrado (caminho real do usuário).
test.describe("32 sessões a partir do catálogo", () => {
  for (const s of sessions) {
    for (const [sec, label] of [[30, "00:30"], [60, "01:00"]] as const) {
      test(`${s.id} inicia direto em ${sec} s`, async ({ page }) => {
        const protocol = getProtocol(s.protocolId)!;
        await installClock(page);
        await page.goto(`/explorar/${s.categoryId}/`);
        await freezeClock(page);
        await page.getByTestId(`quick-${sec}-${s.id}`).click();
        await expect(page.getByTestId("run-shell")).toHaveAttribute("data-state", "running");
        await expectTimerNear(page, label);
        await expect(page.getByTestId("run-title")).toHaveText(s.name);
        expect(protocol.id).toBe(s.protocolId);
      });
    }
  }
});

test.describe("aparência (Claro / Escuro / Automático)", () => {
  test("três opções na ordem Claro, Escuro, Automático; Automático é o padrão", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Configurações" }).click();
    const group = page.getByRole("group", { name: "Aparência" });
    await expect(group.getByRole("radio")).toHaveCount(3);
    await expect(group.locator("label")).toHaveText(["Claro", "Escuro", "Automático"]);
    await expect(group.getByRole("radio", { name: "Automático" })).toBeChecked();
  });

  test("a escolha persiste ao recarregar e vence a preferência do dispositivo", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await page.getByRole("button", { name: "Configurações" }).click();
    await page.getByRole("radio", { name: "Escuro" }).check({ force: true });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.getByRole("button", { name: "Configurações" }).click();
    await page.getByRole("radio", { name: "Automático" }).check({ force: true });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });

  test("sem 'flash': o tema salvo é aplicado antes de qualquer JavaScript do app", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" }); // dispositivo claro, preferência salva escura
    await seedPrefs(page, { theme: "dark" });
    await page.route("**/*", (r) => (r.request().resourceType() === "script" ? r.abort() : r.continue())); // sem hidratação: só o script inline atua
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe("rgb(16, 31, 35)"); // #101F23 (Serenity Night)
  });

  test("tokens Serenity aplicados: fundo e botão primário nos dois temas", async ({ page }) => {
    const expected = {
      light: { bg: "rgb(245, 248, 246)", primary: "rgb(45, 109, 101)", on: "rgb(255, 255, 255)" },
      dark: { bg: "rgb(16, 31, 35)", primary: "rgb(145, 199, 185)", on: "rgb(16, 31, 35)" },
    } as const;
    for (const theme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("/explorar/ansiedade/");
      const got = await page.evaluate(() => {
        const b = document.querySelector('[data-testid="quick-30-ansiedade-desacelerar"]') as HTMLElement;
        return { bg: getComputedStyle(document.body).backgroundColor, primary: getComputedStyle(b).backgroundColor, on: getComputedStyle(b).color };
      });
      expect(got, theme).toEqual(expected[theme]);
    }
  });

  test("meta viewport permite áreas seguras (viewport-fit=cover)", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('meta[name="viewport"]')).toHaveAttribute("content", /viewport-fit=cover/);
  });
});

test.describe("ergonomia de toque", () => {
  for (const width of [320, 390]) {
    test(`controles principais ≥ 44×44 px em ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/explorar/ansiedade/");
      const ids = [
        ...emotions.map((e) => `emotion-${e.id}`),
        ...sessions.filter((s) => s.categoryId === "ansiedade").flatMap((s) => [`quick-30-${s.id}`, `quick-60-${s.id}`, `more-${s.id}`]),
      ];
      for (const id of ids) {
        const b = await box(page, id);
        expect(b.width, `${id} largura`).toBeGreaterThanOrEqual(44);
        expect(b.height, `${id} altura`).toBeGreaterThanOrEqual(44);
      }
      const gear = (await page.getByRole("button", { name: "Configurações" }).boundingBox())!;
      expect(Math.min(gear.width, gear.height)).toBeGreaterThanOrEqual(44);
    });
  }

  test("botões 30 s e 1 min não se tocam (espaçamento ≥ 8 px)", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/explorar/ansiedade/");
    const a = await box(page, "quick-30-ansiedade-desacelerar");
    const b = await box(page, "quick-60-ansiedade-desacelerar");
    expect(b.x - (a.x + a.width)).toBeGreaterThanOrEqual(8);
  });

  test("configurações: folha inferior no celular (colada embaixo, largura total) e modal centralizado no desktop", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto("/");
    await page.getByRole("button", { name: "Configurações" }).click();
    const sheet = page.getByTestId("settings-dialog");
    await expect(sheet).toBeVisible();
    await page.waitForTimeout(500); // fim da animação de entrada
    const m = (await sheet.boundingBox())!;
    expect(Math.round(m.width)).toBe(390);
    expect(Math.round(m.y + m.height)).toBe(800);
    await expect(page.getByTestId("settings-close")).toBeInViewport();
    await page.keyboard.press("Escape");
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.getByRole("button", { name: "Configurações" }).click();
    await page.waitForTimeout(500);
    const d = (await sheet.boundingBox())!;
    expect(d.width).toBeLessThan(600);
    expect(Math.abs(d.x + d.width / 2 - 640)).toBeLessThan(2);
  });
});

test.describe("desktop e tablet", () => {
  test("largura controlada: catálogo não se estica em 1920 px e usa 4 colunas / 2 colunas", async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1000 });
    await page.goto("/explorar/ansiedade/");
    const grid = (await page.locator(".feel-grid").boundingBox())!;
    expect(grid.width).toBeLessThanOrEqual(900);
    const xs = new Set((await page.locator(".feel-card").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().x)))));
    expect(xs.size).toBe(4);
    const ex = new Set((await page.locator(".exercise-item").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().x)))));
    expect(ex.size).toBe(2);
    // centralizado
    expect(Math.abs(grid.x + grid.width / 2 - 960)).toBeLessThan(2);
  });

  test("celular: duas colunas de sentimentos e um exercício por linha", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto("/explorar/ansiedade/");
    const xs = new Set((await page.locator(".feel-card").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().x)))));
    expect(xs.size).toBe(2);
    const ex = new Set((await page.locator(".exercise-item").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().x)))));
    expect(ex.size).toBe(1);
  });
});

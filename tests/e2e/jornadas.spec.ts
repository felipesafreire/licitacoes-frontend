import { expect, test, type Cookie, type Page } from "@playwright/test";

const EMAIL = process.env.E2E_EMAIL ?? "teste@radar.example";
const SENHA = process.env.E2E_SENHA ?? "senha-de-teste";

async function entrar(page: Page, senha = SENHA) {
  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill(EMAIL);
  await page.getByLabel("Senha").fill(senha);
  await page.getByRole("button", { name: "Entrar" }).click();
}

const primeira = (page: Page) => page.getByRole("main").getByRole("listitem").first().getByRole("link");

test("sem sessão, qualquer página leva ao login", async ({ page }) => {
  await page.goto("/licitacoes/1");
  await expect(page).toHaveURL(/\/entrar$/);
});

test("senha errada é recusada e a certa abre o painel", async ({ page }) => {
  await entrar(page, "senha-errada-mesmo");
  await expect(page.getByRole("main").getByRole("alert")).toContainText(/incorret|inválid/i);
  await entrar(page);
  await expect(page.getByRole("heading", { name: "Abertas no seu perfil" })).toBeVisible();
});

test.describe("com sessão", () => {
  // Um login para todos: a API limita tentativas por minuto.
  let cookies: Cookie[] = [];
  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage();
    await entrar(page);
    await expect(page.getByRole("heading", { name: "Abertas no seu perfil" })).toBeVisible();
    cookies = await page.context().cookies();
    await page.close();
  });
  test.beforeEach(({ context }) => context.addCookies(cookies));

  test("busca sem resultado explica e oferece saída", async ({ page }) => {
    await page.goto("/licitacoes?ordenar=score");
    await page.getByRole("searchbox").fill("zzqqxx");
    await page.getByRole("searchbox").press("Enter");
    await expect(page.getByRole("heading", { name: "Nada com esses filtros" })).toBeVisible();
    await page.getByRole("button", { name: "Limpar filtros" }).click();
    await expect(primeira(page)).toBeVisible();
  });

  test("filtro avançado vai para a URL e continua marcado", async ({ page }) => {
    await page.goto("/licitacoes?ordenar=score");
    await page.getByRole("button", { name: "Filtros" }).click();
    await page.getByLabel("Desenvolvimento sob medida").check();
    await page.getByRole("button", { name: "Aplicar filtros" }).click();
    await expect(page).toHaveURL(/categoria%5B%5D=desenvolvimento_sob_medida/);
    await page.getByRole("button", { name: "Filtros (1)" }).click();
    await expect(page.getByLabel("Desenvolvimento sob medida")).toBeChecked();
  });

  test("abre a licitação, marca interesse, anota e desfaz", async ({ page }) => {
    await page.goto("/licitacoes?ordenar=score");
    await primeira(page).click();
    await expect(page.getByRole("heading", { name: "Exigências" })).toBeVisible();

    await page.getByRole("button", { name: "Tenho interesse" }).click();
    await expect(page.getByRole("button", { name: "Com interesse" })).toBeVisible();
    await page.getByRole("button", { name: "Com interesse" }).click();
    await expect(page.getByRole("button", { name: "Tenho interesse" })).toBeVisible();

    const texto = `Anotação ${Date.now()}`;
    await page.getByLabel("Nova anotação").fill(texto);
    await page.getByRole("button", { name: "Salvar anotação" }).click();
    await expect(page.getByText(texto)).toBeVisible();
  });

  test("descartar pode ser desfeito", async ({ page }) => {
    await page.goto("/licitacoes?ordenar=score");
    await primeira(page).click();
    await page.getByRole("button", { name: "Descartar" }).click();
    await page.getByRole("button", { name: "Restaurar oportunidade" }).click();
    await expect(page.getByRole("button", { name: "Tenho interesse" })).toBeVisible();
  });

  test("perfil salvo permanece depois de recarregar", async ({ page }) => {
    await page.goto("/configuracoes");
    const raio = page.getByLabel("Raio em volta (km)");
    const antes = await raio.inputValue();
    await raio.fill("75");
    await page.getByRole("button", { name: "Salvar perfil" }).click();
    await expect(page.getByText("Perfil salvo.")).toBeVisible();
    await page.reload();
    await expect(raio).toHaveValue("75");
    await raio.fill(antes);
    await page.getByRole("button", { name: "Salvar perfil" }).click();
    await expect(page.getByText("Perfil salvo.")).toBeVisible();
  });

  test("nenhuma página rola para os lados", async ({ page }) => {
    for (const caminho of ["/", "/licitacoes?ordenar=score", "/configuracoes"]) {
      await page.goto(caminho);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    }
  });
});

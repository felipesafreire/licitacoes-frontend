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

test("recuperar senha não diz se o e-mail tem conta", async ({ page }) => {
  await page.goto("/entrar");
  await page.getByRole("link", { name: "Esqueci minha senha" }).click();
  await expect(page.getByRole("heading", { name: "Esqueci minha senha" })).toBeVisible();
  await page.getByLabel("E-mail").fill("ninguem@radar.example");
  await page.getByRole("button", { name: "Enviar link" }).click();
  await expect(page.getByRole("status")).toContainText("Se este e-mail tiver conta");
});

// Dependem do cadastro aberto e de uma empresa vencida, que só a API falsa oferece pronta.
test.describe("cliente novo", () => {
  test.skip(!!process.env.E2E_URL, "contra o ambiente completo, este caminho é conferido à parte");

  test("cria a conta e confirma pelo link", async ({ page }) => {
    await page.goto("/entrar");
    await page.getByRole("link", { name: "Criar conta" }).click();
    await expect(page.getByText("Teste por 14 dias")).toBeVisible();
    await page.getByLabel("Empresa").fill("Softhouse Nova");
    await page.getByLabel("Seu nome").fill("Duda");
    await page.getByLabel("E-mail").fill("duda@radar.example");
    await page.getByLabel("Senha").fill("senha-bem-longa");
    await page.getByRole("checkbox").click();
    await page.getByRole("button", { name: "Criar conta" }).click();
    await expect(page.getByRole("status")).toContainText("duda@radar.example");
    await page.goto("/confirmar?token=bom");
    await page.getByRole("button", { name: "Confirmar cadastro" }).click();
    await expect(page.getByRole("status")).toContainText("Conta criada");
  });

  test("link de senha vencido oferece outro", async ({ page }) => {
    await page.goto("/redefinir?email=a%40b.com&token=velho");
    await page.getByLabel("Nova senha", { exact: true }).fill("senha-nova-longa");
    await page.getByLabel("Repita a nova senha").fill("senha-nova-longa");
    await page.getByRole("button", { name: "Salvar senha" }).click();
    await expect(page.getByRole("link", { name: "Pedir outro link" })).toBeVisible();
  });

  test("com o teste vencido só vê a assinatura, assina e cancela", async ({ page }) => {
    await page.goto("/entrar");
    await page.getByLabel("E-mail").fill("vencido@radar.example");
    await page.getByLabel("Senha").fill("qualquer-senha");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(/aba=assinatura/);
    await page.goto("/licitacoes?ordenar=score");
    await expect(page).toHaveURL(/aba=assinatura/);
    await page.getByLabel("CNPJ ou CPF de quem paga").fill("12.345.678/0001-95");
    await page.getByRole("button", { name: "Assinar plano Básico" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Assinar" }).click();
    await expect(page.getByRole("link", { name: "Pagar" })).toHaveAttribute("href", "https://asaas.example/i/1");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.getByRole("button", { name: "Cancelar assinatura" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Cancelar assinatura" }).click();
    await expect(page.getByText("Sem cobrança automática.")).toBeVisible();
  });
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
    // Antes da hidratação, o React ainda pode repor o valor inicial por cima do digitado.
    await expect(async () => {
      await raio.fill("75");
      await expect(raio).toHaveValue("75", { timeout: 300 });
    }).toPass();
    await page.getByRole("button", { name: "Salvar perfil" }).click();
    await expect(page.getByText("Perfil salvo.")).toBeVisible();
    await page.reload();
    await expect(raio).toHaveValue("75");
    await raio.fill(antes);
    await page.getByRole("button", { name: "Salvar perfil" }).click();
    await expect(page.getByText("Perfil salvo.")).toBeVisible();
  });

  test("participa, completa o checklist e acompanha em Propostas", async ({ page }) => {
    await page.goto("/licitacoes?ordenar=score");
    const objeto = await primeira(page).innerText();
    await primeira(page).click();
    await page.getByRole("button", { name: "Vou participar" }).click();
    const checklist = page.getByRole("heading", { name: /Checklist de documentos \(0 de \d+\)/ });
    await expect(checklist).toBeVisible();

    await page.getByRole("checkbox", { name: /FGTS/ }).click();
    await expect(page.getByRole("heading", { name: /Checklist de documentos \(1 de \d+\)/ })).toBeVisible();
    await page.getByLabel("Novo item").fill("Procuração do representante");
    await page.getByRole("button", { name: "Incluir" }).click();
    await expect(page.getByRole("checkbox", { name: "Procuração do representante" })).toBeVisible();

    await page.getByLabel("Valor da proposta (R$)").fill("45000.50");
    await page.getByRole("button", { name: "Salvar participação" }).click();
    await expect(page.getByText("Participação salva.")).toBeVisible();
    const licitacao = page.url();
    await page.goto("/participacoes");
    await expect(page.getByRole("heading", { name: "Preparando proposta (1)" })).toBeVisible();
    await expect(page.getByText("Proposta de R$ 45.000,50")).toBeVisible();
    if (!process.env.E2E_URL) await expect(page.getByRole("link", { name: objeto })).toBeVisible();

    await page.goto(licitacao);
    await page.getByRole("button", { name: "Remover", exact: true }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Remover" }).click();
    await expect(page.getByRole("button", { name: "Vou participar" })).toBeVisible();
    // Participar marca interesse: devolve a licitação ao estado inicial.
    await page.getByRole("button", { name: "Com interesse" }).click();
    await expect(page.getByRole("button", { name: "Tenho interesse" })).toBeVisible();
  });

  test("prepara a proposta com os dados da empresa e os preços", async ({ page }) => {
    // Grava os dados da empresa, que no ambiente completo não têm como ser desfeitos pela tela.
    test.skip(!!process.env.E2E_URL, "só com a API de teste");
    await page.goto("/licitacoes?ordenar=score");
    await primeira(page).click();
    await page.getByRole("button", { name: "Vou participar" }).click();
    await expect(page.getByText("Preencha os dados da empresa para liberar.")).toBeVisible();
    const licitacao = page.url();

    await page.getByRole("link", { name: "Preencher agora" }).click();
    await page.getByRole("button", { name: "Salvar dados da empresa" }).click();
    await expect(page.getByText("Preencha este campo.").first()).toBeVisible();
    for (const [rotulo, valor] of [["Razão social", "Empresa Ltda"], ["CNPJ", "11.222.333/0001-81"], ["Endereço com número e bairro", "Rua Um, 10"], ["Cidade", "Assis"], ["UF", "sp"], ["CEP", "19800-000"], ["Telefone", "18 3322-0000"], ["E-mail para contato", "a@radar.example"], ["Nome completo", "Pessoa Teste"], ["CPF", "529.982.247-25"], ["Cargo", "Sócio"]]) await page.getByLabel(rotulo, { exact: true }).fill(valor);
    await page.getByRole("combobox", { name: "Porte" }).click();
    await page.getByRole("option", { name: "Microempresa (ME)" }).click();
    await page.getByRole("button", { name: "Salvar dados da empresa" }).click();
    await expect(page.getByText("Dados da empresa salvos.")).toBeVisible();

    await page.goto(licitacao);
    const preco = page.getByLabel("1. Desenvolvimento do sistema");
    await preco.fill("abc");
    await expect(page.getByText("Use um valor como 1.250,00.")).toBeVisible();
    await preco.fill("1.250,50");
    await expect(page.getByText("Acima do estimado: pode ser recusado.")).toBeVisible();
    await expect(page.getByText("Salve a proposta para liberar.")).toBeVisible();
    await page.getByRole("checkbox", { name: /Não emprega menores/ }).click();
    await page.getByRole("button", { name: "Salvar proposta" }).click();
    await expect(page.getByRole("link", { name: "Baixar pacote (ZIP)" })).toHaveAttribute("href", /participacao\/proposta\/pacote$/);
    await expect(page.getByLabel("Valor da proposta (R$)")).toHaveValue("2501");

    await page.getByRole("link", { name: /omo se cadastrar/ }).click();
    await expect(page.getByRole("heading", { name: "Compras.gov.br (SICAF)" })).toBeVisible();
    await page.goto(licitacao);
    await page.getByRole("button", { name: "Remover", exact: true }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Remover" }).click();
    await page.getByRole("button", { name: "Com interesse" }).click();
    await expect(page.getByRole("button", { name: "Tenho interesse" })).toBeVisible();
  });

  test("cadastra um documento com arquivo e remove", async ({ page }) => {
    await page.goto("/configuracoes?aba=documentos");
    await page.getByRole("button", { name: "Adicionar documento" }).click();
    await page.getByRole("combobox", { name: "Documento" }).click();
    await page.getByRole("option", { name: "Outro" }).click();
    await page.getByRole("button", { name: "Salvar documento" }).click();
    await expect(page.getByText("Diga qual é o documento.")).toBeVisible();
    await page.getByLabel("Descrição").fill("Alvará de teste");
    await page.getByLabel("Válido até").fill("2030-01-31");
    await page.getByRole("button", { name: "Salvar documento" }).click();
    await expect(page.getByText("Válido até 31/01/2030")).toBeVisible();
    await page.getByLabel("Arquivo de Alvará de teste", { exact: true }).setInputFiles({ name: "alvara.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n%%EOF") });
    await expect(page.getByRole("link", { name: "alvara.pdf" })).toBeVisible();
    await page.getByRole("button", { name: "Remover Alvará de teste" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Remover" }).click();
    await expect(page.getByText("Alvará de teste")).toBeHidden();
  });

  test("nenhuma página rola para os lados", async ({ page }) => {
    for (const caminho of ["/", "/licitacoes?ordenar=score", "/participacoes", "/portais", ...["perfil", "empresa", "documentos", "alertas", "usuarios", "ia", "palavras", "sincronizacoes", "empresas", "comercial", "conta"].map((a) => `/configuracoes?aba=${a}`)]) {
      await page.goto(caminho);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    }
  });
});

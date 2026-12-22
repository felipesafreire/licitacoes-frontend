import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { FormularioCadastro } from "@/features/auth/formulario-cadastro";
import { ConfirmarCadastro } from "@/features/auth/confirmar-cadastro";
import { FormularioRedefinir } from "@/features/auth/formulario-senha";
import { PainelAssinatura } from "@/features/configuracoes/assinatura";
import { Comercial } from "@/features/configuracoes/comercial";
import { FormularioLogin } from "@/features/auth/formulario-login";
import { AcoesDeInteresse } from "@/features/licitacoes/acoes";
import { Exigencias } from "@/features/licitacoes/exigencias";
import { LinhaLicitacao } from "@/features/licitacoes/linha";
import { DocumentosDaEmpresa } from "@/features/configuracoes/documentos";
import { Equipe } from "@/features/configuracoes/equipe";
import { TrocarSenha } from "@/features/configuracoes/conta";
import { Arquivos } from "@/features/licitacoes/arquivos";
import { PainelParticipacao } from "@/features/participacoes/painel";
import type { Assinatura, ExigenciaDetalhada, ItemChecklist, Licitacao, Participacao } from "@/lib/api/tipos";
import { roteador } from "../preparo";

const montar = (ui: React.ReactNode) => render(<QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>);
const responder = (status: number, corpo: unknown = {}) => {
  const fetch = vi.fn().mockImplementation(async () => new Response(status === 204 ? null : JSON.stringify(corpo), { status }));
  vi.stubGlobal("fetch", fetch);
  return fetch;
};

const licitacao: Licitacao = {
  id: 7, numero_controle_pncp: "x", objeto: "Desenvolvimento de portal", resumo: null, orgao: "Prefeitura", municipio: "Assis", uf: "SP", modalidade: "Dispensa",
  situacao: "Divulgada no PNCP", aberta: true, valor_estimado: null, data_publicacao: null, data_encerramento: null, categoria: "site_portal_hospedagem",
  classificada_por_ia: false, score: 82, compativel: true, exigencias: { atestado: "sim", prova_conceito: "nao_identificado", visita_presencial: "nao" }, interesse: null, favorito: false,
};

beforeEach(() => {
  document.cookie = "XSRF-TOKEN=abc";
});

it("login valida antes de chamar a API", async () => {
  const fetch = responder(200);
  montar(<FormularioLogin />);
  await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
  expect(await screen.findByText("Informe um e-mail válido.")).toBeVisible();
  expect(screen.getByLabelText("E-mail")).toHaveAttribute("aria-invalid", "true");
  expect(fetch).not.toHaveBeenCalled();
});

it("login mostra a recusa da API e não navega", async () => {
  responder(422, { message: "x", errors: { email: ["E-mail ou senha incorretos."] } });
  montar(<FormularioLogin />);
  await userEvent.type(screen.getByLabelText("E-mail"), "a@b.com");
  await userEvent.type(screen.getByLabelText("Senha"), "errada");
  await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("E-mail ou senha incorretos.");
  expect(roteador.replace).not.toHaveBeenCalled();
});

it("a linha mostra nota, exigência confirmada e valor ausente sem inventar", () => {
  montar(<LinhaLicitacao licitacao={licitacao} />);
  expect(screen.getByRole("link", { name: "Desenvolvimento de portal" })).toHaveAttribute("href", "/licitacoes/7");
  expect(screen.getByLabelText("Nota 82 de 100, alta aderência")).toBeVisible();
  expect(screen.getByText("Exige atestado")).toBeVisible();
  expect(screen.getByText("Valor não informado")).toBeVisible();
});

it("marcar interesse envia o status e atualiza a página", async () => {
  const fetch = responder(200, { data: {} });
  montar(<AcoesDeInteresse id={7} interesse={null} />);
  await userEvent.click(screen.getByRole("button", { name: "Tenho interesse" }));
  await waitFor(() => expect(roteador.refresh).toHaveBeenCalled());
  expect(fetch).toHaveBeenCalledWith("/api/v1/contratacoes/7/interesse", expect.objectContaining({ method: "PUT", body: '{"status":"interessado"}' }));
});

it("clicar de novo no interesse remove a marcação", async () => {
  const fetch = responder(200, { data: {} });
  montar(<AcoesDeInteresse id={7} interesse="interessado" />);
  await userEvent.click(screen.getByRole("button", { name: "Com interesse" }));
  await waitFor(() => expect(fetch.mock.calls[0][1].body).toBe('{"status":null}'));
});

const semOrigem = { trecho: null, documento: null, pagina: null };

it("exigência não identificada nunca aparece como Não, e a confirmada mostra de onde saiu", () => {
  const nada = (campo: ExigenciaDetalhada["campo"]): ExigenciaDetalhada => ({ campo, valor: "nao_identificado", detalhe: null, fonte: null, ...semOrigem });
  montar(<Exigencias itens={[
    { campo: "exige_atestado", valor: "sim", detalhe: null, trecho: "apresentar atestado", documento: "edital.pdf", pagina: 12, fonte: "edital" },
    { campo: "prazo_execucao", valor: null, detalhe: "90 dias", trecho: "prazo de 90 dias", documento: "tr.docx", pagina: null, fonte: "ia" },
    nada("exige_prova_conceito"), nada("margem_preferencia"),
  ]} />);
  expect(screen.getAllByText("Não identificado")).toHaveLength(2);
  expect(screen.queryByText("Não")).not.toBeInTheDocument();
  expect(screen.getByText("edital.pdf, página 12")).toBeVisible();
  expect(screen.getByText("90 dias")).toBeVisible();
  expect(screen.getByText("tr.docx, apontado por IA")).toBeVisible();
});

it("arquivo diz se foi lido, quanto passou por imagem e por que falhou", () => {
  const base = { titulo: "x", tipo: "Edital", url: null, leitura_erro: null, copia: false, documentos: [] };
  montar(<Arquivos arquivos={[
    { ...base, id: 1, leitura: "lido", copia: true, documentos: [{ nome: "a", paginas_ocr: 3, paginas_sem_texto: 1 }] },
    { ...base, id: 2, leitura: "falhou", leitura_erro: "Arquivo grande demais." },
  ]} />);
  expect(screen.getByText("Lido, 3 páginas por reconhecimento de imagem, 1 página sem texto legível")).toBeVisible();
  expect(screen.getByText("Não lido: Arquivo grande demais.")).toBeVisible();
  expect(screen.getAllByRole("link", { name: "Baixar cópia guardada" })).toHaveLength(1);
});

const item = (extra: Partial<ItemChecklist>): ItemChecklist => ({ id: 1, tipo: "fgts", descricao: "FGTS", origem: "edital", concluido: false, prazo: null, na_empresa: null, ...semOrigem, ...extra });
const participacao: Participacao = { id: 1, etapa: "preparando", valor_proposta: null, responsavel: null, observacao: null, atualizada_em: "2026-12-21T10:00:00Z", itens: [] };

it("começar a participar cria a proposta em preparo", async () => {
  const fetch = responder(200, { data: {} });
  montar(<PainelParticipacao licitacao={7} resposta={{ data: null, equipe: [] }} />);
  await userEvent.click(screen.getByRole("button", { name: "Vou participar" }));
  await waitFor(() => expect(roteador.refresh).toHaveBeenCalled());
  expect(fetch).toHaveBeenCalledWith("/api/v1/contratacoes/7/participacao", expect.objectContaining({ method: "PUT", body: '{"etapa":"preparando"}' }));
});

it("o checklist avisa o que vence antes do encerramento e marca o item", async () => {
  const fetch = responder(204);
  montar(<PainelParticipacao licitacao={7} resposta={{ data: { ...participacao, itens: [
    item({ na_empresa: { situacao: "vence_antes", validade: "2026-12-28", documento_id: 5 }, trecho: "Certificado do FGTS", documento: "edital.pdf", pagina: 7 }),
    item({ id: 2, descricao: "CNPJ", origem: "padrao", concluido: true, na_empresa: { situacao: "ausente", validade: null, documento_id: null } }),
  ] }, equipe: [] }} />);
  expect(screen.getByRole("heading", { name: "Checklist de documentos (1 de 2)" })).toBeVisible();
  expect(screen.getByText("Documento da empresa vence em 28/12/2026, antes do encerramento")).toBeVisible();
  expect(screen.getAllByRole("link", { name: "Baixar documento da empresa" })).toHaveLength(1);
  expect(screen.getByText("edital.pdf, página 7")).toBeVisible();
  await userEvent.click(screen.getByRole("checkbox", { name: "FGTS" }));
  await waitFor(() => expect(fetch).toHaveBeenCalledWith("/api/v1/checklist/1", expect.objectContaining({ method: "PUT", body: '{"concluido":true}' })));
});

it("salvar a participação envia vazio como nulo", async () => {
  const fetch = responder(200, { data: {} });
  montar(<PainelParticipacao licitacao={7} resposta={{ data: participacao, equipe: [] }} />);
  await userEvent.click(screen.getByRole("button", { name: "Salvar participação" }));
  await waitFor(() => expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ etapa: "preparando", valor_proposta: null, responsavel_id: null, observacao: null }));
});

it("quem não administra vê os documentos sem botões de mudança", () => {
  const documento = { id: 1, tipo: "fgts", nome: "FGTS", descricao: null, validade: "2026-12-01", situacao: "vencido" as const, arquivo: null };
  montar(<DocumentosDaEmpresa data={[documento]} tipos={[]} admin={false} />);
  expect(screen.getByText("Venceu em 01/12/2026")).toBeVisible();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

it("editar pessoa sem digitar senha mantém a atual, e a própria conta não pode perder o acesso", async () => {
  const fetch = responder(200, { data: {} });
  const pessoa = { email: "a@b.com", admin: true, ativo: true };
  montar(<Equipe eu={1} pessoas={[{ ...pessoa, id: 1, nome: "Ana" }, { ...pessoa, id: 2, nome: "Bia" }]} />);
  await userEvent.click(screen.getByRole("button", { name: "Editar Ana" }));
  expect(screen.queryByRole("switch")).not.toBeInTheDocument();
  await userEvent.keyboard("{Escape}");
  await userEvent.click(screen.getByRole("button", { name: "Editar Bia" }));
  await userEvent.click(screen.getByRole("switch", { name: "Acesso liberado" }));
  await userEvent.click(screen.getByRole("button", { name: "Salvar pessoa" }));
  await waitFor(() => expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ nome: "Bia", email: "a@b.com", senha: null, admin: true, ativo: false }));
});

it("trocar a senha exige repetição igual e mostra a recusa da API no campo", async () => {
  const fetch = responder(422, { message: "x", errors: { senha_atual: ["Senha atual incorreta."] } });
  montar(<TrocarSenha />);
  await userEvent.type(screen.getByLabelText("Senha atual"), "antiga");
  await userEvent.type(screen.getByLabelText("Nova senha"), "senha-nova-longa");
  await userEvent.type(screen.getByLabelText("Repita a nova senha"), "outra");
  await userEvent.click(screen.getByRole("button", { name: "Trocar senha" }));
  expect(await screen.findByText("As senhas não são iguais.")).toBeVisible();
  expect(fetch).not.toHaveBeenCalled();
  await userEvent.clear(screen.getByLabelText("Repita a nova senha"));
  await userEvent.type(screen.getByLabelText("Repita a nova senha"), "senha-nova-longa");
  await userEvent.click(screen.getByRole("button", { name: "Trocar senha" }));
  expect(await screen.findByText("Senha atual incorreta.")).toBeVisible();
});

it("cadastro exige o aceite e depois manda olhar o e-mail", async () => {
  const fetch = responder(202, { message: "ok" });
  montar(<FormularioCadastro urlTermos="https://x.test/termos" />);
  await userEvent.type(screen.getByLabelText("Empresa"), "Nova");
  await userEvent.type(screen.getByLabelText("Seu nome"), "Duda");
  await userEvent.type(screen.getByLabelText("E-mail"), "duda@nova.test");
  await userEvent.type(screen.getByLabelText("Senha"), "senha-bem-longa");
  await userEvent.click(screen.getByRole("button", { name: "Criar conta" }));
  expect(await screen.findByText("É preciso aceitar os termos.")).toBeVisible();
  expect(fetch).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("checkbox"));
  await userEvent.click(screen.getByRole("button", { name: "Criar conta" }));
  expect(await screen.findByRole("status")).toHaveTextContent("duda@nova.test");
});

it("confirmar só chama a API depois do clique e mostra link vencido", async () => {
  const fetch = responder(410, { message: "Este link venceu ou já foi usado." });
  montar(<ConfirmarCadastro token="abc" />);
  expect(fetch).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "Confirmar cadastro" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Este link venceu ou já foi usado.");
});

it("redefinir envia o e-mail e o token do link", async () => {
  const fetch = responder(204);
  montar(<FormularioRedefinir email="a@b.com" token="t1" />);
  await userEvent.type(screen.getByLabelText("Nova senha"), "senha-nova-longa");
  await userEvent.type(screen.getByLabelText("Repita a nova senha"), "senha-nova-longa");
  await userEvent.click(screen.getByRole("button", { name: "Salvar senha" }));
  await waitFor(() => expect(roteador.replace).toHaveBeenCalledWith("/entrar"));
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ email: "a@b.com", token: "t1", senha: "senha-nova-longa" });
});

const plano = { id: 3, nome: "Básico", preco: 99.9, limite_usuarios: 2 };
const assinatura: Assinatura = { situacao: "teste", acesso_ate: "2026-12-31", plano: null, recorrente: false, documento_informado: false, pagamento_online: true, planos: [plano], pagamentos: [] };

it("assinar pede o documento e uma confirmação com o valor", async () => {
  const fetch = responder(200, { data: {} });
  montar(<PainelAssinatura assinatura={assinatura} admin />);
  expect(screen.getByRole("button", { name: "Assinar plano Básico" })).toBeDisabled();
  await userEvent.type(screen.getByLabelText("CNPJ ou CPF de quem paga"), "12.345.678/0001-95");
  await userEvent.click(screen.getByRole("button", { name: "Assinar plano Básico" }));
  expect(screen.getByRole("alertdialog")).toHaveTextContent(/R\$\s99,90/);
  expect(fetch).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "Assinar" }));
  await waitFor(() => expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ plano_id: 3, documento: "12.345.678/0001-95" }));
});

it("só cobrança em aberto tem botão de pagar, e sem pagamento pela internet não há como assinar", () => {
  const p = { valor: 99.9, vencimento: "2026-12-31", url: "https://asaas.test/i/1" };
  montar(<PainelAssinatura admin assinatura={{ ...assinatura, pagamento_online: false, pagamentos: [{ ...p, id: 1, status: "pendente" }, { ...p, id: 2, status: "pago" }] }} />);
  expect(screen.getAllByRole("link", { name: "Pagar" })).toHaveLength(1);
  expect(screen.queryByRole("button", { name: /Assinar/ })).not.toBeInTheDocument();
});

it("abrir o cadastro sem termos é barrado na tela", async () => {
  const fetch = responder(200, { data: {} });
  montar(<Comercial config={{ cadastro_aberto: false, dias_teste: 14, url_termos: null, pagamento_online: false }} planos={[]} />);
  await userEvent.click(screen.getByRole("switch", { name: "Cadastro aberto" }));
  await userEvent.click(screen.getByRole("button", { name: "Salvar cadastro" }));
  expect(await screen.findByText("Informe o endereço dos termos para abrir o cadastro.")).toBeVisible();
  expect(fetch).not.toHaveBeenCalled();
});

it("envia o arquivo do documento sem fixar o tipo do conteúdo, e barra o grande demais", async () => {
  const fetch = responder(200, { data: {} });
  montar(<DocumentosDaEmpresa data={[{ id: 4, tipo: "fgts", nome: "FGTS", descricao: null, validade: null, situacao: "valido", arquivo: null }]} tipos={[]} admin />);
  const entrada = screen.getByLabelText("Arquivo de FGTS");
  const grande = new File(["x"], "g.pdf", { type: "application/pdf" });
  Object.defineProperty(grande, "size", { value: 11 * 1024 * 1024 });
  await userEvent.upload(entrada, grande);
  expect(fetch).not.toHaveBeenCalled();
  await userEvent.upload(entrada, new File(["x"], "crf.pdf", { type: "application/pdf" }));
  await waitFor(() => expect(fetch).toHaveBeenCalled());
  const [rota, opcoes] = fetch.mock.calls[0];
  expect(rota).toBe("/api/v1/documentos/4/arquivo");
  expect(opcoes.body.get("arquivo").name).toBe("crf.pdf");
  expect(opcoes.headers).not.toHaveProperty("Content-Type");
});

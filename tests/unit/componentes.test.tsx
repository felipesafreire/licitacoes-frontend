import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { FormularioLogin } from "@/features/auth/formulario-login";
import { AcoesDeInteresse } from "@/features/licitacoes/acoes";
import { Exigencias } from "@/features/licitacoes/exigencias";
import { LinhaLicitacao } from "@/features/licitacoes/linha";
import type { Classificacao, Licitacao } from "@/lib/api/tipos";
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

it("exigência não identificada nunca aparece como Não", () => {
  const nada = "nao_identificado" as const;
  montar(<Exigencias classificacao={{ exige_atestado: "sim", exige_prova_conceito: nada, exige_visita_presencial: nada, exige_registro_especifico: nada, beneficio_me_epp_local: nada, cabe_me: nada, evidencias: { exige_atestado: "atestado de capacidade" }, atestado_detalhe: null, registro_detalhe: null } as Classificacao} />);
  expect(screen.getAllByText("Não identificado")).toHaveLength(5);
  expect(screen.queryByText("Não")).not.toBeInTheDocument();
  expect(screen.getByText("atestado de capacidade")).toBeVisible();
});

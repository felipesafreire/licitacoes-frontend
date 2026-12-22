import { expect, it } from "vitest";
import { comParametro, contarFiltros, montarConsulta } from "@/features/licitacoes/consulta";
import { preencherDias } from "@/features/painel/serie";

it("descarta parâmetros desconhecidos e vazios", () => {
  expect(montarConsulta({ q: " site ", valor_min: "", hack: "1" }).toString()).toBe("q=site");
});

it("aceita listas com um ou vários valores, com e sem colchetes", () => {
  expect(montarConsulta({ uf: "SP", "categoria[]": ["saas_aluguel", "outros"] }).getAll("categoria[]")).toEqual(["saas_aluguel", "outros"]);
  expect(montarConsulta({ uf: "SP" }).getAll("uf[]")).toEqual(["SP"]);
});

it("volta para a primeira página quando o filtro muda, mas não quando só a página muda", () => {
  const atual = new URLSearchParams("abertas=1&page=4");
  expect(comParametro(atual, "q", "portal")).toBe("/licitacoes?abertas=1&q=portal");
  expect(comParametro(atual, "page", "5")).toBe("/licitacoes?abertas=1&page=5");
});

it("remover o último filtro não devolve a pessoa para o filtro padrão", () => {
  expect(comParametro(new URLSearchParams("abertas=1"), "abertas", null)).toBe("/licitacoes?ordenar=score");
});

it("conta cada filtro uma vez e ignora ordenação e página", () => {
  expect(contarFiltros(new URLSearchParams("uf[]=SP&uf[]=PR&abertas=1&ordenar=valor&page=2"))).toBe(2);
});

it("completa com zero os dias sem publicação, no fuso de São Paulo", () => {
  const serie = preencherDias([{ dia: "2026-12-20", total: 4 }], 3, new Date("2026-12-22T01:00:00Z"));
  expect(serie).toEqual([{ dia: "2026-12-19", total: 0 }, { dia: "2026-12-20", total: 4 }, { dia: "2026-12-21", total: 0 }]);
});

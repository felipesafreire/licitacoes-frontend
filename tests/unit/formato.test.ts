import { expect, it } from "vitest";
import { portalDaLicitacao } from "@/lib/portais";
import { calcularPrazo, formatarCnpj, formatarData, lerPreco, moeda, diasAte } from "@/lib/formato";

const agora = new Date("2026-12-21T12:00:00-03:00").getTime();
const em = (horas: number) => new Date(agora + horas * 3_600_000).toISOString();

it.each([
  [0.5, "critica", "Fecha em menos de 1 hora"],
  [23.9, "critica", "Fecha em 23 h"],
  [47, "critica", "Fecha em 1 dia"],
  [49, "atencao", "Fecha em 2 dias"],
  [24 * 5, "tranquila", "Fecha em 5 dias"],
  [0, "encerrada", "Encerrada"],
  [-3, "encerrada", "Encerrada"],
])("prazo de %s horas é %s", (horas, urgencia, texto) => {
  expect(calcularPrazo(em(horas), true, agora)).toMatchObject({ urgencia, texto });
});

it("não mostra contagem para licitação suspensa nem inventa prazo ausente", () => {
  expect(calcularPrazo(em(100), false, agora)).toEqual({ urgencia: "encerrada", texto: "Não recebe propostas", dias: null });
  expect(calcularPrazo(null, true, agora).texto).toBe("Sem prazo informado");
});

it("não troca o dia de uma data sem hora", () => {
  expect(formatarData("2026-12-01")).toBe("01/12/2026");
});

it("distingue valor zero de valor não informado", () => {
  expect(moeda(null)).toBe("Não informado");
  expect(moeda(0)).toMatch(/^R\$\s0,00$/);
  expect(moeda("1234.5")).toMatch(/1\.234,50$/);
});

it("formata só CNPJ completo", () => {
  expect(formatarCnpj("12345678000190")).toBe("12.345.678/0001-90");
  expect(formatarCnpj("123")).toBe("123");
});

it("conta os dias de acesso pelo calendário de Brasília", () => {
  // 01h UTC do dia 23 ainda é dia 22 em Brasília.
  const agora = new Date("2026-12-23T01:00:00Z");
  expect(diasAte("2026-12-22", agora)).toBe(0);
  expect(diasAte("2026-12-25", agora)).toBe(3);
  expect(diasAte("2026-12-21", agora)).toBe(-1);
});

it.each([["1.250,50", 1250.5], ["1250,5", 1250.5], ["1250.50", 1250.5], ["1.250", 1250], ["R$ 1.234.567,89", 1234567.89], ["0,0375", 0.0375], ["0.125", 0.125], ["0", null], ["", null], ["1,2,3", null], ["12.50,00", null], ["-5", null], ["1,23456", null]])("lê o preço %s", (texto, valor) => {
  expect(lerPreco(texto)).toBe(valor);
});

it.each([
  ["https://cnetmobile.estaleiro.serpro.gov.br/x", "Compras.gov.br", "compras-gov"],
  [null, "Compras.gov.br", "compras-gov"],
  ["https://app2.ammlicita.org.br/x", "Licitar Digital", "licitar-digital"],
  ["https://licitacoes-e2.bb.com.br/x", "Licitações-E BB", "licitacoes-e"],
  [null, "Novo BBMNET Licitações", "bbmnet"],
  [null, "AZ INFORMATICA LTDA", "comprasbr"],
  [null, "Betha Sistemas", undefined],
])("acha o portal de %s, %s", (link, nome, id) => {
  expect(portalDaLicitacao(link, nome)?.id).toBe(id);
});

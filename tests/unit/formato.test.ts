import { expect, it } from "vitest";
import { calcularPrazo, formatarCnpj, formatarData, moeda } from "@/lib/formato";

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

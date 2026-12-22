import { beforeEach, expect, it, vi } from "vitest";
import { api, ErroApi } from "@/lib/api/cliente";

const resposta = (status: number, corpo?: unknown) => new Response(corpo === undefined ? null : JSON.stringify(corpo), { status });

beforeEach(() => {
  document.cookie = "XSRF-TOKEN=abc%3D";
});

it("envia o token CSRF decodificado só em escritas", async () => {
  const fetch = vi.fn().mockImplementation(async () => resposta(200, {}));
  vi.stubGlobal("fetch", fetch);
  await api("PUT", "x", { a: 1 });
  await api("GET", "x");
  expect(fetch.mock.calls[0][1].headers["X-XSRF-TOKEN"]).toBe("abc=");
  expect(fetch.mock.calls[1][1].headers).not.toHaveProperty("X-XSRF-TOKEN");
});

it("renova o token vencido e repete uma única vez", async () => {
  const fetch = vi.fn().mockResolvedValueOnce(resposta(419)).mockResolvedValueOnce(resposta(204)).mockResolvedValueOnce(resposta(200, { ok: 1 }));
  vi.stubGlobal("fetch", fetch);
  await expect(api("POST", "x")).resolves.toEqual({ ok: 1 });
  expect(fetch.mock.calls.map((c) => c[0])).toEqual(["/api/v1/x", "/sanctum/csrf-cookie", "/api/v1/x"]);
});

it("entrega os erros de cada campo na validação", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(resposta(422, { message: "Inválido", errors: { raio_km: ["Muito grande"] } })));
  await expect(api("PUT", "x", {})).rejects.toMatchObject({ status: 422, message: "Inválido", campos: { raio_km: ["Muito grande"] } });
});

it("traduz falha de rede e resposta que não é JSON", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValueOnce(new Response("<html>", { status: 502 })));
  await expect(api("GET", "x")).rejects.toThrow("Sem conexão");
  await expect(api("GET", "x")).rejects.toBeInstanceOf(ErroApi);
});

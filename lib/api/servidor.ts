import "server-only";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import type { Usuario } from "./tipos";

/** Busca na API com a sessão de quem fez a requisição. Só para Server Components. */
export async function buscar<T>(caminho: string): Promise<T> {
  const entrada = await headers();
  const resposta = await fetch(`${process.env.API_INTERNAL_URL ?? "http://localhost:8080"}/api/v1/${caminho}`, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
      Cookie: entrada.get("cookie") ?? "",
      // O Sanctum só lê a sessão quando a origem é a do próprio site.
      Origin: `http://${entrada.get("host")}`,
      "X-Forwarded-For": entrada.get("x-forwarded-for") ?? "",
    },
  });

  if (resposta.status === 401) redirect("/entrar");
  // Teste ou assinatura vencidos: só essa tela responde.
  if (resposta.status === 402) redirect("/configuracoes?aba=assinatura");
  if (resposta.status === 404) notFound();
  if (!resposta.ok) throw new Error(`A API respondeu ${resposta.status} em ${caminho}`);
  return resposta.json();
}

export const usuarioAtual = cache(async () => (await buscar<{ data: Usuario }>("auth/me")).data);

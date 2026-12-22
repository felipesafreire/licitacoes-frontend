import type { Metadata } from "next";
import Link from "next/link";
import { PrecoDoPlano } from "@/components/base/preco-do-plano";
import { FormularioCadastro } from "@/features/auth/formulario-cadastro";
import { buscar } from "@/lib/api/servidor";
import type { Cadastro } from "@/lib/api/tipos";

export const metadata: Metadata = { title: "Criar conta" };

export default async function PaginaCadastro() {
  const c = (await buscar<{ data: Cadastro }>("cadastro")).data;
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">Criar conta</h1>
      {c.aberto ? (
        <>
          <p className="mt-2 text-sm text-muted-foreground">Teste por {c.dias_teste} {c.dias_teste === 1 ? "dia" : "dias"}, sem informar pagamento.</p>
          <FormularioCadastro urlTermos={c.url_termos} />
          {c.planos.length > 0 && (
            <section className="mt-8 border-t pt-6">
              <h2 className="text-sm font-semibold">Depois do teste</h2>
              <ul className="mt-2 divide-y text-sm">{c.planos.map((p) => <li key={p.id} className="py-3"><PrecoDoPlano plano={p} /></li>)}</ul>
            </section>
          )}
        </>
      ) : <p className="mt-2 text-sm text-muted-foreground">O cadastro está fechado no momento.</p>}
      <p className="mt-6 text-sm text-muted-foreground">Já tem conta? <Link href="/entrar" className="font-medium text-primary underline-offset-4 hover:underline">Entrar</Link></p>
    </>
  );
}

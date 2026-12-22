import type { Metadata } from "next";
import Link from "next/link";
import { FormularioLogin } from "@/features/auth/formulario-login";
import { buscar } from "@/lib/api/servidor";
import type { Cadastro } from "@/lib/api/tipos";

export const metadata: Metadata = { title: "Entrar" };

export default async function Entrar() {
  const { aberto } = (await buscar<{ data: Cadastro }>("cadastro")).data;
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">Entrar</h1>
      <FormularioLogin />
      <p className="mt-6 text-sm"><Link href="/esqueci" className="font-medium text-primary underline-offset-4 hover:underline">Esqueci minha senha</Link></p>
      {aberto && <p className="mt-3 text-sm text-muted-foreground">Ainda não tem conta? <Link href="/cadastro" className="font-medium text-primary underline-offset-4 hover:underline">Criar conta</Link></p>}
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { FormularioEsqueci } from "@/features/auth/formulario-senha";

export const metadata: Metadata = { title: "Esqueci minha senha" };

export default function Esqueci() {
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">Esqueci minha senha</h1>
      <FormularioEsqueci />
      <p className="mt-6 text-sm"><Link href="/entrar" className="font-medium text-primary underline-offset-4 hover:underline">Voltar para a entrada</Link></p>
    </>
  );
}

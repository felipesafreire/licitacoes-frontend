import type { Metadata } from "next";
import { FormularioRedefinir } from "@/features/auth/formulario-senha";

export const metadata: Metadata = { title: "Criar outra senha" };

export default async function Redefinir({ searchParams }: { searchParams: Promise<{ email?: string; token?: string }> }) {
  const { email = "", token = "" } = await searchParams;
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">Criar outra senha</h1>
      <FormularioRedefinir email={email} token={token} />
    </>
  );
}

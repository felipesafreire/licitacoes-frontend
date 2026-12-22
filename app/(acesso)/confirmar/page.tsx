import type { Metadata } from "next";
import { ConfirmarCadastro } from "@/features/auth/confirmar-cadastro";

export const metadata: Metadata = { title: "Confirmar cadastro" };

export default async function Confirmar({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">Confirmar cadastro</h1>
      <ConfirmarCadastro token={(await searchParams).token ?? ""} />
    </>
  );
}

"use client";

import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api/cliente";

/** Pede um clique: leitores de e-mail abrem links sozinhos e gastariam a confirmação. */
export function ConfirmarCadastro({ token }: { token: string }) {
  const confirmar = useMutation({ mutationFn: () => api("POST", "cadastro/confirmar", { token }) });

  if (confirmar.isSuccess) {
    return (
      <div className="mt-6 space-y-5">
        <p role="status" className="text-sm leading-relaxed">Conta criada. O radar já está calculando as notas das licitações para a sua empresa. Em Ajustes, defina municípios, valores e categorias.</p>
        <Button size="lg" className="w-full" asChild><Link href="/entrar">Entrar</Link></Button>
      </div>
    );
  }
  return (
    <div className="mt-6 space-y-5">
      {confirmar.error ? <p role="alert" className="text-sm font-medium text-destructive">{confirmar.error.message}</p> : <p className="text-sm text-muted-foreground">Falta só este passo para criar sua conta.</p>}
      <Button size="lg" className="w-full" disabled={!token || confirmar.isPending} onClick={() => confirmar.mutate()}>{confirmar.isPending ? "Confirmando…" : "Confirmar cadastro"}</Button>
      {confirmar.error && <p className="text-sm"><Link href="/entrar" className="font-medium text-primary underline-offset-4 hover:underline">Ir para a entrada</Link></p>}
    </div>
  );
}

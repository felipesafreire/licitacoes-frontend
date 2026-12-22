"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORIAS, UFS } from "@/lib/rotulos";

export function FiltrosContratos({ valores }: { valores: Record<string, string> }) {
  const router = useRouter();
  const [carregando, iniciar] = useTransition();

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nova = new URLSearchParams();
    for (const [chave, valor] of new FormData(e.currentTarget)) if (String(valor).trim() && valor !== "todos") nova.set(chave, String(valor).trim());
    iniciar(() => router.push(`/contratos?${nova}`));
  }

  return (
    <form role="search" onSubmit={enviar} className="flex flex-col gap-2 sm:flex-row">
      <Input name="q" type="search" defaultValue={valores.q} maxLength={200} placeholder="Objeto ou fornecedor" aria-label="Objeto ou fornecedor" className="flex-1" />
      <Select name="categoria" defaultValue={valores.categoria ?? "todos"}>
        <SelectTrigger aria-label="Categoria" className="w-full sm:w-56"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value="todos">Todas as categorias</SelectItem>{Object.entries(CATEGORIAS).map(([v, n]) => <SelectItem key={v} value={v}>{n}</SelectItem>)}</SelectContent>
      </Select>
      <Select name="uf" defaultValue={valores.uf ?? "todos"}>
        <SelectTrigger aria-label="Estado" className="w-full sm:w-36"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value="todos">Brasil</SelectItem>{UFS.map((uf) => <SelectItem key={uf} value={uf}>{uf}</SelectItem>)}</SelectContent>
      </Select>
      <Button type="submit" className="h-10" disabled={carregando}>{carregando ? "Buscando…" : "Buscar"}</Button>
    </form>
  );
}

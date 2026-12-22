"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Confirmar } from "@/components/base/confirmar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api/cliente";
import type { Anotacao, Usuario } from "@/lib/api/tipos";
import { formatarDataHora } from "@/lib/formato";

export function Anotacoes({ licitacao, usuario }: { licitacao: number; usuario: Usuario }) {
  const [texto, setTexto] = useState("");
  const cliente = useQueryClient();
  const chave = ["anotacoes", licitacao];
  const lista = useQuery({ queryKey: chave, queryFn: () => api<{ data: Anotacao[] }>("GET", `contratacoes/${licitacao}/anotacoes`) });
  const opcoes = { onError: (e: Error) => { toast.error(e.message); } };
  const criar = useMutation({
    mutationFn: () => api("POST", `contratacoes/${licitacao}/anotacoes`, { texto: texto.trim() }),
    onSuccess: () => { setTexto(""); return cliente.invalidateQueries({ queryKey: chave }); },
    ...opcoes,
  });
  const apagar = useMutation({
    mutationFn: (id: number) => api("DELETE", `anotacoes/${id}`),
    onSuccess: () => cliente.invalidateQueries({ queryKey: chave }),
    ...opcoes,
  });

  return (
    <div className="space-y-4">
      <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); if (texto.trim()) criar.mutate(); }}>
        <Textarea value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={5000} rows={3} aria-label="Nova anotação" placeholder="Ex.: pedir esclarecimento sobre o prazo de entrega" />
        <Button type="submit" disabled={!texto.trim() || criar.isPending}>{criar.isPending ? "Salvando…" : "Salvar anotação"}</Button>
      </form>
      {lista.isPending && <Skeleton className="h-12" />}
      {lista.isError && <p className="text-sm">Não foi possível carregar as anotações. <button type="button" className="font-medium text-primary underline" onClick={() => lista.refetch()}>Tentar de novo</button></p>}
      <ul className="divide-y">
        {lista.data?.data.map((a) => (
          <li key={a.id} className="flex items-start justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="text-sm break-words whitespace-pre-wrap">{a.texto}</p>
              <p className="mt-1 text-xs text-muted-foreground">{a.autor}, {formatarDataHora(a.criada_em)}</p>
            </div>
            {(a.autor_id === usuario.id || usuario.admin) && (
              <Confirmar titulo="Apagar esta anotação?" descricao="Ela deixa de aparecer para toda a equipe." acao="Apagar" aoConfirmar={() => apagar.mutate(a.id)}>
                <Button variant="ghost" size="icon" aria-label="Apagar anotação"><Trash2 /></Button>
              </Confirmar>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

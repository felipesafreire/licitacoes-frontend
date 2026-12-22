"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { ariaCampo, Campo } from "@/components/base/campo";
import { Confirmar } from "@/components/base/confirmar";
import { Marcacoes } from "@/components/base/opcoes";
import { Secao } from "@/components/base/secao";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api/cliente";
import { Anexo } from "./anexo";
import type { Atestado, Categoria } from "@/lib/api/tipos";
import { CATEGORIAS } from "@/lib/rotulos";
import { useSalvar } from "@/lib/usar-salvar";

const esquema = z.object({
  descricao: z.string().trim().min(1, "Descreva o serviço."),
  cliente: z.string().trim().min(1, "Informe quem emitiu."),
  meses: z.union([z.literal("").transform(() => null), z.coerce.number("Informe um número.").int("Use um número inteiro.")]),
  categorias: z.array(z.custom<Categoria>()).min(1, "Marque ao menos uma categoria."),
});

export function Atestados({ atestados, admin }: { atestados: Atestado[]; admin: boolean }) {
  const [editando, setEditando] = useState<Atestado | "novo" | null>(null);
  const remover = useSalvar((id: number) => api("DELETE", `atestados/${id}`), { sucesso: "Atestado removido. As notas estão sendo recalculadas." });

  return (
    <Secao titulo="Atestados da empresa" descricao="Quando uma licitação exige atestado, ter um da mesma categoria aumenta a nota.">
      <ul className="divide-y">
        {atestados.map((a) => (
          <li key={a.id} className="flex items-start justify-between gap-4 py-4 first:pt-0">
            <div className="min-w-0 text-sm">
              <p className="font-semibold break-words">{a.descricao}</p>
              <p className="mt-1 text-muted-foreground">{a.cliente}{a.meses && `, ${a.meses} ${a.meses === 1 ? "mês" : "meses"}`}</p>
              <p className="mt-1 text-muted-foreground">{a.categorias.map((c) => CATEGORIAS[c]).join(", ")}</p>
              <Anexo tipo="atestados" id={a.id} nome={a.descricao} arquivo={a.arquivo} admin={admin} />
            </div>
            {admin && (
              <div className="flex shrink-0">
                <Button variant="ghost" size="icon" aria-label={`Editar ${a.descricao}`} onClick={() => setEditando(a)}><Pencil /></Button>
                <Confirmar titulo="Remover este atestado?" descricao="O arquivo também é apagado, e as notas serão recalculadas sem ele." acao="Remover" aoConfirmar={() => remover.mutate(a.id)}>
                  <Button variant="ghost" size="icon" aria-label={`Remover ${a.descricao}`}><Trash2 /></Button>
                </Confirmar>
              </div>
            )}
          </li>
        ))}
        {atestados.length === 0 && <li className="pb-4 text-sm text-muted-foreground">Nenhum atestado cadastrado.</li>}
      </ul>
      {admin && <Button variant="outline" onClick={() => setEditando("novo")}><Plus /> Adicionar atestado</Button>}
      <Dialog open={editando !== null} onOpenChange={(aberto) => !aberto && setEditando(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader><DialogTitle>{editando === "novo" ? "Adicionar atestado" : "Editar atestado"}</DialogTitle><DialogDescription>Use o texto do documento emitido pelo cliente.</DialogDescription></DialogHeader>
          {editando && <FormularioAtestado atestado={editando === "novo" ? null : editando} fechar={() => setEditando(null)} />}
        </DialogContent>
      </Dialog>
    </Secao>
  );
}

function FormularioAtestado({ atestado, fechar }: { atestado: Atestado | null; fechar: () => void }) {
  const { register, control, handleSubmit, setError, formState: { errors } } = useForm({
    resolver: zodResolver(esquema),
    defaultValues: { descricao: atestado?.descricao ?? "", cliente: atestado?.cliente ?? "", meses: atestado?.meses ?? "", categorias: atestado?.categorias ?? [] } as z.input<typeof esquema>,
  });
  const salvar = useSalvar((d: z.output<typeof esquema>) => (atestado ? api("PUT", `atestados/${atestado.id}`, d) : api("POST", "atestados", d)), { sucesso: "Atestado salvo. As notas estão sendo recalculadas.", setError, aoConcluir: fechar });

  return (
    <form onSubmit={handleSubmit((d) => salvar.mutate(d))} noValidate className="space-y-5">
      <Campo id="descricao" rotulo="Serviço prestado" erro={errors.descricao?.message}><Textarea rows={3} maxLength={500} {...ariaCampo("descricao", errors.descricao?.message)} {...register("descricao")} /></Campo>
      <Campo id="cliente" rotulo="Quem emitiu" erro={errors.cliente?.message}><Input maxLength={255} {...ariaCampo("cliente", errors.cliente?.message)} {...register("cliente")} /></Campo>
      <Campo id="meses" rotulo="Duração em meses" ajuda="Opcional." erro={errors.meses?.message}><Input type="number" min={1} {...ariaCampo("meses", errors.meses?.message)} {...register("meses")} /></Campo>
      <Controller control={control} name="categorias" render={({ field }) => <Marcacoes legenda="Categorias comprovadas" opcoes={Object.entries(CATEGORIAS) as [Categoria, string][]} valor={field.value} onChange={field.onChange} erro={errors.categorias?.message} />} />
      <Button type="submit" size="lg" className="w-full" disabled={salvar.isPending}>{salvar.isPending ? "Salvando…" : "Salvar atestado"}</Button>
    </form>
  );
}

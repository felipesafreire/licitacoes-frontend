"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { ariaCampo, Campo } from "@/components/base/campo";
import { Confirmar } from "@/components/base/confirmar";
import { Secao } from "@/components/base/secao";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/api/cliente";
import { Anexo } from "./anexo";
import type { DocumentoEmpresa, Documentos } from "@/lib/api/tipos";
import { formatarData } from "@/lib/formato";
import { useSalvar } from "@/lib/usar-salvar";

const esquema = z.object({
  tipo: z.string().min(1, "Escolha o documento."),
  descricao: z.string().trim().transform((v) => v || null),
  validade: z.string().transform((v) => v || null),
}).refine((d) => d.tipo !== "outro" || d.descricao, { path: ["descricao"], message: "Diga qual é o documento." });

export function DocumentosDaEmpresa({ data: documentos, tipos, admin }: Documentos & { admin: boolean }) {
  const [editando, setEditando] = useState<DocumentoEmpresa | "novo" | null>(null);
  const remover = useSalvar((id: number) => api("DELETE", `documentos/${id}`), { sucesso: "Documento removido." });

  return (
    <Secao titulo="Documentos da empresa" descricao="Informe o que a empresa tem em dia. O checklist de cada proposta avisa o que falta ou vence antes do encerramento. Guarde também o arquivo, em PDF ou imagem de até 10 MB.">
      <ul className="divide-y">
        {documentos.map((d) => (
          <li key={d.id} className="flex items-start justify-between gap-4 py-4 first:pt-0">
            <div className="min-w-0 text-sm">
              <p className="font-semibold break-words">{d.nome}</p>
              <p className={`mt-1 ${d.situacao === "vencido" ? "font-medium text-critico" : "text-muted-foreground"}`}>{!d.validade ? "Sem validade informada" : `${d.situacao === "vencido" ? "Venceu" : "Válido até"} ${d.situacao === "vencido" ? "em " : ""}${formatarData(d.validade)}`}</p>
              <Anexo tipo="documentos" id={d.id} nome={d.nome} arquivo={d.arquivo} admin={admin} />
            </div>
            {admin && (
              <div className="flex shrink-0">
                <Button variant="ghost" size="icon" aria-label={`Editar ${d.nome}`} onClick={() => setEditando(d)}><Pencil /></Button>
                <Confirmar titulo="Remover este documento?" descricao="O arquivo também é apagado, e os checklists deixam de considerá-lo." acao="Remover" aoConfirmar={() => remover.mutate(d.id)}>
                  <Button variant="ghost" size="icon" aria-label={`Remover ${d.nome}`}><Trash2 /></Button>
                </Confirmar>
              </div>
            )}
          </li>
        ))}
        {documentos.length === 0 && <li className="pb-4 text-sm text-muted-foreground">Nenhum documento cadastrado.</li>}
      </ul>
      {admin && <Button variant="outline" onClick={() => setEditando("novo")}><Plus /> Adicionar documento</Button>}
      <Dialog open={editando !== null} onOpenChange={(aberto) => !aberto && setEditando(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader><DialogTitle>{editando === "novo" ? "Adicionar documento" : "Editar documento"}</DialogTitle><DialogDescription>Use a data de validade impressa no documento.</DialogDescription></DialogHeader>
          {editando && <FormularioDocumento documento={editando === "novo" ? null : editando} tipos={tipos} fechar={() => setEditando(null)} />}
        </DialogContent>
      </Dialog>
    </Secao>
  );
}

function FormularioDocumento({ documento, tipos, fechar }: { documento: DocumentoEmpresa | null; tipos: Documentos["tipos"]; fechar: () => void }) {
  const { register, control, handleSubmit, setError, formState: { errors } } = useForm({
    resolver: zodResolver(esquema),
    defaultValues: { tipo: documento?.tipo ?? "", descricao: documento?.descricao ?? "", validade: documento?.validade ?? "" } as z.input<typeof esquema>,
  });
  const salvar = useSalvar((d: z.output<typeof esquema>) => (documento ? api("PUT", `documentos/${documento.id}`, d) : api("POST", "documentos", d)), { sucesso: "Documento salvo.", setError, aoConcluir: fechar });

  return (
    <form onSubmit={handleSubmit((d) => salvar.mutate(d))} noValidate className="space-y-5">
      <Campo id="tipo" rotulo="Documento" erro={errors.tipo?.message}>
        <Controller control={control} name="tipo" render={({ field }) => (
          <Select value={field.value} onValueChange={field.onChange}>
            <SelectTrigger className="w-full" {...ariaCampo("tipo", errors.tipo?.message)}><SelectValue placeholder="Escolha" /></SelectTrigger>
            <SelectContent>{tipos.map((t) => <SelectItem key={t.valor} value={t.valor}>{t.nome}</SelectItem>)}</SelectContent>
          </Select>
        )} />
      </Campo>
      <Campo id="descricao" rotulo="Descrição" ajuda="Opcional, exceto para “Outro”." erro={errors.descricao?.message}><Input maxLength={255} {...ariaCampo("descricao", errors.descricao?.message)} {...register("descricao")} /></Campo>
      <Campo id="validade" rotulo="Válido até" ajuda="Deixe em branco se não vence." erro={errors.validade?.message}><Input type="date" {...ariaCampo("validade", errors.validade?.message)} {...register("validade")} /></Campo>
      <Button type="submit" size="lg" className="w-full" disabled={salvar.isPending}>{salvar.isPending ? "Salvando…" : "Salvar documento"}</Button>
    </form>
  );
}

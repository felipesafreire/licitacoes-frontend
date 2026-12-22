"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ClipboardList, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { ariaCampo, Campo } from "@/components/base/campo";
import { Confirmar } from "@/components/base/confirmar";
import { Secao } from "@/components/base/secao";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { OrigemDoTrecho } from "@/features/licitacoes/exigencias";
import { api } from "@/lib/api/cliente";
import type { Etapa, ItemChecklist, Participacao, RespostaParticipacao } from "@/lib/api/tipos";
import { formatarData } from "@/lib/formato";
import { ETAPAS } from "@/lib/rotulos";
import { useSalvar } from "@/lib/usar-salvar";

const esquema = z.object({
  etapa: z.custom<Etapa>(),
  valor_proposta: z.union([z.literal("").transform(() => null), z.coerce.number("Informe um número.").min(0, "Não pode ser negativo.")]),
  responsavel_id: z.string().transform((v) => (v === "ninguem" ? null : Number(v))),
  observacao: z.string().trim().transform((v) => v || null),
});

export function PainelParticipacao({ licitacao, resposta: { data: p, equipe } }: { licitacao: number; resposta: RespostaParticipacao }) {
  const rota = `contratacoes/${licitacao}/participacao`;
  const comecar = useSalvar(() => api("PUT", rota, { etapa: "preparando" }), { sucesso: "Participação criada com o checklist de documentos." });

  if (!p) {
    return (
      <Secao titulo="Participação" descricao="Monte a proposta em PDF, com os itens já preenchidos, e o checklist de documentos a partir do edital.">
        <Button size="lg" disabled={comecar.isPending} onClick={() => comecar.mutate(undefined)}><ClipboardList /> Vou participar</Button>
      </Secao>
    );
  }
  return (
    <>
      <Secao titulo="Participação"><Acompanhamento key={`${p.atualizada_em}-${p.valor_proposta}`} rota={rota} participacao={p} equipe={equipe} /></Secao>
      <Checklist rota={rota} itens={p.itens} />
    </>
  );
}

function Acompanhamento({ rota, participacao: p, equipe }: { rota: string; participacao: Participacao; equipe: RespostaParticipacao["equipe"] }) {
  const { register, control, handleSubmit, setError, formState: { errors } } = useForm({
    resolver: zodResolver(esquema),
    defaultValues: { etapa: p.etapa, valor_proposta: p.valor_proposta ?? "", responsavel_id: String(p.responsavel?.id ?? "ninguem"), observacao: p.observacao ?? "" } as z.input<typeof esquema>,
  });
  const salvar = useSalvar((d: z.output<typeof esquema>) => api("PUT", rota, d), { sucesso: "Participação salva.", setError });
  const remover = useSalvar(() => api("DELETE", rota), { sucesso: "Participação removida." });
  // Quem saiu da equipe continua aparecendo até alguém trocar.
  const pessoas = p.responsavel && !equipe.some((e) => e.id === p.responsavel!.id) ? [...equipe, p.responsavel] : equipe;

  return (
    <form onSubmit={handleSubmit((d) => salvar.mutate(d))} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Campo id="etapa" rotulo="Etapa" erro={errors.etapa?.message}>
          <Controller control={control} name="etapa" render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="etapa" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{Object.entries(ETAPAS).map(([v, nome]) => <SelectItem key={v} value={v}>{nome}</SelectItem>)}</SelectContent>
            </Select>
          )} />
        </Campo>
        <Campo id="responsavel_id" rotulo="Responsável" erro={errors.responsavel_id?.message}>
          <Controller control={control} name="responsavel_id" render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="responsavel_id" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="ninguem">Ninguém</SelectItem>{pessoas.map((e) => <SelectItem key={e.id} value={String(e.id)}>{e.nome}</SelectItem>)}</SelectContent>
            </Select>
          )} />
        </Campo>
        <Campo id="valor_proposta" rotulo="Valor da proposta (R$)" erro={errors.valor_proposta?.message}>
          <Input type="number" min={0} step="0.01" inputMode="decimal" {...ariaCampo("valor_proposta", errors.valor_proposta?.message)} {...register("valor_proposta")} />
        </Campo>
      </div>
      <Campo id="observacao" rotulo="Observação" erro={errors.observacao?.message}><Textarea rows={2} maxLength={2000} {...ariaCampo("observacao", errors.observacao?.message)} {...register("observacao")} /></Campo>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="lg" disabled={salvar.isPending}>{salvar.isPending ? "Salvando…" : "Salvar participação"}</Button>
        <Confirmar titulo="Remover esta participação?" descricao="O checklist e os dados da proposta serão apagados para toda a equipe." acao="Remover" aoConfirmar={() => remover.mutate(undefined)}>
          <Button type="button" size="lg" variant="ghost">Remover</Button>
        </Confirmar>
      </div>
    </form>
  );
}

function naEmpresa({ na_empresa: d }: ItemChecklist): { texto: string; alerta: boolean } | null {
  if (!d) return null;
  const validade = d.validade && formatarData(d.validade);
  switch (d.situacao) {
    case "ausente": return { texto: "Sem documento cadastrado em Ajustes", alerta: false };
    case "vencido": return { texto: `Documento da empresa venceu em ${validade}`, alerta: true };
    case "vence_antes": return { texto: `Documento da empresa vence em ${validade}, antes do encerramento`, alerta: true };
    case "valido": return { texto: validade ? `Documento da empresa válido até ${validade}` : "Documento da empresa cadastrado", alerta: false };
  }
}

function Checklist({ rota, itens }: { rota: string; itens: ItemChecklist[] }) {
  const [descricao, setDescricao] = useState("");
  const [prazo, setPrazo] = useState("");
  const criar = useSalvar(() => api("POST", `${rota}/itens`, { descricao: descricao.trim(), prazo: prazo || null }), { sucesso: "Item incluído.", aoConcluir: () => { setDescricao(""); setPrazo(""); } });
  const marcar = useSalvar(({ id, concluido }: { id: number; concluido: boolean }) => api("PUT", `checklist/${id}`, { concluido }), { sucesso: "Checklist atualizado." });
  const remover = useSalvar((id: number) => api("DELETE", `checklist/${id}`), { sucesso: "Item removido." });
  const prontos = itens.filter((i) => i.concluido).length;

  return (
    <Secao titulo={`Checklist de documentos (${prontos} de ${itens.length})`} descricao="Itens com trecho foram encontrados no edital. Os demais são os que a lei costuma pedir: confirme no edital.">
      <ul className="divide-y">
        {itens.map((i) => {
          const empresa = naEmpresa(i);
          const marcado = marcar.isPending && marcar.variables.id === i.id ? marcar.variables.concluido : i.concluido;
          return (
            <li key={i.id} className="flex items-start gap-3 py-3 first:pt-0">
              <Checkbox id={`item-${i.id}`} className="mt-0.5" checked={marcado} disabled={marcar.isPending} onCheckedChange={(v) => marcar.mutate({ id: i.id, concluido: v === true })} />
              <div className="min-w-0 flex-1 text-sm">
                <Label htmlFor={`item-${i.id}`} className={`leading-snug break-words ${marcado ? "text-muted-foreground line-through" : ""}`}>{i.descricao}</Label>
                {i.prazo && <p className="mt-1">Até {formatarData(i.prazo)}</p>}
                {empresa && <p className={`mt-1 ${empresa.alerta ? "font-medium text-alerta" : "text-muted-foreground"}`}>{empresa.texto}</p>}
                {i.na_empresa?.documento_id && <a href={`/api/v1/documentos/${i.na_empresa.documento_id}/arquivo`} download className="mt-1 inline-block font-medium text-primary underline-offset-4 hover:underline">Baixar documento da empresa</a>}
                <OrigemDoTrecho origem={i} />
              </div>
              <Confirmar titulo="Remover este item?" descricao="Ele sai do checklist de toda a equipe." acao="Remover" aoConfirmar={() => remover.mutate(i.id)}>
                <Button variant="ghost" size="icon" aria-label={`Remover ${i.descricao}`}><Trash2 /></Button>
              </Confirmar>
            </li>
          );
        })}
      </ul>
      <form className="mt-4 grid gap-3 border-t pt-4 sm:grid-cols-[1fr_10rem_auto] sm:items-end" onSubmit={(e) => { e.preventDefault(); if (descricao.trim()) criar.mutate(undefined); }}>
        <Campo id="item-descricao" rotulo="Novo item"><Input id="item-descricao" value={descricao} maxLength={255} onChange={(e) => setDescricao(e.target.value)} /></Campo>
        <Campo id="item-prazo" rotulo="Prazo (opcional)"><Input id="item-prazo" type="date" value={prazo} onChange={(e) => setPrazo(e.target.value)} /></Campo>
        <Button type="submit" variant="outline" className="h-10" disabled={!descricao.trim() || criar.isPending}><Plus /> Incluir</Button>
      </form>
    </Secao>
  );
}

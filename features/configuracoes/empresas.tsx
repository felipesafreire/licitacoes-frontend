"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { ariaCampo, Campo } from "@/components/base/campo";
import { Alternador } from "@/components/base/opcoes";
import { Secao } from "@/components/base/secao";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/api/cliente";
import type { Empresa, Plano } from "@/lib/api/tipos";
import { formatarData } from "@/lib/formato";
import { useSalvar } from "@/lib/usar-salvar";

const nome = z.string().trim().min(1, "Informe o nome.");
const nova = z.object({ nome, admin_nome: nome, admin_email: z.email("Informe um e-mail válido."), admin_senha: z.string().min(12, "Use pelo menos 12 caracteres.") });
const existente = z.object({
  nome,
  ativa: z.boolean(),
  plano_id: z.string().transform((v) => (v === "nenhum" ? null : Number(v))),
  acesso_ate: z.string().transform((v) => v || null),
});

export function Empresas({ empresas, planos, minha }: { empresas: Empresa[]; planos: Plano[]; minha: number }) {
  const [editando, setEditando] = useState<Empresa | "nova" | null>(null);
  const fechar = () => setEditando(null);

  return (
    <Secao titulo="Empresas" descricao="Cada empresa tem equipe, perfil de busca, notas e propostas próprios. As licitações e as palavras-chave são compartilhadas.">
      <ul className="divide-y">
        {empresas.map((e) => (
          <li key={e.id} className="flex items-start justify-between gap-4 py-4 first:pt-0">
            <div className="min-w-0 text-sm">
              <p className="font-semibold break-words">{e.nome}{e.id === minha && " (a sua)"}</p>
              <p className="mt-1 text-muted-foreground">{e.usuarios} {e.usuarios === 1 ? "pessoa" : "pessoas"}{!e.ativa && <span className="font-medium text-alerta">, desativada</span>}</p>
              <p className="mt-1 text-muted-foreground">{[e.plano, e.acesso_ate ? `acesso até ${formatarData(e.acesso_ate)}` : "acesso sem prazo", e.recorrente && "cobrança mensal ligada"].filter(Boolean).join(", ")}</p>
            </div>
            <Button variant="ghost" size="icon" aria-label={`Editar ${e.nome}`} onClick={() => setEditando(e)}><Pencil /></Button>
          </li>
        ))}
      </ul>
      <Button variant="outline" onClick={() => setEditando("nova")}><Plus /> Adicionar empresa</Button>
      <Dialog open={editando !== null} onOpenChange={(aberto) => !aberto && fechar()}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader><DialogTitle>{editando === "nova" ? "Adicionar empresa" : "Editar empresa"}</DialogTitle><DialogDescription>{editando === "nova" ? "Crie também a primeira pessoa, que administra a empresa." : "Desativar bloqueia o acesso de toda a equipe e para os alertas e a cobrança. Nada é apagado."}</DialogDescription></DialogHeader>
          {editando === "nova" ? <NovaEmpresa fechar={fechar} /> : editando && <EditarEmpresa empresa={editando} planos={planos} propria={editando.id === minha} fechar={fechar} />}
        </DialogContent>
      </Dialog>
    </Secao>
  );
}

function NovaEmpresa({ fechar }: { fechar: () => void }) {
  const { register, handleSubmit, setError, formState: { errors } } = useForm({ resolver: zodResolver(nova), defaultValues: { nome: "", admin_nome: "", admin_email: "", admin_senha: "" } });
  const salvar = useSalvar((d: z.output<typeof nova>) => api("POST", "empresas", d), { sucesso: "Empresa criada. As notas dela aparecem em instantes.", setError, aoConcluir: fechar });
  const campo = (id: keyof z.input<typeof nova>, rotulo: string, props: React.ComponentProps<typeof Input> = {}, ajuda?: string) => (
    <Campo id={id} rotulo={rotulo} ajuda={ajuda} erro={errors[id]?.message}><Input maxLength={200} autoComplete="off" {...props} {...ariaCampo(id, errors[id]?.message)} {...register(id)} /></Campo>
  );

  return (
    <form onSubmit={handleSubmit((d) => salvar.mutate(d))} noValidate className="space-y-5">
      {campo("nome", "Nome da empresa")}
      {campo("admin_nome", "Nome de quem administra")}
      {campo("admin_email", "E-mail de quem administra", { type: "email" })}
      {campo("admin_senha", "Senha inicial", { type: "password", autoComplete: "new-password" }, "Pelo menos 12 caracteres.")}
      <Button type="submit" size="lg" className="w-full" disabled={salvar.isPending}>{salvar.isPending ? "Criando…" : "Criar empresa"}</Button>
    </form>
  );
}

function EditarEmpresa({ empresa, planos, propria, fechar }: { empresa: Empresa; planos: Plano[]; propria: boolean; fechar: () => void }) {
  const { register, control, handleSubmit, setError, formState: { errors } } = useForm({ resolver: zodResolver(existente), defaultValues: { nome: empresa.nome, ativa: empresa.ativa, plano_id: String(empresa.plano_id ?? "nenhum"), acesso_ate: empresa.acesso_ate ?? "" } as z.input<typeof existente> });
  const salvar = useSalvar((d: z.output<typeof existente>) => api("PUT", `empresas/${empresa.id}`, d), { sucesso: "Empresa salva.", setError, aoConcluir: fechar });

  return (
    <form onSubmit={handleSubmit((d) => salvar.mutate(d))} noValidate className="space-y-5">
      <Campo id="nome" rotulo="Nome da empresa" erro={errors.nome?.message}><Input maxLength={200} {...ariaCampo("nome", errors.nome?.message)} {...register("nome")} /></Campo>
      <Campo id="plano_id" rotulo="Plano" erro={errors.plano_id?.message}>
        <Controller control={control} name="plano_id" render={({ field }) => (
          <Select value={field.value} onValueChange={field.onChange}>
            <SelectTrigger id="plano_id" className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="nenhum">Nenhum</SelectItem>{planos.map((p) => <SelectItem key={p.id} value={String(p.id)}>{p.nome}</SelectItem>)}</SelectContent>
          </Select>
        )} />
      </Campo>
      <Campo id="acesso_ate" rotulo="Acesso até" ajuda="Em branco, o acesso não tem prazo. Pagamentos pela internet ajustam esta data sozinhos." erro={errors.acesso_ate?.message}><Input type="date" {...ariaCampo("acesso_ate", errors.acesso_ate?.message)} {...register("acesso_ate")} /></Campo>
      {!propria && <Controller control={control} name="ativa" render={({ field }) => <Alternador id="ativa" rotulo="Empresa ativa" valor={field.value} onChange={field.onChange} />} />}
      <Button type="submit" size="lg" className="w-full" disabled={salvar.isPending}>{salvar.isPending ? "Salvando…" : "Salvar empresa"}</Button>
    </form>
  );
}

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
import { api } from "@/lib/api/cliente";
import type { Pessoa } from "@/lib/api/tipos";
import { useSalvar } from "@/lib/usar-salvar";

const base = z.object({
  nome: z.string().trim().min(1, "Informe o nome."),
  email: z.email("Informe um e-mail válido."),
  senha: z.string().min(12, "Use pelo menos 12 caracteres."),
  admin: z.boolean(),
  ativo: z.boolean(),
});
const edicao = base.extend({ senha: z.union([z.literal("").transform(() => null), base.shape.senha]) });
type Entrada = z.input<typeof base>;

export function Equipe({ pessoas, eu }: { pessoas: Pessoa[]; eu: number }) {
  const [editando, setEditando] = useState<Pessoa | "nova" | null>(null);

  return (
    <Secao titulo="Equipe" descricao="Quem acessa o radar por esta empresa. Administradores mudam os ajustes e cadastram pessoas.">
      <ul className="divide-y">
        {pessoas.map((p) => (
          <li key={p.id} className="flex items-start justify-between gap-4 py-4 first:pt-0">
            <div className="min-w-0 text-sm">
              <p className="font-semibold break-words">{p.nome}{p.id === eu && " (você)"}</p>
              <p className="mt-1 break-words text-muted-foreground">{p.email}</p>
              <p className="mt-1 text-muted-foreground">{p.admin ? "Administrador" : "Usuário"}{!p.ativo && <span className="font-medium text-alerta">, sem acesso</span>}</p>
            </div>
            <Button variant="ghost" size="icon" aria-label={`Editar ${p.nome}`} onClick={() => setEditando(p)}><Pencil /></Button>
          </li>
        ))}
      </ul>
      <Button variant="outline" onClick={() => setEditando("nova")}><Plus /> Adicionar pessoa</Button>
      <Dialog open={editando !== null} onOpenChange={(aberto) => !aberto && setEditando(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader><DialogTitle>{editando === "nova" ? "Adicionar pessoa" : "Editar pessoa"}</DialogTitle><DialogDescription>O radar não envia convite: combine a senha inicial com a pessoa, que pode trocá-la em Ajustes.</DialogDescription></DialogHeader>
          {editando && <FormularioPessoa pessoa={editando === "nova" ? null : editando} propria={editando !== "nova" && editando.id === eu} fechar={() => setEditando(null)} />}
        </DialogContent>
      </Dialog>
    </Secao>
  );
}

function FormularioPessoa({ pessoa, propria, fechar }: { pessoa: Pessoa | null; propria: boolean; fechar: () => void }) {
  const { register, control, handleSubmit, setError, formState: { errors } } = useForm<Entrada, unknown, z.output<typeof edicao>>({
    resolver: zodResolver(pessoa ? edicao : base),
    defaultValues: { nome: pessoa?.nome ?? "", email: pessoa?.email ?? "", senha: "", admin: pessoa?.admin ?? false, ativo: pessoa?.ativo ?? true },
  });
  const salvar = useSalvar((d: z.output<typeof edicao>) => (pessoa ? api("PUT", `usuarios/${pessoa.id}`, d) : api("POST", "usuarios", d)), { sucesso: "Pessoa salva.", setError, aoConcluir: fechar });
  const chave = (nome: "admin" | "ativo", rotulo: string, ajuda: string) => (
    <Controller control={control} name={nome} render={({ field }) => <Alternador id={nome} rotulo={rotulo} ajuda={ajuda} valor={field.value} onChange={field.onChange} />} />
  );

  return (
    <form onSubmit={handleSubmit((d) => salvar.mutate(d))} noValidate className="space-y-5">
      <Campo id="nome" rotulo="Nome" erro={errors.nome?.message}><Input maxLength={255} autoComplete="off" {...ariaCampo("nome", errors.nome?.message)} {...register("nome")} /></Campo>
      <Campo id="email" rotulo="E-mail" erro={errors.email?.message}><Input type="email" maxLength={255} autoComplete="off" {...ariaCampo("email", errors.email?.message)} {...register("email")} /></Campo>
      {!propria && <Campo id="senha" rotulo={pessoa ? "Nova senha" : "Senha inicial"} ajuda={pessoa ? "Deixe em branco para manter a atual." : "Pelo menos 12 caracteres."} erro={errors.senha?.message}><Input type="password" autoComplete="new-password" {...ariaCampo("senha", errors.senha?.message)} {...register("senha")} /></Campo>}
      {!propria && <div className="divide-y">{chave("admin", "Administrador", "Pode mudar ajustes e cadastrar pessoas.")}{chave("ativo", "Acesso liberado", "Desligar encerra a sessão na hora.")}</div>}
      <Button type="submit" size="lg" className="w-full" disabled={salvar.isPending}>{salvar.isPending ? "Salvando…" : "Salvar pessoa"}</Button>
    </form>
  );
}

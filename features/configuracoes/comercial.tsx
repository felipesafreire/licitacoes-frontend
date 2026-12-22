"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { Aviso } from "@/components/base/aviso";
import { ariaCampo, Campo } from "@/components/base/campo";
import { Alternador } from "@/components/base/opcoes";
import { PrecoDoPlano } from "@/components/base/preco-do-plano";
import { Secao } from "@/components/base/secao";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api/cliente";
import type { ConfiguracaoComercial, Plano } from "@/lib/api/tipos";
import { useSalvar } from "@/lib/usar-salvar";

const abertura = z.object({
  cadastro_aberto: z.boolean(),
  dias_teste: z.coerce.number("Informe um número.").int("Use um número inteiro.").min(1, "Pelo menos 1 dia.").max(90, "No máximo 90 dias."),
  url_termos: z.string().trim().transform((v) => v || null),
}).refine((d) => !d.cadastro_aberto || d.url_termos, { path: ["url_termos"], message: "Informe o endereço dos termos para abrir o cadastro." });

export function Comercial({ config: c, planos }: { config: ConfiguracaoComercial; planos: Plano[] }) {
  const [editando, setEditando] = useState<Plano | "novo" | null>(null);
  const { register, control, handleSubmit, setError, formState: { errors } } = useForm({ resolver: zodResolver(abertura), defaultValues: { ...c, url_termos: c.url_termos ?? "" } as z.input<typeof abertura> });
  const salvar = useSalvar((d: z.output<typeof abertura>) => api("PUT", "configuracoes/comercial", d), { sucesso: "Cadastro salvo.", setError });

  return (
    <div className="space-y-6">
      {!c.pagamento_online && <Aviso>Falta a chave do Asaas no servidor. Sem ela, ninguém paga pela internet: defina o prazo de cada cliente em Empresas.</Aviso>}
      <Secao titulo="Cadastro de novos clientes" descricao="Aberto, qualquer pessoa cria uma empresa e usa o radar durante o teste. A conta só nasce depois de confirmar o e-mail.">
        <form onSubmit={handleSubmit((d) => salvar.mutate(d))} noValidate className="space-y-4">
          <Controller control={control} name="cadastro_aberto" render={({ field }) => <Alternador id="cadastro_aberto" rotulo="Cadastro aberto" valor={field.value} onChange={field.onChange} />} />
          <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
            <Campo id="dias_teste" rotulo="Dias de teste" erro={errors.dias_teste?.message}><Input type="number" min={1} max={90} {...ariaCampo("dias_teste", errors.dias_teste?.message)} {...register("dias_teste")} /></Campo>
            <Campo id="url_termos" rotulo="Endereço dos termos de uso e privacidade" erro={errors.url_termos?.message}><Input type="url" maxLength={500} placeholder="https://" {...ariaCampo("url_termos", errors.url_termos?.message)} {...register("url_termos")} /></Campo>
          </div>
          <Button type="submit" size="lg" disabled={salvar.isPending}>{salvar.isPending ? "Salvando…" : "Salvar cadastro"}</Button>
        </form>
      </Secao>
      <Secao titulo="Planos" descricao="Mudar o preço vale para assinaturas novas. Quem já assina continua pagando o valor contratado.">
        <ul className="divide-y text-sm">
          {planos.map((p) => (
            <li key={p.id} className="flex items-center gap-3 py-4 first:pt-0">
              <div className="min-w-0 flex-1"><PrecoDoPlano plano={p} />{!p.ativo && <p className="mt-1 font-medium text-alerta">Fora de venda</p>}</div>
              <Button variant="ghost" size="icon" aria-label={`Editar plano ${p.nome}`} onClick={() => setEditando(p)}><Pencil /></Button>
            </li>
          ))}
          {planos.length === 0 && <li className="pb-4 text-muted-foreground">Nenhum plano cadastrado.</li>}
        </ul>
        <Button variant="outline" onClick={() => setEditando("novo")}><Plus /> Adicionar plano</Button>
      </Secao>
      <Dialog open={editando !== null} onOpenChange={(aberto) => !aberto && setEditando(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader><DialogTitle>{editando === "novo" ? "Adicionar plano" : "Editar plano"}</DialogTitle><DialogDescription>A cobrança é mensal.</DialogDescription></DialogHeader>
          {editando && <FormularioPlano plano={editando === "novo" ? null : editando} fechar={() => setEditando(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

const esquema = z.object({
  nome: z.string().trim().min(1, "Informe o nome."),
  preco: z.coerce.number("Informe um número.").min(1, "Use pelo menos R$ 1,00."),
  limite_usuarios: z.union([z.literal("").transform(() => null), z.coerce.number("Informe um número.").int("Use um número inteiro.").min(1, "Pelo menos 1 pessoa.")]),
  ativo: z.boolean(),
});

function FormularioPlano({ plano, fechar }: { plano: Plano | null; fechar: () => void }) {
  const { register, control, handleSubmit, setError, formState: { errors } } = useForm({
    resolver: zodResolver(esquema),
    defaultValues: { nome: plano?.nome ?? "", preco: plano?.preco ?? "", limite_usuarios: plano?.limite_usuarios ?? "", ativo: plano?.ativo ?? true } as z.input<typeof esquema>,
  });
  const salvar = useSalvar((d: z.output<typeof esquema>) => (plano ? api("PUT", `planos/${plano.id}`, d) : api("POST", "planos", d)), { sucesso: "Plano salvo.", setError, aoConcluir: fechar });

  return (
    <form onSubmit={handleSubmit((d) => salvar.mutate(d))} noValidate className="space-y-5">
      <Campo id="nome" rotulo="Nome do plano" erro={errors.nome?.message}><Input maxLength={100} {...ariaCampo("nome", errors.nome?.message)} {...register("nome")} /></Campo>
      <Campo id="preco" rotulo="Preço por mês (R$)" erro={errors.preco?.message}><Input type="number" min={1} step="0.01" inputMode="decimal" {...ariaCampo("preco", errors.preco?.message)} {...register("preco")} /></Campo>
      <Campo id="limite_usuarios" rotulo="Limite de pessoas" ajuda="Deixe em branco para não limitar." erro={errors.limite_usuarios?.message}><Input type="number" min={1} {...ariaCampo("limite_usuarios", errors.limite_usuarios?.message)} {...register("limite_usuarios")} /></Campo>
      <Controller control={control} name="ativo" render={({ field }) => <Alternador id="ativo" rotulo="À venda" ajuda="Desligar não muda quem já assina." valor={field.value} onChange={field.onChange} />} />
      <Button type="submit" size="lg" className="w-full" disabled={salvar.isPending}>{salvar.isPending ? "Salvando…" : "Salvar plano"}</Button>
    </form>
  );
}

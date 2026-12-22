"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { Aviso } from "@/components/base/aviso";
import { ariaCampo, Campo } from "@/components/base/campo";
import { Alternador } from "@/components/base/opcoes";
import { Secao } from "@/components/base/secao";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/api/cliente";
import type { ConfiguracaoIa } from "@/lib/api/tipos";
import { dolar } from "@/lib/formato";
import { MOTIVOS_IA } from "@/lib/rotulos";
import { useSalvar } from "@/lib/usar-salvar";

const limite = z.coerce.number("Informe um número.").min(0, "Não pode ser negativo.");
const esquema = z.object({ ativa: z.boolean(), modelo: z.string(), limite_diario_usd: limite, limite_mensal_usd: limite });

export function FormularioIa({ config: c }: { config: ConfiguracaoIa }) {
  const { register, control, handleSubmit, setError, formState: { errors } } = useForm({ resolver: zodResolver(esquema), defaultValues: c as z.input<typeof esquema> });
  const salvar = useSalvar((d: z.output<typeof esquema>) => api("PUT", "configuracoes/ia", d), { sucesso: "Configuração da IA salva.", setError });
  const campoLimite = (nome: "limite_diario_usd" | "limite_mensal_usd", rotulo: string, gasto: number) => (
    <Campo id={nome} rotulo={rotulo} ajuda={`Gasto até agora: ${dolar.format(gasto)}`} erro={errors[nome]?.message}>
      <Input type="number" min={0} step="0.01" {...ariaCampo(nome, errors[nome]?.message)} {...register(nome)} />
    </Campo>
  );

  return (
    <form onSubmit={handleSubmit((d) => salvar.mutate(d))} noValidate className="space-y-6">
      {c.impedimento && <Aviso>{MOTIVOS_IA[c.impedimento]}</Aviso>}
      <Secao titulo="Classificação por IA" descricao="A IA lê só as licitações que passaram pelas palavras-chave, resume e aponta as exigências. Ao atingir um limite, ela para e a nota segue pelas palavras-chave.">
        <Controller control={control} name="ativa" render={({ field }) => <Alternador id="ativa" rotulo="Usar IA" valor={field.value} onChange={field.onChange} />} />
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          <Campo id="modelo" rotulo="Modelo" erro={errors.modelo?.message}>
            <Controller control={control} name="modelo" render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="modelo" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>{c.modelos.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
              </Select>
            )} />
          </Campo>
          {campoLimite("limite_diario_usd", "Limite por dia (US$)", c.gasto_hoje_usd)}
          {campoLimite("limite_mensal_usd", "Limite por mês (US$)", c.gasto_mes_usd)}
        </div>
      </Secao>
      <Button type="submit" size="lg" disabled={salvar.isPending}>{salvar.isPending ? "Salvando…" : "Salvar IA"}</Button>
    </form>
  );
}

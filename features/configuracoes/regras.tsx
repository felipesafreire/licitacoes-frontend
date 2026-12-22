"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { ariaCampo, Campo } from "@/components/base/campo";
import { Confirmar } from "@/components/base/confirmar";
import { Secao } from "@/components/base/secao";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { api } from "@/lib/api/cliente";
import type { GrupoRegra, Regra } from "@/lib/api/tipos";
import { GRUPOS } from "@/lib/rotulos";
import { useSalvar } from "@/lib/usar-salvar";

const esquema = z.object({ grupo: z.custom<GrupoRegra>(), termo: z.string().trim().min(2, "Use ao menos 2 letras."), peso: z.coerce.number("Informe um número.").int("Use um número inteiro.") });
const nomes = Object.keys(GRUPOS) as GrupoRegra[];

export function Regras({ regras, admin }: { regras: Regra[]; admin: boolean }) {
  const alterar = useSalvar((r: Regra) => api("PUT", `configuracoes/regras/${r.id}`, r), { sucesso: "Regra atualizada. As licitações estão sendo reavaliadas." });
  const remover = useSalvar((id: number) => api("DELETE", `configuracoes/regras/${id}`), { sucesso: "Regra removida. As licitações estão sendo reavaliadas." });

  return (
    <div className="space-y-6">
      {admin && <NovaRegra />}
      <Secao titulo="Palavras-chave em uso" descricao="Primeira triagem de toda licitação. O peso vai de 0 a 50.">
        {nomes.map((g) => {
          const doGrupo = regras.filter((r) => r.grupo === g);
          return doGrupo.length > 0 && (
            <details key={g} className="border-t py-3 first:border-t-0 first:pt-0">
              <summary className="cursor-pointer text-sm font-semibold">{GRUPOS[g].nome} <span className="font-normal text-muted-foreground">({doGrupo.length})</span></summary>
              <p className="mt-1 text-sm text-muted-foreground">{GRUPOS[g].ajuda}</p>
              <ul className="mt-2 divide-y">
                {doGrupo.map((r) => (
                  <li key={r.id} className="flex items-center gap-3 py-2 text-sm">
                    <span className={`min-w-0 flex-1 break-words ${r.ativo ? "" : "text-muted-foreground line-through"}`}>{r.termo}</span>
                    <span className="text-muted-foreground tabular-nums">peso {r.peso}</span>
                    <Switch checked={r.ativo} disabled={!admin || alterar.isPending} aria-label={`Usar ${r.termo}`} onCheckedChange={(ativo) => alterar.mutate({ ...r, ativo })} />
                    {admin && (
                      <Confirmar titulo={`Remover “${r.termo}”?`} descricao="As licitações serão reavaliadas sem este termo. Para uma pausa, prefira desligar." acao="Remover" aoConfirmar={() => remover.mutate(r.id)}>
                        <Button variant="ghost" size="icon" aria-label={`Remover ${r.termo}`}><Trash2 /></Button>
                      </Confirmar>
                    )}
                  </li>
                ))}
              </ul>
            </details>
          );
        })}
      </Secao>
    </div>
  );
}

function NovaRegra() {
  const { register, control, handleSubmit, setError, reset, formState: { errors } } = useForm({ resolver: zodResolver(esquema), defaultValues: { grupo: "software", termo: "", peso: 10 } as z.input<typeof esquema> });
  const criar = useSalvar((d: z.output<typeof esquema>) => api("POST", "configuracoes/regras", d), { sucesso: "Regra criada. As licitações estão sendo reavaliadas.", setError, aoConcluir: () => reset() });
  return (
    <Secao titulo="Adicionar palavra-chave">
      <form onSubmit={handleSubmit((d) => criar.mutate(d))} noValidate className="grid items-start gap-4 sm:grid-cols-[12rem_1fr_6rem_auto]">
        <Campo id="grupo" rotulo="Grupo" erro={errors.grupo?.message}>
          <Controller control={control} name="grupo" render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="grupo" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{nomes.map((g) => <SelectItem key={g} value={g}>{GRUPOS[g].nome}</SelectItem>)}</SelectContent>
            </Select>
          )} />
        </Campo>
        <Campo id="termo" rotulo="Termo" erro={errors.termo?.message}><Input maxLength={120} {...ariaCampo("termo", errors.termo?.message)} {...register("termo")} /></Campo>
        <Campo id="peso" rotulo="Peso" erro={errors.peso?.message}><Input type="number" min={0} max={50} {...ariaCampo("peso", errors.peso?.message)} {...register("peso")} /></Campo>
        <Button type="submit" className="h-10 sm:mt-5" disabled={criar.isPending}>Adicionar</Button>
      </form>
    </Secao>
  );
}

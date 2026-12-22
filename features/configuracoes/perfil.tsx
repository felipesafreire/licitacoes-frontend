"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useDeferredValue, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { ariaCampo, Campo } from "@/components/base/campo";
import { Alternador, Marcacoes } from "@/components/base/opcoes";
import { Secao } from "@/components/base/secao";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api/cliente";
import type { Categoria, Municipio, Perfil, Peso } from "@/lib/api/tipos";
import { CATEGORIAS, MODALIDADES, PESOS } from "@/lib/rotulos";
import { useSalvar } from "@/lib/usar-salvar";

const pares = <T extends string>(o: Record<T, string>) => Object.entries(o) as [T, string][];
const opcional = z.union([z.literal("").transform(() => null), z.coerce.number("Informe um número.").min(0, "Não pode ser negativo.")]);
const inteiro = z.coerce.number("Informe um número.").int("Use um número inteiro.");

const esquema = z.object({
  brasil_todo: z.boolean(),
  municipios: z.array(z.custom<Municipio>()),
  raio_km: inteiro,
  valor_min: opcional,
  valor_max: opcional,
  categorias: z.array(z.custom<Categoria>()),
  modalidades: z.array(z.number()),
  somente_abertas: z.boolean(),
  ocultar_atestado: z.boolean(),
  ocultar_prova_conceito: z.boolean(),
  ocultar_presencial: z.boolean(),
  score_minimo_alerta: inteiro,
  pesos: z.record(z.string(), inteiro),
});

export function FormularioPerfil({ perfil }: { perfil: Perfil }) {
  const { register, control, handleSubmit, setError, formState: { errors } } = useForm({
    resolver: zodResolver(esquema),
    defaultValues: { ...perfil, valor_min: perfil.valor_min ?? "", valor_max: perfil.valor_max ?? "" } as z.input<typeof esquema>,
  });
  const salvar = useSalvar(
    (d: z.output<typeof esquema>) => api("PUT", "perfil-busca", { ...d, municipios: d.municipios.map((m) => m.codigo_ibge) }),
    { sucesso: "Perfil salvo. As notas estão sendo recalculadas.", setError },
  );
  const pesos = useWatch({ control, name: "pesos" });
  const soma = Object.values(pesos).reduce<number>((a, p) => a + (Number(p) || 0), 0);

  const numero = (nome: "raio_km" | "valor_min" | "valor_max" | "score_minimo_alerta", rotulo: string, ajuda?: string) => (
    <Campo id={nome} rotulo={rotulo} ajuda={ajuda} erro={errors[nome]?.message}>
      <Input type="number" min={0} step={nome.startsWith("valor") ? "0.01" : 1} {...ariaCampo(nome, errors[nome]?.message)} {...register(nome)} />
    </Campo>
  );
  const chave = (nome: "brasil_todo" | "somente_abertas" | "ocultar_atestado" | "ocultar_prova_conceito" | "ocultar_presencial", rotulo: string, ajuda?: string) => (
    <Controller control={control} name={nome} render={({ field }) => <Alternador id={nome} rotulo={rotulo} ajuda={ajuda} valor={field.value} onChange={field.onChange} />} />
  );

  return (
    <form onSubmit={handleSubmit((d) => salvar.mutate(d))} noValidate className="space-y-6">
      <Secao titulo="Região">
        {chave("brasil_todo", "Buscar no Brasil todo", "Ligado: aparecem licitações de qualquer lugar e as próximas das cidades abaixo ganham nota maior. Desligado: aparecem só as próximas.")}
        <Controller control={control} name="municipios" render={({ field }) => <Cidades valor={field.value} onChange={field.onChange} erro={errors.municipios?.message} />} />
        <div className="mt-5 max-w-48">{numero("raio_km", "Raio em volta (km)")}</div>
      </Secao>
      <Secao titulo="O que procurar">
        <div className="space-y-6">
          <Controller control={control} name="categorias" render={({ field }) => <Marcacoes legenda="Categorias" opcoes={pares(CATEGORIAS)} valor={field.value} onChange={field.onChange} erro={errors.categorias?.message} />} />
          <Controller control={control} name="modalidades" render={({ field }) => <Marcacoes legenda="Modalidades (nenhuma marcada vale por todas)" opcoes={Object.entries(MODALIDADES).map(([id, nome]) => [Number(id), nome])} valor={field.value} onChange={field.onChange} erro={errors.modalidades?.message} />} />
          <div className="grid gap-4 sm:grid-cols-2">
            {numero("valor_min", "Valor mínimo (R$)", "Vazio: sem mínimo.")}
            {numero("valor_max", "Valor máximo (R$)", "Vazio: sem máximo.")}
          </div>
          <div className="divide-y">
            {chave("somente_abertas", "Somente abertas", "Só as que ainda recebem propostas.")}
            {chave("ocultar_atestado", "Ocultar quem exige atestado")}
            {chave("ocultar_prova_conceito", "Ocultar quem exige prova de conceito")}
            {chave("ocultar_presencial", "Ocultar quem exige presença")}
          </div>
        </div>
      </Secao>
      <Secao titulo="Nota e alertas" descricao="Quanto maior o peso, mais o critério influencia a nota de 0 a 100.">
        <div className="max-w-56">{numero("score_minimo_alerta", "Nota mínima para alertar")}</div>
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {pares<Peso>(PESOS).map(([p, nome]) => (
            <Campo key={p} id={`peso-${p}`} rotulo={nome} erro={errors.pesos?.[p]?.message} ajuda={soma > 0 ? `${Math.round(((Number(pesos[p]) || 0) / soma) * 100)}% da nota` : undefined}>
              <Input type="number" min={0} max={100} {...ariaCampo(`peso-${p}`, errors.pesos?.[p]?.message)} {...register(`pesos.${p}`)} />
            </Campo>
          ))}
        </div>
        {errors.pesos?.message && <p role="alert" className="mt-3 text-xs font-medium text-destructive">{String(errors.pesos.message)}</p>}
      </Secao>
      <Button type="submit" size="lg" disabled={salvar.isPending}>{salvar.isPending ? "Salvando…" : "Salvar perfil"}</Button>
    </form>
  );
}

function Cidades({ valor, onChange, erro }: { valor: Municipio[]; onChange: (v: Municipio[]) => void; erro?: string }) {
  const [texto, setTexto] = useState("");
  const busca = useDeferredValue(texto.trim());
  const { data, isError } = useQuery({
    queryKey: ["municipios", busca],
    queryFn: () => api<{ data: Municipio[] }>("GET", `municipios?q=${encodeURIComponent(busca)}`),
    enabled: busca.length >= 2,
    placeholderData: (anterior) => anterior,
  });
  const achados = busca.length < 2 ? [] : (data?.data ?? []).filter((m) => !valor.some((v) => v.codigo_ibge === m.codigo_ibge));

  return (
    <div className="mt-3 space-y-3">
      <Campo id="cidade" rotulo="Cidades de referência" erro={erro ?? (isError ? "Não foi possível buscar cidades agora." : undefined)}>
        <Input {...ariaCampo("cidade", erro)} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Digite para adicionar uma cidade" autoComplete="off" onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} />
      </Campo>
      {achados.length > 0 && (
        <ul aria-label="Cidades encontradas" className="max-h-52 overflow-y-auto rounded-lg border">
          {achados.map((m) => (
            <li key={m.codigo_ibge}>
              <button type="button" className="w-full px-3 py-2 text-left text-sm outline-none hover:bg-muted focus-visible:bg-muted" onClick={() => { onChange([...valor, m]); setTexto(""); }}>{m.nome}/{m.uf}</button>
            </li>
          ))}
        </ul>
      )}
      <ul className="flex flex-wrap gap-2">
        {valor.map((m) => (
          <li key={m.codigo_ibge} className="inline-flex items-center gap-1 rounded-md bg-primary-suave py-1 pr-1 pl-3 text-sm">
            {m.nome}/{m.uf}
            <button type="button" aria-label={`Remover ${m.nome}`} className="grid size-6 place-items-center rounded outline-none hover:bg-background/60 focus-visible:ring-3 focus-visible:ring-ring/50" onClick={() => onChange(valor.filter((v) => v.codigo_ibge !== m.codigo_ibge))}><X className="size-3.5" /></button>
          </li>
        ))}
      </ul>
    </div>
  );
}

"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Campo } from "@/components/base/campo";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { CATEGORIAS, MODALIDADES, RESPOSTAS, SITUACOES, UFS } from "@/lib/rotulos";
import { comParametro, contarFiltros } from "./consulta";

const ALTERNADORES = [
  ["abertas", "Abertas"],
  ["compativeis", "No meu perfil"],
  ["favoritas", "Favoritas"],
] as const;

const ORDENS = { score: "Maior nota", prazo: "Fecha primeiro", publicacao: "Mais recentes", valor: "Maior valor" };

const EXIGENCIAS_FILTRO = [
  ["exige_atestado", "Atestado"],
  ["exige_prova_conceito", "Prova de conceito"],
  ["exige_visita_presencial", "Presença"],
] as const;

export function Filtros({ consulta: texto }: { consulta: string }) {
  const router = useRouter();
  const [carregando, iniciar] = useTransition();
  const [aberto, setAberto] = useState(false);
  const consulta = new URLSearchParams(texto);
  const ir = (url: string) => iniciar(() => router.push(url));
  const total = contarFiltros(consulta);

  return (
    <div className="space-y-3" aria-busy={carregando}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <form
          role="search"
          className="relative flex-1"
          key={consulta.get("q")}
          onSubmit={(e) => {
            e.preventDefault();
            ir(comParametro(consulta, "q", String(new FormData(e.currentTarget).get("q")).trim() || null));
          }}
        >
          <Search className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" aria-hidden />
          <Input name="q" type="search" defaultValue={consulta.get("q") ?? ""} maxLength={200} placeholder="Buscar no objeto" aria-label="Buscar no objeto" className="pl-9" />
        </form>
        <div className="flex gap-2">
          <Select value={consulta.get("ordenar") ?? "score"} onValueChange={(v) => ir(comParametro(consulta, "ordenar", v))}>
            <SelectTrigger aria-label="Ordenar" className="flex-1 sm:w-44"><SelectValue /></SelectTrigger>
            <SelectContent>{Object.entries(ORDENS).map(([v, nome]) => <SelectItem key={v} value={v}>{nome}</SelectItem>)}</SelectContent>
          </Select>
          <Sheet open={aberto} onOpenChange={setAberto}>
            <SheetTrigger asChild>
              <Button variant="outline" className="h-10"><SlidersHorizontal /> Filtros{total > 0 && <span className="tabular-nums">({total})</span>}</Button>
            </SheetTrigger>
            <SheetContent className="w-full gap-0 sm:max-w-md">
              <SheetHeader><SheetTitle>Filtros</SheetTitle><SheetDescription>Combine quantos quiser.</SheetDescription></SheetHeader>
              <FormularioFiltros key={texto} consulta={consulta} aplicar={(url) => { setAberto(false); ir(url); }} />
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {ALTERNADORES.map(([chave, nome]) => {
          const ligado = consulta.get(chave) === "1";
          return <Button key={chave} size="sm" variant={ligado ? "default" : "outline"} className="h-8 rounded-full px-3.5" aria-pressed={ligado} onClick={() => ir(comParametro(consulta, chave, ligado ? null : "1"))}>{nome}</Button>;
        })}
        {total > 0 && <Button size="sm" variant="ghost" className="h-8" onClick={() => ir("/licitacoes?ordenar=score")}>Limpar filtros</Button>}
      </div>
    </div>
  );
}

function FormularioFiltros({ consulta, aplicar }: { consulta: URLSearchParams; aplicar: (url: string) => void }) {
  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nova = new URLSearchParams();
    for (const chave of ["q", "ordenar", "direcao", "abertas", "compativeis", "favoritas"]) if (consulta.has(chave)) nova.set(chave, consulta.get(chave)!);
    for (const [chave, valor] of new FormData(e.currentTarget)) if (valor && valor !== "todos") nova.append(chave, String(valor));
    aplicar(`/licitacoes?${nova.size ? nova : "ordenar=score"}`);
  }

  const marcados = (chave: string, opcoes: Record<string, string>, legenda: string) => (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{legenda}</legend>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {Object.entries(opcoes).map(([valor, nome]) => (
          <Label key={valor} className="leading-snug font-normal"><Checkbox name={`${chave}[]`} value={valor} defaultChecked={consulta.getAll(`${chave}[]`).includes(valor)} />{nome}</Label>
        ))}
      </div>
    </fieldset>
  );
  const escolha = (chave: string, rotulo: string, opcoes: Record<string, string>, todos: string) => (
    <Campo id={`f-${chave}`} rotulo={rotulo}>
      <Select name={chave} defaultValue={consulta.get(chave) ?? "todos"}>
        <SelectTrigger id={`f-${chave}`} className="w-full"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value="todos">{todos}</SelectItem>{Object.entries(opcoes).map(([v, n]) => <SelectItem key={v} value={v}>{n}</SelectItem>)}</SelectContent>
      </Select>
    </Campo>
  );
  const entrada = (chave: string, rotulo: string, props: React.ComponentProps<typeof Input>) => (
    <Campo id={`f-${chave}`} rotulo={rotulo}><Input id={`f-${chave}`} name={chave} defaultValue={consulta.get(chave) ?? ""} {...props} /></Campo>
  );

  return (
    <form onSubmit={enviar} className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-6 overflow-y-auto px-4 pb-6">
        {marcados("categoria", CATEGORIAS, "Categoria")}
        <div className="grid grid-cols-2 gap-3">
          {entrada("valor_min", "Valor mínimo (R$)", { type: "number", min: 0, step: "0.01", inputMode: "decimal" })}
          {entrada("valor_max", "Valor máximo (R$)", { type: "number", min: 0, step: "0.01", inputMode: "decimal" })}
          {entrada("prazo_ate", "Fecha até", { type: "date" })}
          {entrada("score_min", "Nota mínima", { type: "number", min: 0, max: 100, inputMode: "numeric" })}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {EXIGENCIAS_FILTRO.map(([chave, nome]) => <div key={chave}>{escolha(chave, nome, RESPOSTAS, "Tanto faz")}</div>)}
          {escolha("interesse", "Acompanhamento", { interessado: "Com interesse", descartado: "Descartadas por mim" }, "Todas as ativas")}
        </div>
        {marcados("modalidade", MODALIDADES, "Modalidade")}
        {marcados("situacao", SITUACOES, "Situação")}
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Estado</legend>
          <div className="grid grid-cols-5 gap-2.5">
            {UFS.map((uf) => <Label key={uf} className="leading-snug font-normal"><Checkbox name="uf[]" value={uf} defaultChecked={consulta.getAll("uf[]").includes(uf)} />{uf}</Label>)}
          </div>
        </fieldset>
        {escolha("triagem", "Auditoria do filtro", { descartadas: "Ver o que as palavras-chave descartaram" }, "Ver oportunidades")}
      </div>
      <SheetFooter className="border-t"><Button type="submit" size="lg">Aplicar filtros</Button></SheetFooter>
    </form>
  );
}

import { FileSearch } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Estado } from "@/components/base/estado";
import { Exportar } from "@/components/base/exportar";
import { Paginacao } from "@/components/base/paginacao";
import { Button } from "@/components/ui/button";
import { comParametro, montarConsulta, type Parametros } from "@/features/licitacoes/consulta";
import { Filtros } from "@/features/licitacoes/filtros";
import { LinhaLicitacao } from "@/features/licitacoes/linha";
import { buscar } from "@/lib/api/servidor";
import type { Licitacao, Pagina, Perfil } from "@/lib/api/tipos";
import { numero } from "@/lib/formato";

export const metadata: Metadata = { title: "Licitações" };

export default async function Licitacoes({ searchParams }: { searchParams: Promise<Parametros> }) {
  const consulta = montarConsulta(await searchParams);
  if (consulta.size === 0) {
    const perfil = await buscar<{ data: Perfil }>("perfil-busca");
    redirect(`/licitacoes?compativeis=1${perfil.data.somente_abertas ? "&abertas=1" : ""}`);
  }
  const pagina = await buscar<Pagina<Licitacao>>(`contratacoes?${consulta}`);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold tracking-tight">Licitações</h1>
        <div className="flex items-center gap-3">
          <p className="text-sm text-muted-foreground tabular-nums" role="status">{numero.format(pagina.meta.total)} {pagina.meta.total === 1 ? "encontrada" : "encontradas"}</p>
          <Exportar rota="contratacoes/exportar" consulta={consulta} total={pagina.meta.total} />
        </div>
      </div>
      <Filtros consulta={consulta.toString()} />
      {pagina.data.length === 0 ? (
        <Estado icone={FileSearch} titulo="Nada com esses filtros" acao={<Button variant="outline" asChild><Link href="/licitacoes?ordenar=score">Ver todas as oportunidades</Link></Button>}>
          Tente remover um filtro ou incluir licitações já encerradas. O radar consulta o PNCP duas vezes por dia.
        </Estado>
      ) : (
        <ul className="divide-y overflow-hidden rounded-lg border bg-card">{pagina.data.map((l) => <LinhaLicitacao key={l.id} licitacao={l} />)}</ul>
      )}
      <Paginacao meta={pagina.meta} href={(p) => comParametro(consulta, "page", String(p))} />
    </div>
  );
}

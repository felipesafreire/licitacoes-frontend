import { ClipboardList } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Estado } from "@/components/base/estado";
import { ReguaPrazo } from "@/components/base/regua-prazo";
import { Button } from "@/components/ui/button";
import { buscar } from "@/lib/api/servidor";
import type { Etapa, ParticipacaoResumo } from "@/lib/api/tipos";
import { moeda, numero } from "@/lib/formato";
import { ETAPAS } from "@/lib/rotulos";

export const metadata: Metadata = { title: "Propostas" };

export default async function Participacoes() {
  const { data } = await buscar<{ data: ParticipacaoResumo[] }>("participacoes");
  const grupos = (Object.keys(ETAPAS) as Etapa[]).map((etapa) => ({ etapa, itens: data.filter((p) => p.etapa === etapa) })).filter((g) => g.itens.length > 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Propostas</h1>
        <p className="mt-1 max-w-[65ch] text-sm text-muted-foreground">As licitações em que a empresa decidiu participar, da que fecha primeiro para a última.</p>
        <Button variant="outline" size="sm" className="mt-3" asChild><Link href="/portais">Como cadastrar a empresa nos portais</Link></Button>
      </div>
      {grupos.length === 0 && (
        <Estado icone={ClipboardList} titulo="Nenhuma participação ainda" acao={<Button variant="outline" asChild><Link href="/licitacoes">Ver licitações</Link></Button>}>
          Abra uma licitação e escolha “Vou participar” para montar a proposta, juntar os documentos e acompanhar tudo aqui.
        </Estado>
      )}
      {grupos.map(({ etapa, itens }) => (
        <section key={etapa}>
          <h2 className="mb-3 text-lg font-semibold">{ETAPAS[etapa]} ({numero.format(itens.length)})</h2>
          <ul className="divide-y overflow-hidden rounded-lg border bg-card">
            {itens.map((p) => (
              <li key={p.id} className="relative grid gap-x-6 gap-y-3 px-4 py-4 text-sm hover:bg-muted/50 sm:px-5 md:grid-cols-[1fr_11rem]">
                <div className="min-w-0">
                  <h3 className="line-clamp-2 font-sans text-[0.9375rem] leading-snug font-semibold break-words">
                    <Link href={`/licitacoes/${p.licitacao.id}${etapa === "preparando" ? "#proposta" : ""}`} className="outline-none after:absolute after:inset-0 focus-visible:after:rounded-md focus-visible:after:ring-3 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset">{p.licitacao.objeto}</Link>
                  </h3>
                  <p className="mt-1 truncate text-muted-foreground">{p.licitacao.municipio ? `${p.licitacao.municipio}/${p.licitacao.uf}` : "Local não informado"}, {p.licitacao.orgao}</p>
                  <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                    <span className="font-semibold tabular-nums">{p.valor_proposta !== null ? `Proposta de ${moeda(p.valor_proposta)}` : p.licitacao.valor_estimado !== null ? `Estimado em ${moeda(p.licitacao.valor_estimado)}` : "Valor não informado"}</span>
                    {etapa === "preparando" && <span className={p.itens_pendentes ? "font-medium text-alerta" : "text-muted-foreground"}>{p.itens_pendentes ? `${p.itens_pendentes} de ${p.itens_total} documentos pendentes` : "Checklist completo"}</span>}
                    {p.responsavel && <span className="text-muted-foreground">{p.responsavel.nome}</span>}
                  </p>
                </div>
                <ReguaPrazo encerramento={p.licitacao.data_encerramento} aberta={p.licitacao.aberta} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

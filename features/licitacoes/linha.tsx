import { Sparkles } from "lucide-react";
import Link from "next/link";
import { Nota } from "@/components/base/nota";
import { ReguaPrazo } from "@/components/base/regua-prazo";
import type { Licitacao } from "@/lib/api/tipos";
import { moeda } from "@/lib/formato";
import { CATEGORIAS } from "@/lib/rotulos";
import { BotaoFavorito } from "./acoes";

export function LinhaLicitacao({ licitacao: l }: { licitacao: Licitacao }) {
  const pede = [
    l.exigencias.atestado === "sim" && "atestado",
    l.exigencias.prova_conceito === "sim" && "prova de conceito",
    l.exigencias.visita_presencial === "sim" && "presença",
  ].filter(Boolean);

  return (
    <li className="relative grid grid-cols-[auto_1fr_auto] gap-x-4 gap-y-3 px-4 py-4 hover:bg-muted/50 sm:px-5 md:grid-cols-[auto_1fr_11rem_auto]">
      <Nota valor={l.score} />
      <div className="min-w-0">
        <h3 className="line-clamp-2 font-sans text-[0.9375rem] leading-snug font-semibold break-words">
          <Link href={`/licitacoes/${l.id}`} className="outline-none after:absolute after:inset-0 focus-visible:after:rounded-md focus-visible:after:ring-3 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset">
            {l.resumo ?? l.objeto}
          </Link>
        </h3>
        <p className="mt-1 truncate text-sm text-muted-foreground">
          {l.municipio ? `${l.municipio}/${l.uf}` : "Local não informado"}, {l.orgao}
        </p>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="font-semibold tabular-nums">{l.valor_estimado === null ? "Valor não informado" : moeda(l.valor_estimado)}</span>
          {l.categoria && (
            <span className="inline-flex items-center gap-1">
              {l.classificada_por_ia && <Sparkles className="size-3.5 text-primary" aria-label="Classificada por IA" />}
              {CATEGORIAS[l.categoria]}
            </span>
          )}
          <span className="text-muted-foreground">{l.modalidade}</span>
          {pede.length > 0 && <span className="font-medium text-alerta">Exige {pede.join(", ")}</span>}
          {l.interesse === "interessado" && <span className="font-medium text-primary">Com interesse</span>}
        </p>
      </div>
      <div className="order-last col-span-2 col-start-2 md:order-none md:col-span-1 md:col-start-auto">
        <ReguaPrazo encerramento={l.data_encerramento} aberta={l.aberta} />
      </div>
      <BotaoFavorito id={l.id} favorito={l.favorito} />
    </li>
  );
}

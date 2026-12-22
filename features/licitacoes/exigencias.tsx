import { CircleCheck, CircleHelp, CircleMinus, Info } from "lucide-react";
import type { Exigencia, ExigenciaDetalhada, Origem } from "@/lib/api/tipos";
import { EXIGENCIAS, RESPOSTAS } from "@/lib/rotulos";

const ICONES: Record<Exigencia, typeof CircleCheck> = { sim: CircleCheck, nao: CircleMinus, nao_identificado: CircleHelp };

export function OrigemDoTrecho({ origem: o, fonte }: { origem: Origem; fonte?: string }) {
  if (!o.trecho) return null;
  const onde = [o.documento, o.pagina && `página ${o.pagina}`, fonte].filter(Boolean).join(", ");
  return (
    <figure className="mt-1.5 text-sm text-muted-foreground">
      <blockquote className="break-words"><q>{o.trecho}</q></blockquote>
      {onde && <figcaption className="mt-0.5 text-xs font-medium break-words">{onde}</figcaption>}
    </figure>
  );
}

export function Exigencias({ itens }: { itens: ExigenciaDetalhada[] }) {
  return (
    <>
      <dl className="divide-y">
        {itens.map((e) => {
          const Icone = e.valor ? ICONES[e.valor] : Info;
          return (
            <div key={e.campo} className="py-3 first:pt-0">
              <div className="flex items-start justify-between gap-4 text-sm">
                <dt>{EXIGENCIAS[e.campo]}</dt>
                <dd className={`flex items-center gap-1.5 text-right ${e.valor === "nao_identificado" ? "text-muted-foreground" : "font-semibold"}`}><Icone className="size-4 shrink-0" aria-hidden /> {e.valor ? RESPOSTAS[e.valor] : e.detalhe}</dd>
              </div>
              {e.valor && e.detalhe && <dd className="mt-1 text-sm">{e.detalhe}</dd>}
              {e.trecho && <dd><OrigemDoTrecho origem={e} fonte={e.fonte === "ia" ? "apontado por IA" : undefined} /></dd>}
            </div>
          );
        })}
      </dl>
      <p className="mt-3 text-xs text-muted-foreground">“Não identificado” significa que o texto lido não permite concluir. Leitura automática pode errar: confira o edital antes de decidir.</p>
    </>
  );
}

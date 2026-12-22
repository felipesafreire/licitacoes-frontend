import { CircleCheck, CircleHelp, CircleMinus } from "lucide-react";
import type { CampoExigencia, Classificacao, Exigencia } from "@/lib/api/tipos";
import { EXIGENCIAS, RESPOSTAS } from "@/lib/rotulos";

const ICONES: Record<Exigencia, typeof CircleCheck> = { sim: CircleCheck, nao: CircleMinus, nao_identificado: CircleHelp };

export function Exigencias({ classificacao: c }: { classificacao: Classificacao }) {
  const detalhes: Partial<Record<CampoExigencia, string | null>> = { exige_atestado: c.atestado_detalhe, exige_registro_especifico: c.registro_detalhe };
  return (
    <>
      <dl className="divide-y">
        {(Object.keys(EXIGENCIAS) as CampoExigencia[]).map((campo) => {
          const Icone = ICONES[c[campo]];
          return (
            <div key={campo} className="py-3 first:pt-0">
              <div className="flex items-center justify-between gap-4 text-sm">
                <dt>{EXIGENCIAS[campo]}</dt>
                <dd className={`flex shrink-0 items-center gap-1.5 ${c[campo] === "nao_identificado" ? "text-muted-foreground" : "font-semibold"}`}><Icone className="size-4" aria-hidden /> {RESPOSTAS[c[campo]]}</dd>
              </div>
              {detalhes[campo] && <dd className="mt-1 text-sm">{detalhes[campo]}</dd>}
              {c.evidencias[campo] && <dd className="mt-1.5 text-sm text-muted-foreground">Trecho: <q>{c.evidencias[campo]}</q></dd>}
            </div>
          );
        })}
      </dl>
      <p className="mt-3 text-xs text-muted-foreground">“Não identificado” significa que o texto publicado no PNCP não trata do assunto. Confira o edital antes de decidir.</p>
    </>
  );
}

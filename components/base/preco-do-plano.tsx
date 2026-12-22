import type { Plano } from "@/lib/api/tipos";
import { moeda } from "@/lib/formato";

export function PrecoDoPlano({ plano: p }: { plano: Pick<Plano, "nome" | "preco" | "limite_usuarios"> }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span><span className="font-semibold">{p.nome}</span><span className="block text-muted-foreground">{p.limite_usuarios ? `Até ${p.limite_usuarios} ${p.limite_usuarios === 1 ? "pessoa" : "pessoas"}` : "Sem limite de pessoas"}</span></span>
      <span className="shrink-0 tabular-nums"><span className="font-semibold">{moeda(p.preco)}</span> por mês</span>
    </div>
  );
}

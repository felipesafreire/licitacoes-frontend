import Link from "next/link";
import { numero } from "@/lib/formato";

export interface Barra {
  nome: string;
  total: number;
  href: string;
}

/** Barras horizontais com valor na ponta: servem de gráfico e de tabela, e cada linha abre a lista filtrada. */
export function Barras({ dados }: { dados: Barra[] }) {
  if (dados.length === 0) return <p className="text-sm text-muted-foreground">Ainda não há dados para mostrar.</p>;
  const maior = Math.max(...dados.map((d) => d.total));
  return (
    <ul className="space-y-1">
      {dados.map((d) => (
        <li key={d.nome}>
          <Link href={d.href} className="group block rounded-md px-2 py-1.5 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
            <span className="flex justify-between gap-3 text-sm"><span>{d.nome}</span><span className="font-semibold tabular-nums">{numero.format(d.total)}</span></span>
            <span className="mt-1 block h-2 rounded-r-[4px] bg-chart-1" style={{ width: `${(d.total / maior) * 100}%` }} aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}

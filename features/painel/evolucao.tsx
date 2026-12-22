"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatarData } from "@/lib/formato";

const curto = (dia: string) => `${dia.slice(8)}/${dia.slice(5, 7)}`;

export function Evolucao({ dados }: { dados: { dia: string; total: number }[] }) {
  if (dados.every((d) => d.total === 0)) return <p className="text-sm text-muted-foreground">Ainda não há dados para mostrar.</p>;

  return (
    <>
      <div className="h-52" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dados} margin={{ top: 4, right: 0, bottom: 0, left: -24 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="dia" tickFormatter={curto} tickLine={false} axisLine={{ stroke: "var(--border)" }} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} minTickGap={24} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
            <Tooltip
              cursor={{ fill: "var(--muted)" }}
              content={({ active, payload }) =>
                active && payload?.[0] ? (
                  <div className="rounded-md border bg-popover px-3 py-2 text-sm shadow-md">
                    <strong className="tabular-nums">{payload[0].value}</strong> em {formatarData(String(payload[0].payload.dia))}
                  </div>
                ) : null
              }
            />
            <Bar dataKey="total" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-muted-foreground">Ver em tabela</summary>
        <table className="mt-2 w-full max-w-xs">
          <thead><tr className="text-left text-muted-foreground"><th className="font-medium">Dia</th><th className="text-right font-medium">Oportunidades</th></tr></thead>
          <tbody>{dados.filter((d) => d.total > 0).map((d) => <tr key={d.dia}><td>{formatarData(d.dia)}</td><td className="text-right tabular-nums">{d.total}</td></tr>)}</tbody>
        </table>
      </details>
    </>
  );
}

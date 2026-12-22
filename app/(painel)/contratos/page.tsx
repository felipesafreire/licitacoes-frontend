import { Scale } from "lucide-react";
import type { Metadata } from "next";
import { Estado } from "@/components/base/estado";
import { Exportar } from "@/components/base/exportar";
import { Paginacao } from "@/components/base/paginacao";
import { Secao } from "@/components/base/secao";
import { FiltrosContratos } from "@/features/contratos/filtros";
import { buscar } from "@/lib/api/servidor";
import type { Contrato, Pagina, ResumoContratos } from "@/lib/api/tipos";
import { formatarData, moeda, numero } from "@/lib/formato";
import { CATEGORIAS } from "@/lib/rotulos";

export const metadata: Metadata = { title: "Contratos" };

export default async function Contratos({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const entrada = await searchParams;
  const consulta = new URLSearchParams();
  for (const chave of ["q", "categoria", "uf", "page"]) {
    const valor = entrada[chave];
    if (typeof valor === "string" && valor) consulta.set(chave, valor);
  }
  const [pagina, { data: resumo }] = await Promise.all([
    buscar<Pagina<Contrato>>(`contratos?${consulta}`),
    buscar<{ data: ResumoContratos }>(`contratos/resumo?${consulta}`),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Contratos assinados</h1>
        <p className="mt-1 max-w-[65ch] text-sm text-muted-foreground">Quem ganhou e por quanto, em contratos de software publicados no PNCP. Use como referência de preço e concorrência.</p>
      </div>
      <FiltrosContratos key={consulta.toString()} valores={Object.fromEntries(consulta)} />
      {pagina.data.length === 0 ? (
        <Estado icone={Scale} titulo="Nenhum contrato encontrado">Os contratos são baixados uma vez por dia. Se você filtrou, tente uma busca mais ampla.</Estado>
      ) : (
        <>
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <Secao titulo="Faixa de preço por categoria" descricao="Metade dos contratos fica entre os dois valores da faixa central.">
              <ul className="divide-y text-sm">
                {resumo.precos.map((p) => (
                  <li key={p.categoria} className="py-3 first:pt-0">
                    <div className="flex justify-between gap-4"><span>{CATEGORIAS[p.categoria]}</span><span className="font-semibold tabular-nums">{moeda(p.mediana)}</span></div>
                    <p className="mt-0.5 text-muted-foreground tabular-nums">Mediana de {numero.format(p.contratos)} {p.contratos === 1 ? "contrato" : "contratos"}. Faixa central: {moeda(p.quartil_1)} a {moeda(p.quartil_3)}</p>
                  </li>
                ))}
              </ul>
            </Secao>
            <Secao titulo="Fornecedores com mais contratos">
              <ol className="divide-y text-sm">
                {resumo.fornecedores.map((f) => <li key={f.nome} className="flex justify-between gap-4 py-2.5 first:pt-0"><span className="min-w-0 break-words">{f.nome}</span><span className="shrink-0 text-right tabular-nums"><span className="font-semibold">{f.contratos}</span><br /><span className="text-muted-foreground">{moeda(f.valor_total)}</span></span></li>)}
              </ol>
            </Secao>
          </div>
          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-semibold">{numero.format(pagina.meta.total)} {pagina.meta.total === 1 ? "contrato" : "contratos"}</h2><Exportar rota="contratos/exportar" consulta={consulta} total={pagina.meta.total} /></div>
            <ul className="divide-y overflow-hidden rounded-lg border bg-card">
              {pagina.data.map((c) => (
                <li key={c.id} className="grid gap-x-6 gap-y-1 px-4 py-4 text-sm sm:grid-cols-[1fr_auto] sm:px-5">
                  <p className="line-clamp-2 font-semibold break-words">{c.objeto}</p>
                  <p className="font-heading text-lg font-semibold sm:text-right">{moeda(c.valor)}</p>
                  <p className="min-w-0 break-words">{c.fornecedor.nome}<span className="block text-muted-foreground">{c.orgao}{c.municipio && `, ${c.municipio}/${c.uf}`}</span></p>
                  <p className="text-muted-foreground sm:text-right">Assinado em {formatarData(c.data_assinatura)}<span className="block">{c.categoria && CATEGORIAS[c.categoria]}</span></p>
                </li>
              ))}
            </ul>
          </section>
          <Paginacao meta={pagina.meta} href={(p) => { const n = new URLSearchParams(consulta); n.set("page", String(p)); return `/contratos?${n}`; }} />
        </>
      )}
    </div>
  );
}

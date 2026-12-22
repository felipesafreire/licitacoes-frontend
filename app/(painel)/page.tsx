import { CircleAlert, CircleCheck, Radar } from "lucide-react";
import Link from "next/link";
import { Aviso } from "@/components/base/aviso";
import { Estado } from "@/components/base/estado";
import { Secao } from "@/components/base/secao";
import { Button } from "@/components/ui/button";
import { LinhaLicitacao } from "@/features/licitacoes/linha";
import { Barras } from "@/features/painel/barras";
import { Evolucao } from "@/features/painel/evolucao";
import { preencherDias } from "@/features/painel/serie";
import { buscar } from "@/lib/api/servidor";
import type { Painel } from "@/lib/api/tipos";
import { formatarDataHora, moedaCurta, numero } from "@/lib/formato";
import { CATEGORIAS, MOTIVOS_IA } from "@/lib/rotulos";

const PERFIL = "/licitacoes?compativeis=1";

export default async function PaginaPainel() {
  const { data: p } = await buscar<{ data: Painel }>("dashboard");
  const numeros = [
    { nome: "Publicadas desde ontem", valor: numero.format(p.novas), href: `${PERFIL}&ordenar=publicacao` },
    { nome: "Fecham em 7 dias", valor: numero.format(p.encerrando), href: `${PERFIL}&abertas=1&ordenar=prazo` },
    { nome: "Valor somado das abertas", valor: moedaCurta(p.valor_abertas), href: `${PERFIL}&abertas=1&ordenar=valor` },
    { nome: "Encontradas no total", valor: numero.format(p.total), href: PERFIL },
  ];
  const servicos: [string, boolean, string][] = [
    ["Processamento", p.servicos.worker, p.servicos.worker ? `${numero.format(p.servicos.filas)} tarefas na fila` : "Parado"],
    ["Leitura de editais", p.servicos.leitor, p.servicos.leitor ? "Ativa" : "Parada"],
    ["Agendador", p.servicos.agendador, p.servicos.agendador ? "Ativo" : "Parado"],
    ["Sincronização", p.servicos.sincronizacoes_com_falha === 0, p.servicos.sincronizacoes_com_falha ? `${p.servicos.sincronizacoes_com_falha} com falha` : p.ultima_sincronizacao ? `Última em ${formatarDataHora(p.ultima_sincronizacao)}` : "Ainda não rodou"],
    ["Classificação por IA", !p.ia.impedimento, p.ia.impedimento ? "Indisponível" : "Ativa"],
  ];

  return (
    <div className="space-y-6">
      <section className="grid gap-6 rounded-lg border bg-card p-5 sm:p-6 lg:grid-cols-[auto_1fr] lg:items-end lg:gap-14">
        <div>
          <h1 className="text-sm font-medium text-muted-foreground">Abertas no seu perfil</h1>
          <p className="mt-1 flex items-baseline gap-4">
            <span className="font-heading text-6xl leading-none font-bold tracking-tight">{numero.format(p.abertas)}</span>
            <Link href={`${PERFIL}&abertas=1`} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">Ver lista</Link>
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
          {numeros.map((n) => (
            <div key={n.nome} className="flex flex-col-reverse justify-end">
              <dt className="text-sm text-muted-foreground">{n.nome}</dt>
              <dd className="font-heading text-2xl font-semibold"><Link href={n.href} className="underline-offset-4 hover:underline">{n.valor}</Link></dd>
            </div>
          ))}
        </dl>
      </section>

      {p.ia.impedimento && <Aviso>{MOTIVOS_IA[p.ia.impedimento]}</Aviso>}

      <section>
        <h2 className="mb-3 text-lg font-semibold">Melhores oportunidades abertas</h2>
        {p.melhores.length === 0 ? (
          <Estado icone={Radar} titulo="Nenhuma oportunidade aberta no seu perfil" acao={<Button variant="outline" asChild><Link href="/configuracoes">Ajustar perfil de busca</Link></Button>}>
            Amplie a região ou as categorias para ver mais resultados.
          </Estado>
        ) : (
          <ul className="divide-y overflow-hidden rounded-lg border bg-card">{p.melhores.map((l) => <LinhaLicitacao key={l.id} licitacao={l} />)}</ul>
        )}
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Secao titulo="Oportunidades por dia de publicação" descricao="Últimos 30 dias, dentro do seu perfil." className="lg:col-span-2"><Evolucao dados={preencherDias(p.evolucao)} /></Secao>
        <Secao titulo="Por categoria"><Barras dados={p.por_categoria.map((c) => ({ nome: CATEGORIAS[c.chave], total: c.total, href: `${PERFIL}&categoria[]=${c.chave}` }))} /></Secao>
        <Secao titulo="Por estado"><Barras dados={p.por_uf.filter((u) => u.chave).map((u) => ({ nome: u.chave!, total: u.total, href: `${PERFIL}&uf[]=${u.chave}` }))} /></Secao>
      </div>

      <Secao titulo="Funcionamento do radar">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {servicos.map(([nome, ok, detalhe]) => (
            <li key={nome} className="flex gap-2 text-sm">
              {ok ? <CircleCheck className="size-5 shrink-0 text-primary" aria-label="Funcionando" /> : <CircleAlert className="size-5 shrink-0 text-alerta" aria-label="Atenção" />}
              <span><span className="font-medium">{nome}</span><br /><span className="text-muted-foreground">{detalhe}</span></span>
            </li>
          ))}
        </ul>
      </Secao>
    </div>
  );
}

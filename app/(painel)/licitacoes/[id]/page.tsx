import { ArrowLeft, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Aviso } from "@/components/base/aviso";
import { Nota } from "@/components/base/nota";
import { ReguaPrazo } from "@/components/base/regua-prazo";
import { Secao } from "@/components/base/secao";
import { Button } from "@/components/ui/button";
import { AcoesDeInteresse, BotaoFavorito, BotaoLerEdital, BotaoReclassificar } from "@/features/licitacoes/acoes";
import { Anotacoes } from "@/features/licitacoes/anotacoes";
import { Arquivos } from "@/features/licitacoes/arquivos";
import { Exigencias, OrigemDoTrecho } from "@/features/licitacoes/exigencias";
import { PainelParticipacao } from "@/features/participacoes/painel";
import { PrepararProposta } from "@/features/participacoes/proposta";
import { buscar, usuarioAtual } from "@/lib/api/servidor";
import type { Historico, LicitacaoDetalhe, Perfil, Peso, Proposta, RespostaParticipacao } from "@/lib/api/tipos";
import { formatarCnpj, formatarDataHora, moeda, numero } from "@/lib/formato";
import { portalDaLicitacao } from "@/lib/portais";
import { CAMPOS_ALTERADOS, CATEGORIAS, PESOS } from "@/lib/rotulos";

type Props = { params: Promise<{ id: string }> };

const carregar = cache(async (id: string) => {
  if (!/^\d{1,18}$/.test(id)) notFound();
  return (await buscar<{ data: LicitacaoDetalhe }>(`contratacoes/${id}`)).data;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = await carregar((await params).id);
  return { title: (l.resumo ?? l.objeto).slice(0, 70) };
}

const valorAlterado = (campo: string, v: string | null) => (v === null ? "vazio" : campo.startsWith("data_") ? formatarDataHora(v.replace(" ", "T") + (v.length === 19 ? "-03:00" : "")) : campo.startsWith("valor_") ? moeda(v) : v);

export default async function Detalhe({ params }: Props) {
  const { id } = await params;
  const l = await carregar(id);
  const [{ data: historico }, { data: perfil }, participacao, usuario] = await Promise.all([
    buscar<{ data: Historico }>(`contratacoes/${id}/historico`),
    buscar<{ data: Perfil }>("perfil-busca"),
    buscar<RespostaParticipacao>(`contratacoes/${id}/participacao`),
    usuarioAtual(),
  ]);
  const proposta = participacao.data && (await buscar<{ data: Proposta }>(`contratacoes/${id}/participacao/proposta`)).data;
  const somaPesos = Object.values(perfil.pesos).reduce((a, b) => a + b, 0) || 1;
  const dados: [string, React.ReactNode][] = [
    ["Órgão", l.orgao],
    ["CNPJ", formatarCnpj(l.orgao_cnpj)],
    ["Unidade", l.unidade],
    ["Município", l.municipio && `${l.municipio}/${l.uf}`],
    ["Modalidade", l.modalidade],
    ["Portal de origem", l.portal_origem],
    ["Situação", l.situacao],
    ["Processo", l.processo],
    ["Registro de preços", l.registro_de_precos ? "Sim" : "Não"],
    ["Publicação", formatarDataHora(l.data_publicacao)],
    ["Abertura das propostas", formatarDataHora(l.data_abertura)],
    ["Encerramento das propostas", formatarDataHora(l.data_encerramento)],
    ["Valor homologado", l.valor_homologado && moeda(l.valor_homologado)],
    ["Número no PNCP", l.numero_controle_pncp],
  ];

  return (
    <article className="space-y-6">
      <Link href="/licitacoes" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden /> Licitações</Link>

      <header className="space-y-5">
        <div className="flex items-start gap-4 sm:gap-5">
          <Nota valor={l.score} grande />
          <div className="min-w-0 flex-1">
            <h1 className="text-lg leading-snug font-bold tracking-tight break-words sm:text-xl">{l.resumo ?? (l.objeto.length > 140 ? `${l.objeto.slice(0, 140).trimEnd()}…` : l.objeto)}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{l.categoria && CATEGORIAS[l.categoria]}, {l.classificada_por_ia ? "classificada por IA" : "classificada por palavras-chave"}</p>
          </div>
          <BotaoFavorito id={l.id} favorito={l.favorito} />
        </div>
        <div className="grid gap-4 border-y py-4 sm:grid-cols-[1fr_1fr_auto] sm:items-center">
          <div><p className="text-sm text-muted-foreground">Valor estimado</p><p className="font-heading text-xl font-semibold">{moeda(l.valor_estimado)}</p></div>
          <div className="max-w-64"><ReguaPrazo encerramento={l.data_encerramento} aberta={l.aberta} /><p className="mt-1.5 text-sm text-muted-foreground">{formatarDataHora(l.data_encerramento)}</p></div>
          <div className="flex flex-wrap gap-2"><AcoesDeInteresse id={l.id} interesse={l.interesse} /></div>
        </div>
        {!l.aberta && l.situacao !== "Divulgada no PNCP" && <Aviso>Esta licitação está com situação “{l.situacao}” no PNCP.</Aviso>}
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-6">
          <Secao titulo="Objeto">
            <p className="max-w-[70ch] text-[0.9375rem] leading-relaxed break-words whitespace-pre-line">{l.objeto}</p>
            {l.informacao_complementar && <><h3 className="mt-5 text-sm font-semibold">Informações complementares</h3><p className="mt-1 max-w-[70ch] text-sm break-words whitespace-pre-line">{l.informacao_complementar}</p></>}
          </Secao>
          {l.classificacao?.resumo_edital && <Secao titulo="Resumo do edital" descricao="Escrito por IA a partir dos documentos lidos."><p className="max-w-[70ch] text-[0.9375rem] leading-relaxed break-words whitespace-pre-line">{l.classificacao.resumo_edital}</p></Secao>}
          <Secao titulo="Exigências" descricao={l.leitura?.status === "ok" ? `Edital lido em ${formatarDataHora(l.leitura.lida_em)}.` : undefined}>
            {l.leitura?.status !== "ok" && <div className="mb-4"><Aviso>{l.leitura ? "Não foi possível ler os arquivos desta licitação. Confira o edital no PNCP." : "O edital ainda não foi lido. As respostas abaixo podem mudar."}</Aviso></div>}
            <Exigencias itens={l.exigencias_detalhadas} />
          </Secao>
          {!!l.classificacao?.requisitos_eliminatorios.length && (
            <Secao titulo="O que elimina a proposta" descricao="Apontado por IA, com o trecho do edital.">
              <ul className="divide-y text-sm">{l.classificacao.requisitos_eliminatorios.map((r, i) => <li key={i} className="py-3 first:pt-0"><p className="font-medium break-words">{r.requisito}</p><OrigemDoTrecho origem={r} /></li>)}</ul>
            </Secao>
          )}
          <PainelParticipacao licitacao={l.id} resposta={participacao} />
          {proposta && <div id="proposta" className="scroll-mt-20"><PrepararProposta licitacao={l.id} proposta={proposta} portal={portalDaLicitacao(l.link_origem, l.portal_origem)} endereco={l.link_origem ?? l.link_pncp} /></div>}
          <Secao titulo={`Itens (${numero.format(l.itens.length)})`}>
            {l.itens.length === 0 ? <p className="text-sm text-muted-foreground">Os itens ainda não foram baixados do PNCP.</p> : (
              <ul className="max-h-96 divide-y overflow-y-auto">
                {l.itens.map((i) => (
                  <li key={i.numero} className="py-3 text-sm first:pt-0">
                    <p className="break-words"><span className="font-semibold tabular-nums">{i.numero}.</span> {i.descricao}</p>
                    <p className="mt-1 text-muted-foreground tabular-nums">{i.quantidade && numero.format(Number(i.quantidade))} {i.unidade_medida}, {Number(i.valor_total) ? `${moeda(i.valor_unitario_estimado)} por unidade, ${moeda(i.valor_total)} no total` : "valor não informado"}</p>
                    {i.beneficio && !["Sem benefício", "Não se aplica"].includes(i.beneficio) && <p className="mt-1 text-muted-foreground">{i.beneficio}</p>}
                  </li>
                ))}
              </ul>
            )}
          </Secao>
          <Secao titulo="Anotações"><Anotacoes licitacao={l.id} usuario={usuario} /></Secao>
          <Secao titulo="Histórico">
            {historico.alteracoes.length + historico.classificacoes.length === 0 ? <p className="text-sm text-muted-foreground">Nenhuma mudança desde que o radar encontrou esta licitação.</p> : (
              <ul className="space-y-3 text-sm">
                {historico.alteracoes.map((a, i) => <li key={`a${i}`}><span className="font-medium">{CAMPOS_ALTERADOS[a.campo] ?? a.campo}</span>: de {valorAlterado(a.campo, a.de)} para {valorAlterado(a.campo, a.para)}<br /><span className="text-xs text-muted-foreground">Detectado em {formatarDataHora(a.detectada_em)}</span></li>)}
                {historico.classificacoes.map((c, i) => <li key={`c${i}`}>{c.status === "ok" ? <>Classificada como {c.categoria && CATEGORIAS[c.categoria]}, aderência {c.score_aderencia}</> : <>Classificação falhou: {c.erro}</>}<br /><span className="text-xs text-muted-foreground">{formatarDataHora(c.em)}, {c.modelo}</span></li>)}
              </ul>
            )}
          </Secao>
        </div>

        <aside className="min-w-0 space-y-6">
          <Secao titulo="Documentos">
            <Arquivos arquivos={l.arquivos} />
            <div className="mt-4 flex flex-col gap-2">
              {l.arquivos.length > 0 && <BotaoLerEdital id={l.id} lido={l.leitura !== null} />}
              <Button variant="outline" asChild><a href={l.link_pncp} target="_blank" rel="noopener noreferrer"><ExternalLink /> Abrir no PNCP</a></Button>
              {l.link_origem && <Button variant="outline" asChild><a href={l.link_origem} target="_blank" rel="noopener noreferrer"><ExternalLink /> Abrir no portal de origem</a></Button>}
            </div>
          </Secao>
          <Secao titulo="Como a nota foi formada">
            {l.score_parcelas ? (
              <dl className="space-y-2.5 text-sm">
                {(Object.keys(PESOS) as Peso[]).map((p) => {
                  const maximo = (perfil.pesos[p] / somaPesos) * 100;
                  const obtido = l.score_parcelas![p] ?? 0;
                  return (
                    <div key={p}>
                      <div className="flex justify-between gap-3"><dt>{PESOS[p]}</dt><dd className="shrink-0 tabular-nums"><span className="font-semibold">{numero.format(obtido)}</span> <span className="text-muted-foreground">de {numero.format(Math.round(maximo * 10) / 10)}</span></dd></div>
                      <div className="mt-1 h-1 rounded-full bg-muted" aria-hidden><div className="h-1 rounded-full bg-chart-1" style={{ width: `${maximo ? Math.min((obtido / maximo) * 100, 100) : 0}%` }} /></div>
                    </div>
                  );
                })}
              </dl>
            ) : <p className="text-sm text-muted-foreground">A nota ainda não foi calculada.</p>}
            {l.classificacao?.motivo_score && <p className="mt-4 text-sm">{l.classificacao.motivo_score}</p>}
            {l.triagem.termos.length > 0 && <p className="mt-4 text-sm text-muted-foreground">Termos encontrados: {l.triagem.termos.join(", ")}.</p>}
            <div className="mt-4"><BotaoReclassificar id={l.id} /></div>
          </Secao>
          <Secao titulo="Dados da contratação">
            <dl className="space-y-3 text-sm">{dados.map(([nome, valor]) => valor && <div key={nome}><dt className="text-muted-foreground">{nome}</dt><dd className="break-words">{valor}</dd></div>)}</dl>
          </Secao>
        </aside>
      </div>
    </article>
  );
}

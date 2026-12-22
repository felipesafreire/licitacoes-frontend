"use client";

import { Download, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Aviso } from "@/components/base/aviso";
import { Campo } from "@/components/base/campo";
import { Secao } from "@/components/base/secao";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api/cliente";
import type { Proposta } from "@/lib/api/tipos";
import { lerPreco, moeda, numero } from "@/lib/formato";
import type { Portal } from "@/lib/portais";
import { useSalvar } from "@/lib/usar-salvar";

const link = "font-medium text-primary underline-offset-4 hover:underline";
const comoTexto = (preco: string | null) => (preco === null ? "" : preco.replace(/0{1,2}$/, "").replace(".", ","));

export function PrepararProposta({ licitacao, proposta: p, portal, endereco }: { licitacao: number; proposta: Proposta; portal: Portal | null; endereco: string }) {
  const rota = `contratacoes/${licitacao}/participacao/proposta`;
  const [precos, setPrecos] = useState<Record<number, string>>(() => Object.fromEntries(p.itens.map((i) => [i.numero, comoTexto(i.preco)])));
  const [declaracoes, setDeclaracoes] = useState(p.declaracoes);
  const [validade, setValidade] = useState(String(p.validade_dias));
  const [prazo, setPrazo] = useState(p.prazo_execucao ?? "");
  const [observacao, setObservacao] = useState(p.observacao ?? "");
  const [mudou, setMudou] = useState(false);

  const lidos = p.itens.map((i) => ({ item: i, texto: precos[i.numero].trim(), preco: lerPreco(precos[i.numero]) }));
  const invalido = lidos.some((l) => l.texto !== "" && !l.preco);
  const validadeOk = /^\d+$/.test(validade) && Number(validade) >= 1 && Number(validade) <= 365;
  const total = lidos.reduce((s, l) => s + (l.preco ? Math.round(l.preco * Number(l.item.quantidade) * 100) / 100 : 0), 0);
  const salvar = useSalvar(() => api("PUT", rota, {
    precos: lidos.filter((l) => l.preco).map((l) => ({ numero: l.item.numero, preco: l.preco })),
    validade_dias: Number(validade), prazo_execucao: prazo.trim() || null, observacao: observacao.trim() || null, declaracoes,
  }), { sucesso: "Proposta salva.", aoConcluir: () => setMudou(false) });
  const editar = <T,>(guardar: (v: T) => void) => (v: T) => { guardar(v); setMudou(true); };
  const pronta = p.empresa_preenchida && Number(p.total) > 0 && !mudou;

  return (
    <Secao titulo="Preparar proposta" descricao="Informe seus preços e baixe tudo pronto para assinar. O radar não envia nada: quem envia é você, no portal.">
      <ol className="space-y-8">
        <li>
          <h3 className="text-sm font-semibold">1. Cadastro no portal</h3>
          <p className="mt-1 text-sm">
            {portal ? <>Esta licitação acontece em <strong className="font-semibold">{portal.nome}</strong>. Se a empresa ainda não tem cadastro, faça agora: <Link href={`/portais#${portal.id}`} className={link}>como se cadastrar</Link>.</>
              : <>Veja no edital em qual portal a disputa acontece. <Link href="/portais" className={link}>Como se cadastrar nos principais portais</Link>.</>}
          </p>
        </li>

        <li>
          <h3 className="text-sm font-semibold">2. Dados da empresa</h3>
          <p className="mt-1 text-sm">{p.empresa_preenchida ? <>Preenchidos. <Link href="/configuracoes?aba=empresa" className={link}>Conferir</Link></> : <><span className="font-medium text-alerta">Faltam os dados que saem impressos na proposta.</span> <Link href="/configuracoes?aba=empresa" className={link}>Preencher agora</Link></>}</p>
        </li>

        <li className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold">3. Preços e declarações</h3>
            <p className="mt-1 text-sm text-muted-foreground">Deixe em branco o item que não vai disputar.</p>
          </div>
          {p.itens.length === 0 ? <p className="text-sm">Os itens ainda não foram baixados do PNCP. Volte em alguns minutos.</p> : (
            <ul className="max-h-[32rem] divide-y overflow-y-auto rounded-md border px-3">
              {lidos.map(({ item: i, texto, preco }) => {
                const erro = texto !== "" && !preco;
                const acima = !!preco && i.estimado !== null && preco > i.estimado;
                return (
                  <li key={i.numero} className="grid gap-2 py-3 text-sm sm:grid-cols-[1fr_10rem] sm:gap-4">
                    <div className="min-w-0">
                      <Label htmlFor={`preco-${i.numero}`} className="line-clamp-3 leading-snug break-words">{i.numero}. {i.descricao}</Label>
                      <p className="mt-1 text-muted-foreground tabular-nums">{numero.format(Number(i.quantidade))} {i.unidade}{i.estimado !== null && `, estimado em ${moeda(i.estimado)} cada`}</p>
                    </div>
                    <div>
                      <Input id={`preco-${i.numero}`} inputMode="decimal" placeholder="Preço unitário" value={precos[i.numero]} aria-invalid={erro || undefined} aria-describedby={`preco-${i.numero}-info`} onChange={(e) => editar(setPrecos)({ ...precos, [i.numero]: e.target.value })} />
                      <p id={`preco-${i.numero}-info`} className={`mt-1 text-xs ${erro ? "font-medium text-destructive" : acima ? "font-medium text-alerta" : "text-muted-foreground"}`}>{erro ? "Use um valor como 1.250,00." : acima ? "Acima do estimado: pode ser recusado." : preco ? `Total ${moeda(preco * Number(i.quantidade))}` : ""}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="text-right text-sm">Total da proposta: <strong className="font-heading text-lg font-semibold tabular-nums" aria-live="polite">{moeda(total)}</strong></p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo id="validade_dias" rotulo="Validade da proposta (dias)" ajuda="Confira no edital. O mais comum é 60 ou 90." erro={validadeOk ? undefined : "Use de 1 a 365."}><Input id="validade_dias" inputMode="numeric" aria-describedby="validade_dias-info" value={validade} onChange={(e) => editar(setValidade)(e.target.value)} /></Campo>
            <Campo id="prazo_execucao" rotulo="Prazo de execução" ajuda="Opcional. Exemplo: 12 meses."><Input id="prazo_execucao" maxLength={255} aria-describedby="prazo_execucao-info" value={prazo} onChange={(e) => editar(setPrazo)(e.target.value)} /></Campo>
          </div>
          <Campo id="proposta-observacao" rotulo="Texto extra na proposta" ajuda="Opcional. Sai impresso no PDF."><Textarea id="proposta-observacao" rows={2} maxLength={2000} aria-describedby="proposta-observacao-info" value={observacao} onChange={(e) => editar(setObservacao)(e.target.value)} /></Campo>
          <fieldset>
            <legend className="text-sm font-semibold">Declarações</legend>
            <p className="mt-1 text-sm text-muted-foreground">Marque só o que é verdade para a sua empresa e o edital pede. Declaração falsa é crime.</p>
            <ul className="mt-3 space-y-3">
              {p.opcoes.map((d) => (
                <li key={d.valor} className="flex items-start gap-3 text-sm">
                  <Checkbox id={`declaracao-${d.valor}`} className="mt-0.5" checked={declaracoes.includes(d.valor)} onCheckedChange={(v) => editar(setDeclaracoes)(v === true ? [...declaracoes, d.valor] : declaracoes.filter((x) => x !== d.valor))} />
                  <div className="min-w-0"><Label htmlFor={`declaracao-${d.valor}`} className="leading-snug">{d.titulo}</Label><details className="mt-1 text-muted-foreground"><summary className="cursor-pointer">Ver o texto</summary><p className="mt-1">{d.texto}</p></details></div>
                </li>
              ))}
            </ul>
          </fieldset>
          <Button size="lg" disabled={salvar.isPending || invalido || !validadeOk} onClick={() => salvar.mutate(undefined)}>{salvar.isPending ? "Salvando…" : "Salvar proposta"}</Button>
        </li>

        <li>
          <h3 className="text-sm font-semibold">4. Baixar e assinar</h3>
          <p className="mt-1 text-sm">{p.documentos.length > 0 ? `O pacote leva a proposta, as declarações e: ${p.documentos.join(", ")}.` : "O pacote leva a proposta e as declarações."}</p>
          {p.documentos_faltam.length > 0 && <p className="mt-1 text-sm text-muted-foreground">Ficam de fora, por falta de arquivo em dia: {p.documentos_faltam.join(", ")}. <Link href="/configuracoes?aba=documentos" className={link}>Enviar documentos</Link></p>}
          {pronta ? (
            <div className="mt-3 flex flex-wrap gap-2">
              <Button asChild><a href={`/api/v1/${rota}/pacote`} download><Download /> Baixar pacote (ZIP)</a></Button>
              <Button variant="outline" asChild><a href={`/api/v1/${rota}/pdf`} download><Download /> Só a proposta (PDF)</a></Button>
            </div>
          ) : <p className="mt-3 text-sm font-medium">{!p.empresa_preenchida ? "Preencha os dados da empresa para liberar." : mudou ? "Salve a proposta para liberar." : "Informe ao menos um preço e salve para liberar."}</p>}
          <div className="mt-3"><Aviso>Se o edital trouxer um modelo próprio de proposta ou declaração, use o modelo dele.</Aviso></div>
        </li>

        <li>
          <h3 className="text-sm font-semibold">5. Enviar no portal</h3>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm">
            <li>Entre no portal com o login da empresa e localize esta licitação.</li>
            <li>Digite o preço de cada item e marque as declarações que aparecerem.</li>
            <li>Anexe só o que o edital pedir nesta etapa. Alguns portais proíbem identificar a empresa antes da disputa.</li>
            <li>Envie antes do encerramento e guarde o comprovante.</li>
            <li>Volte aqui e mude a etapa para “Proposta enviada”.</li>
          </ol>
          <Button variant="outline" className="mt-3" asChild><a href={endereco} target="_blank" rel="noopener noreferrer"><ExternalLink /> Ir para a licitação</a></Button>
        </li>
      </ol>
    </Secao>
  );
}

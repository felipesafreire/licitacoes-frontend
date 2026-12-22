"use client";

import { useState } from "react";
import { Aviso } from "@/components/base/aviso";
import { Campo } from "@/components/base/campo";
import { Confirmar } from "@/components/base/confirmar";
import { PrecoDoPlano } from "@/components/base/preco-do-plano";
import { Secao } from "@/components/base/secao";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api/cliente";
import type { Assinatura } from "@/lib/api/tipos";
import { formatarData, moeda } from "@/lib/formato";
import { STATUS_PAGAMENTO } from "@/lib/rotulos";
import { useSalvar } from "@/lib/usar-salvar";

const MENSAGEM: Record<Assinatura["situacao"], (ate: string) => string> = {
  livre: () => "Sua empresa tem acesso sem prazo.",
  teste: (ate) => `Período de teste até ${ate}.`,
  ativa: (ate) => `Acesso liberado até ${ate}.`,
  vencida: (ate) => `O acesso venceu em ${ate}. Nada foi apagado: assine um plano ou pague a cobrança em aberto para voltar.`,
};

export function PainelAssinatura({ assinatura: a, admin }: { assinatura: Assinatura; admin: boolean }) {
  const [documento, setDocumento] = useState("");
  const assinar = useSalvar((plano_id: number) => api("POST", "assinatura", { plano_id, documento: documento || null }), { sucesso: "Assinatura criada. Pague a cobrança abaixo." });
  const cancelar = useSalvar(() => api("DELETE", "assinatura"), { sucesso: "Assinatura cancelada." });
  const texto = MENSAGEM[a.situacao](formatarData(a.acesso_ate));
  const podeAssinar = admin && a.pagamento_online && a.situacao !== "livre";
  const semDocumento = !a.documento_informado && documento.replace(/[^0-9a-z]/gi, "").length < 11;

  return (
    <div className="space-y-6">
      {a.situacao === "vencida" && <Aviso>{texto}</Aviso>}
      {(a.situacao !== "vencida" || a.plano) && <Secao titulo="Sua assinatura">
        <div className="space-y-3 text-sm">
          {a.situacao !== "vencida" && <p>{texto}</p>}
          {a.plano && <PrecoDoPlano plano={a.plano} />}
          {a.plano && a.situacao !== "livre" && <p className="text-muted-foreground">{a.recorrente ? "Uma cobrança nova é criada todo mês." : "Sem cobrança automática."}</p>}
          {admin && a.recorrente && (
            <Confirmar titulo="Cancelar a assinatura?" descricao={`As próximas cobranças são canceladas. O acesso continua até ${formatarData(a.acesso_ate)}.`} acao="Cancelar assinatura" aoConfirmar={() => cancelar.mutate(undefined)}>
              <Button variant="outline" disabled={cancelar.isPending}>Cancelar assinatura</Button>
            </Confirmar>
          )}
        </div>
      </Secao>}
      {a.pagamentos.length > 0 && (
        <Secao titulo="Cobranças">
          <ul className="divide-y text-sm">
            {a.pagamentos.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-4 py-3 first:pt-0">
                <span>Vence em {formatarData(p.vencimento)}<span className="block text-muted-foreground">{STATUS_PAGAMENTO[p.status]}</span></span>
                <span className="flex shrink-0 items-center gap-3 tabular-nums">{moeda(p.valor)}
                  {p.url && ["pendente", "vencido"].includes(p.status) && <Button size="sm" asChild><a href={p.url} target="_blank" rel="noopener noreferrer">Pagar</a></Button>}
                </span>
              </li>
            ))}
          </ul>
        </Secao>
      )}
      {a.situacao !== "livre" && a.planos.length > 0 && (
        <Secao titulo="Planos" descricao={podeAssinar ? "Você escolhe Pix, boleto ou cartão na página de pagamento. A primeira cobrança vence no fim do acesso atual." : a.pagamento_online ? "Só administradores podem assinar." : "O pagamento pela internet ainda não está ligado. Combine com quem administra o radar."}>
          {podeAssinar && !a.documento_informado && (
            <div className="mb-4 max-w-xs"><Campo id="documento" rotulo="CNPJ ou CPF de quem paga" ajuda="Vai para o serviço de pagamento, junto com o nome da empresa e seu e-mail."><Input id="documento" aria-describedby="documento-info" maxLength={20} value={documento} onChange={(e) => setDocumento(e.target.value)} /></Campo></div>
          )}
          <ul className="divide-y text-sm">
            {a.planos.map((p) => {
              const atual = a.recorrente && a.plano?.id === p.id;
              return (
                <li key={p.id} className="space-y-3 py-4 first:pt-0">
                  <PrecoDoPlano plano={p} />
                  {podeAssinar && (atual ? <p className="font-medium text-primary">Plano atual</p> : (
                    <Confirmar variante="default" titulo={`Assinar o plano ${p.nome}?`} descricao={`Será criada uma cobrança mensal de ${moeda(p.preco)}. ${a.recorrente ? "Ela substitui a assinatura atual." : "Dá para cancelar quando quiser."}`} acao="Assinar" aoConfirmar={() => assinar.mutate(p.id)}>
                      <Button variant="outline" disabled={semDocumento || assinar.isPending} aria-label={`Assinar plano ${p.nome}`}>{assinar.isPending && assinar.variables === p.id ? "Assinando…" : a.recorrente ? "Trocar para este" : "Assinar"}</Button>
                    </Confirmar>
                  ))}
                </li>
              );
            })}
          </ul>
        </Secao>
      )}
    </div>
  );
}

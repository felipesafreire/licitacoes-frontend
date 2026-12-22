import { ArrowLeft, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Secao } from "@/components/base/secao";
import { Button } from "@/components/ui/button";
import { PORTAIS } from "@/lib/portais";

export const metadata: Metadata = { title: "Cadastro nos portais" };

const link = "font-medium text-primary underline-offset-4 hover:underline";

export default function Portais() {
  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/participacoes" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden /> Propostas</Link>
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Cadastro nos portais</h1>
        <p className="mt-1 max-w-[65ch] text-sm text-muted-foreground">Para enviar uma proposta, a empresa precisa de cadastro no portal onde a licitação acontece. Cada portal tem o seu, e a aprovação pode levar dias.</p>
      </div>

      <Secao titulo="Por onde começar">
        <ol className="list-decimal space-y-2 pl-5 text-sm">
          <li><strong className="font-semibold">Tenha um certificado digital</strong> (e-CPF ou e-CNPJ). Ele é vendido por autoridades certificadoras e serve para entrar no Compras.gov.br e assinar propostas.</li>
          <li><strong className="font-semibold">Deixe a conta gov.br no nível prata ou ouro.</strong> <a href="https://www.gov.br/governodigital/pt-br/identidade/conta-gov-br/niveis-da-conta-govbr" target="_blank" rel="noopener noreferrer" className={link}>Veja como subir de nível</a>.</li>
          <li><strong className="font-semibold">Faça primeiro o Compras.gov.br.</strong> É gratuito e concentra boa parte das licitações.</li>
          <li><strong className="font-semibold">Nos outros, cadastre-se quando aparecer uma licitação que valha a pena.</strong> Muitos cobram para participar. O portal aparece em cada licitação, em Preparar proposta.</li>
          <li><strong className="font-semibold">Guarde os documentos no radar</strong>, em <Link href="/configuracoes?aba=documentos" className={link}>Ajustes, Documentos</Link>. Eles entram sozinhos no pacote de cada proposta.</li>
        </ol>
      </Secao>

      <nav aria-label="Portais" className="flex flex-wrap gap-2">
        {PORTAIS.map((p) => <Button key={p.id} variant="outline" size="sm" asChild><a href={`#${p.id}`}>{p.nome}</a></Button>)}
      </nav>

      {PORTAIS.map((p) => (
        <div key={p.id} id={p.id} className="scroll-mt-20">
          <Secao titulo={p.nome}>
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div><dt className="text-muted-foreground">Custo</dt><dd className="mt-0.5">{p.custo}</dd></div>
              <div><dt className="text-muted-foreground">Prazo</dt><dd className="mt-0.5">{p.prazo}</dd></div>
            </dl>
            <h3 className="mt-5 text-sm font-semibold">Separe antes</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{p.separe.map((s) => <li key={s}>{s}</li>)}</ul>
            <h3 className="mt-5 text-sm font-semibold">Passo a passo</h3>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm">{p.passos.map((s) => <li key={s}>{s}</li>)}</ol>
            {p.atencao && <p className="mt-4 text-sm text-muted-foreground">{p.atencao}</p>}
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
              <Button variant="outline" asChild><a href={p.site} target="_blank" rel="noopener noreferrer"><ExternalLink /> Abrir o portal</a></Button>
              <p className="text-xs text-muted-foreground">Conferido em 22/12/2026. Fonte: <a href={p.fonte.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{p.fonte.nome}</a>.</p>
            </div>
          </Secao>
        </div>
      ))}

      <Secao titulo="Portal que não está na lista">
        <p className="max-w-[65ch] text-sm">O edital diz em qual endereço a disputa acontece e como se cadastrar, quase sempre na parte “Do credenciamento”. Siga o que estiver lá e, na dúvida, ligue para o setor de licitações do órgão.</p>
      </Secao>
    </div>
  );
}

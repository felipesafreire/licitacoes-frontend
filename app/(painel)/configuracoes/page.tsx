import type { Metadata } from "next";
import Link from "next/link";
import { Aviso } from "@/components/base/aviso";
import { Atestados } from "@/features/configuracoes/atestados";
import { FormularioIa } from "@/features/configuracoes/ia";
import { FormularioNotificacoes } from "@/features/configuracoes/notificacoes";
import { FormularioPerfil } from "@/features/configuracoes/perfil";
import { Regras } from "@/features/configuracoes/regras";
import { Sincronizacoes } from "@/features/configuracoes/sincronizacoes";
import { buscar, usuarioAtual } from "@/lib/api/servidor";
import type { Atestado, ConfiguracaoIa, Notificacoes, Pagina, Perfil, Regra, Sincronizacao } from "@/lib/api/tipos";

export const metadata: Metadata = { title: "Ajustes" };

const ABAS = { perfil: "Perfil de busca", atestados: "Atestados", alertas: "Alertas", ia: "IA", palavras: "Palavras-chave", sincronizacoes: "Sincronização" };
type Aba = keyof typeof ABAS;

async function conteudo(aba: Aba, admin: boolean, pagina: number) {
  switch (aba) {
    case "perfil": return <FormularioPerfil perfil={(await buscar<{ data: Perfil }>("perfil-busca")).data} />;
    case "atestados": return <Atestados atestados={(await buscar<{ data: Atestado[] }>("atestados")).data} admin={admin} />;
    case "alertas": return <FormularioNotificacoes config={(await buscar<{ data: Notificacoes }>("configuracoes/notificacoes")).data} />;
    case "ia": return <FormularioIa config={(await buscar<{ data: ConfiguracaoIa }>("configuracoes/ia")).data} />;
    case "palavras": return <Regras regras={(await buscar<{ data: Regra[] }>("configuracoes/regras")).data} admin={admin} />;
    case "sincronizacoes": return <Sincronizacoes pagina={await buscar<Pagina<Sincronizacao>>(`sincronizacoes?page=${pagina}`)} admin={admin} />;
  }
}

export default async function Configuracoes({ searchParams }: { searchParams: Promise<{ aba?: string; page?: string }> }) {
  const { aba: pedida = "perfil", page } = await searchParams;
  const aba: Aba = Object.hasOwn(ABAS, pedida) ? (pedida as Aba) : "perfil";
  const { admin } = await usuarioAtual();
  const corpo = await conteudo(aba, admin, Math.max(1, Number.parseInt(page ?? "1") || 1));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Ajustes</h1>
      <nav aria-label="Ajustes" className="-mx-4 overflow-x-auto border-b px-4 sm:mx-0 sm:px-0">
        <ul className="flex gap-6">
          {Object.entries(ABAS).map(([chave, nome]) => (
            <li key={chave}>
              <Link href={`/configuracoes?aba=${chave}`} aria-current={chave === aba ? "page" : undefined} className="block border-b-2 border-transparent py-2.5 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:border-primary aria-[current=page]:text-foreground">{nome}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="max-w-3xl space-y-6">
        {!admin && <Aviso>Você pode consultar os ajustes. Só administradores podem alterar.</Aviso>}
        {/* fieldset desabilitado bloqueia todos os controles do formulário para quem não é administrador */}
        <fieldset disabled={!admin && ["perfil", "alertas", "ia"].includes(aba)} className="min-w-0">{corpo}</fieldset>
      </div>
    </div>
  );
}

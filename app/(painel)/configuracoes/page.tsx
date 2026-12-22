import type { Metadata } from "next";
import Link from "next/link";
import { Aviso } from "@/components/base/aviso";
import { PainelAssinatura } from "@/features/configuracoes/assinatura";
import { Atestados } from "@/features/configuracoes/atestados";
import { Comercial } from "@/features/configuracoes/comercial";
import { TrocarSenha } from "@/features/configuracoes/conta";
import { FormularioDadosEmpresa } from "@/features/configuracoes/dados-empresa";
import { DocumentosDaEmpresa } from "@/features/configuracoes/documentos";
import { Empresas } from "@/features/configuracoes/empresas";
import { Equipe } from "@/features/configuracoes/equipe";
import { FormularioIa } from "@/features/configuracoes/ia";
import { FormularioNotificacoes } from "@/features/configuracoes/notificacoes";
import { FormularioPerfil } from "@/features/configuracoes/perfil";
import { Regras } from "@/features/configuracoes/regras";
import { Sincronizacoes } from "@/features/configuracoes/sincronizacoes";
import { buscar, usuarioAtual } from "@/lib/api/servidor";
import type { Assinatura, Atestado, ConfiguracaoComercial, ConfiguracaoIa, DadosEmpresa, Documentos, Empresa, Notificacoes, Pagina, Perfil, Pessoa, Plano, Regra, Sincronizacao, Usuario } from "@/lib/api/tipos";

export const metadata: Metadata = { title: "Ajustes" };

type Acesso = "todos" | "admin" | "operador";
const ABAS = {
  perfil: ["Perfil de busca", "todos"], empresa: ["Dados da empresa", "todos"], atestados: ["Atestados", "todos"], documentos: ["Documentos", "todos"], alertas: ["Alertas", "todos"], usuarios: ["Equipe", "admin"],
  ia: ["IA", "operador"], palavras: ["Palavras-chave", "operador"], sincronizacoes: ["Sincronização", "todos"], empresas: ["Empresas", "operador"], comercial: ["Planos", "operador"], assinatura: ["Assinatura", "todos"], conta: ["Minha senha", "todos"],
} satisfies Record<string, [string, Acesso]>;
type Aba = keyof typeof ABAS;

async function conteudo(aba: Aba, usuario: Usuario, pagina: number) {
  const { admin, operador } = usuario;
  switch (aba) {
    case "perfil": return <FormularioPerfil perfil={(await buscar<{ data: Perfil }>("perfil-busca")).data} />;
    case "empresa": return <FormularioDadosEmpresa dados={(await buscar<{ data: { dados: DadosEmpresa | null } }>("empresa/dados")).data.dados} />;
    case "atestados": return <Atestados atestados={(await buscar<{ data: Atestado[] }>("atestados")).data} admin={admin} />;
    case "documentos": return <DocumentosDaEmpresa {...await buscar<Documentos>("documentos")} admin={admin} />;
    case "alertas": return <FormularioNotificacoes config={(await buscar<{ data: Notificacoes }>("configuracoes/notificacoes")).data} />;
    case "usuarios": return <Equipe pessoas={(await buscar<{ data: Pessoa[] }>("usuarios")).data} eu={usuario.id} />;
    case "ia": return <FormularioIa config={(await buscar<{ data: ConfiguracaoIa }>("configuracoes/ia")).data} />;
    case "palavras": return <Regras regras={(await buscar<{ data: Regra[] }>("configuracoes/regras")).data} admin={operador} />;
    case "sincronizacoes": return <Sincronizacoes pagina={await buscar<Pagina<Sincronizacao>>(`sincronizacoes?page=${pagina}`)} operador={operador} />;
    case "empresas": {
      const [empresas, planos] = await Promise.all([buscar<{ data: Empresa[] }>("empresas"), buscar<{ data: Plano[] }>("planos")]);
      return <Empresas empresas={empresas.data} planos={planos.data} minha={usuario.empresa.id} />;
    }
    case "comercial": {
      const [config, planos] = await Promise.all([buscar<{ data: ConfiguracaoComercial }>("configuracoes/comercial"), buscar<{ data: Plano[] }>("planos")]);
      return <Comercial config={config.data} planos={planos.data} />;
    }
    case "assinatura": return <PainelAssinatura assinatura={(await buscar<{ data: Assinatura }>("assinatura")).data} admin={admin} />;
    case "conta": return <TrocarSenha />;
  }
}

export default async function Configuracoes({ searchParams }: { searchParams: Promise<{ aba?: string; page?: string }> }) {
  const { aba: pedida = "perfil", page } = await searchParams;
  const usuario = await usuarioAtual();
  const { admin } = usuario;
  const visiveis = (Object.keys(ABAS) as Aba[]).filter((a) => (a !== "assinatura" || usuario.empresa.acesso_ate !== null) && (ABAS[a][1] === "todos" || (ABAS[a][1] === "admin" ? admin : usuario.operador)));
  const aba = visiveis.find((a) => a === pedida) ?? "perfil";
  const corpo = await conteudo(aba, usuario, Math.max(1, Number.parseInt(page ?? "1") || 1));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Ajustes</h1>
      <nav aria-label="Ajustes" className="-mx-4 overflow-x-auto border-b px-4 sm:mx-0 sm:px-0">
        <ul className="flex gap-6">
          {visiveis.map((chave) => (
            <li key={chave}>
              <Link href={`/configuracoes?aba=${chave}`} aria-current={chave === aba ? "page" : undefined} className="block border-b-2 border-transparent py-2.5 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:border-primary aria-[current=page]:text-foreground">{ABAS[chave][0]}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="max-w-3xl space-y-6">
        {!admin && aba !== "conta" && <Aviso>Você pode consultar os ajustes. Só administradores podem alterar.</Aviso>}
        {/* fieldset desabilitado bloqueia todos os controles do formulário para quem não é administrador */}
        <fieldset disabled={!admin && ["perfil", "empresa", "alertas"].includes(aba)} className="min-w-0">{corpo}</fieldset>
      </div>
    </div>
  );
}

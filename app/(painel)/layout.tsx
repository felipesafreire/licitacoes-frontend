import Link from "next/link";
import { Aviso } from "@/components/base/aviso";
import { Navegacao } from "@/components/base/navegacao";
import { usuarioAtual } from "@/lib/api/servidor";
import { diasAte } from "@/lib/formato";

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const usuario = await usuarioAtual();
  const ate = usuario.empresa.acesso_ate;
  const dias = ate && !usuario.operador ? diasAte(ate) : null;
  return (
    <div className="lg:flex">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
        Ir para o conteúdo
      </a>
      <Navegacao usuario={usuario} />
      <main id="conteudo" className="mx-auto w-full max-w-6xl min-w-0 px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:py-10">
        {dias !== null && dias >= 0 && dias <= 5 && (
          <div className="mb-6"><Aviso>O acesso da sua empresa termina {dias === 0 ? "hoje" : dias === 1 ? "amanhã" : `em ${dias} dias`}. <Link href="/configuracoes?aba=assinatura" className="font-medium underline underline-offset-4">Ver assinatura</Link></Aviso></div>
        )}
        {children}</main>
    </div>
  );
}

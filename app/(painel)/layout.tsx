import { Navegacao } from "@/components/base/navegacao";
import { usuarioAtual } from "@/lib/api/servidor";

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const usuario = await usuarioAtual();
  return (
    <div className="lg:flex">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
        Ir para o conteúdo
      </a>
      <Navegacao usuario={usuario} />
      <main id="conteudo" className="mx-auto w-full max-w-6xl min-w-0 px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}

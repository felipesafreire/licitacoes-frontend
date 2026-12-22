"use client";

import { ClipboardList, FileSearch, Gauge, LogOut, Scale, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api/cliente";
import type { Usuario } from "@/lib/api/tipos";
import { Marca } from "./marca";

const ITENS = [
  { href: "/", nome: "Painel", icone: Gauge },
  { href: "/licitacoes", nome: "Licitações", icone: FileSearch },
  { href: "/participacoes", nome: "Propostas", icone: ClipboardList },
  { href: "/contratos", nome: "Contratos", icone: Scale },
  { href: "/configuracoes", nome: "Ajustes", icone: Settings },
];

export function Navegacao({ usuario }: { usuario: Usuario }) {
  const caminho = usePathname();
  const router = useRouter();
  const ativo = (href: string) => (href === "/" ? caminho === "/" : caminho.startsWith(href));

  async function sair() {
    try {
      await api("POST", "auth/logout");
      router.replace("/entrar");
      router.refresh();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  const links = (celular: boolean) =>
    ITENS.map(({ href, nome, icone: Icone }) => (
      <li key={href} className={celular ? "flex-1" : ""}>
        <Link
          href={href}
          aria-current={ativo(href) ? "page" : undefined}
          className={`flex rounded-md font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:text-foreground ${
            celular ? "flex-col items-center gap-1 py-2 text-xs" : "items-center gap-3 px-3 py-2 text-sm hover:bg-muted aria-[current=page]:bg-primary-suave"
          }`}
        >
          <Icone className={`size-5 ${ativo(href) ? "text-primary" : ""}`} aria-hidden />
          {nome}
        </Link>
      </li>
    ));

  return (
    <>
      <header className="flex items-center justify-between border-b bg-card px-4 py-2.5 lg:hidden">
        <Link href="/"><Marca /></Link>
        <Button variant="ghost" size="icon" onClick={sair} aria-label="Sair"><LogOut /></Button>
      </header>
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r bg-card p-4 lg:flex">
        <Link href="/" className="px-2 py-1"><Marca /></Link>
        <nav aria-label="Principal" className="mt-8 flex-1"><ul className="space-y-1">{links(false)}</ul></nav>
        <div className="border-t pt-4">
          <p className="truncate px-2 text-sm font-medium">{usuario.nome}</p>
          <p className="truncate px-2 text-xs text-muted-foreground">{usuario.empresa.nome}</p>
          <Button variant="ghost" className="mt-2 w-full justify-start px-2" onClick={sair}><LogOut /> Sair</Button>
        </div>
      </aside>
      <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-40 border-t bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="flex">{links(true)}</ul>
      </nav>
    </>
  );
}

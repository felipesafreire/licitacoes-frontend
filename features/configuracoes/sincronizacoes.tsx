"use client";

import { RefreshCw } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Paginacao } from "@/components/base/paginacao";
import { Secao } from "@/components/base/secao";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api/cliente";
import type { Pagina, Sincronizacao } from "@/lib/api/tipos";
import { formatarData, formatarDataHora, numero } from "@/lib/formato";
import { MODALIDADES, TIPOS_SYNC } from "@/lib/rotulos";

const STATUS: Record<Sincronizacao["status"], string> = { pendente: "Na fila", executando: "Em andamento", concluido: "Concluída", falhou: "Falhou" };

export function Sincronizacoes({ pagina, operador }: { pagina: Pagina<Sincronizacao>; operador: boolean }) {
  const router = useRouter();
  const iniciar = useMutation({
    mutationFn: () => api<{ message: string }>("POST", "sincronizacoes"),
    onSuccess: (r) => { toast(r.message); router.refresh(); },
    onError: (e) => toast.error(e.message),
  });

  return (
    <Secao titulo="Consultas ao PNCP" descricao="Cada linha é a consulta de um dia e uma modalidade. O radar roda sozinho duas vezes por dia.">
      {operador && <Button variant="outline" className="mb-4" disabled={iniciar.isPending} onClick={() => iniciar.mutate()}><RefreshCw /> Consultar hoje agora</Button>}
      {pagina.data.length === 0 && <p className="text-sm text-muted-foreground">Nenhuma consulta feita ainda.</p>}
      <ul className="mb-5 divide-y text-sm">
        {pagina.data.map((s) => (
          <li key={s.id} className="grid gap-x-6 gap-y-1 py-3 sm:grid-cols-[1fr_auto]">
            <p><span className="font-semibold">{TIPOS_SYNC[s.tipo]} de {formatarData(s.data_ref)}</span>{MODALIDADES[s.modalidade_id] && `, ${MODALIDADES[s.modalidade_id]}`}</p>
            <p className={`sm:text-right ${s.status === "falhou" ? "font-semibold text-critico" : ""}`}>{STATUS[s.status]}</p>
            <p className="text-muted-foreground tabular-nums">{numero.format(s.registros)} lidas, {numero.format(s.novos)} novas, {numero.format(s.alterados)} alteradas</p>
            <p className="text-muted-foreground sm:text-right">{s.terminado_em ? formatarDataHora(s.terminado_em) : s.total_paginas ? `Página ${s.proxima_pagina} de ${s.total_paginas}` : ""}</p>
            {s.erro && s.status !== "concluido" && <p className="break-words sm:col-span-2">{s.erro}</p>}
          </li>
        ))}
      </ul>
      <Paginacao meta={pagina.meta} href={(p) => `/configuracoes?aba=sincronizacoes&page=${p}`} />
    </Secao>
  );
}

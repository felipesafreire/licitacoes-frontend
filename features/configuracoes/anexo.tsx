"use client";

import { Paperclip, Upload, X } from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";
import { Confirmar } from "@/components/base/confirmar";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api/cliente";
import { useSalvar } from "@/lib/usar-salvar";

const LIMITE = 10 * 1024 * 1024;

/** Arquivo de um documento ou atestado: baixar, enviar, trocar e apagar. */
export function Anexo({ tipo, id, nome, arquivo, admin }: { tipo: "documentos" | "atestados"; id: number; nome: string; arquivo: string | null; admin: boolean }) {
  const rota = `${tipo}/${id}/arquivo`;
  const entrada = useRef<HTMLInputElement>(null);
  const enviar = useSalvar((f: File) => { const corpo = new FormData(); corpo.set("arquivo", f); return api("POST", rota, corpo); }, { sucesso: "Arquivo guardado." });
  const remover = useSalvar(() => api("DELETE", rota), { sucesso: "Arquivo apagado." });

  function escolher(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = ""; // Permite escolher o mesmo arquivo de novo.
    if (!f) return;
    if (f.size > LIMITE) return void toast.error("O arquivo passa de 10 MB.");
    enviar.mutate(f);
  }

  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
      {arquivo && <a href={`/api/v1/${rota}`} download className="inline-flex min-w-0 items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline"><Paperclip className="size-3.5 shrink-0" aria-hidden /><span className="break-all">{arquivo}</span></a>}
      {admin && (
        <>
          <input ref={entrada} type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" aria-label={`Arquivo de ${nome}`} onChange={escolher} />
          <Button variant="ghost" size="sm" disabled={enviar.isPending} onClick={() => entrada.current?.click()} aria-label={`${arquivo ? "Trocar" : "Enviar"} arquivo de ${nome}`}><Upload /> {enviar.isPending ? "Enviando…" : arquivo ? "Trocar" : "Enviar arquivo"}</Button>
          {arquivo && <Confirmar titulo="Apagar este arquivo?" descricao="O registro continua, sem o arquivo. Não dá para desfazer." acao="Apagar" aoConfirmar={() => remover.mutate(undefined)}><Button variant="ghost" size="sm" aria-label={`Apagar arquivo de ${nome}`}><X /> Apagar</Button></Confirmar>}
        </>
      )}
    </div>
  );
}

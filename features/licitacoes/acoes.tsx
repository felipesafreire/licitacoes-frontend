"use client";

import { useMutation } from "@tanstack/react-query";
import { RotateCcw, ScanText, Star, ThumbsUp, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api/cliente";
import type { StatusInteresse } from "@/lib/api/tipos";

const avisarErro = (e: Error) => toast.error(e.message);

export function BotaoFavorito({ id, favorito }: { id: number; favorito: boolean }) {
  const router = useRouter();
  const { mutate, isPending, variables } = useMutation({
    mutationFn: (novo: boolean) => api("PUT", `contratacoes/${id}/favorito`, { favorito: novo }),
    onSuccess: () => router.refresh(),
    onError: avisarErro,
  });
  const marcado = isPending ? variables : favorito;

  return (
    <Button variant="ghost" size="icon" className="relative z-10" aria-pressed={marcado} aria-label="Favorita" onClick={() => mutate(!favorito)} disabled={isPending}>
      <Star className={marcado ? "fill-primary text-primary" : "text-muted-foreground"} />
    </Button>
  );
}

export function AcoesDeInteresse({ id, interesse }: { id: number; interesse: StatusInteresse }) {
  const router = useRouter();
  const { mutate, isPending } = useMutation({
    mutationFn: (status: StatusInteresse) => api("PUT", `contratacoes/${id}/interesse`, { status }),
    onSuccess: (_, status) => {
      router.refresh();
      if (status === "descartado") {
        toast("Oportunidade descartada. Ela saiu da lista e do painel.", { action: { label: "Desfazer", onClick: () => mutate(interesse) } });
      } else {
        toast.success(status === "interessado" ? "Interesse registrado." : "Marcação removida.");
      }
    },
    onError: avisarErro,
  });

  if (interesse === "descartado") {
    return <Button size="lg" variant="outline" disabled={isPending} onClick={() => mutate(null)}><RotateCcw /> Restaurar oportunidade</Button>;
  }
  return (
    <>
      <Button size="lg" variant={interesse ? "secondary" : "default"} aria-pressed={interesse === "interessado"} disabled={isPending} onClick={() => mutate(interesse ? null : "interessado")}>
        <ThumbsUp className={interesse ? "fill-primary text-primary" : ""} /> {interesse ? "Com interesse" : "Tenho interesse"}
      </Button>
      <Button size="lg" variant="outline" disabled={isPending} onClick={() => mutate("descartado")}><Trash2 /> Descartar</Button>
    </>
  );
}

export function BotaoReclassificar({ id }: { id: number }) {
  const { mutate, isPending } = useMutation({
    mutationFn: () => api<{ message: string }>("POST", `contratacoes/${id}/reclassificar`),
    onSuccess: () => toast.success("Reclassificação iniciada. O resultado aparece aqui em instantes."),
    onError: avisarErro,
  });
  return <Button variant="outline" disabled={isPending} onClick={() => mutate()}><RotateCcw /> Reprocessar classificação</Button>;
}

export function BotaoLerEdital({ id, lido }: { id: number; lido: boolean }) {
  const { mutate, isPending } = useMutation({
    mutationFn: () => api("POST", `contratacoes/${id}/ler-edital`),
    onSuccess: () => toast.success("Leitura na fila. Atualize a página em alguns minutos."),
    onError: avisarErro,
  });
  return <Button variant="outline" disabled={isPending} onClick={() => mutate()}><ScanText /> {lido ? "Ler edital de novo" : "Ler edital agora"}</Button>;
}

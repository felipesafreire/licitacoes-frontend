"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Aviso } from "@/components/base/aviso";
import { ariaCampo, Campo } from "@/components/base/campo";
import { Alternador } from "@/components/base/opcoes";
import { Secao } from "@/components/base/secao";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api/cliente";
import type { Notificacoes } from "@/lib/api/tipos";
import { useSalvar } from "@/lib/usar-salvar";

const esquema = z.object({
  email_ativo: z.boolean(),
  emails: z.string().transform((t) => t.split(/[\s,;]+/).filter(Boolean)).pipe(z.array(z.email("Há um e-mail inválido na lista."))),
  telegram_ativo: z.boolean(),
  telegram_chat_id: z.string().trim().transform((v) => v || null),
  alerta_imediato: z.boolean(),
  resumo_diario: z.boolean(),
});

const NOMES: Record<string, string> = { email: "E-mail", telegram: "Telegram" };

export function FormularioNotificacoes({ config: c }: { config: Notificacoes }) {
  const { register, control, handleSubmit, setError, formState: { errors, isDirty } } = useForm({
    resolver: zodResolver(esquema),
    values: { ...c, emails: c.emails.join("\n"), telegram_chat_id: c.telegram_chat_id ?? "" } as z.input<typeof esquema>,
  });
  const salvar = useSalvar((d: z.output<typeof esquema>) => api("PUT", "configuracoes/notificacoes", d), { sucesso: "Alertas salvos.", setError });
  const testar = useMutation({
    mutationFn: () => api<{ data: Record<string, { ok: boolean; erro: string | null }> }>("POST", "configuracoes/notificacoes/testar"),
    onSuccess: ({ data }) => {
      if (Object.keys(data).length === 0) toast("Nenhum canal está ligado.");
      for (const [canal, r] of Object.entries(data)) if (r.ok) toast.success(`${NOMES[canal]}: mensagem de teste enviada.`); else toast.error(`${NOMES[canal]}: ${r.erro}`);
    },
    onError: (e) => toast.error(e.message),
  });
  const chave = (nome: "email_ativo" | "telegram_ativo" | "alerta_imediato" | "resumo_diario", rotulo: string, ajuda: string) => (
    <Controller control={control} name={nome} render={({ field }) => <Alternador id={nome} rotulo={rotulo} ajuda={ajuda} valor={field.value} onChange={field.onChange} />} />
  );

  return (
    <form onSubmit={handleSubmit((d) => salvar.mutate(d))} noValidate className="space-y-6">
      <Secao titulo="Quando avisar">
        <div className="divide-y">
          {chave("alerta_imediato", "Assim que encontrar", "Uma mensagem por licitação que atinja a nota mínima do perfil.")}
          {chave("resumo_diario", "Resumo diário", "Uma mensagem por dia com as melhores oportunidades.")}
        </div>
      </Secao>
      <Secao titulo="Por onde avisar">
        {chave("email_ativo", "E-mail", "Envia para todos os endereços abaixo.")}
        <Campo id="emails" rotulo="Endereços, um por linha" ajuda="Até 10 endereços." erro={errors.emails?.message}>
          <Textarea rows={3} {...ariaCampo("emails", errors.emails?.message)} {...register("emails")} />
        </Campo>
        <div className="mt-6 border-t pt-3">
          {chave("telegram_ativo", "Telegram", "Envia pelo bot configurado no servidor.")}
          {!c.telegram_configurado && <div className="mb-4"><Aviso>O token do bot não foi configurado no servidor. Até lá, nada é enviado pelo Telegram.</Aviso></div>}
          <Campo id="telegram_chat_id" rotulo="ID da conversa" ajuda="Número da conversa ou @canal." erro={errors.telegram_chat_id?.message}>
            <Input {...ariaCampo("telegram_chat_id", errors.telegram_chat_id?.message)} {...register("telegram_chat_id")} />
          </Campo>
        </div>
      </Secao>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={salvar.isPending}>{salvar.isPending ? "Salvando…" : "Salvar alertas"}</Button>
        <Button type="button" size="lg" variant="outline" disabled={isDirty || testar.isPending} onClick={() => testar.mutate()}>{testar.isPending ? "Enviando…" : "Enviar teste"}</Button>
        {isDirty && <span className="text-sm text-muted-foreground">Salve antes de testar.</span>}
      </div>
    </form>
  );
}

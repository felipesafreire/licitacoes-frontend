"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { ariaCampo, Campo } from "@/components/base/campo";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api/cliente";
import { useSalvar } from "@/lib/usar-salvar";

const esquema = z.object({
  empresa: z.string().trim().min(1, "Informe o nome da empresa."),
  nome: z.string().trim().min(1, "Informe seu nome."),
  email: z.email("Informe um e-mail válido."),
  senha: z.string().min(12, "Use pelo menos 12 caracteres."),
  aceite: z.boolean().refine((v) => v, "É preciso aceitar os termos."),
});
type Dados = z.infer<typeof esquema>;

export function FormularioCadastro({ urlTermos }: { urlTermos: string | null }) {
  const [enviado, setEnviado] = useState<string | null>(null);
  const { register, control, handleSubmit, setError, formState: { errors } } = useForm<Dados>({ resolver: zodResolver(esquema), defaultValues: { empresa: "", nome: "", email: "", senha: "", aceite: false } });
  const criar = useSalvar(async (d: Dados) => { await api("POST", "cadastro", d); setEnviado(d.email); }, { sucesso: "Pedido enviado.", setError });
  const campo = (id: "empresa" | "nome" | "email" | "senha", rotulo: string, props: React.ComponentProps<typeof Input>, ajuda?: string) => (
    <Campo id={id} rotulo={rotulo} ajuda={ajuda} erro={errors[id]?.message}><Input maxLength={200} {...props} {...ariaCampo(id, errors[id]?.message)} {...register(id)} /></Campo>
  );

  if (enviado) return <p role="status" className="mt-6 text-sm leading-relaxed">Enviamos um e-mail para <strong className="break-all">{enviado}</strong>. Abra o link em até 24 horas para concluir. Se não chegar, veja a caixa de spam.</p>;
  return (
    <form onSubmit={handleSubmit((d) => criar.mutate(d))} noValidate className="mt-6 space-y-5">
      {campo("empresa", "Empresa", { autoComplete: "organization" })}
      {campo("nome", "Seu nome", { autoComplete: "name" })}
      {campo("email", "E-mail", { type: "email", autoComplete: "username" })}
      {campo("senha", "Senha", { type: "password", autoComplete: "new-password" }, "Pelo menos 12 caracteres.")}
      <div>
        <Controller control={control} name="aceite" render={({ field }) => (
          <div className="flex items-start gap-2.5">
            <Checkbox className="mt-0.5" checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} {...ariaCampo("aceite", errors.aceite?.message)} />
            <Label htmlFor="aceite" className="block leading-snug font-normal">Li e aceito os {urlTermos ? <a href={urlTermos} target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline underline-offset-4">termos de uso e privacidade</a> : "termos de uso e privacidade"}</Label>
          </div>
        )} />
        {errors.aceite && <p id="aceite-info" role="alert" className="mt-1.5 text-xs font-medium text-destructive">{errors.aceite.message}</p>}
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={criar.isPending}>{criar.isPending ? "Enviando…" : "Criar conta"}</Button>
    </form>
  );
}

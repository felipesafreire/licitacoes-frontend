"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ariaCampo, Campo } from "@/components/base/campo";
import { Secao } from "@/components/base/secao";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api/cliente";
import { useSalvar } from "@/lib/usar-salvar";

const esquema = z.object({ senha_atual: z.string().min(1, "Informe a senha atual."), senha: z.string().min(12, "Use pelo menos 12 caracteres."), repetir: z.string() })
  .refine((d) => d.senha === d.repetir, { path: ["repetir"], message: "As senhas não são iguais." })
  .refine((d) => d.senha !== d.senha_atual, { path: ["senha"], message: "Escolha uma senha diferente da atual." });
type Dados = z.infer<typeof esquema>;

export function TrocarSenha() {
  const { register, handleSubmit, setError, reset, formState: { errors } } = useForm<Dados>({ resolver: zodResolver(esquema), defaultValues: { senha_atual: "", senha: "", repetir: "" } });
  const salvar = useSalvar(({ senha_atual, senha }: Dados) => api("PUT", "conta/senha", { senha_atual, senha }), { sucesso: "Senha trocada. Outros aparelhos precisam entrar de novo.", setError, aoConcluir: reset });
  const campo = (id: keyof Dados, rotulo: string, autoComplete: string, ajuda?: string) => (
    <Campo id={id} rotulo={rotulo} ajuda={ajuda} erro={errors[id]?.message}><Input type="password" maxLength={200} autoComplete={autoComplete} {...ariaCampo(id, errors[id]?.message)} {...register(id)} /></Campo>
  );

  return (
    <Secao titulo="Trocar minha senha">
      <form onSubmit={handleSubmit((d) => salvar.mutate(d))} noValidate className="max-w-sm space-y-5">
        {campo("senha_atual", "Senha atual", "current-password")}
        {campo("senha", "Nova senha", "new-password", "Pelo menos 12 caracteres.")}
        {campo("repetir", "Repita a nova senha", "new-password")}
        <Button type="submit" size="lg" disabled={salvar.isPending}>{salvar.isPending ? "Salvando…" : "Trocar senha"}</Button>
      </form>
    </Secao>
  );
}

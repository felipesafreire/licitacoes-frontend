"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ariaCampo, Campo } from "@/components/base/campo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api/cliente";

const pedido = z.object({ email: z.email("Informe um e-mail válido.") });

export function FormularioEsqueci() {
  const [enviado, setEnviado] = useState(false);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(pedido), defaultValues: { email: "" } });
  const enviar = handleSubmit(async (d) => {
    try {
      await api("POST", "senha/esqueci", d);
      setEnviado(true);
    } catch (e) {
      setError("root", { message: (e as Error).message });
    }
  });

  if (enviado) return <p role="status" className="mt-6 text-sm leading-relaxed">Se este e-mail tiver conta, o link para criar outra senha chega em instantes. Ele vale por 60 minutos.</p>;
  return (
    <form onSubmit={enviar} noValidate className="mt-6 space-y-5">
      <Campo id="email" rotulo="E-mail" erro={errors.email?.message}><Input type="email" autoComplete="username" autoFocus {...ariaCampo("email", errors.email?.message)} {...register("email")} /></Campo>
      {errors.root && <p role="alert" className="text-sm font-medium text-destructive">{errors.root.message}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Enviando…" : "Enviar link"}</Button>
    </form>
  );
}

const nova = z.object({ senha: z.string().min(12, "Use pelo menos 12 caracteres."), repetir: z.string() })
  .refine((d) => d.senha === d.repetir, { path: ["repetir"], message: "As senhas não são iguais." });

export function FormularioRedefinir({ email, token }: { email: string; token: string }) {
  const router = useRouter();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(nova), defaultValues: { senha: "", repetir: "" } });
  const salvar = handleSubmit(async ({ senha }) => {
    try {
      await api("POST", "senha/redefinir", { email, token, senha });
      toast.success("Senha trocada. Entre com a nova.");
      router.replace("/entrar");
    } catch (e) {
      setError("root", { message: (e as Error).message });
    }
  });

  return (
    <form onSubmit={salvar} noValidate className="mt-6 space-y-5">
      {/* Ajuda o gerenciador de senhas a atualizar a conta certa. */}
      <input type="email" name="email" value={email} readOnly hidden autoComplete="username" />
      <Campo id="senha" rotulo="Nova senha" ajuda="Pelo menos 12 caracteres." erro={errors.senha?.message}><Input type="password" maxLength={200} autoComplete="new-password" {...ariaCampo("senha", errors.senha?.message)} {...register("senha")} /></Campo>
      <Campo id="repetir" rotulo="Repita a nova senha" erro={errors.repetir?.message}><Input type="password" maxLength={200} autoComplete="new-password" {...ariaCampo("repetir", errors.repetir?.message)} {...register("repetir")} /></Campo>
      {errors.root && <p role="alert" className="text-sm font-medium text-destructive">{errors.root.message} <Link href="/esqueci" className="underline underline-offset-4">Pedir outro link</Link></p>}
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Salvando…" : "Salvar senha"}</Button>
    </form>
  );
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ariaCampo, Campo } from "@/components/base/campo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, type ErroApi } from "@/lib/api/cliente";

const esquema = z.object({
  email: z.email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe a senha."),
});

export function FormularioLogin() {
  const router = useRouter();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(esquema),
    defaultValues: { email: "", password: "" },
  });

  const entrar = handleSubmit(async (dados) => {
    try {
      await api("POST", "auth/login", dados);
      router.replace("/");
      router.refresh();
    } catch (e) {
      const erro = e as ErroApi;
      setError("root", { message: erro.campos?.email?.[0] ?? erro.message });
    }
  });

  return (
    <form onSubmit={entrar} noValidate className="mt-6 space-y-5">
      <Campo id="email" rotulo="E-mail" erro={errors.email?.message}>
        <Input type="email" autoComplete="username" autoFocus {...ariaCampo("email", errors.email?.message)} {...register("email")} />
      </Campo>
      <Campo id="password" rotulo="Senha" erro={errors.password?.message}>
        <Input type="password" autoComplete="current-password" {...ariaCampo("password", errors.password?.message)} {...register("password")} />
      </Campo>
      {errors.root && <p role="alert" className="text-sm font-medium text-destructive">{errors.root.message}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Entrando…" : "Entrar"}</Button>
    </form>
  );
}

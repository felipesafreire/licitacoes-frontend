"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { toast } from "sonner";
import { ErroApi } from "./api/cliente";

/** Envia, avisa e atualiza a página. Erros de validação da API voltam para o campo de origem. */
export function useSalvar<E, F extends FieldValues = FieldValues>(
  enviar: (dados: E) => Promise<unknown>,
  { sucesso, setError, aoConcluir }: { sucesso: string; setError?: UseFormSetError<F>; aoConcluir?: () => void },
) {
  const router = useRouter();
  return useMutation({
    mutationFn: enviar,
    onSuccess: () => {
      toast.success(sucesso);
      aoConcluir?.();
      router.refresh();
    },
    onError: (e) => {
      if (setError && e instanceof ErroApi && e.status === 422) {
        for (const [campo, mensagens] of Object.entries(e.campos)) setError(campo.replace(/\.\d+$/, "") as Path<F>, { message: mensagens[0] });
      }
      toast.error(e.message);
    },
  });
}

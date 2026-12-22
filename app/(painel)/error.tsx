"use client";

import { ServerCrash } from "lucide-react";
import { useRouter } from "next/navigation";
import { startTransition } from "react";
import { Estado } from "@/components/base/estado";
import { Button } from "@/components/ui/button";

export default function Erro({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  const tentar = () => startTransition(() => { router.refresh(); reset(); });
  return (
    <Estado icone={ServerCrash} titulo="Não foi possível carregar esta página" acao={<Button onClick={tentar}>Tentar de novo</Button>}>
      O servidor não respondeu como esperado. Seus dados não foram alterados.
    </Estado>
  );
}

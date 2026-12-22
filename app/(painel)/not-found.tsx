import { SearchX } from "lucide-react";
import Link from "next/link";
import { Estado } from "@/components/base/estado";
import { Button } from "@/components/ui/button";

export default function NaoEncontrada() {
  return (
    <Estado icone={SearchX} titulo="Página não encontrada" acao={<Button asChild><Link href="/licitacoes">Ver licitações</Link></Button>}>
      O endereço pode estar errado ou a licitação não está na base.
    </Estado>
  );
}

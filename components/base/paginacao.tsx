import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Meta } from "@/lib/api/tipos";
import { numero } from "@/lib/formato";

export function Paginacao({ meta, href }: { meta: Meta; href: (pagina: number) => string }) {
  if (meta.last_page <= 1) return null;
  const { current_page: atual, last_page: ultima } = meta;
  return (
    <nav aria-label="Paginação" className="flex items-center justify-between gap-3">
      {atual > 1 ? <Button variant="outline" asChild><Link href={href(atual - 1)}>Anterior</Link></Button> : <Button variant="outline" disabled>Anterior</Button>}
      <span className="text-sm text-muted-foreground tabular-nums">Página {numero.format(atual)} de {numero.format(ultima)}</span>
      {atual < ultima ? <Button variant="outline" asChild><Link href={href(atual + 1)}>Próxima</Link></Button> : <Button variant="outline" disabled>Próxima</Button>}
    </nav>
  );
}

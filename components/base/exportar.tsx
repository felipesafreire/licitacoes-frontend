import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Baixa em CSV o que os filtros mostram, até o limite da API. */
export function Exportar({ rota, consulta, total }: { rota: string; consulta: URLSearchParams; total: number }) {
  const filtros = new URLSearchParams(consulta);
  filtros.delete("page");
  if (total === 0) return null;
  return <Button variant="outline" size="sm" asChild><a href={`/api/v1/${rota}?${filtros}`} download><Download /> {total > 5000 ? "Exportar as 5.000 primeiras" : "Exportar planilha"}</a></Button>;
}

import { Label } from "@/components/ui/label";

/** Rótulo, ajuda e erro ligados ao controle por id. O controle deve receber os atributos de `ariaCampo`. */
export function Campo({ id, rotulo, ajuda, erro, children }: { id: string; rotulo: string; ajuda?: string; erro?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{rotulo}</Label>
      {children}
      {ajuda && !erro && <p id={`${id}-info`} className="text-xs text-muted-foreground">{ajuda}</p>}
      {erro && <p id={`${id}-info`} role="alert" className="text-xs font-medium text-destructive">{erro}</p>}
    </div>
  );
}

export const ariaCampo = (id: string, erro?: string) => ({ id, "aria-invalid": erro ? true : undefined, "aria-describedby": `${id}-info` });

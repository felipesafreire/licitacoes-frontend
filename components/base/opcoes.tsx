import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

/** Grupo de marcação múltipla controlado. As chaves de `opcoes` são os valores. */
export function Marcacoes<T extends string | number>({ legenda, opcoes, valor, onChange, erro }: { legenda: string; opcoes: [T, string][]; valor: T[]; onChange: (v: T[]) => void; erro?: string }) {
  return (
    <fieldset>
      <legend className="mb-2.5 text-sm font-medium">{legenda}</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {opcoes.map(([v, nome]) => (
          <Label key={v} className="font-normal">
            <Checkbox checked={valor.includes(v)} onCheckedChange={(m) => onChange(m ? [...valor, v] : valor.filter((x) => x !== v))} />
            {nome}
          </Label>
        ))}
      </div>
      {erro && <p role="alert" className="mt-2 text-xs font-medium text-destructive">{erro}</p>}
    </fieldset>
  );
}

export function Alternador({ id, rotulo, ajuda, valor, onChange, disabled }: { id: string; rotulo: string; ajuda?: string; valor: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-6 py-3">
      <div>
        <Label htmlFor={id}>{rotulo}</Label>
        {ajuda && <p id={`${id}-info`} className="mt-1 text-xs text-muted-foreground">{ajuda}</p>}
      </div>
      <Switch id={id} aria-describedby={ajuda ? `${id}-info` : undefined} checked={valor} onCheckedChange={onChange} disabled={disabled} />
    </div>
  );
}

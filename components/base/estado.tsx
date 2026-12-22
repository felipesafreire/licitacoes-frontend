import type { LucideIcon } from "lucide-react";

export function Estado({ icone: Icone, titulo, children, acao }: { icone: LucideIcon; titulo: string; children: React.ReactNode; acao?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed border-input px-6 py-10 sm:px-10">
      <Icone className="size-6 text-primary" aria-hidden />
      <h2 className="text-lg font-semibold">{titulo}</h2>
      <div className="max-w-[60ch] text-sm text-muted-foreground">{children}</div>
      {acao}
    </div>
  );
}

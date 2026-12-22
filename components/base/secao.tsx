import { cn } from "cn";

export function Secao({ titulo, descricao, className, children }: { titulo: string; descricao?: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("min-w-0 rounded-lg border bg-card p-4 sm:p-5", className)}>
      <h2 className="text-base font-semibold">{titulo}</h2>
      {descricao && <p className="mt-1 max-w-[65ch] text-sm text-muted-foreground">{descricao}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

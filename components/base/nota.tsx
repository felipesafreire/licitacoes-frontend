/** Nota de aderência. A cor reforça a faixa; o número é sempre a informação. */
export function Nota({ valor, grande = false }: { valor: number | null; grande?: boolean }) {
  if (valor === null) return <span aria-label="Ainda sem nota" title="Ainda sem nota" className={`inline-grid shrink-0 place-items-center rounded-md border border-dashed border-input text-muted-foreground ${grande ? "h-16 w-18" : "h-9 w-11"}`}>–</span>;
  const alta = valor >= 75;
  return (
    <span
      aria-label={`Nota ${valor} de 100${alta ? ", alta aderência" : ""}`}
      className={`inline-grid shrink-0 place-items-center rounded-md font-heading font-bold tabular-nums ${grande ? "h-16 w-18 text-4xl" : "h-9 w-11 text-lg"} ${
        alta ? "bg-primary text-primary-foreground" : valor >= 50 ? "bg-primary-suave text-foreground" : "bg-muted text-muted-foreground"
      }`}
    >
      {valor}
    </span>
  );
}

import { calcularPrazo, formatarDataHora, type Urgencia } from "@/lib/formato";

const HORIZONTE = 15;
const COR: Record<Urgencia, string> = {
  critica: "bg-critico",
  atencao: "bg-alerta",
  tranquila: "bg-primary",
  encerrada: "bg-muted-foreground",
  desconhecida: "bg-muted-foreground",
};

/**
 * Prazo sobre uma escala fixa de 15 dias. Como todas as linhas usam a mesma escala,
 * descer os olhos pela lista mostra o que fecha primeiro.
 */
export function ReguaPrazo({ encerramento, aberta }: { encerramento: string | null; aberta: boolean }) {
  const prazo = calcularPrazo(encerramento, aberta);
  const posicao = prazo.dias === null ? null : Math.min(prazo.dias / HORIZONTE, 1) * 100;
  const urgente = prazo.urgencia === "critica" ? "text-critico" : prazo.urgencia === "atencao" ? "text-alerta" : "";

  return (
    <div title={encerramento ? `Encerra em ${formatarDataHora(encerramento)}` : undefined}>
      <span className={`text-sm font-semibold tabular-nums ${urgente}`} suppressHydrationWarning>
        {prazo.texto}
      </span>
      {posicao !== null && (
        <span className="relative mt-1.5 block h-1 rounded-full bg-muted" aria-hidden suppressHydrationWarning>
          <span className={`absolute inset-y-0 left-0 rounded-full ${COR[prazo.urgencia]}`} style={{ width: `${Math.max(posicao, 3)}%` }} suppressHydrationWarning />
          {[5, 10].map((d) => (
            <span key={d} className="absolute inset-y-0 w-0.5 bg-card" style={{ left: `${(d / HORIZONTE) * 100}%` }} />
          ))}
        </span>
      )}
    </div>
  );
}

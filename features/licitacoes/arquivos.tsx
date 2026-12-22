import { FileText } from "lucide-react";
import type { ArquivoLicitacao } from "@/lib/api/tipos";

function situacao(a: ArquivoLicitacao): string | null {
  if (a.leitura === "falhou") return `Não lido: ${a.leitura_erro}`;
  if (a.leitura === "lendo") return "Lendo agora";
  if (a.leitura !== "lido") return null;
  const soma = (campo: "paginas_ocr" | "paginas_sem_texto") => a.documentos.reduce((t, d) => t + d[campo], 0);
  const ocr = soma("paginas_ocr");
  const sem = soma("paginas_sem_texto");
  const paginas = (n: number) => `${n} ${n === 1 ? "página" : "páginas"}`;
  return ["Lido", ocr > 0 && `${paginas(ocr)} por reconhecimento de imagem`, sem > 0 && `${paginas(sem)} sem texto legível`].filter(Boolean).join(", ");
}

export function Arquivos({ arquivos }: { arquivos: ArquivoLicitacao[] }) {
  if (arquivos.length === 0) return <p className="text-sm text-muted-foreground">Nenhum arquivo baixado do PNCP.</p>;
  return (
    <ul className="space-y-3 text-sm">
      {arquivos.map((a) => {
        const nota = situacao(a);
        return (
          <li key={a.id} className="flex gap-2">
            <FileText className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            <div className="min-w-0 break-words">
              {a.url ? <a href={a.url} target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline-offset-4 hover:underline">{a.tipo ?? "Documento"}</a> : <span className="font-medium">{a.tipo ?? "Documento"}</span>}
              <span className="block text-muted-foreground">{a.titulo}</span>
              {nota && <span className={`block text-xs ${a.leitura === "falhou" ? "text-alerta" : "text-muted-foreground"}`}>{nota}</span>}
              {a.copia && <a href={`/api/v1/arquivos/${a.id}/copia`} download className="text-xs font-medium text-primary underline-offset-4 hover:underline">Baixar cópia guardada</a>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

import { TriangleAlert } from "lucide-react";

export function Aviso({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg bg-alerta-suave px-4 py-3 text-sm">
      <TriangleAlert className="mt-0.5 size-4 shrink-0 text-alerta" aria-hidden />
      <div>{children}</div>
    </div>
  );
}

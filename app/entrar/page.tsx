import type { Metadata } from "next";
import { Marca } from "@/components/base/marca";
import { FormularioLogin } from "@/features/auth/formulario-login";

export const metadata: Metadata = { title: "Entrar" };

export default function Entrar() {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-16">
        <div className="mx-auto w-full max-w-sm">
          <Marca />
          <h1 className="mt-12 text-2xl font-bold tracking-tight">Entrar</h1>
          <FormularioLogin />
        </div>
      </div>
      <div className="hidden bg-primary p-16 text-primary-foreground lg:flex lg:flex-col lg:justify-end" aria-hidden>
        <svg viewBox="0 0 400 400" className="mb-auto w-full max-w-lg self-end">
          {[90, 170, 250, 330].map((r, i) => (
            <path key={r} d={`M${400 - r} 400A${r} ${r} 0 0 1 400 ${400 - r}`} fill="none" stroke="currentColor" strokeWidth="1.5" opacity={0.5 - i * 0.09} />
          ))}
          {[[322, 330, 7], [238, 352, 4], [286, 214, 5], [150, 300, 3.5], [352, 172, 4]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="currentColor" />)}
        </svg>
        <p className="max-w-md font-heading text-3xl leading-tight font-semibold">Só as licitações que pedem desenvolvimento de verdade.</p>
      </div>
    </main>
  );
}

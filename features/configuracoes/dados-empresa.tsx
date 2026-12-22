"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { ariaCampo, Campo } from "@/components/base/campo";
import { Secao } from "@/components/base/secao";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/api/cliente";
import type { DadosEmpresa } from "@/lib/api/tipos";
import { useSalvar } from "@/lib/usar-salvar";

const obrigatorio = z.string().trim().min(1, "Preencha este campo.").max(255);
const opcional = z.string().trim().transform((v) => v || null);
const esquema = z.object({
  razao_social: obrigatorio, cnpj: obrigatorio, porte: z.enum(["me", "epp", "demais"], "Escolha o porte."), endereco: obrigatorio, cidade: obrigatorio,
  uf: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, "Use a sigla, como SP."), cep: z.string().trim().regex(/^\d{5}-?\d{3}$/, "Use 8 números."),
  telefone: obrigatorio, email: z.email("Informe um e-mail válido."), representante_nome: obrigatorio, representante_cpf: obrigatorio, representante_cargo: obrigatorio,
  banco: opcional, agencia: opcional, conta: opcional,
});
type Nome = keyof z.input<typeof esquema>;

const GRUPOS: { titulo: string; campos: [Nome, string, string?][] }[] = [
  { titulo: "Empresa", campos: [["razao_social", "Razão social", "sm:col-span-2"], ["cnpj", "CNPJ"], ["porte", "Porte"], ["endereco", "Endereço com número e bairro", "sm:col-span-2"], ["cidade", "Cidade"], ["uf", "UF"], ["cep", "CEP"], ["telefone", "Telefone"], ["email", "E-mail para contato", "sm:col-span-2"]] },
  { titulo: "Quem assina", campos: [["representante_nome", "Nome completo", "sm:col-span-2"], ["representante_cpf", "CPF"], ["representante_cargo", "Cargo"]] },
  { titulo: "Conta para receber (opcional)", campos: [["banco", "Banco", "sm:col-span-2"], ["agencia", "Agência"], ["conta", "Conta"]] },
];

export function FormularioDadosEmpresa({ dados }: { dados: DadosEmpresa | null }) {
  const vazio = Object.fromEntries(Object.keys(esquema.shape).map((c) => [c, ""]));
  const { register, control, handleSubmit, setError, formState: { errors } } = useForm({
    resolver: zodResolver(esquema),
    defaultValues: { ...vazio, ...Object.fromEntries(Object.entries(dados ?? {}).map(([c, v]) => [c, v ?? ""])) } as z.input<typeof esquema>,
  });
  const salvar = useSalvar((d: z.output<typeof esquema>) => api("PUT", "empresa/dados", d), { sucesso: "Dados da empresa salvos.", setError });

  return (
    <Secao titulo="Dados para as propostas" descricao="Preencha uma vez. Saem impressos na proposta e nas declarações, então copie do cartão do CNPJ.">
      <form onSubmit={handleSubmit((d) => salvar.mutate(d))} noValidate className="space-y-6">
        {GRUPOS.map((g) => (
          <fieldset key={g.titulo} className="min-w-0">
            <legend className="mb-3 text-sm font-semibold">{g.titulo}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              {g.campos.map(([nome, rotulo, classe]) => (
                <div key={nome} className={classe}>
                  <Campo id={nome} rotulo={rotulo} erro={errors[nome]?.message}>
                    {nome === "porte" ? (
                      <Controller control={control} name="porte" render={({ field }) => (
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger className="w-full" {...ariaCampo("porte", errors.porte?.message)}><SelectValue placeholder="Escolha" /></SelectTrigger>
                          <SelectContent><SelectItem value="me">Microempresa (ME)</SelectItem><SelectItem value="epp">Empresa de pequeno porte (EPP)</SelectItem><SelectItem value="demais">Demais</SelectItem></SelectContent>
                        </Select>
                      )} />
                    ) : <Input type={nome === "email" ? "email" : "text"} maxLength={255} {...ariaCampo(nome, errors[nome]?.message)} {...register(nome)} />}
                  </Campo>
                </div>
              ))}
            </div>
          </fieldset>
        ))}
        <Button type="submit" size="lg" disabled={salvar.isPending}>{salvar.isPending ? "Salvando…" : "Salvar dados da empresa"}</Button>
      </form>
    </Secao>
  );
}

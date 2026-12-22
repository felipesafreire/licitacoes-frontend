/** Preenche com zero os dias sem publicação, para o eixo do tempo não encolher. */
export function preencherDias(dados: { dia: string; total: number }[], dias = 30, hoje = new Date()): { dia: string; total: number }[] {
  const totais = new Map(dados.map((d) => [d.dia, d.total]));
  const local = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" });
  return Array.from({ length: dias }, (_, i) => {
    const dia = local.format(new Date(hoje.getTime() - (dias - 1 - i) * 86_400_000));
    return { dia, total: totais.get(dia) ?? 0 };
  });
}

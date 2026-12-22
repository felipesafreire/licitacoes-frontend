export type Parametros = Record<string, string | string[] | undefined>;

export const LISTAS = ["categoria", "uf", "modalidade", "situacao"] as const;
export const SIMPLES = ["q", "valor_min", "valor_max", "prazo_ate", "score_min", "abertas", "compativeis", "favoritas", "interesse", "triagem", "exige_atestado", "exige_prova_conceito", "exige_visita_presencial", "ordenar", "direcao", "page"] as const;
/** Não contam como filtro ativo: mudam a visão, não o conjunto. */
const NEUTROS = new Set(["page", "ordenar", "direcao"]);

const lista = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

/** Mantém só os parâmetros conhecidos, no formato que a API espera (listas com []). */
export function montarConsulta(params: Parametros): URLSearchParams {
  const saida = new URLSearchParams();
  for (const chave of SIMPLES) {
    const valor = lista(params[chave])[0]?.trim();
    if (valor) saida.set(chave, valor);
  }
  for (const chave of LISTAS) {
    for (const valor of [...lista(params[chave]), ...lista(params[`${chave}[]`])]) saida.append(`${chave}[]`, valor);
  }
  return saida;
}

export function contarFiltros(consulta: URLSearchParams): number {
  return new Set([...consulta.keys()].filter((c) => !NEUTROS.has(c))).size;
}

export function comParametro(consulta: URLSearchParams, chave: string, valor: string | null): string {
  const nova = new URLSearchParams(consulta);
  if (valor === null) nova.delete(chave);
  else nova.set(chave, valor);
  if (chave !== "page") nova.delete("page");
  // Sempre resta um parâmetro: a lista sem nenhum volta para a visão padrão do perfil.
  if (nova.size === 0) nova.set("ordenar", "score");
  return `/licitacoes?${nova}`;
}

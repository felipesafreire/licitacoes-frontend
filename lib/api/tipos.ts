export type Categoria = "desenvolvimento_sob_medida" | "site_portal_hospedagem" | "saas_aluguel" | "revenda_licenca" | "outros";
export type Exigencia = "sim" | "nao" | "nao_identificado";
export type StatusInteresse = "interessado" | "descartado" | null;

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  admin: boolean;
  empresa: { id: number; nome: string };
}

export interface Licitacao {
  id: number;
  numero_controle_pncp: string;
  objeto: string;
  resumo: string | null;
  orgao: string;
  municipio: string | null;
  uf: string | null;
  modalidade: string;
  situacao: string;
  aberta: boolean;
  valor_estimado: number | null;
  data_publicacao: string | null;
  data_encerramento: string | null;
  categoria: Categoria | null;
  classificada_por_ia: boolean;
  score: number | null;
  compativel: boolean;
  exigencias: { atestado: Exigencia; prova_conceito: Exigencia; visita_presencial: Exigencia };
  interesse: StatusInteresse;
  favorito: boolean;
}

export type CampoExigencia =
  | "exige_atestado"
  | "exige_prova_conceito"
  | "exige_visita_presencial"
  | "exige_registro_especifico"
  | "beneficio_me_epp_local"
  | "cabe_me";

export interface Classificacao extends Record<CampoExigencia, Exigencia> {
  resumo: string | null;
  motivo_score: string | null;
  score_aderencia: number;
  complexidade_estimada: string;
  atestado_detalhe: string | null;
  registro_detalhe: string | null;
  modelo: string;
  versao_prompt: string;
  evidencias: Partial<Record<CampoExigencia, string>>;
  classificada_em: string;
}

export interface LicitacaoDetalhe extends Licitacao {
  orgao_cnpj: string;
  unidade: string | null;
  processo: string | null;
  informacao_complementar: string | null;
  valor_homologado: number | null;
  registro_de_precos: boolean;
  data_abertura: string | null;
  link_pncp: string;
  link_origem: string | null;
  score_parcelas: Pesos | null;
  triagem: { categoria: Categoria | null; termos: string[] };
  itens: {
    numero: number;
    descricao: string;
    quantidade: string | null;
    unidade_medida: string | null;
    valor_unitario_estimado: string | null;
    valor_total: string | null;
    beneficio: string | null;
  }[];
  arquivos: { titulo: string; tipo: string | null; url: string | null }[];
  classificacao: Classificacao | null;
}

export interface Historico {
  alteracoes: { campo: string; de: string | null; para: string | null; detectada_em: string }[];
  classificacoes: { status: "ok" | "erro"; categoria: Categoria | null; score_aderencia: number | null; modelo: string; erro: string | null; atual: boolean; em: string }[];
}

export interface Anotacao {
  id: number;
  texto: string;
  autor: string;
  autor_id: number;
  criada_em: string;
}

export interface Meta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface Pagina<T> {
  data: T[];
  meta: Meta;
}

export type MotivoIa = "sem_chave" | "desativada" | "limite_diario" | "limite_mensal" | null;

export interface Painel {
  total: number;
  novas: number;
  abertas: number;
  encerrando: number;
  valor_abertas: number;
  por_categoria: { chave: Categoria; total: number }[];
  por_uf: { chave: string | null; total: number }[];
  evolucao: { dia: string; total: number }[];
  melhores: Licitacao[];
  ultima_sincronizacao: string | null;
  ia: { impedimento: MotivoIa; gasto_hoje_usd: number; gasto_mes_usd: number };
  servicos: { worker: boolean; agendador: boolean; filas: number; sincronizacoes_com_falha: number };
}

export interface Municipio {
  codigo_ibge: number;
  nome: string;
  uf: string;
}

export type Peso = "software" | "regiao" | "valor" | "prazo" | "complexidade" | "exigencias" | "presencial" | "atestados";
export type Pesos = Record<Peso, number>;

export interface Perfil {
  brasil_todo: boolean;
  municipios: Municipio[];
  raio_km: number;
  valor_min: number | null;
  valor_max: number | null;
  categorias: Categoria[];
  modalidades: number[];
  somente_abertas: boolean;
  ocultar_atestado: boolean;
  ocultar_prova_conceito: boolean;
  ocultar_presencial: boolean;
  score_minimo_alerta: number;
  pesos: Pesos;
}

export interface Atestado {
  id: number;
  descricao: string;
  cliente: string;
  meses: number | null;
  categorias: Categoria[];
}

export interface Notificacoes {
  email_ativo: boolean;
  emails: string[];
  telegram_ativo: boolean;
  telegram_chat_id: string | null;
  alerta_imediato: boolean;
  resumo_diario: boolean;
  telegram_configurado: boolean;
}

export interface ConfiguracaoIa {
  ativa: boolean;
  modelo: string;
  modelos: string[];
  limite_diario_usd: number;
  limite_mensal_usd: number;
  chave_configurada: boolean;
  impedimento: MotivoIa;
  gasto_hoje_usd: number;
  gasto_mes_usd: number;
}

export type GrupoRegra = "ruido" | "software" | "desenvolvimento" | "site" | "saas" | "revenda" | "exclusao" | "contexto";

export interface Regra {
  id: number;
  grupo: GrupoRegra;
  termo: string;
  peso: number;
  ativo: boolean;
}

export interface Sincronizacao {
  id: number;
  tipo: "publicacao" | "atualizacao" | "proposta" | "contrato";
  data_ref: string;
  modalidade_id: number;
  status: "pendente" | "executando" | "concluido" | "falhou";
  proxima_pagina: number;
  total_paginas: number | null;
  registros: number;
  novos: number;
  alterados: number;
  erro: string | null;
  iniciado_em: string | null;
  terminado_em: string | null;
}

export interface Contrato {
  id: number;
  objeto: string;
  categoria: Categoria | null;
  uf: string | null;
  municipio: string | null;
  orgao: string;
  valor: number | null;
  numero_controle_pncp: string;
  fornecedor: { nome: string; documento: string };
  data_assinatura: string | null;
  vigencia_fim: string | null;
}

export interface ResumoContratos {
  precos: { categoria: Categoria; contratos: number; quartil_1: number; mediana: number; quartil_3: number }[];
  fornecedores: { nome: string; contratos: number; valor_total: number | null }[];
}

export type Categoria = "desenvolvimento_sob_medida" | "site_portal_hospedagem" | "saas_aluguel" | "revenda_licenca" | "outros";
export type Exigencia = "sim" | "nao" | "nao_identificado";
export type StatusInteresse = "interessado" | "descartado" | null;

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  admin: boolean;
  /** Cuida da instalação inteira: IA, palavras-chave, coleta e empresas. */
  operador: boolean;
  /** `acesso_ate` null é acesso sem prazo. */
  empresa: { id: number; nome: string; acesso_ate: string | null };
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
  | "cabe_me"
  | "exige_visita_tecnica"
  | "exige_presencial"
  | "exclusivo_me_epp"
  | "margem_preferencia"
  | "prazo_execucao"
  | "data_sessao"
  | "tempo_experiencia";

/** De onde saiu a informação. `pagina` é null quando o formato não tem páginas. */
export interface Origem {
  trecho: string | null;
  documento: string | null;
  pagina: number | null;
}

export interface ExigenciaDetalhada extends Origem {
  campo: CampoExigencia;
  /** null nos campos que são um dado (prazo, data), e não uma pergunta de sim ou não. */
  valor: Exigencia | null;
  detalhe: string | null;
  fonte: "ia" | "edital" | null;
}

export interface ArquivoLicitacao {
  id: number;
  titulo: string;
  tipo: string | null;
  url: string | null;
  leitura: "lendo" | "lido" | "falhou" | null;
  leitura_erro: string | null;
  copia: boolean;
  documentos: { nome: string; paginas_ocr: number; paginas_sem_texto: number }[];
}

export interface Classificacao {
  resumo: string | null;
  motivo_score: string | null;
  score_aderencia: number;
  complexidade_estimada: string;
  modelo: string;
  versao_prompt: string;
  resumo_edital: string | null;
  requisitos_eliminatorios: (Origem & { requisito: string })[];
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
  arquivos: ArquivoLicitacao[];
  portal_origem: string | null;
  leitura: { status: "ok" | "sem_texto"; lida_em: string } | null;
  exigencias_detalhadas: ExigenciaDetalhada[];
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
  ia: { impedimento: MotivoIa; gasto_hoje_usd: number | null; gasto_mes_usd: number | null };
  servicos: { worker: boolean; leitor: boolean; agendador: boolean; filas: number; sincronizacoes_com_falha: number };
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
  arquivo: string | null;
}

export interface Notificacoes {
  email_ativo: boolean;
  emails: string[];
  alerta_imediato: boolean;
  resumo_diario: boolean;
  lembretes: boolean;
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

export type Etapa = "preparando" | "enviada" | "ganha" | "perdida" | "desistencia";
export type SituacaoDocumento = "valido" | "vencido" | "vence_antes" | "ausente";

export interface ItemChecklist extends Origem {
  id: number;
  tipo: string;
  descricao: string;
  origem: "edital" | "padrao" | "manual";
  concluido: boolean;
  prazo: string | null;
  /** `documento_id` só vem quando há arquivo para baixar. */
  na_empresa: { situacao: SituacaoDocumento; validade: string | null; documento_id: number | null } | null;
}

export interface Participacao {
  id: number;
  etapa: Etapa;
  valor_proposta: number | null;
  responsavel: { id: number; nome: string } | null;
  observacao: string | null;
  atualizada_em: string;
  itens: ItemChecklist[];
}

export interface RespostaParticipacao {
  data: Participacao | null;
  equipe: { id: number; nome: string }[];
}

export interface DadosEmpresa {
  razao_social: string;
  cnpj: string;
  porte: "me" | "epp" | "demais";
  endereco: string;
  cidade: string;
  uf: string;
  cep: string;
  telefone: string;
  email: string;
  representante_nome: string;
  representante_cpf: string;
  representante_cargo: string;
  banco: string | null;
  agencia: string | null;
  conta: string | null;
}

export interface Proposta {
  itens: { numero: number; descricao: string; quantidade: string; unidade: string | null; estimado: number | null; preco: string | null; total: string | null }[];
  total: string;
  validade_dias: number;
  prazo_execucao: string | null;
  observacao: string | null;
  declaracoes: string[];
  opcoes: { valor: string; titulo: string; texto: string }[];
  empresa_preenchida: boolean;
  documentos: string[];
  documentos_faltam: string[];
}

export interface ParticipacaoResumo extends Omit<Participacao, "itens"> {
  itens_total: number;
  itens_pendentes: number;
  licitacao: Pick<Licitacao, "id" | "objeto" | "orgao" | "municipio" | "uf" | "valor_estimado" | "data_encerramento" | "aberta">;
}

export interface DocumentoEmpresa {
  id: number;
  tipo: string;
  nome: string;
  descricao: string | null;
  validade: string | null;
  situacao: SituacaoDocumento;
  arquivo: string | null;
}

export interface Documentos {
  data: DocumentoEmpresa[];
  tipos: { valor: string; nome: string }[];
}

export interface Pessoa {
  id: number;
  nome: string;
  email: string;
  admin: boolean;
  ativo: boolean;
}

export interface Empresa {
  id: number;
  nome: string;
  ativa: boolean;
  usuarios: number;
  plano_id: number | null;
  plano: string | null;
  acesso_ate: string | null;
  recorrente: boolean;
}

export interface Plano {
  id: number;
  nome: string;
  preco: number;
  limite_usuarios: number | null;
  ativo: boolean;
}

export type PlanoAVenda = Omit<Plano, "ativo">;

export interface Cadastro {
  aberto: boolean;
  dias_teste: number;
  url_termos: string | null;
  planos: PlanoAVenda[];
}

export interface ConfiguracaoComercial {
  cadastro_aberto: boolean;
  dias_teste: number;
  url_termos: string | null;
  pagamento_online: boolean;
}

export type StatusPagamento = "pendente" | "vencido" | "pago" | "contestado" | "estornado" | "cancelado";

export interface Assinatura {
  situacao: "livre" | "teste" | "ativa" | "vencida";
  acesso_ate: string | null;
  plano: PlanoAVenda | null;
  recorrente: boolean;
  documento_informado: boolean;
  pagamento_online: boolean;
  planos: PlanoAVenda[];
  pagamentos: { id: number; status: StatusPagamento; valor: number; vencimento: string; url: string | null }[];
}

import type { CampoExigencia, Categoria, Etapa, Exigencia, GrupoRegra, MotivoIa, Peso, Sincronizacao, StatusPagamento } from "./api/tipos";

export const CATEGORIAS: Record<Categoria, string> = {
  desenvolvimento_sob_medida: "Desenvolvimento sob medida",
  site_portal_hospedagem: "Site, portal e hospedagem",
  saas_aluguel: "Aluguel de sistema",
  revenda_licenca: "Revenda de licença",
  outros: "Outros",
};

export const EXIGENCIAS: Record<CampoExigencia, string> = {
  exige_atestado: "Atestado de capacidade técnica",
  exige_prova_conceito: "Prova de conceito",
  exige_visita_presencial: "Visita ou atendimento presencial",
  exige_registro_especifico: "Registro em órgão específico",
  beneficio_me_epp_local: "Benefício para ME/EPP da região",
  cabe_me: "Microempresa pode participar",
  exige_visita_tecnica: "Visita técnica",
  exige_presencial: "Atendimento presencial",
  exclusivo_me_epp: "Exclusiva para ME/EPP",
  margem_preferencia: "Margem de preferência",
  prazo_execucao: "Prazo de execução",
  data_sessao: "Data da sessão",
  tempo_experiencia: "Tempo mínimo de experiência",
};

export const RESPOSTAS: Record<Exigencia, string> = { sim: "Sim", nao: "Não", nao_identificado: "Não identificado" };

export const ETAPAS: Record<Etapa, string> = { preparando: "Preparando proposta", enviada: "Proposta enviada", ganha: "Ganha", perdida: "Perdida", desistencia: "Desistência" };

export const STATUS_PAGAMENTO: Record<StatusPagamento, string> = { pendente: "Aguardando pagamento", vencido: "Vencida", pago: "Paga", contestado: "Contestada no cartão", estornado: "Estornada", cancelado: "Cancelada" };

export const PESOS: Record<Peso, string> = {
  software: "Software",
  regiao: "Região",
  valor: "Valor",
  prazo: "Prazo",
  complexidade: "Complexidade",
  exigencias: "Exigências técnicas",
  presencial: "Atendimento presencial",
  atestados: "Atestados",
};

/** Tabela de domínio do PNCP, sem leilões. */
export const MODALIDADES: Record<number, string> = {
  2: "Diálogo competitivo",
  3: "Concurso",
  4: "Concorrência eletrônica",
  5: "Concorrência presencial",
  6: "Pregão eletrônico",
  7: "Pregão presencial",
  8: "Dispensa",
  9: "Inexigibilidade",
  10: "Manifestação de interesse",
  11: "Pré-qualificação",
  12: "Credenciamento",
};

export const SITUACOES: Record<number, string> = { 1: "Divulgada", 2: "Revogada", 3: "Anulada", 4: "Suspensa" };

export const GRUPOS: Record<GrupoRegra, { nome: string; ajuda: string }> = {
  software: { nome: "Software", ajuda: "Indica que a compra envolve software." },
  desenvolvimento: { nome: "Desenvolvimento", ajuda: "Aponta para desenvolvimento sob medida." },
  site: { nome: "Site e portal", ajuda: "Aponta para site, portal ou hospedagem." },
  saas: { nome: "Aluguel de sistema", ajuda: "Só conta quando há sinal de software." },
  revenda: { nome: "Revenda de licença", ajuda: "Aponta para compra de licenças de terceiros." },
  exclusao: { nome: "Exclusão", ajuda: "Pesa contra a oportunidade." },
  contexto: { nome: "Contexto", ajuda: "Termo amplo: só conta quando há sinal de software." },
  ruido: { nome: "Ruído", ajuda: "Frase ignorada na análise. O peso não se aplica." },
};

export const TIPOS_SYNC: Record<Sincronizacao["tipo"], string> = {
  publicacao: "Publicações",
  atualizacao: "Atualizações",
  proposta: "Propostas abertas",
  contrato: "Contratos",
};

export const MOTIVOS_IA: Record<NonNullable<MotivoIa>, string> = {
  sem_chave: "A chave da API não foi configurada no servidor. As notas usam só as palavras-chave.",
  desativada: "A classificação por IA está desativada nas configurações.",
  limite_diario: "O limite de gasto de hoje foi atingido. A classificação volta amanhã.",
  limite_mensal: "O limite de gasto do mês foi atingido.",
};

export const CAMPOS_ALTERADOS: Record<string, string> = {
  situacao_nome: "Situação",
  data_abertura: "Abertura das propostas",
  data_encerramento: "Encerramento das propostas",
  valor_estimado: "Valor estimado",
  valor_homologado: "Valor homologado",
  objeto: "Objeto",
};

export const UFS = ["AC", "AL", "AM", "AP", "BA", "CE", "DF", "ES", "GO", "MA", "MG", "MS", "MT", "PA", "PB", "PE", "PI", "PR", "RJ", "RN", "RO", "RR", "RS", "SC", "SE", "SP", "TO"];

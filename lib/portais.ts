export interface Portal {
  id: string;
  nome: string;
  /** Trechos do endereço ou do nome que o PNCP informa. */
  chaves: string[];
  site: string;
  custo: string;
  prazo: string;
  separe: string[];
  passos: string[];
  atencao?: string;
  fonte: { nome: string; url: string };
}

// Conferido em 22/12/2026. Preços ficam de fora porque os portais mudam sem aviso.
export const PORTAIS: Portal[] = [
  {
    id: "compras-gov", nome: "Compras.gov.br (SICAF)", chaves: ["compras.gov.br", "comprasnet", "estaleiro.serpro"], site: "https://www.gov.br/compras/pt-br",
    custo: "Gratuito. Desconfie de site ou e-mail que cobre pelo cadastro.",
    prazo: "O cadastro vale um ano e precisa ser renovado.",
    separe: ["Conta gov.br nível prata ou ouro de quem representa a empresa", "Certificado digital e-CPF ou e-CNPJ", "CNPJ e contrato social", "Inscrição estadual e municipal, se a empresa tiver"],
    passos: ["Abra o Portal de Compras e clique em Fornecedor, depois em “Cadastre-se aqui”.", "Entre com a conta gov.br ou com o certificado digital. Precisa ser sócio ou responsável pela empresa na Receita Federal.", "No SICAF, abra Credenciamento (Nível I), informe o CNPJ e confira os dados que vêm da Receita.", "Complete o que faltar, anexe os comprovantes pedidos e clique em Credenciar.", "Com o Nível I você já participa das compras eletrônicas. Preencha os outros níveis (jurídico, fiscal, técnico e econômico) para não enviar os mesmos documentos em cada licitação."],
    atencao: "O governo aceita o certificado e a conta gov.br em situações diferentes. Se a entrada por um falhar, tente pelo outro ou ligue 0800 978 9001.",
    fonte: { nome: "Governo Federal", url: "https://www.gov.br/pt-br/servicos/cadastrar-se-como-fornecedor-da-administracao-publica" },
  },
  {
    id: "compras-publicas", nome: "Portal de Compras Públicas", chaves: ["portaldecompraspublicas", "ecustomize"], site: "https://www.portaldecompraspublicas.com.br",
    custo: "Consultar é gratuito. Participar pode ter cobrança: veja o valor antes de aceitar.",
    prazo: "O acesso só é liberado depois que o portal aprova o cadastro.",
    separe: ["CNPJ e contrato social", "Documento e dados do representante", "Procuração, se quem assina não estiver no contrato social"],
    passos: ["Abra o site e escolha o cadastro de fornecedor.", "Preencha os dados da empresa e do representante e informe a área de atuação.", "Envie os documentos pedidos.", "Espere a aprovação do cadastro.", "Confira o custo e as condições antes de enviar a primeira proposta."],
    fonte: { nome: "ConLicitação", url: "https://conlicitacao.com.br/portal-de-compras-publicas-o-que-e-e-como-participar/" },
  },
  {
    id: "bll", nome: "BLL Compras", chaves: ["bllcompras", "bll compras"], site: "https://bllcompras.com",
    custo: "Pago: plano por período ou taxa sobre o que a empresa vencer.",
    prazo: "Até 24 horas úteis para validar.",
    separe: ["Contrato social", "Termo de Adesão assinado pelo representante legal", "Procuração de um dos sócios, se o representante não estiver no contrato social"],
    passos: ["Quem representa a empresa cria o próprio usuário no site.", "Dentro do sistema, cadastre a empresa.", "Baixe o Termo de Adesão, assine (pode ser com assinatura digital) e envie com o contrato social.", "Espere a validação.", "Escolha o plano na tela de cobrança antes de participar."],
    fonte: { nome: "Regulamento da BLL", url: "https://bll.org.br/wp-content/uploads/2023/07/Regulamento-BLL-2024.pdf" },
  },
  {
    id: "bnc", nome: "BNC (Bolsa Nacional de Compras)", chaves: ["bnccompras", "bolsa nacional de compras"], site: "https://bnccompras.com",
    custo: "Participar é pago: por proposta, por mês ou por trimestre. O boleto do plano não pode ser cancelado.",
    prazo: "Até 24 horas depois de enviar a documentação completa.",
    separe: ["CNPJ e contrato social", "Documento do representante legal", "Termo de Adesão assinado"],
    passos: ["Na tela de entrada, escolha cadastrar fornecedor.", "Preencha os dados da empresa e do representante.", "Envie os documentos e o Termo de Adesão assinado.", "Espere a liberação da chave e da senha.", "Escolha o plano ao cadastrar a primeira proposta."],
    fonte: { nome: "Regulamento da BNC", url: "https://bnc.org.br/wp-content/uploads/2026/07/Regulamento-BNC-2026.pdf" },
  },
  {
    id: "licitanet", nome: "Licitanet", chaves: ["licitanet"], site: "https://licitanet.com.br",
    custo: "Pago: plano por período.",
    prazo: "O portal não informa o prazo de liberação. Cadastre-se dias antes.",
    separe: ["CNPJ e contrato social", "Dados e documento do responsável"],
    passos: ["Abra o site e escolha o cadastro de fornecedor.", "Preencha os dados da empresa e do responsável.", "Escolha o plano e pague.", "Confira se o plano cobre também a fase de documentos e recursos, e não só o dia da disputa."],
    fonte: { nome: "Effecti", url: "https://effecti.com.br/licitanet" },
  },
  {
    id: "licitar-digital", nome: "Licitar Digital", chaves: ["licitardigital", "licitar digital", "ammlicita"], site: "https://licitar.digital",
    custo: "Cadastro gratuito. Enviar proposta é pago, por processo ou por ano.",
    prazo: "A participação só é liberada depois da validação dos documentos.",
    separe: ["Cartão do CNPJ", "Última alteração do contrato social", "Documento do responsável legal", "Procuração, se o responsável não estiver no contrato social"],
    passos: ["No site, abra Cadastrar e escolha Fornecedor.", "Preencha os dados da empresa e do responsável legal.", "Cadastre quem vai operar a conta.", "Envie os documentos e espere a validação.", "Escolha o plano antes de enviar a primeira proposta. O boleto pode levar dois dias úteis para compensar."],
    fonte: { nome: "Effecti", url: "https://effecti.com.br/licitar-digital" },
  },
  {
    id: "bbmnet", nome: "BBMNET Licitações", chaves: ["bbmnet"], site: "https://bbmnet.com.br",
    custo: "Consultar é gratuito. Participar é pago, por edital ou por período.",
    prazo: "O portal não informa o prazo de liberação. Cadastre-se dias antes.",
    separe: ["CPF do responsável, que vira o login", "CNPJ e contrato social"],
    passos: ["Na página inicial, em Cadastre-se, escolha Licitante (Fornecedor) e clique em “Cadastrar agora”.", "Comece pelo CPF do responsável e complete os dados.", "Vincule a empresa e envie os documentos pedidos.", "Contrate o plano antes de enviar a proposta."],
    fonte: { nome: "Manual do BBMNET", url: "https://bbmnet.com.br/wp-content/uploads/2025/07/MANUAL-LICITANTE-e-SOCIEDADE-COMPLETO-1.pdf" },
  },
  {
    id: "licitacoes-e", nome: "Licitações-e (Banco do Brasil)", chaves: ["licitacoes-e", "licitações-e"], site: "https://licitacoes-e2.bb.com.br",
    custo: "O banco pode cobrar tarifa de uso. Pergunte antes de aderir.",
    prazo: "Depende da agência. Comece com pelo menos uma semana.",
    separe: ["CNPJ e contrato social", "Documentos de cada representante", "Procuração, quando houver"],
    passos: ["Peça a adesão pelo Portal do Fornecedor BB ou em uma agência. Não precisa ter conta no banco.", "Indique quem vai representar a empresa.", "Cada representante recebe uma chave e cria a própria senha.", "Entre no portal novo com a chave e a senha."],
    fonte: { nome: "Effecti", url: "https://effecti.com.br/licitacoes-e-banco-do-brasil" },
  },
  {
    id: "comprasbr", nome: "ComprasBR", chaves: ["comprasbr.com", "az informatica"], site: "https://comprasbr.com.br",
    custo: "Pago: por processo ou por período.",
    prazo: "Até 2 dias úteis para aprovar. Antes disso não dá para participar.",
    separe: ["CNPJ e contrato social", "Documento do representante legal"],
    passos: ["No site, em Fornecedor, clique em Cadastrar.", "Preencha os dados da empresa e do representante legal.", "Envie os documentos.", "Escolha o plano, pague e espere a aprovação."],
    fonte: { nome: "Effecti", url: "https://effecti.com.br/comprasbr" },
  },
];

/** Portal da licitação, pelo endereço de origem ou pelo nome informado ao PNCP. */
export function portalDaLicitacao(link: string | null, nome: string | null): Portal | null {
  const texto = `${link ?? ""} ${nome ?? ""}`.toLowerCase();
  return PORTAIS.find((p) => p.chaves.some((c) => texto.includes(c))) ?? null;
}

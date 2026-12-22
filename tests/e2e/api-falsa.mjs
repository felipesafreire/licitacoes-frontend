// Servidor só para testes E2E: responde /api e /sanctum com dados inventados e repassa o resto ao Next.
// O papel dele na stack real é do nginx com a API Laravel.
import http from "node:http";

const PORTA = Number(process.env.E2E_PORTA ?? 4010);
const NEXT = { host: "127.0.0.1", port: PORTA + 1 };
const ni = "nao_identificado";
const daqui = (dias) => new Date(Date.now() + dias * 86_400_000).toISOString();

const base = (id, objeto, extra = {}) => ({
  id, numero_controle_pncp: `TESTE-${id}`, objeto, resumo: null, orgao: "Órgão de teste", municipio: "Assis", uf: "SP", modalidade: "Dispensa", situacao: "Divulgada no PNCP",
  aberta: true, valor_estimado: 45000, data_publicacao: daqui(-1), data_encerramento: daqui(8), categoria: "desenvolvimento_sob_medida", classificada_por_ia: true, score: 82, compativel: true,
  exigencias: { atestado: "sim", prova_conceito: ni, visita_presencial: "nao" }, interesse: null, favorito: false, ...extra,
});
const licitacoes = [base(1, "Desenvolvimento de sistema web de protocolo"), base(2, "Manutenção do site institucional", { score: 61, categoria: "site_portal_hospedagem", valor_estimado: null })];
const usuario = { id: 1, nome: "Pessoa de Teste", email: "teste@radar.example", admin: true, operador: true, empresa: { id: 1, nome: "Empresa de Teste", acesso_ate: null } };
const planos = [{ id: 1, nome: "Básico", preco: 99.9, limite_usuarios: 3, ativo: true }];
let comercial = { cadastro_aberto: true, dias_teste: 14, url_termos: "https://radar.example/termos", pagamento_online: true };
// Entrar com este e-mail abre uma empresa com o teste vencido.
const VENCIDO = "vencido@radar.example";
let assinatura = { situacao: "vencida", acesso_ate: daqui(-2).slice(0, 10), plano: null, recorrente: false, documento_informado: false, pagamento_online: true, planos, pagamentos: [] };
const pesos = { software: 35, regiao: 15, valor: 10, prazo: 10, complexidade: 10, exigencias: 10, presencial: 5, atestados: 5 };
let perfil = { brasil_todo: true, municipios: [{ codigo_ibge: 3504008, nome: "Assis", uf: "SP" }], raio_km: 60, valor_min: null, valor_max: null, categorias: ["desenvolvimento_sob_medida"], modalidades: [], somente_abertas: true, ocultar_atestado: false, ocultar_prova_conceito: false, ocultar_presencial: false, score_minimo_alerta: 60, pesos };
const anotacoes = [];
let participacao = null;
const tipos = [{ valor: "fgts", nome: "Certificado de regularidade do FGTS (CRF)" }, { valor: "outro", nome: "Outro" }];
let documentos = [];
let dadosEmpresa = null;
const propostaVazia = { precos: [], validade_dias: 60, prazo_execucao: null, observacao: null, declaracoes: [] };
let proposta = propostaVazia;
const itensDaProposta = () => [{ numero: 1, descricao: "Desenvolvimento do sistema", quantidade: "2.0000", unidade: "Serviço", estimado: 1000 }, { numero: 2, descricao: "Suporte mensal", quantidade: "12.0000", unidade: "Mês", estimado: null }]
  .map((i) => ({ i, preco: proposta.precos.find((p) => p.numero === i.numero)?.preco ?? null }))
  .map(({ i, preco }) => ({ ...i, preco: preco === null ? null : preco.toFixed(4), total: preco === null ? null : (preco * Number(i.quantidade)).toFixed(2) }));
const pessoas = [{ id: 1, nome: usuario.nome, email: usuario.email, admin: true, ativo: true }];
const trecho = (t, pagina) => ({ trecho: t, documento: "edital.pdf", pagina });
const semTrecho = { trecho: null, documento: null, pagina: null };

const painel = () => ({
  total: 2, novas: 2, abertas: 2, encerrando: 0, valor_abertas: 45000, por_categoria: [{ chave: "desenvolvimento_sob_medida", total: 1 }], por_uf: [{ chave: "SP", total: 2 }], evolucao: [{ dia: daqui(-1).slice(0, 10), total: 2 }],
  melhores: licitacoes, ultima_sincronizacao: daqui(0), ia: { impedimento: null, gasto_hoje_usd: 0, gasto_mes_usd: 0 }, servicos: { worker: true, leitor: true, agendador: true, filas: 0, sincronizacoes_com_falha: 0 },
});
const detalhe = (l) => ({
  ...l, orgao_cnpj: "00000000000191", unidade: null, processo: "1/2026", informacao_complementar: null, valor_homologado: null, registro_de_precos: false, data_abertura: null, link_pncp: "https://pncp.gov.br", link_origem: null,
  score_parcelas: pesos, triagem: { categoria: l.categoria, termos: ["sistema web"] }, itens: [], portal_origem: "Portal de teste", leitura: { status: "ok", lida_em: daqui(0) },
  arquivos: [{ id: 1, titulo: "Edital", tipo: "Edital", url: "https://pncp.gov.br", leitura: "lido", leitura_erro: null, copia: true, documentos: [{ nome: "edital.pdf", paginas_ocr: 2, paginas_sem_texto: 0 }] }],
  exigencias_detalhadas: [
    { campo: "exige_atestado", valor: "sim", detalhe: null, fonte: "edital", ...trecho("A licitante deverá apresentar atestado de capacidade técnica.", 12) },
    { campo: "exige_prova_conceito", valor: ni, detalhe: null, fonte: null, ...semTrecho },
    { campo: "prazo_execucao", valor: null, detalhe: "90 dias", fonte: "edital", ...trecho("O prazo de execução será de 90 dias.", 3) },
  ],
  classificacao: { resumo: null, motivo_score: "Pede desenvolvimento.", score_aderencia: 90, complexidade_estimada: "media", resumo_edital: "Sistema web de protocolo em 90 dias.", requisitos_eliminatorios: [{ requisito: "Amostra em 5 dias", ...trecho("Será desclassificada a proposta sem amostra.", 9) }], modelo: "teste", versao_prompt: "1", classificada_em: daqui(0) },
});

function rotas(metodo, url, corpo) {
  const caminho = url.pathname.replace("/api/v1/", "");
  const id = Number(caminho.match(/^contratacoes\/(\d+)/)?.[1]);
  const l = licitacoes.find((x) => x.id === id);
  if (caminho === "auth/me") return { data: usuario };
  if (caminho === "dashboard") return { data: painel() };
  if (caminho === "perfil-busca") return { data: metodo === "PUT" ? (perfil = { ...corpo, municipios: perfil.municipios.filter((m) => corpo.municipios.includes(m.codigo_ibge)) }) : perfil };
  if (caminho === "contratacoes") {
    const q = url.searchParams.get("q")?.toLowerCase() ?? "";
    const data = licitacoes.filter((x) => x.objeto.toLowerCase().includes(q) && x.interesse !== "descartado");
    return { data, meta: { current_page: 1, last_page: 1, per_page: 20, total: data.length } };
  }
  if (caminho === "participacoes") {
    const p = participacao;
    return { data: p ? [{ ...p, itens_total: p.itens.length, itens_pendentes: p.itens.filter((i) => !i.concluido).length, licitacao: licitacoes.find((x) => x.id === p.licitacao_id) }] : [] };
  }
  if (caminho.startsWith("checklist/")) {
    const item = participacao?.itens.find((i) => i.id === Number(caminho.split("/")[1]));
    return item ? { data: Object.assign(item, corpo) } : null;
  }
  if (caminho === "empresa/dados") {
    if (metodo === "PUT") dadosEmpresa = corpo;
    return { data: { preenchido: dadosEmpresa !== null, dados: dadosEmpresa } };
  }
  if (caminho === "planos" || caminho.startsWith("planos/")) {
    if (metodo === "POST") planos.push({ id: planos.length + 1, ...corpo });
    return { data: planos };
  }
  if (caminho === "configuracoes/comercial") return { data: metodo === "PUT" ? (comercial = { ...comercial, ...corpo }) : comercial };
  if (caminho.startsWith("documentos")) {
    if (metodo === "POST") documentos.push({ id: documentos.length + 1, ...corpo, nome: corpo.descricao ?? tipos.find((t) => t.valor === corpo.tipo).nome, situacao: "valido", arquivo: null });
    if (metodo === "DELETE") documentos = documentos.filter((d) => d.id !== Number(caminho.split("/")[1]));
    return { data: documentos, tipos };
  }
  if (caminho === "usuarios") return { data: pessoas };
  if (caminho === "empresas") return { data: [{ ...usuario.empresa, ativa: true, usuarios: 1, plano_id: null, plano: null, recorrente: false }] };
  if (caminho === "atestados" || caminho === "configuracoes/regras") return { data: [] };
  if (caminho === "configuracoes/notificacoes") return { data: { email_ativo: false, emails: [], alerta_imediato: true, resumo_diario: true, lembretes: true } };
  if (caminho === "configuracoes/ia") return { data: { ativa: true, modelo: "m", modelos: ["m"], limite_diario_usd: 1, limite_mensal_usd: 10, chave_configurada: true, impedimento: null, gasto_hoje_usd: 0, gasto_mes_usd: 0 } };
  if (caminho === "sincronizacoes") return { data: [], meta: { current_page: 1, last_page: 1, per_page: 20, total: 0 } };
  if (!l) return null;
  if (caminho.endsWith("/participacao/proposta")) {
    if (metodo === "PUT") proposta = corpo;
    const itens = itensDaProposta();
    const total = itens.reduce((s, i) => s + Number(i.total ?? 0), 0);
    if (metodo === "PUT") participacao.valor_proposta = total;
    return { data: { ...proposta, itens, total: total.toFixed(2), opcoes: [{ valor: "menor", titulo: "Não emprega menores em situação proibida", texto: "Texto da lei." }], empresa_preenchida: dadosEmpresa !== null, documentos: [], documentos_faltam: ["Certificado de regularidade do FGTS (CRF)"] } };
  }
  if (caminho.endsWith("/participacao/itens")) {
    participacao.itens.push({ id: Date.now(), tipo: "outro", ...corpo, origem: "manual", concluido: false, na_empresa: null, ...semTrecho });
    return { data: {} };
  }
  if (caminho.endsWith("/participacao")) {
    if (metodo === "DELETE") { participacao = null; proposta = propostaVazia; dadosEmpresa = null; }
    if (metodo === "PUT" && !participacao) l.interesse = "interessado";
    if (metodo === "PUT") participacao = {
      id: 1, licitacao_id: id, etapa: corpo.etapa, valor_proposta: corpo.valor_proposta ?? null, responsavel: corpo.responsavel_id ? usuario : null, observacao: corpo.observacao ?? null, atualizada_em: daqui(0),
      itens: participacao?.itens ?? [{ id: 1, tipo: "fgts", descricao: "Certificado de regularidade do FGTS (CRF)", origem: "edital", concluido: false, prazo: null, na_empresa: { situacao: "ausente", validade: null, documento_id: null }, ...trecho("Certificado de Regularidade do FGTS.", 7) }],
    };
    return { data: participacao?.licitacao_id === id ? participacao : null, equipe: [{ id: 1, nome: usuario.nome }] };
  }
  if (caminho.endsWith("/historico")) return { data: { alteracoes: [], classificacoes: [] } };
  if (caminho.endsWith("/interesse")) { l.interesse = corpo.status; return { data: {} }; }
  if (caminho.endsWith("/favorito")) { l.favorito = corpo.favorito; return { data: {} }; }
  if (caminho.endsWith("/anotacoes")) {
    if (metodo === "POST") anotacoes.push({ id: anotacoes.length + 1, texto: corpo.texto, autor: usuario.nome, autor_id: 1, criada_em: daqui(0) });
    return { data: anotacoes };
  }
  return { data: detalhe(l) };
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORTA}`);
  if (!/^\/(api|sanctum)\//.test(url.pathname)) {
    const p = http.request({ ...NEXT, path: req.url, method: req.method, headers: req.headers }, (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
    p.on("error", () => res.writeHead(502).end());
    return void req.pipe(p);
  }
  let bruto = "";
  for await (const parte of req) bruto += parte;
  // Envio de arquivo: basta o nome.
  const enviado = bruto.match(/filename="([^"]+)"/)?.[1];
  const corpo = bruto && !enviado ? JSON.parse(bruto) : {};
  const responder = (status, dados, cabecalhos = {}) => res.writeHead(status, { "Content-Type": "application/json", ...cabecalhos }).end(dados ? JSON.stringify(dados) : undefined);
  const logado = req.headers.cookie?.match(/sessao=(1|vencida)/);

  if (url.pathname === "/sanctum/csrf-cookie") return responder(204, null, { "Set-Cookie": "XSRF-TOKEN=teste; Path=/" });
  if (req.method !== "GET" && req.headers["x-xsrf-token"] !== "teste") return responder(419, { message: "CSRF" });
  const aberta = url.pathname.replace("/api/v1/", "");
  if (aberta === "cadastro" && req.method === "GET") return responder(200, { data: { aberto: comercial.cadastro_aberto, dias_teste: comercial.dias_teste, url_termos: comercial.url_termos, planos } });
  if (aberta === "cadastro" || aberta === "senha/esqueci") return responder(202, { message: "ok" });
  if (aberta === "cadastro/confirmar") return corpo.token === "bom" ? responder(201, { message: "ok" }) : responder(410, { message: "Este link venceu ou já foi usado." });
  if (aberta === "senha/redefinir") return corpo.token === "bom" ? responder(204, null) : responder(422, { message: "Este link venceu ou já foi usado. Peça outro." });
  if (url.pathname.endsWith("/auth/login") && corpo.email === VENCIDO) return responder(200, { data: usuario }, { "Set-Cookie": "sessao=vencida; Path=/; HttpOnly" });
  if (url.pathname.endsWith("/auth/login")) {
    return corpo.password === "senha-de-teste" ? responder(200, { data: usuario }, { "Set-Cookie": "sessao=1; Path=/; HttpOnly" }) : responder(422, { message: "x", errors: { email: ["E-mail ou senha incorretos."] } });
  }
  if (!logado) return responder(401, { message: "Unauthenticated." });
  if (url.pathname.endsWith("/auth/logout")) return responder(204, null, { "Set-Cookie": "sessao=; Path=/; Max-Age=0" });
  if (req.headers.cookie.includes("sessao=vencida")) {
    if (aberta === "auth/me") return responder(200, { data: { ...usuario, operador: false, empresa: { ...usuario.empresa, acesso_ate: assinatura.acesso_ate } } });
    if (aberta !== "assinatura") return responder(402, { message: "O acesso da sua empresa venceu." });
    if (req.method === "POST") assinatura = { ...assinatura, plano: planos[0], recorrente: true, documento_informado: true, pagamentos: [{ id: 1, status: "pendente", valor: 99.9, vencimento: daqui(0).slice(0, 10), url: "https://asaas.example/i/1" }] };
    // Volta ao início, para o teste poder rodar de novo no mesmo servidor.
    if (req.method === "DELETE") assinatura = { ...assinatura, recorrente: false, documento_informado: false, pagamentos: [] };
    return responder(200, { data: assinatura });
  }
  if (enviado) { documentos.find((d) => d.id === Number(aberta.split("/")[1])).arquivo = enviado; return responder(200, { data: { arquivo: enviado } }); }
  const dados = rotas(req.method, url, corpo);
  responder(dados ? 200 : 404, dados ?? { message: "Não encontrado" });
}).listen(PORTA);

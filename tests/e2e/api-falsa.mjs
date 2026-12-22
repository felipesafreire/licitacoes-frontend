// Servidor só para testes E2E: responde /api e /sanctum com dados inventados e repassa o resto ao Next.
// O papel dele na stack real é do nginx com a API Laravel.
import http from "node:http";

const PORTA = 4010;
const NEXT = { host: "127.0.0.1", port: 4011 };
const ni = "nao_identificado";
const daqui = (dias) => new Date(Date.now() + dias * 86_400_000).toISOString();

const base = (id, objeto, extra = {}) => ({
  id, numero_controle_pncp: `TESTE-${id}`, objeto, resumo: null, orgao: "Órgão de teste", municipio: "Assis", uf: "SP", modalidade: "Dispensa", situacao: "Divulgada no PNCP",
  aberta: true, valor_estimado: 45000, data_publicacao: daqui(-1), data_encerramento: daqui(8), categoria: "desenvolvimento_sob_medida", classificada_por_ia: true, score: 82, compativel: true,
  exigencias: { atestado: "sim", prova_conceito: ni, visita_presencial: "nao" }, interesse: null, favorito: false, ...extra,
});
const licitacoes = [base(1, "Desenvolvimento de sistema web de protocolo"), base(2, "Manutenção do site institucional", { score: 61, categoria: "site_portal_hospedagem", valor_estimado: null })];
const usuario = { id: 1, nome: "Pessoa de Teste", email: "teste@radar.example", admin: true, empresa: { id: 1, nome: "Empresa de Teste" } };
const pesos = { software: 35, regiao: 15, valor: 10, prazo: 10, complexidade: 10, exigencias: 10, presencial: 5, atestados: 5 };
let perfil = { brasil_todo: true, municipios: [{ codigo_ibge: 3504008, nome: "Assis", uf: "SP" }], raio_km: 60, valor_min: null, valor_max: null, categorias: ["desenvolvimento_sob_medida"], modalidades: [], somente_abertas: true, ocultar_atestado: false, ocultar_prova_conceito: false, ocultar_presencial: false, score_minimo_alerta: 60, pesos };
const anotacoes = [];

const painel = () => ({
  total: 2, novas: 2, abertas: 2, encerrando: 0, valor_abertas: 45000, por_categoria: [{ chave: "desenvolvimento_sob_medida", total: 1 }], por_uf: [{ chave: "SP", total: 2 }], evolucao: [{ dia: daqui(-1).slice(0, 10), total: 2 }],
  melhores: licitacoes, ultima_sincronizacao: daqui(0), ia: { impedimento: null, gasto_hoje_usd: 0, gasto_mes_usd: 0 }, servicos: { worker: true, agendador: true, filas: 0, sincronizacoes_com_falha: 0 },
});
const detalhe = (l) => ({
  ...l, orgao_cnpj: "00000000000191", unidade: null, processo: "1/2026", informacao_complementar: null, valor_homologado: null, registro_de_precos: false, data_abertura: null, link_pncp: "https://pncp.gov.br", link_origem: null,
  score_parcelas: pesos, triagem: { categoria: l.categoria, termos: ["sistema web"] }, itens: [], arquivos: [],
  classificacao: { resumo: null, motivo_score: "Pede desenvolvimento.", score_aderencia: 90, complexidade_estimada: "media", exige_atestado: "sim", exige_prova_conceito: ni, exige_visita_presencial: "nao", exige_registro_especifico: ni, beneficio_me_epp_local: ni, cabe_me: ni, atestado_detalhe: null, registro_detalhe: null, modelo: "teste", versao_prompt: "1", evidencias: { exige_atestado: "atestado de capacidade técnica" }, classificada_em: daqui(0) },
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
  if (!l) return null;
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
  const corpo = bruto ? JSON.parse(bruto) : {};
  const responder = (status, dados, cabecalhos = {}) => res.writeHead(status, { "Content-Type": "application/json", ...cabecalhos }).end(dados ? JSON.stringify(dados) : undefined);
  const logado = req.headers.cookie?.includes("sessao=1");

  if (url.pathname === "/sanctum/csrf-cookie") return responder(204, null, { "Set-Cookie": "XSRF-TOKEN=teste; Path=/" });
  if (req.method !== "GET" && req.headers["x-xsrf-token"] !== "teste") return responder(419, { message: "CSRF" });
  if (url.pathname.endsWith("/auth/login")) {
    return corpo.password === "senha-de-teste" ? responder(200, { data: usuario }, { "Set-Cookie": "sessao=1; Path=/; HttpOnly" }) : responder(422, { message: "x", errors: { email: ["E-mail ou senha incorretos."] } });
  }
  if (!logado) return responder(401, { message: "Unauthenticated." });
  if (url.pathname.endsWith("/auth/logout")) return responder(204, null, { "Set-Cookie": "sessao=; Path=/; Max-Age=0" });
  const dados = rotas(req.method, url, corpo);
  responder(dados ? 200 : 404, dados ?? { message: "Não encontrado" });
}).listen(PORTA);

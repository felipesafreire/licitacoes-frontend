const FUSO = "America/Sao_Paulo";
const real = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const realCurto = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 });
const dataHora = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: FUSO });
const soData = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: FUSO });

export const numero = new Intl.NumberFormat("pt-BR");
export const dolar = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 4 });

export const moeda = (v: number | string | null) => (v === null ? "Não informado" : real.format(Number(v)));
/** Lê um preço digitado à brasileira ("1.250,50") ou com ponto decimal ("1250.50"), com até 4 casas. null se não der para entender ou for zero. */
export function lerPreco(texto: string): number | null {
  const t = texto.replace(/R\$|\s/g, "");
  const milhar = /^[1-9]\d{0,2}(\.\d{3})+(,\d{1,4})?$/.test(t);
  if (!milhar && !/^\d+([.,]\d{1,4})?$/.test(t)) return null;
  return Number((milhar ? t.replaceAll(".", "") : t).replace(",", ".")) || null;
}
export const moedaCurta = (v: number) => realCurto.format(v);
export const formatarDataHora = (iso: string | null) => (iso ? dataHora.format(new Date(iso)) : "Não informada");
/** Aceita data pura (AAAA-MM-DD) sem deslocar o dia pelo fuso. */
export const formatarData = (iso: string | null) => (iso ? soData.format(new Date(iso.length === 10 ? `${iso}T12:00:00-03:00` : iso)) : "Não informada");

/** Dias que restam até `ate` (AAAA-MM-DD), contando pelo calendário de Brasília. Hoje é 0; negativo já passou. */
export function diasAte(ate: string, agora = new Date()): number {
  const hoje = agora.toLocaleDateString("en-CA", { timeZone: FUSO });
  return Math.round((Date.parse(ate) - Date.parse(hoje)) / 86_400_000);
}

export function formatarCnpj(cnpj: string): string {
  return /^\d{14}$/.test(cnpj) ? cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5") : cnpj;
}

export type Urgencia = "critica" | "atencao" | "tranquila" | "encerrada" | "desconhecida";

export interface Prazo {
  urgencia: Urgencia;
  texto: string;
  /** Dias até o encerramento, com fração. null quando não há data ou já encerrou. */
  dias: number | null;
}

const HORA = 3_600_000;

export function calcularPrazo(encerramento: string | null, aberta: boolean, agora = Date.now()): Prazo {
  if (!encerramento) return { urgencia: "desconhecida", texto: "Sem prazo informado", dias: null };
  const horas = (new Date(encerramento).getTime() - agora) / HORA;
  if (horas <= 0) return { urgencia: "encerrada", texto: "Encerrada", dias: null };
  if (!aberta) return { urgencia: "encerrada", texto: "Não recebe propostas", dias: null };

  const dias = horas / 24;
  const texto =
    horas < 1 ? "Fecha em menos de 1 hora"
    : horas < 24 ? `Fecha em ${Math.floor(horas)} h`
    : horas < 48 ? "Fecha em 1 dia"
    : `Fecha em ${Math.floor(dias)} dias`;
  return { urgencia: horas < 48 ? "critica" : dias < 5 ? "atencao" : "tranquila", texto, dias };
}

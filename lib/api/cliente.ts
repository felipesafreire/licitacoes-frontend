export class ErroApi extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly campos: Record<string, string[]> = {},
  ) {
    super(message);
  }
}

const MENSAGENS: Record<number, string> = {
  401: "Sua sessão expirou. Entre novamente.",
  403: "Só administradores podem fazer isso.",
  413: "O arquivo é grande demais.",
  429: "Muitas tentativas seguidas. Aguarde um minuto.",
};

function tokenCsrf(): string | null {
  const valor = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/)?.[1];
  return valor ? decodeURIComponent(valor) : null;
}

/** Chamada à API feita pelo navegador, na mesma origem. */
export async function api<T = unknown>(metodo: "GET" | "POST" | "PUT" | "DELETE", caminho: string, corpo?: unknown): Promise<T> {
  const arquivo = corpo instanceof FormData; // O navegador define o tipo e o separador.
  const enviar = async () => {
    if (metodo !== "GET" && !tokenCsrf()) await fetch("/sanctum/csrf-cookie");
    return fetch(`/api/v1/${caminho}`, {
      method: metodo,
      headers: {
        Accept: "application/json",
        ...(corpo === undefined || arquivo ? {} : { "Content-Type": "application/json" }),
        ...(metodo === "GET" ? {} : { "X-XSRF-TOKEN": tokenCsrf() ?? "" }),
      },
      body: arquivo ? corpo : corpo === undefined ? undefined : JSON.stringify(corpo),
    });
  };

  let resposta: Response;
  try {
    resposta = await enviar();
    if (resposta.status === 419) {
      // Token vencido: renova e repete uma vez.
      await fetch("/sanctum/csrf-cookie");
      resposta = await enviar();
    }
  } catch {
    throw new ErroApi("Sem conexão com o servidor. Verifique sua internet e tente de novo.", 0);
  }

  const dados = resposta.status === 204 ? null : await resposta.json().catch(() => null);
  if (!resposta.ok) {
    throw new ErroApi(MENSAGENS[resposta.status] ?? dados?.message ?? "Algo falhou no servidor. Tente de novo.", resposta.status, dados?.errors);
  }
  return dados as T;
}

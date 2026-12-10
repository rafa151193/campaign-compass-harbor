import type { Bebida, BebidaInput, Comentario, Degustador, Sessao, Usuario } from "./types";
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
export function normalizeBaseUrl(value: string) {
  const url = new URL(value.trim());
  if (!["http:", "https:"].includes(url.protocol))
    throw new Error("Use um endereço http:// ou https://.");
  if (url.username || url.password || url.search || url.hash)
    throw new Error("Use apenas o endereço da API, sem credenciais ou parâmetros.");
  return url.toString().replace(/\/+$/, "");
}
export async function request<T>(
  base: string,
  endpoint: string,
  options: { method?: string; body?: unknown; token?: string; requireAuth?: boolean } = {},
): Promise<T> {
  if (!base) throw new Error("Conecte a API para acessar os dados reais.");
  if (options.requireAuth && !options.token) throw new Error("Entre na sua conta para continuar.");
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (options.token) headers["Authorization"] = `Bearer ${options.token}`;
  let response: Response;
  try {
    response = await fetch(`${base}${endpoint}`, {
      method: options.method ?? "GET",
      headers,
      ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
    });
  } catch {
    throw new Error(
      "Não foi possível conectar à API. Confira o endereço e a permissão de acesso (CORS).",
    );
  }
  if (!response.headers.get("content-type")?.includes("application/json"))
    throw new ApiError("A API não retornou JSON. Confira o endereço de conexão.", response.status);
  const data = await response.json();
  if (!response.ok) {
    if (response.status === 401 && options.token) window.dispatchEvent(new Event("adega:expired"));
    throw new ApiError(
      data.erro || data.mensagem || data.message || `Falha na requisição (${response.status}).`,
      response.status,
    );
  }
  return data as T;
}
export function createAdegaApi(base: string, token = "") {
  const authenticated = { token, requireAuth: true };
  return {
    bebidas: (query = "") => request<Bebida[]>(base, `/bebidas${query}`, { token }),
    bebida: (id: string) => request<Bebida>(base, `/bebidas/${id}`, { token }),
    salvarBebida: (body: BebidaInput, id?: string) =>
      request<Bebida>(base, id ? `/bebidas/${id}` : "/bebidas", {
        ...authenticated,
        method: id ? "PUT" : "POST",
        body,
      }),
    removerBebida: (id: string) =>
      request(base, `/bebidas/${id}`, { ...authenticated, method: "DELETE" }),
    moverBebida: (id: string, categoriaBacklog: Bebida["categoriaBacklog"]) =>
      request<Bebida>(base, `/bebidas/${id}`, {
        ...authenticated,
        method: "PUT",
        body: { categoriaBacklog },
      }),
    login: (email: string, senha: string) =>
      request<Sessao>(base, "/auth/login", { method: "POST", body: { email, senha } }),
    cadastro: (nome: string, email: string, senha: string) =>
      request<{ usuario: Usuario; mensagem: string }>(base, "/auth/cadastro", {
        method: "POST",
        body: { nome, email, senha },
      }),
    usuario: (id: string) => request<Usuario>(base, `/usuarios/${id}`, authenticated),
    salvarUsuario: (id: string, body: { nome: string; email: string }) =>
      request<Usuario>(base, `/usuarios/${id}`, { ...authenticated, method: "PUT", body }),
    perfil: () => request<Degustador>(base, "/degustadores/meu-perfil", authenticated),
    salvarPerfil: (
      body: Pick<Degustador, "nome" | "apelido" | "especialidade" | "biografia">,
      id?: string,
    ) =>
      request<Degustador>(base, id ? `/degustadores/${id}` : "/degustadores", {
        ...authenticated,
        method: id ? "PUT" : "POST",
        body,
      }),
    comentarios: (bebidaId?: string) =>
      request<Comentario[]>(
        base,
        `/comentarios${bebidaId ? `?bebidaId=${encodeURIComponent(bebidaId)}` : ""}`,
        { token },
      ),
    salvarComentario: (body: { bebida: string; nota: number; texto: string }, id?: string) =>
      request<Comentario>(base, id ? `/comentarios/${id}` : "/comentarios", {
        ...authenticated,
        method: id ? "PUT" : "POST",
        body: id ? { nota: body.nota, texto: body.texto } : body,
      }),
    removerComentario: (id: string) =>
      request(base, `/comentarios/${id}`, { ...authenticated, method: "DELETE" }),
  };
}

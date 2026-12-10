import { test, expect, afterEach } from "bun:test";
import { createAdegaApi, request, normalizeBaseUrl } from "./api";
const originalFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = originalFetch;
});
function capture() {
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, ...options });
    return new Response(JSON.stringify({ _id: "record" }), {
      headers: { "Content-Type": "application/json" },
    });
  };
  return calls;
}
test("login preserves POST /auth/login and email/senha JSON fields", async () => {
  const calls = capture();
  await createAdegaApi("https://api.example.test").login("rafa@example.test", "example-password");
  expect(calls[0].url).toBe("https://api.example.test/auth/login");
  expect(calls[0].method).toBe("POST");
  expect(JSON.parse(calls[0].body)).toEqual({
    email: "rafa@example.test",
    senha: "example-password",
  });
});
test("protected updates preserve Authorization Bearer and PUT /bebidas/:id", async () => {
  const calls = capture();
  await createAdegaApi("https://api.example.test", "test-token").moverBebida(
    "drink-id",
    "Prateleira",
  );
  expect(calls[0].url).toBe("https://api.example.test/bebidas/drink-id");
  expect(calls[0].method).toBe("PUT");
  expect(calls[0].headers.Authorization).toBe("Bearer test-token");
  expect(JSON.parse(calls[0].body)).toEqual({ categoriaBacklog: "Prateleira" });
});
test("comments keep beverage and nota/texto fields on POST", async () => {
  const calls = capture();
  await createAdegaApi("https://api.example.test", "test-token").salvarComentario({
    bebida: "drink-id",
    nota: 9,
    texto: "Excelente",
  });
  expect(calls[0].url).toBe("https://api.example.test/comentarios");
  expect(calls[0].method).toBe("POST");
  expect(JSON.parse(calls[0].body)).toEqual({ bebida: "drink-id", nota: 9, texto: "Excelente" });
});
test("comment updates send only nota and texto with PUT", async () => {
  const calls = capture();
  await createAdegaApi("https://api.example.test", "test-token").salvarComentario(
    { bebida: "drink-id", nota: 8, texto: "Equilibrado" },
    "comment-id",
  );
  expect(calls[0].url).toBe("https://api.example.test/comentarios/comment-id");
  expect(calls[0].method).toBe("PUT");
  expect(JSON.parse(calls[0].body)).toEqual({ nota: 8, texto: "Equilibrado" });
});
test("profile uses GET /degustadores/meu-perfil", async () => {
  const calls = capture();
  await createAdegaApi("https://api.example.test", "test-token").perfil();
  expect(calls[0].url).toBe("https://api.example.test/degustadores/meu-perfil");
  expect(calls[0].method).toBe("GET");
});
test("missing API configuration never sends requests to the frontend", async () => {
  const calls = capture();
  await expect(request("", "/bebidas")).rejects.toThrow("Conecte a API");
  expect(calls.length).toBe(0);
});
test("API errors preserve the erro JSON response", async () => {
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ erro: "Nome, tipo e preço da bebida são obrigatórios." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  await expect(request("https://api.example.test", "/bebidas")).rejects.toThrow(
    "Nome, tipo e preço da bebida são obrigatórios.",
  );
});
test("connection excludes credentials and normalizes trailing slashes", () => {
  expect(normalizeBaseUrl("https://api.example.test/")).toBe("https://api.example.test");
  expect(() => normalizeBaseUrl("https://user:password@api.example.test")).toThrow(
    "sem credenciais",
  );
});

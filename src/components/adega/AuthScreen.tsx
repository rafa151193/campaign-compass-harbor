import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Eye, EyeOff, Wine, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdega } from "./AdegaProvider";
export function AuthScreen() {
  const { api, base, login } = useAdega();
  const [register, setRegister] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") || "");
    const senha = String(data.get("senha") || "");
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      if (register) {
        const result = await api.cadastro(String(data.get("nome") || ""), email, senha);
        setSuccess(result.mensagem + " Entre com seu e-mail e senha.");
        setRegister(false);
      } else {
        const result = await api.login(email, senha);
        login(result);
        await navigate({ to: "/" });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível entrar.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <div className="auth-editorial">
        <span className="eyebrow">BONS RÓTULOS. GRANDES MOMENTOS.</span>
        <h1>
          Sua próxima
          <br />
          descoberta
          <br />
          <em>começa aqui.</em>
        </h1>
        <div className="auth-quote">
          <Wine size={24} />
          <p>
            Uma coleção de sabores.
            <br />
            Uma adega de histórias.
          </p>
        </div>
      </div>
      <section className="auth-form">
        <span className="eyebrow">BEM-VINDO À ADEGA</span>
        <h2>{register ? "Crie sua conta" : "Bom ter você de volta."}</h2>
        <p className="muted">
          {register
            ? "Comece a sua coleção de descobertas."
            : "Entre para encontrar seus rótulos favoritos."}
        </p>
        <div className="auth-tabs">
          <Button
            variant="ghost"
            className={!register ? "selected" : ""}
            onClick={() => {
              setRegister(false);
              setError("");
            }}
          >
            Entrar
          </Button>
          <Button
            variant="ghost"
            className={register ? "selected" : ""}
            onClick={() => {
              setRegister(true);
              setError("");
            }}
          >
            Criar conta
          </Button>
        </div>
        {!base && (
          <p className="notice">
            Conecte o endereço da API em “Conexão da API” para acessar sua conta.
          </p>
        )}
        <form onSubmit={submit}>
          {register && (
            <label>
              Nome
              <input name="nome" autoComplete="name" required />
            </label>
          )}
          <label>
            E-mail
            <input
              name="email"
              type="email"
              autoComplete="email"
              placeholder="voce@email.com"
              required
            />
          </label>
          <label>
            Senha
            <div className="password-field">
              <input
                name="senha"
                type={show ? "text" : "password"}
                minLength={register ? 6 : 1}
                autoComplete={register ? "new-password" : "current-password"}
                required
              />
              <Button
                variant="ghost"
                size="icon"
                type="button"
                aria-label={show ? "Ocultar senha" : "Mostrar senha"}
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </Button>
            </div>
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          {success && (
            <p className="success-message" role="status">
              {success}
            </p>
          )}
          <Button className="auth-submit" disabled={busy} type="submit">
            {busy ? (
              <LoaderCircle className="spin" />
            ) : (
              <>
                {register ? "Criar conta" : "Entrar na adega"}
                <ArrowRight size={17} />
              </>
            )}
          </Button>
        </form>
        <Button asChild variant="link">
          <Link to="/">Voltar à coleção</Link>
        </Button>
      </section>
    </div>
  );
}

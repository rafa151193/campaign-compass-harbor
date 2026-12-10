import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { UserRound, Save, Star, Wine, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdega } from "./AdegaProvider";
import { demoPerfil } from "@/lib/adega/demo";
import { referenciaId, type Comentario } from "@/lib/adega/types";
import { toast } from "sonner";
export function ProfileScreen() {
  const { perfil, sessao, demo, api, refreshPerfil, login } = useAdega();
  const profile = demo ? demoPerfil : perfil;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [comments, setComments] = useState<Comentario[]>([]);
  useEffect(() => {
    if (!demo && perfil)
      void api
        .comentarios()
        .then((rows) => setComments(rows.filter((c) => referenciaId(c.degustador) === perfil._id)))
        .catch((err) =>
          setError(err instanceof Error ? err.message : "Erro ao consultar contribuições."),
        );
  }, [perfil, api, demo]);
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!sessao || demo) {
      setError("Entre na conta conectada à API para salvar seu perfil.");
      return;
    }
    const data = new FormData(e.currentTarget);
    const text = (key: string) => String(data.get(key) || "");
    setBusy(true);
    try {
      await api.salvarPerfil(
        {
          nome: text("nome"),
          apelido: text("apelido"),
          especialidade: text("especialidade"),
          biografia: text("biografia"),
        },
        perfil?._id,
      );
      await refreshPerfil();
      toast.success("Perfil de degustador salvo.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar.");
    } finally {
      setBusy(false);
    }
  }
  async function saveUser(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const id = sessao?.usuario.id || sessao?.usuario._id;
    if (!sessao || !id) return;
    const data = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const usuario = await api.salvarUsuario(id, {
        nome: String(data.get("nome") || ""),
        email: String(data.get("email") || ""),
      });
      login({ ...sessao, usuario });
      toast.success("Dados da conta atualizados.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <section className="page-intro">
        <div>
          <span className="eyebrow">SUA ASSINATURA NA ADEGA</span>
          <h1>
            Meu perfil<span>.</span>
          </h1>
          <p>Seu paladar, suas preferências, suas descobertas.</p>
        </div>
      </section>
      {!demo && !sessao ? (
        <div className="empty-state">
          <UserRound size={36} />
          <h3>Sua história começa com uma conta.</h3>
          <Button asChild>
            <Link to="/adega/entrar">
              Entrar na adega
              <ArrowRight />
            </Link>
          </Button>
        </div>
      ) : (
        <div className="profile-layout">
          <aside className="profile-summary">
            <div className="large-avatar">
              {(profile?.nome || sessao?.usuario.nome || "R").slice(0, 2).toUpperCase()}
            </div>
            <h2>{profile?.nome || sessao?.usuario.nome}</h2>
            <p className="muted">{profile?.especialidade || "Novo degustador"}</p>
            <span className="zone-badge inline-badge zone-prateleira">
              {demo ? "Perfil ilustrativo" : "Degustador"}
            </span>
            <div className="profile-count">
              <span>
                <Star size={16} />
                Contribuições
              </span>
              <strong>{demo ? "12" : comments.length}</strong>
            </div>
            <div className="profile-count">
              <span>
                <Wine size={16} />
                Na prateleira
              </span>
              <strong>{profile?.prateleira.length || 0}</strong>
            </div>
          </aside>
          <div className="profile-fields">
            <h2>Perfil de degustador</h2>
            <form key={profile?._id || "new"} onSubmit={save}>
              <div className="form-grid">
                <label>
                  Nome
                  <input
                    name="nome"
                    defaultValue={profile?.nome || sessao?.usuario.nome}
                    required
                  />
                </label>
                <label>
                  Apelido
                  <input name="apelido" defaultValue={profile?.apelido} />
                </label>
                <label className="full">
                  Especialidade
                  <input name="especialidade" defaultValue={profile?.especialidade || "Geral"} />
                </label>
                <label className="full">
                  Biografia
                  <textarea name="biografia" maxLength={300} defaultValue={profile?.biografia} />
                </label>
              </div>
              <div className="form-actions">
                <Button disabled={busy} type="submit">
                  <Save />
                  Salvar perfil
                </Button>
              </div>
            </form>
            {sessao && !demo && (
              <>
                <h2>Dados da conta</h2>
                <form onSubmit={saveUser} key={sessao.usuario.nome}>
                  <div className="form-grid">
                    <label>
                      Nome
                      <input name="nome" defaultValue={sessao.usuario.nome} required />
                    </label>
                    <label>
                      E-mail
                      <input
                        name="email"
                        type="email"
                        defaultValue={sessao.usuario.email}
                        required
                      />
                    </label>
                  </div>
                  <div className="form-actions">
                    <Button disabled={busy}>
                      <Save />
                      Salvar conta
                    </Button>
                  </div>
                </form>
              </>
            )}
            <h2>Suas contribuições</h2>
            {demo ? (
              <p className="muted">As contribuições reais aparecerão após conectar sua conta.</p>
            ) : comments.length ? (
              comments.map((c) => (
                <div className="review" key={c._id}>
                  <strong>{typeof c.bebida === "string" ? "Bebida" : c.bebida.nome}</strong>
                  <span className="rating"> {c.nota}/10</span>
                  <p>{c.texto}</p>
                </div>
              ))
            ) : (
              <p className="muted">Nenhuma avaliação registrada.</p>
            )}
            {error && (
              <p role="alert" className="form-error">
                {error}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}

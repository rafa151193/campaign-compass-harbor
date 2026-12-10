import { useEffect, useState } from "react";
import { Star, X, Pencil, Trash2, Utensils, Martini, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdega } from "./AdegaProvider";
import { DrinkImage } from "./DrinkCard";
import { zonas, referenciaId, type Bebida, type Comentario } from "@/lib/adega/types";
import { moeda } from "@/lib/adega/demo";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
export function DrinkDetails({
  drink,
  onClose,
  onEdit,
}: {
  drink: Bebida;
  onClose: () => void;
  onEdit: () => void;
}) {
  const { api, demo, isAdmin, perfil, sessao, refresh } = useAdega();
  const [comments, setComments] = useState<Comentario[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<Comentario | null>(null);
  const [remove, setRemove] = useState(false);
  const [target, setTarget] = useState(drink.categoriaBacklog);
  async function load() {
    if (demo) return;
    try {
      setComments(await api.comentarios(drink._id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar avaliações.");
    }
  }
  useEffect(() => {
    void load();
  }, [drink._id, api, demo]);
  async function act(action: () => Promise<unknown>, message: string, close = false) {
    setBusy(true);
    setError("");
    try {
      await action();
      await refresh();
      await load();
      toast.success(message);
      if (close) onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível concluir.");
    } finally {
      setBusy(false);
    }
  }
  function rate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const form = e.currentTarget;
    void act(
      async () => {
        await api.salvarComentario(
          {
            bebida: drink._id,
            nota: Number(data.get("nota")),
            texto: String(data.get("texto") || ""),
          },
          editing?._id,
        );
        setEditing(null);
        form.reset();
      },
      editing ? "Avaliação atualizada." : "Avaliação registrada.",
    );
  }
  return (
    <div className="adega-modal-backdrop">
      <section
        className="adega-modal detail-modal"
        role="dialog"
        aria-modal="true"
        aria-label={drink.nome}
      >
        <div className="modal-heading">
          <span className="eyebrow">DETALHES DO RÓTULO</span>
          <Button variant="ghost" size="icon" aria-label="Fechar" onClick={onClose}>
            <X />
          </Button>
        </div>
        <div className="detail-grid">
          <div className="detail-image">
            <DrinkImage bebida={drink} demo={demo} />
          </div>
          <div>
            <span
              className={`zone-badge inline-badge zone-${drink.categoriaBacklog.toLowerCase()}`}
            >
              <i />
              {drink.categoriaBacklog}
            </span>
            <p className="drink-type">{drink.tipo}</p>
            <h2>{drink.nome}</h2>
            <div className="detail-rating">
              <Star fill="currentColor" size={18} />
              <strong>{drink.mediaNota.toFixed(1).replace(".", ",")}</strong>
              <span>/ 10 · {drink.totalAvaliacoes} avaliações</span>
            </div>
            <p className="muted">{drink.descricao}</p>
            <strong className="detail-price">{moeda(drink.precoFinal ?? drink.preco)}</strong>
            {drink.emDesconto && <del className="muted"> {moeda(drink.preco)}</del>}
            <h4>
              <Utensils size={16} />
              Harmonizações
            </h4>
            <div className="tag-list">
              {drink.combinacoesComidas.map((c) => (
                <span key={c}>{c}</span>
              ))}
              {!drink.combinacoesComidas.length && <span>Não informadas</span>}
            </div>
            <h4>
              <Martini size={16} />
              Possibilidades de drinks
            </h4>
            <div className="tag-list">
              {drink.possibilidadesDrinks.map((c) => (
                <span key={c}>{c}</span>
              ))}
              {!drink.possibilidadesDrinks.length && <span>Não informadas</span>}
            </div>
          </div>
        </div>
        {isAdmin && !demo && (
          <div className="admin-actions">
            <select
              aria-label="Mover para zona"
              value={target}
              onChange={(e) => setTarget(e.target.value as Bebida["categoriaBacklog"])}
            >
              {zonas.map((z) => (
                <option key={z}>{z}</option>
              ))}
            </select>
            <Button
              variant="outline"
              disabled={busy || target === drink.categoriaBacklog}
              onClick={() => void act(() => api.moverBebida(drink._id, target), "Zona atualizada.")}
            >
              <ArrowRight />
              Mover
            </Button>
            <Button variant="outline" onClick={onEdit}>
              <Pencil />
              Editar
            </Button>
            <Button variant="ghost" className="danger" onClick={() => setRemove(true)}>
              <Trash2 />
              Excluir
            </Button>
          </div>
        )}
        {remove && (
          <div className="confirm-row">
            <span>Excluir permanentemente este rótulo?</span>
            <Button variant="outline" onClick={() => setRemove(false)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              disabled={busy}
              onClick={() => void act(() => api.removerBebida(drink._id), "Bebida excluída.", true)}
            >
              Excluir
            </Button>
          </div>
        )}
        <section className="reviews">
          <h3>
            Avaliações <small>({demo ? drink.totalAvaliacoes : comments.length})</small>
          </h3>
          {demo ? (
            <p className="muted">Conecte a API para consultar as avaliações reais.</p>
          ) : (
            comments.map((c) => (
              <div className="review" key={c._id}>
                <div>
                  <strong>
                    {typeof c.degustador === "string"
                      ? "Degustador"
                      : c.degustador.apelido || c.degustador.nome}
                  </strong>
                  <span className="rating">
                    <Star size={13} />
                    {c.nota}/10
                  </span>
                </div>
                <p>{c.texto}</p>
                {(isAdmin || perfil?._id === referenciaId(c.degustador)) && (
                  <div>
                    <Button variant="ghost" size="sm" onClick={() => setEditing(c)}>
                      <Pencil size={13} />
                      Editar
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() => {
                        if (window.confirm("Excluir esta avaliação?"))
                          void act(() => api.removerComentario(c._id), "Avaliação excluída.");
                      }}
                    >
                      <Trash2 size={13} />
                      Excluir
                    </Button>
                  </div>
                )}
              </div>
            ))
          )}
          {sessao && perfil && !demo ? (
            <form key={editing?._id || "new"} onSubmit={rate} className="review-form">
              <h4>{editing ? "Editar avaliação" : "Sua experiência com este rótulo"}</h4>
              <label>
                Nota (0 a 10)
                <input
                  type="number"
                  name="nota"
                  min="0"
                  max="10"
                  step="0.1"
                  required
                  defaultValue={editing?.nota}
                />
              </label>
              <label>
                Comentário
                <textarea name="texto" required defaultValue={editing?.texto} />
              </label>
              <div className="form-actions">
                {editing && (
                  <Button variant="outline" type="button" onClick={() => setEditing(null)}>
                    Cancelar
                  </Button>
                )}
                <Button disabled={busy}>Salvar avaliação</Button>
              </div>
            </form>
          ) : (
            <Button asChild variant="outline">
              <Link to={sessao ? "/adega/perfil" : "/adega/entrar"}>
                {sessao ? "Criar perfil para avaliar" : "Entrar para avaliar"}
                <ArrowRight size={14} />
              </Link>
            </Button>
          )}
        </section>
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
      </section>
    </div>
  );
}

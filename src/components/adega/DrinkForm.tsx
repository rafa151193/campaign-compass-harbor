import { useState } from "react";
import { X, Save, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdega } from "./AdegaProvider";
import { zonas, type Bebida, type BebidaInput } from "@/lib/adega/types";
import { toast } from "sonner";
export function DrinkForm({ drink, onClose }: { drink?: Bebida; onClose: () => void }) {
  const { api, refresh, isAdmin, demo } = useAdega();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isAdmin || demo) {
      setError("O cadastro de bebidas é exclusivo de administradores autenticados na API.");
      return;
    }
    const data = new FormData(e.currentTarget);
    const text = (key: string) => String(data.get(key) || "").trim();
    const body: BebidaInput = {
      nome: text("nome"),
      tipo: text("tipo"),
      preco: Number(text("preco")),
      categoriaBacklog: text("categoriaBacklog") as Bebida["categoriaBacklog"],
      emDesconto: data.get("emDesconto") === "on",
      percentualDesconto: Number(text("percentualDesconto")),
      imagemUrl: text("imagemUrl"),
      descricao: text("descricao"),
      possibilidadesDrinks: text("possibilidadesDrinks")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      combinacoesComidas: text("combinacoesComidas")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    setBusy(true);
    try {
      await api.salvarBebida(body, drink?._id);
      await refresh();
      toast.success(drink ? "Bebida atualizada." : "Bebida cadastrada.");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="adega-modal-backdrop">
      <section
        className="adega-modal"
        role="dialog"
        aria-modal="true"
        aria-label={drink ? "Editar bebida" : "Nova bebida"}
      >
        <div className="modal-heading">
          <div>
            <span className="eyebrow">SUA COLEÇÃO</span>
            <h2>{drink ? "Editar bebida" : "Um novo rótulo"}</h2>
          </div>
          <Button variant="ghost" size="icon" aria-label="Fechar" onClick={onClose}>
            <X />
          </Button>
        </div>
        <form onSubmit={save}>
          <div className="form-grid">
            <label>
              Nome do rótulo
              <input name="nome" defaultValue={drink?.nome} required />
            </label>
            <label>
              Tipo
              <input name="tipo" defaultValue={drink?.tipo} placeholder="Vinho tinto" required />
            </label>
            <label>
              Preço (R$)
              <input
                name="preco"
                type="number"
                min="0"
                step="0.01"
                defaultValue={drink?.preco}
                required
              />
            </label>
            <label>
              Zona
              <select name="categoriaBacklog" defaultValue={drink?.categoriaBacklog || "Aguardo"}>
                {zonas.map((z) => (
                  <option key={z}>{z}</option>
                ))}
              </select>
            </label>
            <label>
              Desconto (%)
              <input
                name="percentualDesconto"
                type="number"
                min="0"
                max="100"
                defaultValue={drink?.percentualDesconto || 0}
              />
            </label>
            <label className="check-label">
              <input type="checkbox" name="emDesconto" defaultChecked={drink?.emDesconto} />
              Em desconto
            </label>
            <label className="full">
              URL da imagem
              <input name="imagemUrl" type="url" defaultValue={drink?.imagemUrl} />
            </label>
            <label className="full">
              Descrição
              <textarea name="descricao" defaultValue={drink?.descricao} />
            </label>
            <label>
              Harmonizações com comidas
              <input
                name="combinacoesComidas"
                defaultValue={drink?.combinacoesComidas.join(", ")}
                placeholder="Queijos, carnes"
              />
            </label>
            <label>
              Possibilidades de drinks
              <input
                name="possibilidadesDrinks"
                defaultValue={drink?.possibilidadesDrinks.join(", ")}
                placeholder="Sangria, spritz"
              />
            </label>
          </div>
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
          <div className="form-actions">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button disabled={busy} type="submit">
              {busy ? <LoaderCircle className="spin" /> : <Save />}Salvar bebida
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}

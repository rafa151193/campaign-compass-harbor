import { Star, ArrowUpRight, Wine, Utensils, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Bebida } from "@/lib/adega/types";
import { moeda } from "@/lib/adega/demo";
import tinto from "@/assets/adega-tinto.webp.asset.json";
import branco from "@/assets/adega-branco.webp.asset.json";
import rose from "@/assets/adega-rose.webp.asset.json";
export function DrinkImage({ bebida, demo }: { bebida: Bebida; demo: boolean }) {
  const image =
    bebida.imagemUrl ||
    (demo
      ? bebida.tipo.includes("branco")
        ? branco.url
        : bebida.tipo.includes("rosé")
          ? rose.url
          : tinto.url
      : "");
  return image ? (
    <img
      src={image}
      alt={bebida.nome}
      loading="lazy"
      onError={(e) => {
        e.currentTarget.style.display = "none";
      }}
    />
  ) : (
    <div className="missing-image">
      <Wine size={48} />
      <span>Sem imagem</span>
    </div>
  );
}
export function DrinkCard({
  bebida,
  demo,
  onOpen,
}: {
  bebida: Bebida;
  demo: boolean;
  onOpen: () => void;
}) {
  return (
    <article className="drink-card">
      <div className="drink-visual">
        <DrinkImage bebida={bebida} demo={demo} />
        <span className={`zone-badge zone-${bebida.categoriaBacklog.toLowerCase()}`}>
          <i />
          {bebida.categoriaBacklog}
        </span>
        {bebida.emDesconto && <span className="discount-badge">−{bebida.percentualDesconto}%</span>}
        <Button
          variant="ghost"
          size="icon"
          className="card-more"
          aria-label={`Detalhes de ${bebida.nome}`}
          onClick={onOpen}
        >
          <MoreHorizontal />
        </Button>
      </div>
      <div className="drink-info">
        <div className="drink-type">
          <span>{bebida.tipo}</span>
          <span className="rating">
            <Star size={13} fill="currentColor" />
            {bebida.mediaNota.toFixed(1).replace(".", ",")}
            <small>/10</small>
          </span>
        </div>
        <h3>{bebida.nome}</h3>
        <p className="drink-description">
          {bebida.descricao || "Um rótulo para descobrir e degustar."}
        </p>
        <div className="pairing-summary">
          <Utensils size={13} />
          <span>{bebida.combinacoesComidas.join(" · ") || "Sem harmonizações"}</span>
        </div>
        <div className="card-bottom">
          <div>
            <strong>{moeda(bebida.precoFinal ?? bebida.preco)}</strong>
            {bebida.emDesconto && <del>{moeda(bebida.preco)}</del>}
          </div>
          <Button variant="ghost" size="sm" onClick={onOpen}>
            Ver detalhes
            <ArrowUpRight size={14} />
          </Button>
        </div>
      </div>
    </article>
  );
}

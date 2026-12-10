import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Plus,
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  ArrowDownWideNarrow,
  Wine,
  Star,
  Library,
  Clock3,
  ArrowUpRight,
  X,
  RefreshCw,
  Utensils,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdega } from "./AdegaProvider";
import { DrinkCard } from "./DrinkCard";
import { DrinkDetails } from "./DrinkDetails";
import { DrinkForm } from "./DrinkForm";
import type { Bebida, Zona } from "@/lib/adega/types";
import { moeda } from "@/lib/adega/demo";
export function Catalog({ zone, harmonizacoes = false }: { zone?: Zona; harmonizacoes?: boolean }) {
  const { bebidas, loading, error, refresh, demo, isAdmin } = useAdega();
  const [search, setSearch] = useState("");
  const [type, setType] = useState("Todos os tipos");
  const [sort, setSort] = useState("recentes");
  const [view, setView] = useState("grid");
  const [filters, setFilters] = useState(false);
  const [minimum, setMinimum] = useState("0");
  const [discount, setDiscount] = useState(false);
  const [food, setFood] = useState("");
  const [cocktail, setCocktail] = useState("");
  const [selected, setSelected] = useState<Bebida | null>(null);
  const [form, setForm] = useState<Bebida | null | undefined>(undefined);
  const filtered = bebidas
    .filter(
      (b) =>
        (!zone || b.categoriaBacklog === zone) &&
        (!harmonizacoes || b.combinacoesComidas.length > 0 || b.possibilidadesDrinks.length > 0) &&
        `${b.nome} ${b.tipo}`.toLocaleLowerCase().includes(search.toLocaleLowerCase()) &&
        (type === "Todos os tipos" || b.tipo === type) &&
        b.mediaNota >= Number(minimum) &&
        (!discount || b.emDesconto) &&
        b.combinacoesComidas.join(" ").toLowerCase().includes(food.toLowerCase()) &&
        b.possibilidadesDrinks.join(" ").toLowerCase().includes(cocktail.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "nota"
        ? b.mediaNota - a.mediaNota
        : sort === "preco"
          ? a.preco - b.preco
          : sort === "nome"
            ? a.nome.localeCompare(b.nome)
            : 0,
    );
  const title = harmonizacoes ? "Harmonizações" : zone || "Minha adega";
  const active = bebidas.filter((b) => b.totalAvaliacoes > 0);
  const rating = active.length
    ? (
        active.reduce((s, b) => s + b.mediaNota * b.totalAvaliacoes, 0) /
        active.reduce((s, b) => s + b.totalAvaliacoes, 0)
      )
        .toFixed(1)
        .replace(".", ",")
    : "—";
  const current = selected ? bebidas.find((b) => b._id === selected._id) || selected : null;
  return (
    <>
      <section className="page-intro">
        <div>
          <span className="eyebrow">SUA COLEÇÃO, SUAS DESCOBERTAS</span>
          <h1>
            {title}
            <span>.</span>
          </h1>
          <p>
            {harmonizacoes
              ? "Encontros perfeitos entre sabores e bons rótulos."
              : zone === "Aguardo"
                ? "Os próximos rótulos da sua lista de descobertas."
                : zone === "Prateleira"
                  ? "Seus favoritos, no lugar que merecem."
                  : zone === "Lixo"
                    ? "Rótulos que ficaram para trás. Novas descobertas pela frente."
                    : "Cada rótulo tem uma história. Qual será a próxima?"}
          </p>
        </div>
        <Button className="add-drink" onClick={() => setForm(null)}>
          <Plus size={17} />
          Nova bebida
        </Button>
      </section>
      {demo && (
        <div className="preview-line">
          <span>
            <i />
            Você está explorando uma coleção ilustrativa.
          </span>
          <Button variant="link" asChild>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                document.querySelector<HTMLButtonElement>(".sidebar-bottom .nav-item")?.click();
              }}
            >
              Conectar minha API
              <ArrowUpRight size={13} />
            </a>
          </Button>
        </div>
      )}
      <section className="collection-stats">
        <div>
          <span>
            <Wine size={18} />
            Rótulos na adega
          </span>
          <strong>
            {bebidas.length.toString().padStart(2, "0")}
            <small>na sua coleção</small>
          </strong>
        </div>
        <div>
          <span>
            <Library size={18} />
            Na prateleira
          </span>
          <strong>
            {bebidas
              .filter((b) => b.categoriaBacklog === "Prateleira")
              .length.toString()
              .padStart(2, "0")}
            <small>para bons momentos</small>
          </strong>
        </div>
        <div>
          <span>
            <Clock3 size={18} />
            Aguardando
          </span>
          <strong>
            {bebidas
              .filter((b) => b.categoriaBacklog === "Aguardo")
              .length.toString()
              .padStart(2, "0")}
            <small>novas descobertas</small>
          </strong>
        </div>
        <div>
          <span>
            <Star size={18} />
            Nota da coleção
          </span>
          <strong className="rating-value">
            {rating}
            <small>de 10 pontos</small>
          </strong>
        </div>
      </section>
      <section className="catalog-section">
        <div className="section-heading">
          <div>
            <h2>
              {harmonizacoes
                ? "Sabores que combinam"
                : zone
                  ? "Rótulos nesta zona"
                  : "Explore sua coleção"}
            </h2>
            <span>
              {filtered.length} {filtered.length === 1 ? "rótulo" : "rótulos"}
            </span>
          </div>
          <div className="view-switch">
            <Button
              variant="ghost"
              size="icon"
              title="Visualização em cartões"
              aria-label="Visualização em cartões"
              className={view === "grid" ? "selected" : ""}
              onClick={() => setView("grid")}
            >
              <LayoutGrid size={16} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              title="Visualização em lista"
              aria-label="Visualização em lista"
              className={view === "list" ? "selected" : ""}
              onClick={() => setView("list")}
            >
              <List size={17} />
            </Button>
          </div>
        </div>
        <div className="catalog-toolbar">
          <div className="search-field">
            <Search size={17} />
            <input
              aria-label="Buscar bebida"
              placeholder="Busque um rótulo ou tipo de bebida..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Limpar busca"
                onClick={() => setSearch("")}
              >
                <X size={14} />
              </Button>
            )}
          </div>
          <select
            aria-label="Tipo de bebida"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option>Todos os tipos</option>
            {[...new Set(bebidas.map((b) => b.tipo))].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <Button
            variant="outline"
            className={filters ? "filter-active" : ""}
            onClick={() => setFilters(!filters)}
          >
            <SlidersHorizontal size={15} />
            Filtros
          </Button>
          <div className="sort-field">
            <ArrowDownWideNarrow size={16} />
            <select
              aria-label="Ordenar bebidas"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="recentes">Mais recentes</option>
              <option value="nota">Melhor avaliação</option>
              <option value="preco">Menor preço</option>
              <option value="nome">Nome A–Z</option>
            </select>
          </div>
        </div>
        {(filters || harmonizacoes) && (
          <div className="filter-panel">
            <label>
              Nota mínima
              <select value={minimum} onChange={(e) => setMinimum(e.target.value)}>
                {[0, 5, 6, 7, 8, 9, 10].map((n) => (
                  <option key={n} value={n}>
                    {n === 0 ? "Todas" : `${n} pontos`}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Comida
              <input
                value={food}
                onChange={(e) => setFood(e.target.value)}
                placeholder="Queijos, carnes..."
              />
            </label>
            <label>
              Drink
              <input
                value={cocktail}
                onChange={(e) => setCocktail(e.target.value)}
                placeholder="Sangria, spritz..."
              />
            </label>
            <label className="check-label">
              <input
                type="checkbox"
                checked={discount}
                onChange={(e) => setDiscount(e.target.checked)}
              />
              Em desconto
            </label>
            <Button
              variant="ghost"
              onClick={() => {
                setMinimum("0");
                setDiscount(false);
                setFood("");
                setCocktail("");
              }}
            >
              Limpar
            </Button>
          </div>
        )}
        {error ? (
          <div className="empty-state">
            <Wine />
            <h3>Não foi possível abrir sua coleção</h3>
            <p role="alert">{error}</p>
            <Button variant="outline" onClick={() => void refresh()}>
              <RefreshCw />
              Tentar novamente
            </Button>
          </div>
        ) : loading ? (
          <div className="drink-grid">
            {[1, 2, 3].map((n) => (
              <div key={n} className="drink-skeleton" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <Wine size={35} />
            <h3>Nenhum rótulo encontrado</h3>
            <p>Não há bebidas que correspondam a esta seleção.</p>
            <Button
              variant="outline"
              onClick={() => {
                setSearch("");
                setType("Todos os tipos");
                setMinimum("0");
                setDiscount(false);
                setFood("");
                setCocktail("");
              }}
            >
              Limpar filtros
            </Button>
          </div>
        ) : view === "grid" ? (
          <div className="drink-grid">
            {filtered.map((b) => (
              <DrinkCard key={b._id} bebida={b} demo={demo} onOpen={() => setSelected(b)} />
            ))}
          </div>
        ) : (
          <div className="drink-table-wrap">
            <table className="drink-table">
              <thead>
                <tr>
                  <th>Rótulo</th>
                  <th>Tipo</th>
                  <th>Zona</th>
                  <th>Nota</th>
                  <th>Preço</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b._id}>
                    <td>{b.nome}</td>
                    <td>{b.tipo}</td>
                    <td>
                      <span
                        className={`zone-badge inline-badge zone-${b.categoriaBacklog.toLowerCase()}`}
                      >
                        <i />
                        {b.categoriaBacklog}
                      </span>
                    </td>
                    <td className="rating">{b.mediaNota.toFixed(1)}</td>
                    <td>{moeda(b.precoFinal ?? b.preco)}</td>
                    <td>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Detalhes de ${b.nome}`}
                        onClick={() => setSelected(b)}
                      >
                        <ArrowUpRight />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <div className="collection-end">
        <Utensils size={15} />
        <span>O melhor da sua adega é o que você compartilha.</span>
      </div>
      {current && (
        <DrinkDetails
          drink={current}
          onClose={() => setSelected(null)}
          onEdit={() => {
            setForm(current);
            setSelected(null);
          }}
        />
      )}
      {form !== undefined &&
        (isAdmin && !demo ? (
          <DrinkForm {...(form ? { drink: form } : {})} onClose={() => setForm(undefined)} />
        ) : (
          <div className="adega-modal-backdrop">
            <section
              className="adega-modal small-modal"
              role="dialog"
              aria-modal="true"
              aria-label="Nova bebida"
            >
              <div className="modal-heading">
                <h2>Nova bebida</h2>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Fechar"
                  onClick={() => setForm(undefined)}
                >
                  <X />
                </Button>
              </div>
              <p className="muted">
                {demo
                  ? "Conecte sua API e entre com uma conta de administrador para cadastrar rótulos reais."
                  : "Somente administradores podem cadastrar e editar bebidas."}
              </p>
              <Button asChild>
                <Link to="/adega/entrar">
                  Entrar na conta
                  <ArrowUpRight />
                </Link>
              </Button>
            </section>
          </div>
        ))}
    </>
  );
}

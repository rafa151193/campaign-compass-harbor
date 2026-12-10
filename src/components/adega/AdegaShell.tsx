import { useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  Wine,
  LayoutGrid,
  Clock3,
  Library,
  Trash2,
  Utensils,
  UserRound,
  LogOut,
  ArrowUpRight,
  Menu,
  X,
  Plug,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdegaProvider, useAdega } from "./AdegaProvider";
import { toast } from "sonner";
const navigation = [
  { to: "/", label: "Minha adega", icon: LayoutGrid },
  { to: "/adega/aguardo", label: "Aguardo", icon: Clock3 },
  { to: "/adega/prateleira", label: "Prateleira", icon: Library },
  { to: "/adega/lixo", label: "Lixo", icon: Trash2 },
  { to: "/adega/harmonizacoes", label: "Harmonizações", icon: Utensils },
  { to: "/adega/perfil", label: "Meu perfil", icon: UserRound },
] as const;
function Shell({ children }: { children: ReactNode }) {
  const { base, demo, connect, disconnect, sessao, logout, bebidas, error, loading } = useAdega();
  const [config, setConfig] = useState(false);
  const [url, setUrl] = useState(base);
  const [menu, setMenu] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const page = navigation.find((n) => n.to === location.pathname)?.label || "Minha adega";
  return (
    <div className="adega-app">
      <aside className={`adega-sidebar ${menu ? "open" : ""}`}>
        <Link to="/" className="adega-brand">
          <span className="brand-symbol">
            <Wine size={27} />
          </span>
          <span>
            Adega<small>COLECIONE MOMENTOS</small>
          </span>
        </Link>
        <div className="sidebar-label">SUA COLEÇÃO</div>
        <nav>
          {navigation.map(({ to, label, icon: Icon }, i) => (
            <Button
              asChild
              variant="ghost"
              key={to}
              className={`nav-item ${location.pathname === to ? "active" : ""}`}
            >
              <Link to={to} onClick={() => setMenu(false)}>
                <Icon size={18} />
                <span>{label}</span>
                {i > 0 && i < 4 && (
                  <small>{bebidas.filter((b) => b.categoriaBacklog === label).length}</small>
                )}
              </Link>
            </Button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="cellar-note">
            <Wine size={22} />
            <p>
              Um bom rótulo.
              <br />
              <em>Uma nova história.</em>
            </p>
          </div>
          <Button
            variant="ghost"
            className="nav-item"
            onClick={() => {
              setUrl(base);
              setConfig(true);
            }}
          >
            <Plug size={17} />
            Conexão da API
            <ArrowUpRight size={14} />
          </Button>
          <div className="sidebar-person">
            <span className="avatar">{sessao?.usuario.nome.slice(0, 2).toUpperCase() || "RA"}</span>
            <div>
              <strong>{sessao?.usuario.nome || "Visitante"}</strong>
              <small>{sessao ? "Degustador" : "Explorando a adega"}</small>
            </div>
            <Button
              size="icon"
              variant="ghost"
              title={sessao ? "Sair" : "Entrar"}
              aria-label={sessao ? "Sair" : "Entrar"}
              onClick={() => {
                if (sessao) logout();
                void navigate({ to: "/adega/entrar" });
              }}
            >
              <LogOut size={17} />
            </Button>
          </div>
        </div>
      </aside>
      <div className="adega-main">
        <header className="adega-topbar">
          <div className="topbar-crumb">
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu"
              aria-label="Abrir navegação"
              onClick={() => setMenu(!menu)}
            >
              <Menu />
            </Button>
            <span>Adega</span>
            <span className="slash">/</span>
            <strong>{page}</strong>
          </div>
          <div className="topbar-right">
            <span className={`connection-dot ${demo || error || loading ? "" : "connected"}`} />
            <span>
              {demo
                ? "Prévia ilustrativa"
                : loading
                  ? "Conectando…"
                  : error
                    ? "API indisponível"
                    : "API conectada"}
            </span>
            <span className="topbar-divider" />
            <Button variant="ghost" className="profile-short" asChild>
              <Link to="/adega/perfil">
                <span className="avatar small">
                  {sessao?.usuario.nome.slice(0, 2).toUpperCase() || "RA"}
                </span>
                <span>{sessao?.usuario.nome.split(" ")[0] || "Visitante"}</span>
                <ChevronDown size={14} />
              </Link>
            </Button>
          </div>
        </header>
        <main className="adega-content">{children}</main>
        <footer className="adega-footer">
          <span>
            Adega <span>·</span> Bons momentos merecem bons rótulos.
          </span>
          <span>
            {demo ? "Dados ilustrativos · API não conectada" : "Sua coleção, sempre à mão"}
          </span>
        </footer>
      </div>
      {config && (
        <div className="adega-modal-backdrop" onClick={() => setConfig(false)}>
          <section
            className="adega-modal small-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Conexão da API"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <h2>Conectar à Adega API</h2>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Fechar"
                onClick={() => setConfig(false)}
              >
                <X />
              </Button>
            </div>
            <p className="muted">Endereço público da sua API Express.</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                try {
                  connect(url);
                  setConfig(false);
                  toast.success("Endereço de conexão salvo.");
                } catch (err) {
                  toast.error(err instanceof Error ? err.message : "Endereço inválido.");
                }
              }}
            >
              <label>
                Endereço da API
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://sua-api.example.com"
                  required
                />
              </label>
              <div className="form-actions">
                {base && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      disconnect();
                      setConfig(false);
                    }}
                  >
                    Desconectar
                  </Button>
                )}
                <Button type="submit">
                  <Plug size={15} />
                  Conectar
                </Button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
export function AdegaShell({ children }: { children: ReactNode }) {
  return (
    <AdegaProvider>
      <Shell>{children}</Shell>
    </AdegaProvider>
  );
}

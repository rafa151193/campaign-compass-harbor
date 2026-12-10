import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { createAdegaApi, ApiError, normalizeBaseUrl } from "@/lib/adega/api";
import { demoBebidas } from "@/lib/adega/demo";
import type { Bebida, Degustador, Sessao } from "@/lib/adega/types";
import { toast } from "sonner";
function useAdegaState() {
  const [base, setBase] = useState("");
  const [ready, setReady] = useState(false);
  const [sessao, setSessao] = useState<Sessao | null>(null);
  const [bebidas, setBebidas] = useState<Bebida[]>(demoBebidas);
  const [perfil, setPerfil] = useState<Degustador | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const api = useMemo(() => createAdegaApi(base, sessao?.token), [base, sessao]);
  useEffect(() => {
    setBase(localStorage.getItem("adega_api_url") || import.meta.env["VITE_API_URL"] || "");
    try {
      const token = localStorage.getItem("adega_token");
      const usuario = localStorage.getItem("adega_usuario");
      if (token && usuario) setSessao({ token, usuario: JSON.parse(usuario) });
    } catch {
      localStorage.removeItem("adega_usuario");
    }
    setReady(true);
  }, []);
  useEffect(() => {
    const expire = () => {
      logout();
      toast.error("Sessão expirada. Entre novamente.");
    };
    window.addEventListener("adega:expired", expire);
    return () => window.removeEventListener("adega:expired", expire);
  }, []);
  async function refresh() {
    if (!base) return;
    setLoading(true);
    setError("");
    try {
      setBebidas(await api.bebidas());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível carregar as bebidas.");
      setBebidas([]);
    } finally {
      setLoading(false);
    }
  }
  async function refreshPerfil() {
    if (!sessao || !base) {
      setPerfil(null);
      return;
    }
    try {
      setPerfil(await api.perfil());
    } catch (err) {
      setPerfil(null);
      if (!(err instanceof ApiError && err.status === 404))
        toast.error(err instanceof Error ? err.message : "Erro ao carregar perfil.");
    }
  }
  useEffect(() => {
    if (ready) {
      if (base) void refresh();
      else setBebidas(demoBebidas);
    }
  }, [base, ready, api]);
  useEffect(() => {
    if (ready) void refreshPerfil();
  }, [api, ready]);
  function connect(url: string) {
    const normalized = normalizeBaseUrl(url);
    localStorage.setItem("adega_api_url", normalized);
    logout();
    setBase(normalized);
  }
  function disconnect() {
    localStorage.removeItem("adega_api_url");
    logout();
    setBase("");
    setError("");
  }
  function login(value: Sessao) {
    localStorage.setItem("adega_token", value.token);
    localStorage.setItem("adega_usuario", JSON.stringify(value.usuario));
    setSessao(value);
  }
  function logout() {
    localStorage.removeItem("adega_token");
    localStorage.removeItem("adega_usuario");
    setSessao(null);
    setPerfil(null);
  }
  return {
    base,
    ready,
    sessao,
    bebidas,
    perfil,
    loading,
    error,
    api,
    refresh,
    refreshPerfil,
    connect,
    disconnect,
    login,
    logout,
    demo: !base,
    isAdmin: sessao?.usuario.tipo === "admin",
  };
}
type AdegaState = ReturnType<typeof useAdegaState>;
const Context = createContext<AdegaState | null>(null);
export function AdegaProvider({ children }: { children: ReactNode }) {
  const value = useAdegaState();
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useAdega() {
  const context = useContext(Context);
  if (!context) throw new Error("AdegaProvider ausente.");
  return context;
}

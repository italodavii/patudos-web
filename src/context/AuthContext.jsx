import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { Navigate } from "react-router-dom";
import * as authService from "../services/authService";
import * as favoritoService from "../services/favoritoService";
import AuthModal from "../components/Auth/AuthModal";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true enquanto valida o token na carga
  const [authModal, setAuthModal] = useState({ open: false, tab: "login" });
  const [favoritoIds, setFavoritoIds] = useState(() => new Set()); // ids dos pets favoritados

  // Carrega os ids favoritados para acender os corações. Silencioso em caso de erro.
  const carregarFavoritos = useCallback(async () => {
    try {
      const pets = await favoritoService.getFavoritos();
      setFavoritoIds(new Set(pets.map((p) => p.id)));
    } catch {
      setFavoritoIds(new Set());
    }
  }, []);

  // Validação na carga: se há token, busca /me. Em 401, limpa tudo (sem retry → sem loop).
  useEffect(() => {
    const token = authService.getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    authService
      .me()
      .then((u) => {
        setUser(u);
        carregarFavoritos();
      })
      .catch((err) => {
        if (err.status === 401) {
          authService.clearToken();
          setUser(null);
        }
      })
      .finally(() => setLoading(false));
  }, [carregarFavoritos]);

  const login = useCallback(async (credenciais) => {
    const { token, usuario } = await authService.login(credenciais);
    authService.setToken(token);
    setUser(usuario);
    setAuthModal({ open: false, tab: "login" });
    carregarFavoritos();
    return usuario;
  }, [carregarFavoritos]);

  const loginComGoogle = useCallback(async (idToken) => {
    const { token, usuario } = await authService.loginGoogle(idToken);
    authService.setToken(token);
    setUser(usuario);
    setAuthModal({ open: false, tab: "login" });
    carregarFavoritos();
    return usuario;
  }, [carregarFavoritos]);

  const register = useCallback(async (dados) => {
    const { token, usuario } = await authService.register(dados);
    authService.setToken(token);
    setUser(usuario);
    setAuthModal({ open: false, tab: "login" });
    setFavoritoIds(new Set()); // conta nova não tem favoritos
    return usuario;
  }, []);

  const logout = useCallback(() => {
    authService.clearToken();
    setUser(null);
    setFavoritoIds(new Set());
  }, []);

  const isFavorito = useCallback((petId) => favoritoIds.has(petId), [favoritoIds]);

  // Toggle do favorito no backend + atualização otimista do estado local.
  const toggleFavorito = useCallback(async (petId) => {
    const { favorito } = await favoritoService.toggleFavorito(petId);
    setFavoritoIds((prev) => {
      const next = new Set(prev);
      if (favorito) next.add(petId);
      else next.delete(petId);
      return next;
    });
    return favorito;
  }, []);

  const updateProfile = useCallback(async (data) => {
    const atualizado = await authService.updateMe(data);
    setUser(atualizado);
    return atualizado;
  }, []);

  // ===== Verificação de e-mail =====
  const verificarEmail = useCallback(async (codigo) => {
    const atualizado = await authService.verificarEmail(codigo);
    setUser(atualizado);
    return atualizado;
  }, []);

  const reenviarCodigo = useCallback(() => authService.reenviarCodigo(), []);

  // Troca DIRETA (conta não verificada): o backend reemite o token (e-mail é o subject do JWT).
  const trocarEmail = useCallback(async (novoEmail) => {
    const { token, usuario } = await authService.trocarEmail(novoEmail);
    authService.setToken(token);
    setUser(usuario);
    return usuario;
  }, []);

  // ===== Troca PROTEGIDA (conta verificada) =====
  const solicitarTrocaEmail = useCallback(async (payload) => {
    const usuario = await authService.solicitarTrocaEmail(payload);
    setUser(usuario);
    return usuario;
  }, []);

  const confirmarTrocaEmail = useCallback(async (codigo) => {
    const { token, usuario } = await authService.confirmarTrocaEmail(codigo);
    authService.setToken(token); // e-mail mudou → novo token
    setUser(usuario);
    return usuario;
  }, []);

  const reenviarTrocaEmail = useCallback(() => authService.reenviarTrocaEmail(), []);

  const cancelarTrocaEmail = useCallback(async () => {
    const usuario = await authService.cancelarTrocaEmail();
    setUser(usuario);
    return usuario;
  }, []);

  const openAuthModal = useCallback((tab = "login") => setAuthModal({ open: true, tab }), []);
  const closeAuthModal = useCallback(() => setAuthModal((s) => ({ ...s, open: false })), []);

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === "ADMIN",
    emailVerificado: !!user?.emailVerificado,
    login,
    loginComGoogle,
    register,
    logout,
    updateProfile,
    verificarEmail,
    reenviarCodigo,
    trocarEmail,
    solicitarTrocaEmail,
    confirmarTrocaEmail,
    reenviarTrocaEmail,
    cancelarTrocaEmail,
    openAuthModal,
    closeAuthModal,
    favoritoIds,
    isFavorito,
    toggleFavorito,
    carregarFavoritos,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
      <AuthModal
        show={authModal.open}
        initialTab={authModal.tab}
        onClose={closeAuthModal}
        onLogin={login}
        onRegister={register}
        onGoogle={loginComGoogle}
      />
    </AuthContext.Provider>
  );
};

// ===== Guards de rota =====

// Exige estar logado. Deslogado → home + abre o modal de login.
export const RequireAuth = ({ children }) => {
  const { isAuthenticated, loading, openAuthModal } = useAuth();
  useEffect(() => {
    if (!loading && !isAuthenticated) openAuthModal("login");
  }, [loading, isAuthenticated, openAuthModal]);

  if (loading) return null;
  return isAuthenticated ? children : <Navigate to="/home" replace />;
};

// Exige ADMIN. Qualquer outro caso → home (e abre login se deslogado).
export const RequireAdmin = ({ children }) => {
  const { isAdmin, isAuthenticated, loading, openAuthModal } = useAuth();
  useEffect(() => {
    if (!loading && !isAuthenticated) openAuthModal("login");
  }, [loading, isAuthenticated, openAuthModal]);

  if (loading) return null;
  return isAdmin ? children : <Navigate to="/home" replace />;
};

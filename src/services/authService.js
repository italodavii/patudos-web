const API = import.meta.env.VITE_API_BASE_URL;
const TOKEN_KEY = "patudos-token";

// ===== Token (localStorage) =====
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// Header de Authorization para chamadas protegidas (mutações admin, perfil, etc.)
export const authHeader = () => {
  const t = getToken();
  return t ? { Authorization: `Bearer ${t}` } : {};
};

const parseError = async (res, fallback) => {
  try {
    const body = await res.json();
    // Só usamos `message` (texto intencional do backend). `body.error` é o nome do status
    // em inglês ("Conflict"/"Bad Request") do erro padrão do Spring — pior que o fallback PT.
    return body.message || fallback;
  } catch {
    return fallback;
  }
};

// ===== Endpoints =====
export const register = async ({ nomeCompleto, email, telefone, senha }) => {
  const res = await fetch(`${API}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nomeCompleto, email, telefone, senha }),
  });
  if (!res.ok) throw new Error(await parseError(res, "Não foi possível criar a conta."));
  return res.json(); // { token, usuario }
};

export const login = async ({ email, senha }) => {
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, senha }),
  });
  if (!res.ok) {
    // 409 = conta que usa login Google (sem senha).
    const fallback = res.status === 409
      ? 'Esta conta usa login com o Google. Entre pelo botão "Entrar com Google".'
      : "E-mail ou senha inválidos.";
    throw new Error(await parseError(res, fallback));
  }
  return res.json(); // { token, usuario }
};

// Login social: envia o ID token do Google e recebe o nosso JWT.
export const loginGoogle = async (idToken) => {
  const res = await fetch(`${API}/auth/google`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
  });
  if (!res.ok) throw new Error(await parseError(res, "Não foi possível entrar com o Google."));
  return res.json(); // { token, usuario }
};

// Valida o token na carga. Lança um erro com status 401 para o AuthContext limpar a sessão.
export const me = async () => {
  const res = await fetch(`${API}/auth/me`, { headers: { ...authHeader() } });
  if (!res.ok) {
    const err = new Error("Sessão inválida.");
    err.status = res.status;
    throw err;
  }
  return res.json(); // usuario
};

export const updateMe = async (data) => {
  const res = await fetch(`${API}/auth/me`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await parseError(res, "Não foi possível salvar as alterações."));
  return res.json(); // usuario atualizado
};

// ===== Recuperação de senha =====

// Pede o código de redefinição (sempre "sucesso" — o backend não revela se o e-mail existe).
export const forgotPassword = async (email) => {
  const res = await fetch(`${API}/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  if (!res.ok) throw new Error(await parseError(res, "Não foi possível enviar o código."));
};

// Redefine a senha com o código recebido.
export const resetPassword = async ({ email, codigo, novaSenha }) => {
  const res = await fetch(`${API}/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, codigo, novaSenha }),
  });
  if (!res.ok) throw new Error(await parseError(res, "Código inválido ou expirado."));
};

// ===== Verificação de e-mail =====

// Confirma o e-mail com o código de 6 dígitos. Retorna o usuário atualizado.
export const verificarEmail = async (codigo) => {
  const res = await fetch(`${API}/auth/verificar-email`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify({ codigo }),
  });
  if (!res.ok) throw new Error(await parseError(res, "Código inválido ou expirado."));
  return res.json(); // usuario
};

// Reenvia o código de verificação. 429 = cooldown.
export const reenviarCodigo = async () => {
  const res = await fetch(`${API}/auth/reenviar-codigo`, {
    method: "POST",
    headers: { ...authHeader() },
  });
  if (!res.ok) {
    const fallback = res.status === 429
      ? "Aguarde alguns instantes antes de pedir um novo código."
      : "Não foi possível reenviar o código.";
    throw new Error(await parseError(res, fallback));
  }
};

// ===== Troca PROTEGIDA de e-mail (conta verificada) =====

// Passo 1: confirma identidade (senha OU googleIdToken) + novo e-mail. Retorna usuario (emailPendente setado).
export const solicitarTrocaEmail = async ({ senhaAtual, googleIdToken, novoEmail }) => {
  const res = await fetch(`${API}/auth/email/solicitar`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify({ senhaAtual, googleIdToken, novoEmail }),
  });
  if (!res.ok) throw new Error(await parseError(res, "Não foi possível solicitar a troca de e-mail."));
  return res.json();
};

// Passo 2: confirma com o código enviado ao novo e-mail. Retorna { token, usuario } — novo token!
export const confirmarTrocaEmail = async (codigo) => {
  const res = await fetch(`${API}/auth/email/confirmar`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify({ codigo }),
  });
  if (!res.ok) throw new Error(await parseError(res, "Código inválido ou expirado."));
  return res.json();
};

export const reenviarTrocaEmail = async () => {
  const res = await fetch(`${API}/auth/email/reenviar`, { method: "POST", headers: { ...authHeader() } });
  if (!res.ok) {
    const fb = res.status === 429 ? "Aguarde alguns instantes antes de pedir um novo código." : "Não foi possível reenviar.";
    throw new Error(await parseError(res, fb));
  }
};

export const cancelarTrocaEmail = async () => {
  const res = await fetch(`${API}/auth/email/cancelar`, { method: "POST", headers: { ...authHeader() } });
  if (!res.ok) throw new Error(await parseError(res, "Não foi possível cancelar."));
  return res.json();
};

// Troca DIRETA do e-mail (só para conta ainda NÃO verificada). Retorna { token, usuario } — novo token!
export const trocarEmail = async (novoEmail) => {
  const res = await fetch(`${API}/auth/email`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify({ novoEmail }),
  });
  if (!res.ok) {
    const fallback = res.status === 409
      ? "Já existe uma conta com este e-mail."
      : "Não foi possível trocar o e-mail.";
    throw new Error(await parseError(res, fallback));
  }
  return res.json(); // { token, usuario }
};

import { authHeader } from "./authService";

const API_URL = `${import.meta.env.VITE_API_BASE_URL}/intencoes`;

const lerErro = async (res, fallback) => {
  try {
    const body = await res.json();
    // `body.error` é o nome do status em inglês do Spring — ignorado em favor do fallback PT.
    return body.message || fallback;
  } catch {
    return fallback;
  }
};

// USER logado envia a intenção (termo + entrevista + endereço).
export const criarIntencao = async (payload) => {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    // 409: pet já adotado OU já existe uma intenção em andamento deste usuário para o pet.
    const fallback =
      res.status === 409
        ? "Você já tem uma intenção em andamento para este pet, ou ele não está mais disponível."
        : "Não foi possível enviar a intenção.";
    throw new Error(await lerErro(res, fallback));
  }
  return res.json();
};

// ADMIN: todas as fichas.
export const getIntencoes = async () => {
  const res = await fetch(API_URL, { headers: { ...authHeader() } });
  if (!res.ok) throw new Error("Erro ao buscar intenções");
  return res.json();
};

// USER: minhas próprias intenções (perfil, somente leitura).
export const getMinhasIntencoes = async () => {
  const res = await fetch(`${API_URL}/minhas`, { headers: { ...authHeader() } });
  if (!res.ok) throw new Error("Erro ao buscar minhas intenções");
  return res.json();
};

// ADMIN: contagem de pendentes (badge da sidebar).
export const getPendentesCount = async () => {
  const res = await fetch(`${API_URL}/pendentes/count`, { headers: { ...authHeader() } });
  if (!res.ok) throw new Error("Erro ao contar pendentes");
  const data = await res.json();
  return data.count ?? 0;
};

export const aprovarIntencao = async (id) => {
  const res = await fetch(`${API_URL}/${id}/aprovar`, { method: "PATCH", headers: { ...authHeader() } });
  if (!res.ok) throw new Error("Erro ao aprovar intenção");
  return res.json();
};

export const recusarIntencao = async (id) => {
  const res = await fetch(`${API_URL}/${id}/recusar`, { method: "PATCH", headers: { ...authHeader() } });
  if (!res.ok) throw new Error("Erro ao recusar intenção");
  return res.json();
};

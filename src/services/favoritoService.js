import { authHeader } from "./authService";

const API_URL = `${import.meta.env.VITE_API_BASE_URL}/favoritos`;

// Pets favoritados do usuário logado (objetos Pet completos).
export const getFavoritos = async () => {
  const res = await fetch(API_URL, { headers: { ...authHeader() } });
  if (!res.ok) throw new Error("Erro ao buscar favoritos");
  return res.json(); // Pet[]
};

// Toggle: adiciona/remove o pet dos favoritos. Retorna { petId, favorito }.
export const toggleFavorito = async (petId) => {
  const res = await fetch(`${API_URL}/${petId}`, {
    method: "POST",
    headers: { ...authHeader() },
  });
  if (!res.ok) throw new Error("Erro ao favoritar");
  return res.json(); // { petId, favorito }
};

import { authHeader } from "./authService";

const API_URL = `${import.meta.env.VITE_API_BASE_URL}/eventos`;

const readErrorBody = async (response) => {
  try {
    const text = await response.text();
    return text || `HTTP ${response.status}`;
  } catch {
    return `HTTP ${response.status}`;
  }
};

// Home — lista simples dos próximos eventos, já ordenada e filtrada.
export const getFeaturedEvents = async (limit = 3) => {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    return (data || [])
      .map((event) => ({
        id: event.id,
        url_foto: event.urlFoto ?? "",
        title: event.titulo ?? "Evento",
        date: event.data ?? "",
        horario: event.horaISO ?? "",
        descricao: event.descricao ?? "",
        endereco: event.endereco ?? "",
      }))
      .slice(0, limit);
  } catch (error) {
    console.error("Erro no eventService.getFeaturedEvents:", error);
    return [];
  }
};

// Listagem paginada (catálogo / dashboard admin).
// Retorna Page<Evento> (content, totalPages, number, ...).
export const getEventsPaginados = async ({ page = 0, size = 12 } = {}) => {
  const url = `${API_URL}?paged=true&page=${page}&size=${size}&sort=data,asc`;
  const response = await fetch(url);
  if (!response.ok) {
    const detail = await readErrorBody(response);
    throw new Error(`Erro ao buscar eventos (${response.status}): ${detail}`);
  }
  return response.json();
};

// Cadastrar novo evento — JSON, urlFoto vinda do Cloudinary.
export const saveEvent = async (eventoData) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify(eventoData),
  });
  if (!response.ok) {
    const detail = await readErrorBody(response);
    throw new Error(`Erro ao salvar evento (${response.status}): ${detail}`);
  }
  return response.json();
};

// Editar evento — preserva ativo (back-end ignora esse campo no PUT).
export const updateEvent = async (id, eventoData) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify(eventoData),
  });
  if (!response.ok) {
    const detail = await readErrorBody(response);
    throw new Error(`Erro ao atualizar evento (${response.status}): ${detail}`);
  }
  return response.json();
};

// Soft delete — o back-end faz UPDATE ativo=false via @SQLDelete.
export const deleteEvent = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, { method: "DELETE", headers: { ...authHeader() } });
  if (!response.ok) {
    const detail = await readErrorBody(response);
    throw new Error(`Erro ao excluir evento (${response.status}): ${detail}`);
  }
};

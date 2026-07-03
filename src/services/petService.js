import { authHeader } from "./authService";

const API_URL = `${import.meta.env.VITE_API_BASE_URL}/pets`;

// Monta querystring ignorando valores vazios / "todos"
const buildQuery = (params) => {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '' || v === 'todos') return;
    qs.append(k, v);
  });
  return qs.toString();
};

// Busca paginada padrão: status=disponivel (catálogo + dashboard admin)
export const getPets = async ({
  page = 0,
  size = 12,
  especie = 'todos',
  genero = 'todos',
  idade = 'todos',
  status = 'disponivel',
  paginado = true,
} = {}) => {
  const pageSize = paginado ? size : 9999;
  const query = buildQuery({ page, size: pageSize, especie, genero, idade, status });
  const url = `${API_URL}?${query}`;

  const response = await fetch(url);
  if (!response.ok) throw new Error('Erro ao buscar pets');

  const data = await response.json();
  // paginado => Page<Pet> completo (totalPages, content, number...); senão array simples
  return paginado ? data : (data.content || []);
};

// Atalho para uso direto com paginação
export const getPetsPaginados = async (page = 0, size = 12, filtros = {}) => {
  return getPets({ page, size, paginado: true, ...filtros });
};

// Pet individual (público) — usado pela tela de intenção de adoção (link direto/refresh).
export const getPetById = async (id) => {
  const response = await fetch(`${API_URL}/${id}`);
  if (!response.ok) throw new Error('Pet não encontrado');
  return response.json();
};

// Soft delete (ativo=false, status='excluido') — back-end faz via @SQLDelete
export const deletePet = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
  });
  if (!response.ok) throw new Error('Erro ao excluir pet');
};

// Lê o corpo de erro do backend (texto ou JSON) para diagnóstico.
const readErrorBody = async (response) => {
  try {
    const text = await response.text();
    return text || `HTTP ${response.status}`;
  } catch {
    return `HTTP ${response.status}`;
  }
};

// Cadastrar novo pet — JSON com urlFoto já hospedada no Cloudinary
export const savePet = async (petData) => {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    body: JSON.stringify(petData),
  });
  if (!response.ok) {
    const detail = await readErrorBody(response);
    throw new Error(`Erro ao salvar pet (${response.status}): ${detail}`);
  }
  return response.json();
};

// Atualiza dados editáveis do pet (nome, especie, idade, genero, descricao, urlFoto).
// Back-end preserva ativo/status — não enviar esses campos.
export const updatePet = async (id, data) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const detail = await readErrorBody(response);
    throw new Error(`Erro ao atualizar pet (${response.status}): ${detail}`);
  }
  return response.json();
};

// PATCH apenas no status -> "adotado" (ativo permanece true)
export const adotarPet = async (id) => {
  const response = await fetch(`${API_URL}/${id}/adotado`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
  });
  if (!response.ok) throw new Error('Erro ao marcar pet como adotado');
  // Endpoint retorna 204 No Content — não tentar parsear JSON
  return true;
};

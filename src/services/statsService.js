import { authHeader } from "./authService";

const API_URL_PUBLICO = `${import.meta.env.VITE_API_BASE_URL}/estatisticas/publico`;
const API_URL_ADMIN = `${import.meta.env.VITE_API_BASE_URL}/estatisticas/dashboard`;

// Requisição para o Dashboard Data Público da API Spring
export const getDashboardDataPublic = async () => {
    try {
        const response = await fetch(API_URL_PUBLICO);

        if (!response.ok) {
            throw new Error(`Erro na requisição: ${response.status}`);
        }

        const data = await response.json();
        return data || [];
    } catch (error) {
        console.error("Erro ao buscar dados do Dashboard Data Público da API Spring:", error);
        return [];
    }
};


// Requisição para o AdminDashboard da API Spring (ADMIN-only — envia o token)
export const getDashboardDataAdmin = async () => {
    try {
        const response = await fetch(API_URL_ADMIN, { headers: { ...authHeader() } });

        if (!response.ok) {
            throw new Error(`Erro na requisição: ${response.status}`);
        }

        const data = await response.json();
        return data || [];
    } catch (error) {
        console.error("Erro ao buscar dados do AdminDashboard da API Spring:", error);
        return [];
    }
};



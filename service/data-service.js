
const API_URL = "http://localhost:8080/api"; 

export class DataService {

    /**
     * Busca todos os itens (Ex: 'animais', 'eventos', 'usuarios'...)
     * @param {string} recurso - Nome do recurso (ex: 'pets', 'eventos')
     * @param {Object} opcoes - Objeto de configuração para filtros
     */
    static async listar(colecao, pagina = 0, tamanho = 10, filtros = {}) {
        const params = new URLSearchParams({
            page: pagina,
            size: tamanho
        });

        Object.entries(filtros).forEach(([key, value]) => {
            if (value !== null && value !== undefined && value !== "") {
            params.append(key, value);
            }
        });

        const response = await fetch(`${API_URL}/${colecao}?${params.toString()}`);
        const data = await response.json();

        console.log("Resposta bruta da API:", data); 

        return {
            // O Spring coloca os dados dentro de 'content'
            documentos: data.content || [], 
            totalPaginas: data.totalPages || 0
        };
    }

    /**
     * Busca um pet para adoção por ID
     */
    static async adotarPet(id) {
        try {
            const url = `${API_URL}/pets/${id}/adotado`;
            
            const response = await fetch(url, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) throw new Error("Não foi possível processar a adoção.");

            return true; 
        } catch (error) {
            console.error("Erro ao adotar pet via API:", error);
            throw error;
        }
    }

    /**
     * Cria um novo registro (POST)
     */
    static async criar(recurso, dados) {
        try {
            const response = await fetch(`${API_URL}/${recurso}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },// Se futuramente colocar autenticação, o token entra aqui
                body: JSON.stringify(dados)
            });

            if (!response.ok) {
            const erroCorpo = await response.json(); // Tenta pegar a mensagem de erro do Spring
            throw new Error(erroCorpo.message || 'Erro ao salvar no banco');
        }

        return await response.json(); 
        } catch (error) {
            console.error(`[DataService] Erro ao criar em ${recurso}:`, error);
            throw error;
        }
    }

    /*
     * Atualiza um registro existente (PUT)
     *
    static async atualizar(colecao, id, dados) {
        try {
            const response = await fetch(`${API_URL}/${colecao}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dados)
            });

            if (!response.ok) throw new Error('Erro ao atualizar');

            return await response.json();
        } catch (error) {
            console.error(`Erro ao atualizar ${colecao}/${id}:`, error);
            throw error;
        }
    }
    */

    
    /**
     * Deleta um registro (DELETE)
     */
    static async remover(recurso, id) {
        try {
            const response = await fetch(`${API_URL}/${recurso}/${id}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error(`Erro ao deletar ${recurso}: ${response.status}`);
            }

            if (response.status === 204 || response.ok) {
                return true; 
            }

        } catch (error) {
            console.error(`[DataService] Erro ao deletar ${recurso}/${id}:`, error);
            throw error;
        }
    }

    /**
     * Busca com paginação
     */
    static async buscarComPaginacao(recurso, opcoes = {}) {
        try {
            const params = new URLSearchParams();

            // 1. Paginação (Spring usa 'page' e 'size')
            // Spring começa na página 0
            if (opcoes.pagina !== undefined) params.append('page', opcoes.pagina);
            if (opcoes.tamanho) params.append('size', opcoes.tamanho);

            // 2. Filtros Dinâmicos
            if (opcoes.filtros && opcoes.filtros.length > 0) {
                opcoes.filtros.forEach(filtro => {
                    if (filtro.campo && filtro.valor !== undefined && filtro.valor !== "") {
                        params.append(filtro.campo, filtro.valor);
                    }
                });
            }

            // 3. Ordenação (Formato: campo,direcao)
            if (opcoes.ordenacao && opcoes.ordenacao.campo) {
                const direcao = opcoes.ordenacao.direcao || 'asc';
                params.append('sort', `${opcoes.ordenacao.campo},${direcao}`);
            }

            const url = `${API_URL}/${recurso}?${params.toString()}`;

            const response = await fetch(url);
            if (!response.ok) throw new Error(`Erro na API: ${response.status}`);

            const dados = await response.json();

            // Mapeamento do objeto Page do Spring para o Front
            return {
                documentos: dados.content || [], // A lista real de Pets ou Eventos
                totalElementos: dados.totalElements || 0,
                totalPaginas: dados.totalPages || 0,
                paginaAtual: dados.number || 0,
                temMais: !dados.last 
            };
        } catch (error) {
            console.error(`Erro na paginação de ${recurso}:`, error);
            throw error;
        }
    }

    /**
     * Busca Dinâmica Multi-Filtros
     */
    static async filtrarPets(filtros, pagina = 0, tamanho = 9) {
        try {
            const params = new URLSearchParams();
            
            params.append('page', pagina);
            params.append('size', tamanho);

            if (filtros.especie && filtros.especie !== 'Todas') params.append('especie', filtros.especie);
            if (filtros.genero && filtros.genero !== 'Todas') params.append('genero', filtros.genero);
            if (filtros.idade && filtros.idade !== 'Todas') params.append('idade', filtros.idade);

            if (filtros.ordem === 'Antigos') {
                params.append('sort', 'id,asc'); // Ou criadoEm,asc
            } else {
                params.append('sort', 'id,desc'); // Novos (padrão)
            }

            const response = await fetch(`${API_URL}/pets?${params.toString()}`);
            if (!response.ok) throw new Error('Erro ao filtrar pets');

            return await response.json(); // Retorna o objeto Page do Spring
        } catch (error) {
            console.error("Erro na filtragem:", error);
            throw error;
        }
    }

    // Método Genérico para Objetos Únicos (Não-Paginados)
    static async obterSimples(endpoint) {
        try {
            const response = await fetch(`${API_URL}/${endpoint}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) throw new Error(`Erro na requisição: ${response.status}`);

            return await response.json();
        } catch (error) {
            console.error(`Erro no DataService ao buscar ${endpoint}:`, error);
            throw error;
        }
    }

    /**
     * Estatisticas Admin (Usando o método genérico acima)
     */
    static async obterEstatisticasAdmin() {
        return await this.obterSimples("estatisticas/dashboard");
    }
}

        
    

    

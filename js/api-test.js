// Teste básico da conexão com a API Spring Boot
async function testarAPI() {
    try {
        console.log("Testando conexão com API Spring Boot...");

        // Teste básico de conectividade
        const response = await fetch('http://localhost:8080/api/pets');

        if (response.ok) {
            console.log("✅ API conectada com sucesso!");
            const data = await response.json();
            console.log(`Encontrados ${data.length || 'N/A'} pets`);
        } else {
            console.log(`❌ Erro na API: ${response.status} ${response.statusText}`);
        }
    } catch (error) {
        console.log("❌ Erro de conexão:", error.message);
        console.log("💡 Verifique se o Spring Boot está rodando na porta 8080");
    }
}

// Executar teste quando o módulo for carregado
testarAPI();
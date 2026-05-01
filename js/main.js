import { DataService } from '../service/data-service.js';
import { criarCardPetHTML, criarCardMuralHTML, criarConteudoEventoHTML, configurarModal, configurarLightbox, reveal } from './utils.js';

async function carregarEvento() {
    const gridMural = document.getElementById('grid-mural');
    const sliderContainer = document.querySelector('.mural-slider-container');
    const sliderLeft = document.getElementById('slider-left');
    const sliderRight = document.getElementById('slider-right');
    if (!gridMural) return;

    // Injeta o loader 
    gridMural.style.display = 'flex';
    gridMural.style.justifyContent = 'center';
    gridMural.style.alignItems = 'center';
    gridMural.style.width = '100%'; 
    gridMural.style.minHeight = '300px';

    gridMural.innerHTML = `
        <div class="loader-container" style="grid-column: 1/-1; text-align: center; padding: 30px;">
            <i class="fas fa-paw fa-spin" style="font-size: 1.5rem; color: #d4a017;"></i>
            <p style="margin-top: 10px; color: #555;">Buscando eventos...</p>
        </div>
    `;

    // Variáveis do Slider
    let currentIndex = 0;
    let totalEvents = 0;
    let eventsPerView = getEventsPerView();
    let cardWidth = getCardWidth();

    function getEventsPerView() {
        if (window.innerWidth <= 768) return 1;
        if (window.innerWidth <= 1024) return 2;
        return 3;
    }

    function getCardWidth() {
        if (window.innerWidth <= 480) return 260 + 15;
        if (window.innerWidth <= 768) return 280 + 20;
        if (window.innerWidth <= 1024) return 280 + 30;
        return 320 + 40;
    }

    function updateSliderPosition() {
        const translateX = -currentIndex * cardWidth;
        gridMural.style.transform = `translateX(${translateX}px)`;
    }

    function updateButtonsVisibility() {
        if (totalEvents <= eventsPerView) {
            sliderLeft.style.display = 'none';
            sliderRight.style.display = 'none';
            sliderContainer.classList.remove('show-shadow-left', 'show-shadow-right');
        } else {
            sliderLeft.style.display = currentIndex > 0 ? 'flex' : 'none';
            sliderRight.style.display = currentIndex < totalEvents - eventsPerView ? 'flex' : 'none';
            sliderContainer.classList.toggle('show-shadow-left', currentIndex > 0);
            sliderContainer.classList.toggle('show-shadow-right', currentIndex < totalEvents - eventsPerView);
        }
    }

    try {
        const resposta = await DataService.listar("eventos");
        const eventos = resposta.documentos || [];

        // Captura a seção inteira pelo ID que você definiu no HTML
        const secaoEventos = document.getElementById('eventos');

        if (eventos.length === 0) {
            if (secaoEventos) {
                secaoEventos.style.display = 'none'; // Some com tudo: título, container e botões
            }
            return; 
        }

        // Se houver eventos, garante que ela apareça e limpa o loader
        if (secaoEventos) secaoEventos.style.display = 'block';
        
        gridMural.innerHTML = "";
        gridMural.style.display = 'flex'; 
        totalEvents = eventos.length;

        eventos.forEach((evento) => {
            const cardHTML = criarCardMuralHTML(evento.id, evento);
            gridMural.insertAdjacentHTML('beforeend', cardHTML);
        });

        updateButtonsVisibility();
        setTimeout(reveal, 200);

    } catch (error) {
        console.error("Erro ao carregar eventos:", error);
        gridMural.classList.add('container-loader-centralizado');
        gridMural.innerHTML = `
        <div class="loader-container" style="grid-column: 1/-1; text-align: center; padding: 30px;">
            <i class="fas fa-paw fa-spin" style="font-size: 1.5rem; color: #d4a017;"></i>
            <p style="margin-top: 10px; color: #555;">Erro ao carregar eventos. Tente novamente.</p>
        </div>
    `;
    }
}

// 1. ADICIONADO "async" AQUI
async function carregarPetsPorEspecie(especieBusca, containerId) {
    const grid = document.getElementById(containerId);
    if (!grid) return;

    // 2. CORRIGIDO: de gridMural para grid
    grid.innerHTML = `
        <div class="loader-container" style="grid-column: 1/-1; text-align: center; padding: 30px;">
            <i class="fas fa-paw fa-spin" style="font-size: 1.5rem; color: #d4a017;"></i>
            <p style="margin-top: 10px; color: #555;">Buscando ${especieBusca}s...</p>
        </div>
    `;

    try {
        const { documentos } = await DataService.listar("pets", 0, 3, { 
            especie: especieBusca, 
            status: "disponivel" 
        });

        grid.innerHTML = "";

        if (!documentos || documentos.length === 0) {
            grid.innerHTML = `<p class="empty-msg">Nenhum ${especieBusca} disponível no momento.</p>`;
            return;
        }

        grid.style.display = 'grid';
        documentos.forEach(pet => {
            grid.insertAdjacentHTML('beforeend', criarCardPetHTML(pet, pet.id));
        });

        if (typeof reveal === 'function') reveal();

    } catch (error) {
        console.error("Erro no carregamento:", error);
        grid.innerHTML = `
        <div class="loader-container" style="grid-column: 1/-1; text-align: center; padding: 30px;">
            <i class="fas fa-paw fa-spin" style="font-size: 1.5rem; color: #d4a017;"></i>
            <p style="margin-top: 10px; color: #555;">Erro ao carregar. Tente novamente.</p>
        </div>
    `;
    }
}

// 3. INICIALIZAÇÃO
document.addEventListener('DOMContentLoaded', () => {
    carregarEvento();
    carregarPetsPorEspecie('cachorro', 'grid-cachorros');
    carregarPetsPorEspecie('gato', 'grid-gatos');

    configurarModal('grid-cachorros');
    configurarModal('grid-gatos');
    configurarLightbox();
});

// Função para animar e funcionar os contadores de estatísticas
async function carregarEstatisticas() {
    try {
        // 1. Usando o DataService para evitar o erro de "API_URL is not defined"
        // E batendo no endpoint que definimos: /api/estatisticas/publico
        const response = await fetch(`http://localhost:8080/api/estatisticas/publico`);
        const dados = await response.json();
        console.log("Dados recebidos do Java:", dados);

        if (dados) {
            document.querySelectorAll('.counter').forEach(el => {
                const target = el.getAttribute('data-target');
                
                // 2. Mapeia o data-target do HTML para os campos do DTO que criamos no Java
                // Lembre-se: os nomes no HTML devem ser iguais aos do Java (ex: totalPetsHistorico)
                const valorFinal = dados[target] || 0;

                let start = 0;
                const duration = 2000;
                const step = (valorFinal / (duration / 16));

                const animate = () => {
                    start += step;
                    if (start < valorFinal) {
                        el.innerText = Math.ceil(start);
                        requestAnimationFrame(animate);
                    } else {
                        el.innerText = valorFinal;
                    }
                };

                if (valorFinal > 0) animate();
                else el.innerText = 0;
            });
        }
    } catch (error) {
        console.error("Erro ao carregar estatísticas:", error);
    }
}
carregarEstatisticas();

//==================================
//      LÓGICA INSTITUCIONAL & AUXILIAR
//==================================

window.contatoWhatsApp = (nomePet) => {
    const mensagem = `Olá! Vi o(a) ${nomePet} no site e gostaria de saber mais sobre a adoção.`;
    window.open(`https://wa.me/47989134439?text=${encodeURIComponent(mensagem)}`, '_blank');
};

window.addEventListener("scroll", reveal);
window.addEventListener("load", reveal);

window.startCounter = function(el) {
    if (el.dataset.started === "true") return;
    el.dataset.started = "true";
    const target = +el.getAttribute('data-target');
    const speed = 200;
    const inc = target / speed;

    const updateCount = () => {
        const current = +el.innerText.replace('+', '');
        if (current < target) {
            el.innerText = Math.ceil(current + inc);
            setTimeout(updateCount, 10);
        } else {
            el.innerText = target + "+";
        }
    };
    updateCount();
}

// Funções do Modal e PIX
window.abrirModal = () => document.getElementById('modalItens')?.style.setProperty('display', 'flex');
window.fecharModal = () => document.getElementById('modalItens')?.style.setProperty('display', 'none');

window.addEventListener("click", (event) => {
    const modal = document.getElementById('modalItens');
    if (event.target === modal) fecharModal();
});

window.copiarPix = function(botao) {
    const chave = document.getElementById('pix-chave')?.innerText || "24.176.362/0001-04";
    navigator.clipboard.writeText(chave).then(() => {
        const textoOriginal = botao.innerText;
        botao.innerText = "Copiado! ✅";
        setTimeout(() => { botao.innerText = textoOriginal; }, 2000);
    });
};

window.abrirModalEvento = async (id) => {
    const modal = document.getElementById('modal-evento');
    const containerInner = modal.querySelector('.modal-content');

    try {
        // Usando DataService para buscar documento por ID
        const dados = await DataService.buscarPorId("banners", id);

        if (dados) {
            // Injetamos o botão E o conteúdo do utils.js
            containerInner.innerHTML = `
                <button class="btn-fechar-modal" onclick="fecharModalEvento()">×</button>
                ${criarConteudoEventoHTML(dados, id)}
            `;

            // Forçamos o display flex para centralizar
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
    } catch (error) {
        console.error("Erro ao carregar evento:", error);
    }
};

window.fecharModalEvento = () => {
    document.body.style.overflow = 'auto';
    document.getElementById('modal-evento').style.display = 'none';
};


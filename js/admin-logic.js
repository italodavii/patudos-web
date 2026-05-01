import { auth, CLOUDINARY_CONFIG, URL_LOGO_PADRAO } from './firebase-config.js';
import { DataService } from '../service/data-service.js';
import { verificarAutenticacao, realizarLogout } from './auth.js';
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

async function carregarListaPets() {
    try {
        // Usando o novo DataService - abstração completa do Firebase
        const pets = await DataService.buscarTodos("pets", {
            ordenacao: [{ campo: "criadoEm", direcao: "desc" }]
        });
        
        // renderiza os pets na tela...
        // Exemplo: pets.forEach(pet => { /* lógica de renderização */ });
        console.log("Pets carregados:", pets);
    } catch (error) {
        console.error("Erro ao carregar lista de pets:", error);
    }
}

// 1. Segurança e Logout
verificarAutenticacao();
document.getElementById('btn-logout')?.addEventListener('click', (e) => {
    e.preventDefault();
    realizarLogout();
});

// ============================================================
//         FUNÇÕES DE SEGURANÇA
// ============================================================

// Função para permitir apenas letras, números e espaços
const sanitizeInput = (inputElement) => {
    inputElement.addEventListener('input', (e) => {
        // Regex: permite letras (a-z, A-Z), números (0-9), espaços (\s) e acentos comuns
        const safeValue = e.target.value.replace(/[^a-zA-Z0-9\sÀ-ÿ]/g, "");
        
        if (e.target.value !== safeValue) {
            e.target.value = safeValue;
        }
    });
};

// Aplicação nos campos (Exemplos de IDs)
const petNome = document.getElementById('pet-nome');
const tituloEvento = document.getElementById('mural-titulo');
const petDesc = document.getElementById('pet-desc');
const muralDesc = document.getElementById('mural-desc');



if (petNome) sanitizeInput(petNome);
if (petDesc) sanitizeInput(petDesc);


if (tituloEvento) sanitizeInput(tituloEvento);
if (muralDesc) sanitizeInput(muralDesc);

// Função de Segurança para o ENDEREÇO DO EVENTO
const enderecoInput = document.getElementById('mural-endereco');

enderecoInput?.addEventListener('input', (e) => {
    // Permite: Letras, Números, Espaços, Vírgulas, Hifens e Pontos.
    // Bloqueia: < > / \ ; : ( ) [ ] { } etc.
    const safeAddress = e.target.value.replace(/[^a-zA-Z0-9\sÀ-ÿ,.-]/g, "");
    
    if (e.target.value !== safeAddress) {
        e.target.value = safeAddress;
    }
});



// Função de validação - SOMENTE IMAGEM NO UPLOAD
const uploadInput = document.getElementById('upload-imagem');

uploadInput?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (file) {
        // 1. Validar Tipo de Arquivo (MIME Type)
        if (!allowedTypes.includes(file.type)) {
            alert("Formato inválido! Apenas JPG, PNG ou WEBP são permitidos.");
            e.target.value = ""; // Limpa o campo
            return;
        }

        // 2. Validar Tamanho (Ex: Máximo 2MB para performance do Admin)
        const maxSize = 2 * 1024 * 1024;
        if (file.size > maxSize) {
            alert("Arquivo muito grande! O limite é de 2MB.");
            e.target.value = "";
            return;
        }
        
        console.log("Arquivo validado e pronto para upload.");
    }
});

// ============================================================
//  FUNÇÃO AUXILIAR DE UPLOAD (CLOUDINARY)
// ============================================================
async function subirParaCloudinary(file) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_CONFIG.UPLOAD_PRESET);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.CLOUD_NAME}/image/upload`, {
        method: 'POST',
        body: formData
    });

    if (!res.ok) throw new Error("Falha no upload para Cloudinary");
    const data = await res.json();
    return data.secure_url;
}

// ============================================================
//  NAVEGAÇÃO E PREVIEWS
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
    const btnPets = document.getElementById('btn-gerenciar-pets');
    const btnMural = document.getElementById('btn-mural-eventos');

    if(btnPets) btnPets.addEventListener('click', () => abrirAba('aba-pets'));
    if(btnMural) btnMural.addEventListener('click', () => abrirAba('aba-mural'));
});

function abrirAba(tabId) {
    const dash = document.getElementById('dashboard-home');
    if (dash) dash.style.display = 'none';

    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.style.display = 'none';
        tab.classList.remove('active');
    });

    const target = document.getElementById(tabId);
    if (target) {
        target.style.display = 'block';
        target.classList.add('active');
    }
}

const mapeamento = {
    // Preview Pet
    'pet-nome': 'p-nome',
    'pet-especie': 'p-especie',
    'pet-genero': 'p-genero',
    'pet-idade': 'p-idade',
    'pet-desc': 'p-desc',

    // Preview Mural 
    'mural-titulo': 'p-mural-title',
    'mural-data': 'p-mural-date',
    'mural-hora': 'p-mural-time',
    'mural-desc': 'p-mural-description'
};

const placeholders = {
    'p-nome': 'Nome do Patudo',
    'p-especie': 'Espécie',
    'p-genero': 'Gênero',
    'p-idade': 'Idade/Fase',
    'p-desc': 'A história do pet aparecerá aqui...',

    'p-mural-title': 'Título do Evento',
    'p-mural-date': 'Data do Evento',
    'p-mural-time': 'Hora do Evento',
    'p-mural-description': 'A descrição aparecerá aqui...'
};

function formatarDataBR(dataISO) {
    if (!dataISO) return "";
    const [ano, mes, dia] = dataISO.split('-');
    return `${dia}/${mes}/${ano}`;
}

function iniciarMapeamentoPreviews() {
    Object.keys(mapeamento).forEach(idInput => {
    const inputEl = document.getElementById(idInput);
    const idPreview = mapeamento[idInput];
    const previewEl = document.getElementById(idPreview);

    if (inputEl && previewEl) {
        const evento = (inputEl.type === 'date' || inputEl.type === 'time' || inputEl.tagName === 'SELECT') 
                       ? 'change' 
                       : 'input';
        
        inputEl.addEventListener(evento, () => {
            let valor = inputEl.value;

            if (idInput === 'mural-data') {
                valor = formatarDataBR(inputEl.value);
            }
    
            previewEl.textContent = valor || placeholders[idPreview];
        });

        // Adiciona 'input' também na data para navegadores que permitem digitar
        if (evento === 'change') {
            inputEl.addEventListener('input', () => {
                previewEl.textContent = inputEl.value || placeholders[idPreview];
            });
        }
    }
});
}
let cropperMural = null;
const fileInputMural = document.getElementById('mural-foto');
const imageToCropMural = document.getElementById('image-to-crop-mural');
const cropContainerMural = document.getElementById('crop-container-mural');

fileInputMural?.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = function(event) {
            imageToCropMural.src = event.target.result;
            cropContainerMural.style.display = 'block';

            if (cropperMural) cropperMural.destroy();

            cropperMural = new Cropper(imageToCropMural, {
                aspectRatio: 1, // Formato retangular para banners
                viewMode: 1,
                autoCropArea: 1,
                crop() {
                    const canvas = cropperMural.getCroppedCanvas({ width: 1280, height: 720 });
                    const dataUrl = canvas.toDataURL('image/jpeg');
                    // Atualiza o preview lateral do mural
                    document.getElementById('p-mural-img').src = dataUrl;
                    document.getElementById('form-mural-img-preview').src = dataUrl;
                }
            });
        };
        reader.readAsDataURL(file);
    }
});

// Botões de controle do Mural
document.getElementById('btn-zoom-in-mural')?.addEventListener('click', () => cropperMural?.zoom(0.1));
document.getElementById('btn-zoom-out-mural')?.addEventListener('click', () => cropperMural?.zoom(-0.1));
document.getElementById('btn-reset-mural')?.addEventListener('click', () => cropperMural?.reset());


// --- NOVA LÓGICA COM CROPPER.JS ---
let cropper = null; // Variável global para controlar a instância
const fileInput = document.getElementById('pet-foto');
const imageToCrop = document.getElementById('image-to-crop'); // O <img> que você criou no HTML
const cropContainer = document.getElementById('crop-container');

fileInput?.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = function(event) {
            // 1. Atribui a imagem ao elemento <img>
            imageToCrop.src = event.target.result;
            
            // 2. Mostra o container
            cropContainer.style.display = 'block';

            // 3. Se já existir um cropper ativo, destrói para criar um novo
            if (cropper) {
                cropper.destroy();
            }

            // 4. Inicializa o Cropper
            cropper = new Cropper(imageToCrop, {
                aspectRatio: 1, // Mantém o corte quadrado
                viewMode: 1,    // Impede que o corte saia para fora da imagem
                autoCropArea: 1,
                dragMode: 'move',
                crop() {
                    // Gera o preview em tempo real nos cards enquanto você corta
                    const canvasResult = cropper.getCroppedCanvas({ width: 300, height: 300 });
                    const dataUrl = canvasResult.toDataURL('image/jpeg');
                    
                    // Atualiza os previews que você já tem no seu código
                    document.getElementById('p-img').src = dataUrl;
                    document.getElementById('form-img-preview').src = dataUrl;
                }
            });
        };
        reader.readAsDataURL(file);
    } else {
        cropContainer.style.display = 'none';
        if (cropper) cropper.destroy();
    }
});

// Ajuste nos botões de Zoom (aproveitando os IDs que você já tem)
document.getElementById('btn-zoom-in')?.addEventListener('click', () => cropper?.zoom(0.1));
document.getElementById('btn-zoom-out')?.addEventListener('click', () => cropper?.zoom(-0.1));
document.getElementById('btn-reset-crop')?.addEventListener('click', () => cropper?.reset());
//=====================================================


// Previews de Imagem (Leitura Local para feedback imediato)
function configurarPreview(inputId, imgIds, containerId) {
    document.getElementById(inputId)?.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                imgIds.forEach(id => {
                    const el = document.getElementById(id);
                    if (el) el.src = event.target.result;
                });
                if (containerId) document.getElementById(containerId).style.display = "block";
            };
            reader.readAsDataURL(file);
        }
    });
}
configurarPreview('pet-foto', ['p-img', 'form-img-preview'], 'pet-foto-preview-container');
configurarPreview('mural-foto', ['p-mural-img', 'form-mural-img-preview'], 'mural-foto-preview-container');

// Função para o preview de imagem do Mural
function configurarPreviewMural() {
    const inputFotoMural = document.getElementById('mural-foto'); // ID do input file no form
    const imgPreviewMural = document.getElementById('p-mural-img'); // ID da img no aside

    // Verifica se os elementos existem para não dar erro
    if (!inputFotoMural || !imgPreviewMural) return;

    inputFotoMural.addEventListener('change', function() {
        // Se um arquivo foi selecionado
        if (this.files && this.files[0]) {
            const reader = new FileReader();

            // Quando a leitura do arquivo terminar
            reader.onload = function(e) {
                // Atualiza o src da imagem com o conteúdo lido (Base64 temporário)
                imgPreviewMural.src = e.target.result;
            }

            // Lê o arquivo como URL de dados (Base64)
            reader.readAsDataURL(this.files[0]);
        }
    });
}

// ============================================================
//  GESTÃO DE PETS (ESCUTA E CADASTRO)
// ============================================================

async function carregarListaPetsAdmin() {
    const tabelaPets = document.getElementById('lista-pets-admin');
    if (!tabelaPets) return;

    try {
        // PASSAMOS STATUS VAZIO para o Service ignorar o filtro de "disponivel"
        const resposta = await DataService.listar("pets", 0, 50, { 
            status: "" 
        });
        const listaDePets = resposta.documentos || [];

        tabelaPets.innerHTML = "";

        if (listaDePets.length === 0) {
            tabelaPets.innerHTML = "<tr><td colspan='3' style='text-align:center;'>Nenhum pet cadastrado.</td></tr>";
            return;
        }

        listaDePets.forEach((pet) => {
            const isAdotado = pet.status?.toLowerCase() === 'adotado';
            const statusClass = isAdotado ? 'status-adotado' : 'status-disponivel';

            const novaLinha = document.createElement('tr');
            novaLinha.className = 'admin-pet-row';

            novaLinha.innerHTML = `
                <td>
                    <div class="pet-info-cell">
                        <img src="${pet.urlFoto || 'img/placeholder-pet.png'}" class="pet-thumb-admin" alt="${pet.nome}">
                        <div>
                            <strong class="pet-name">${pet.nome}</strong>
                            <span class="pet-subtitle">${pet.especie} • ${pet.genero} • ${pet.idade}</span>
                        </div>
                    </div>
                </td>
                <td>
                    <span class="status-pill ${statusClass}">${pet.status}</span>
                </td>
                <td class="acoes-cell">
                    <div class="actions-wrapper">
                        <button class="btn-action adotado" 
                                onclick="confirmarAdocao('${pet.id}')" 
                                ${isAdotado ? 'disabled style="opacity: 0.3; cursor: not-allowed;"' : ''}>
                            <i class="fas fa-heart"></i>
                        </button>
                        <button class="btn-action delete" onclick="removerPet('${pet.id}')">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                </td>
            `;
            tabelaPets.appendChild(novaLinha);
        });
    } catch (error) {
        console.error("Erro ao carregar lista de pets:", error);
    }
}

// Lógica de confirmação para adoção.
window.confirmarAdocao = (petId) => {
    window.mostrarAviso({
        titulo: "Confirmar Adoção",
        mensagem: "Deseja marcar este pet como adotado?",
        icone: "🐾",
        showCancel: true,
        onConfirm: async () => {
            try {
                // Chamada simples para o endpoint PATCH 
                await DataService.adotarPet(petId);

                window.mostrarAviso({ titulo: "Sucesso!", mensagem: "Pet adotado!", icone: "🎉" });
                
                // Recarrega a lista e os números do dashboard
                carregarListaPetsAdmin();
                if (typeof carregarEstatisticasAdmin === "function") carregarEstatisticasAdmin();
                
            } catch (error) {
                window.mostrarAviso({ titulo: "Erro", mensagem: "Falha na requisição.", icone: "❌" });
            }
        }
    });
};

//          FUNÇÃO DE SUBMIT
const formPet = document.getElementById('form-cadastrar-pet');

formPet?.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Referência ao botão para feedback visual
    const btnSubmit = e.target.querySelector('.btn-publicar');

    // 1. Validação do Cropper (Garante que o usuário ajustou a foto)
    if (!cropper) {
        return window.mostrarAviso({ 
            titulo: "Atenção", 
            mensagem: "Por favor, selecione e ajuste uma foto do pet.", 
            icone: "📸" 
        });
    }

    try {
        // Estado de "Loading" minimalista
        btnSubmit.disabled = true;
        btnSubmit.innerText = "PUBLICANDO... ⏳";

        // 2. Processamento da Imagem
        const canvasFinal = cropper.getCroppedCanvas({ width: 800, height: 800 });
        const croppedBlob = await new Promise(resolve => canvasFinal.toBlob(resolve, 'image/jpeg', 0.9));
        const fotoArquivo = new File([croppedBlob], "pet_foto.jpg", { type: 'image/jpeg' });

        // 3. Upload para Cloudinary (Gera a URL)
        const urlCloudinary = await subirParaCloudinary(fotoArquivo);

        // 4. Montagem do Objeto seguindo o seu DTO no Java
        const petData = {
            nome: document.getElementById('pet-nome').value,
            especie: document.getElementById('pet-especie').value,
            genero: document.getElementById('pet-genero').value,
            idade: document.getElementById('pet-idade').value,
            descricao: document.getElementById('pet-desc').value,
            urlFoto: urlCloudinary,
            status: "disponivel"
        };

        // 5. Envio ÚNICO para a API (O Java cuidará das estatísticas)
        await DataService.criar("pets", petData);

        // 6. Sucesso e Limpeza
        window.mostrarAviso({ 
            titulo: "Sucesso!", 
            mensagem: `${petData.nome} agora está disponível para adoção!`, 
            icone: "✅" 
        });

        formPet.reset();
        window.limparPrevia('pet', true); // Limpa o Cropper e o Preview
        
        // Atualiza os contadores do dashboard admin se a função existir
        if (typeof carregarEstatisticasAdmin === "function") {
            carregarEstatisticasAdmin();
        }

        carregarListaPetsAdmin();

    } catch (error) {
        console.error("Falha no cadastro:", error);
        window.mostrarAviso({ 
            titulo: "Erro", 
            mensagem: "Não foi possível salvar o pet no banco de dados.", 
            icone: "❌" 
        });
    } finally {
        // Restaura o botão ao estado original
        btnSubmit.disabled = false;
        btnSubmit.innerText = "PUBLICAR NO SITE";
    }
});


function configurarLimitesDataHora() {
    const inputData = document.getElementById('mural-data');
    const inputHora = document.getElementById('mural-hora');
    
    // 1. Bloqueia datas retroativas no calendário
    const hoje = new Intl.DateTimeFormat('fr-CA').format(new Date()); // Formato YYYY-MM-DD
    inputData.setAttribute('min', hoje);

    // 2. Validação dinâmica para a hora
    inputData.addEventListener('change', () => {
        validarHorario();
    });

    inputHora.addEventListener('input', () => {
        validarHorario();
    });

    function validarHorario() {
        const agora = new Date();
        const dataSelecionada = inputData.value;
        
        // Se a data for hoje, precisa validar a hora
        if (dataSelecionada === hoje) {
            const horaAtual = agora.getHours().toString().padStart(2, '0');
            const minutoAtual = agora.getMinutes().toString().padStart(2, '0');
            const horarioMinimo = `${horaAtual}:${minutoAtual}`;
            
            if (inputHora.value && inputHora.value < horarioMinimo) {
                // Se a hora for menor que a atual, reseta e avisa
                inputHora.value = ""; 
                // Sistema de mensagem customizada aqui em vez de alert
                console.log("Não é possível selecionar um horário que já passou para hoje.");
            }
        }
    }
}

configurarLimitesDataHora();

// ============================================================
//  GESTÃO DO MURAL DE EVENTOS ATIVOS
// ============================================================
const containerGrid = document.getElementById('lista-mural-admin');

async function iniciarEscutaMural() {
    const containerGrid = document.querySelector('.banners-grid'); // Verifique se o seletor é este
    if (!containerGrid) return;

    try {
        // 1. Busca os eventos/banners da API Spring
        const resposta = await DataService.listar("eventos"); 
        const banners = resposta.documentos || [];

        containerGrid.innerHTML = "";

        if (banners.length === 0) {
            containerGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-image"></i>
                    <p>Nenhum banner ativo no momento.</p>
                </div>`;
            return;
        }

        const hoje = new Intl.DateTimeFormat('fr-CA').format(new Date());

        banners.forEach((banner) => {
            // No Spring, verifique se o campo é 'data' ou 'dataISO'
            const dataEvento = banner.dataISO || banner.data;
            const estaExpirado = dataEvento < hoje;

            const statusTexto = estaExpirado ? "Inativo (Encerrado)" : "Ativo no Site";
            const statusCor = estaExpirado ? "#e74c3c" : "#2ecc71";

            const novoCard = document.createElement('div');
            novoCard.className = 'admin-banner-card';
            novoCard.innerHTML = `
                <div class="banner-preview">
                    <img src="${banner.fotoUrl}" alt="Banner" style="${estaExpirado ? 'filter: grayscale(1);' : ''}">
                    <span class="status-badge" style="background: ${statusCor}">${statusTexto}</span>
                </div>
                <div class="banner-info">
                    <div class="text-content">
                        <h4>${banner.titulo}</h4>
                        <p>Data do Evento: ${dataEvento.split('-').reverse().join('/')}</p>
                    </div>
                    <button type="button" class="btn-delete-minimal" onclick="removerBannerDoBanco('${banner.id}')" title="Excluir Evento">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            `;
            containerGrid.appendChild(novoCard);
        });
    } catch (error) {
        console.error("Erro ao carregar mural de eventos:", error);
    }
}

// === GESTÃO DO MURAL (SUBMIT COM FOTO PADRÃO) ===
const formMural = document.getElementById('form-mural');

formMural?.addEventListener('submit', async function(e) {
    e.preventDefault();

    const enderecoLimpo = document.getElementById('mural-endereco').value.trim();
    
    if (enderecoLimpo.length < 5) {
        return window.mostrarAviso({ 
            titulo: "Endereço", 
            mensagem: "Por favor, informe um endereço completo para o GPS.", 
            icone: "📍",
            showCancel: false 
        });
    }

    const btn = e.target.querySelector('button[type="submit"]');

    try {
        btn.disabled = true;
        btn.innerText = "Publicando... ⏳";

        let urlFinalParaOBanco = URL_LOGO_PADRAO;

        // --- LÓGICA DO CROPPER QUADRADO (1:1) ---
        if (cropperMural) {
            // Ajustado para 800x800 (proporção idêntica ao pet)
            const canvasFinal = cropperMural.getCroppedCanvas({ 
                width: 800, 
                height: 800,
                imageSmoothingEnabled: true,
                imageSmoothingQuality: 'high'
            });

            const croppedBlob = await new Promise(resolve => canvasFinal.toBlob(resolve, 'image/jpeg', 0.8));
            const fotoArquivo = new File([croppedBlob], "mural_arte.jpg", { type: 'image/jpeg' });
            
            urlFinalParaOBanco = await subirParaCloudinary(fotoArquivo);
            console.log("Upload de arte quadrada concluído:", urlFinalParaOBanco);
        } else {
            console.log("Usando logo padrão (Nenhuma arte selecionada).");
        }

        // --- GRAVAÇÃO NO FIRESTORE usando DataService ---
        await DataService.criar("eventos", {
            titulo: document.getElementById('mural-titulo').value,
            dataISO: document.getElementById('mural-data').value,
            hora: document.getElementById('mural-hora').value,
            endereco: enderecoLimpo,
            descricao: document.getElementById('mural-desc').value,
            fotoUrl: urlFinalParaOBanco,
            criadoEm: new Date()
        });

        // --- LIMPEZA PÓS-SUCESSO ---
        formMural.reset();
        
        // Importante: Destruir o cropper e esconder o container
        if (cropperMural) {
            cropperMural.destroy();
            cropperMural = null;
        }
        const cropContainer = document.getElementById('crop-container-mural');
        if (cropContainer) cropContainer.style.display = 'none';

        window.limparPrevia('mural'); 
        window.mostrarAviso({ titulo: "Sucesso!", mensagem: "Evento adicionado ao Mural!", icone: "✅" });

    } catch (error) {
        console.error("Erro no mural:", error);
        window.mostrarAviso({ 
            titulo: "Erro!", 
            mensagem: "Não foi possível publicar no mural. Verifique sua conexão.", 
            icone: "❌",
            showCancel: false 
        });
    } finally {
        btn.disabled = false;
        btn.innerText = "ADICIONAR AO MURAL";
    }
});

// ============================================================
//  FUNÇÕES GLOBAIS (DELETE, ALERTAS, RESETS)
// ============================================================

window.removerPetDoBanco = (id, nome) => {
    window.mostrarAviso({
        titulo: "Excluir", 
        mensagem: `Remover ${nome} permanentemente?`, 
        icone: "⚠️", 
        showCancel: true,
        onConfirm: async () => { 
            try {
                // Chamada para o Spring Boot
                await DataService.remover("pets", id);
                
                window.mostrarAviso({ titulo: "Sucesso", mensagem: "Registro removido!", icone: "🗑️" });
                
                // Recarrega a lista para atualizar a tabela
                carregarListaPetsAdmin();
                // O Dashboard vai se atualizar sozinho na próxima carga porque o pet sumiu do banco!
            } catch (error) {
                window.mostrarAviso({ titulo: "Erro", mensagem: "Não foi possível excluir.", icone: "❌" });
            }
        }
    });
};

window.removerBannerDoBanco = (id) => {
    window.mostrarAviso({
        titulo: "Excluir", mensagem: "Remover este evento?", icone: "🗑️", showCancel: true,
        onConfirm: async () => { await deleteDoc(doc(db, "banners", id)); }
    });
};

window.limparPrevia = function(tipo, manterTextos = false) {
    const isMural = tipo === 'mural';
    const pixelTransparente = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

    // 1. Limpa o input de arquivo
    const input = document.getElementById(isMural ? 'mural-foto' : 'pet-foto');
    if (input) input.value = "";

    // --- NOVA LÓGICA PARA O CROPPER ---
    if (!isMural) { // O Cropper no momento está apenas nos Pets
        if (cropper) {
            cropper.destroy();
            cropper = null;
        }
        const cropContainer = document.getElementById('crop-container');
        if (cropContainer) cropContainer.style.display = 'none';
        
        const imageToCrop = document.getElementById('image-to-crop');
        if (imageToCrop) imageToCrop.src = "";
    }
    // ----------------------------------

    // 2. Limpa a miniatura do formulário e volta o card para a logo padrão
    const imgPreview = document.getElementById(isMural ? 'form-mural-img-preview' : 'form-img-preview');
    const imgCard = document.getElementById(isMural ? 'p-mural-img' : 'p-img'); 
    
    if (imgPreview) imgPreview.src = ""; 
    if (imgCard) {
        // Se for mural, volta para a logo padrão. Se for pet, mantém transparente.
        imgCard.src = isMural ? URL_LOGO_PADRAO : pixelTransparente;
    }

    // 3. Esconde o container da miniatura original (o que mostrava a foto antes do cropper)
    const containerOriginal = document.getElementById(isMural ? 'mural-foto-preview-container' : 'pet-foto-preview-container');
    if (containerOriginal) containerOriginal.style.display = 'none';

    if (manterTextos) return; 

    const placeholdersParaResetar = isMural ? {
        'p-mural-title': placeholders['p-mural-title'],
        'p-mural-date': placeholders['p-mural-date'],
        'p-mural-time': placeholders['p-mural-time'],
        'p-mural-description': placeholders['p-mural-description']
    } : {
        'p-nome': placeholders['p-nome'],
        'p-especie': placeholders['p-especie'],
        'p-genero': placeholders['p-genero'],
        'p-idade': placeholders['p-idade'], 
        'p-desc': placeholders['p-desc']
    };

    Object.keys(placeholdersParaResetar).forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = placeholdersParaResetar[id];
    });
};

// Modal de Alerta Customizado
let acaoConfirmada = null;

window.mostrarAviso = function(config) {
    const modal = document.getElementById('custom-confirm');
    if (!modal) return; // Fail-safe

    document.getElementById('modal-title').innerText = config.titulo || "Aviso";
    document.getElementById('confirm-message').innerText = config.mensagem;
    document.getElementById('modal-icon').innerText = config.icone || "⚠️";
    
    const btnCancel = document.getElementById('confirm-cancel');
    if (btnCancel) {
        btnCancel.style.display = config.showCancel ? "block" : "none";
    }

    acaoConfirmada = config.onConfirm || null;
    modal.style.display = 'flex';
};

const btnOk = document.getElementById('confirm-ok');
if (btnOk) {
    btnOk.onclick = () => {
        if (typeof acaoConfirmada === 'function') acaoConfirmada();
        document.getElementById('custom-confirm').style.display = 'none';
    };
}

const btnCancel = document.getElementById('confirm-cancel');
if (btnCancel) {
    btnCancel.onclick = () => {
        document.getElementById('custom-confirm').style.display = 'none';
    };
}


// Fanção de Login Admin
const loginForm = document.getElementById('form-login');

loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const btn = e.target.querySelector('button');
    const credentials = {
        email: loginForm.email.value,
        password: loginForm.password.value
    };

    try {
        btn.disabled = true;
        btn.innerText = "Autenticando...";

        // Chamada para sua API Spring Boot 
        const response = await DataService.obterSimples(`auth/login?email=${credentials.email}&pw=${credentials.password}`);
        
        // Se a API retornar sucesso (ex: um token ou objeto de usuário)
        if (response) {
            window.location.href = "admin.html";
        }
    } catch (err) {
        window.mostrarAviso({
            titulo: "Erro de Acesso",
            mensagem: "E-mail ou senha inválidos.",
            icone: "🔐"
        });
    } finally {
        btn.disabled = false;
        btn.innerText = "Entrar";
    }
});

    // Função para carregar as estatisticas admin
async function carregarEstatisticasAdmin() {
    try {
        // Agora chamamos via DataService usando o novo padrão
        const dados = await DataService.obterSimples("estatisticas/dashboard");

        if (dados) {
            document.querySelectorAll('[data-target]').forEach(el => {
                const chave = el.getAttribute('data-target');
                const valorFinal = Number(dados[chave]);
                
                // Verifica se é um número válido antes de disparar a animação
                if (!isNaN(valorFinal)) {
                    animarAdmin(el, valorFinal);
                } else {
                    el.innerText = "0";
                }
            });
        }
    } catch (error) {
        console.error("Erro ao carregar dashboard:", error);
        // Opcional: mostrar um aviso visual de erro no dashboard
    }
}

// Função de animação para os números subirem
function animarAdmin(elemento, valorFinal) {
    let start = 0;
    const duration = 2000;
    const step = (valorFinal / (duration / 16));
    
    const animate = () => {
        start += step;
        if (start < valorFinal) {
            elemento.innerText = Math.ceil(start);
            requestAnimationFrame(animate);
        } else {
            elemento.innerText = valorFinal;
        }
    };
    animate();
}


// Inicializadores
document.addEventListener('DOMContentLoaded', () => {
    iniciarMapeamentoPreviews();
    configurarPreviewMural(); 

    iniciarEscutaMural()
    carregarEstatisticasAdmin();
    carregarListaPetsAdmin();
});
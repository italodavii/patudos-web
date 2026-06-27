# Documentação Baseline — Patudos da Rua
> Gerado em: 2026-05-11 · Fase: Pré-Autenticação

---

## 1. Visão Geral da Stack

### Backend (Spring Boot)
| Camada | Tecnologia |
|--------|-----------|
| Framework | Spring Boot 4.0.5 |
| Linguagem | Java 21 |
| ORM | Spring Data JPA + Hibernate |
| Banco de Dados | PostgreSQL (Supabase Cloud) |
| Build | Maven |
| Utilitários | Lombok, Spring Auditing |
| Porta | 8080 |

**Dependências principais (pom.xml):**
- `spring-boot-starter-data-jpa`
- `spring-boot-starter-web`
- `postgresql` (driver runtime)
- `lombok` (geração de getters/setters)
- `h2` (runtime, console dev)

**Banco de dados:**
- Host: Supabase PostgreSQL (produção)
- Schema: `postgres`
- DDL: `spring.jpa.hibernate.ddl-auto=update`
- SQL Logging: habilitado

---

### Frontend (React + Vite)
| Camada | Tecnologia |
|--------|-----------|
| Framework | React 19.2.5 |
| Build Tool | Vite 8.0.10 |
| Roteamento | React Router DOM 7.14.4 |
| UI | Bootstrap 5.3.8 + React Bootstrap 2.10.10 |
| Ícones | Bootstrap Icons 1.13.1 + Font Awesome 6 (CDN) |
| Fontes | Poppins (Google Fonts) |
| Alertas | SweetAlert2 11.26.24 |
| Imagens | Cloudinary (upload sem assinatura) |
| Cropper | react-easy-crop 5.5.7 |
| Porta dev | 5173 |

**Variáveis de ambiente necessárias (`.env`):**
```
VITE_API_BASE_URL=          # URL do backend Spring Boot
VITE_CLOUDINARY_CLOUD_NAME= # Cloud name do Cloudinary
VITE_CLOUDINARY_UPLOAD_PRESET= # Upload preset do Cloudinary
```

---

## 2. Dicionário de Dados

### Entidade: `Pet`
Tabela JPA — soft delete via `@SQLDelete` + `@SQLRestriction(ativo=true)`

| Campo | Tipo Java | Tipo DB | Obrigatório | Notas |
|-------|-----------|---------|-------------|-------|
| `id` | `Long` | BIGINT | Sim | PK, auto-increment |
| `nome` | `String` | VARCHAR | Sim | Máx. 12 chars (validado no frontend) |
| `especie` | `String` | VARCHAR | Sim | "Cachorro" ou "Gato" |
| `idade` | `String` | VARCHAR | Sim | "Adulto" ou "Filhote" |
| `genero` | `String` | VARCHAR | Sim | "Macho" ou "Fêmea" |
| `urlFoto` | `String` | VARCHAR | Sim | URL Cloudinary |
| `descricao` | `String` | TEXT | Sim | Máx. 400 chars |
| `status` | `String` | VARCHAR | Sim | "disponivel" / "adotado" / "excluido" |
| `ativo` | `boolean` | BOOLEAN | Sim | Flag soft delete (default: true) |
| `criadoEm` | `LocalDateTime` | TIMESTAMP | Sim | Auto via `@CreatedDate` |

**Relacionamentos:** nenhum mapeado atualmente (entidade isolada).

---

### Entidade: `Evento`
Tabela JPA — soft delete via `@SQLDelete` + `@SQLRestriction(ativo=true)`

| Campo | Tipo Java | Tipo DB | Obrigatório | Notas |
|-------|-----------|---------|-------------|-------|
| `id` | `Long` | BIGINT | Sim | PK, auto-increment |
| `titulo` | `String` | VARCHAR | Sim | Máx. 40 chars |
| `descricao` | `String` | TEXT | Sim | Máx. 200 chars |
| `endereco` | `String` | VARCHAR | Sim | Máx. 50 chars |
| `data` | `LocalDate` | DATE | Sim | Data do evento |
| `horaISO` | `LocalTime` | TIME | Sim | Horário do evento |
| `urlFoto` | `String` | VARCHAR | Sim | URL Cloudinary |
| `ativo` | `boolean` | BOOLEAN | Sim | Flag soft delete (default: true) |
| `criadoEm` | `LocalDateTime` | TIMESTAMP | Sim | Auto via `@CreatedDate` |

**Relacionamentos:** nenhum mapeado atualmente.

---

### DTOs

#### `PublicStatsDTO`
| Campo | Tipo | Descrição |
|-------|------|-----------|
| `petsAdotados` | `long` | Pets com status "adotado" |
| `petsDisponiveis` | `long` | Pets com status "disponivel" |
| `totalPetsHistorico` | `long` | adotados + disponíveis |

#### `EstatisticasDTO`
| Campo | Tipo | Descrição |
|-------|------|-----------|
| `totalPetsAtivos` | `long` | Todos pets com ativo=true |
| `petsAdotados` | `long` | Pets adotados |
| `petsDisponiveis` | `long` | Pets disponíveis |
| `totalPetsHistorico` | `long` | Histórico completo |
| `eventosAgendados` | `long` | Eventos futuros (data >= hoje) |
| `totalEventosFinalizados` | `long` | Eventos passados |

---

## 3. Catálogo de Endpoints (API)

Base URL: `http://<host>:8080/api`
CORS liberado para: `http://localhost:5173`

### `/api/pets`

| Método | Endpoint | Query Params | Body | Resposta | Código | Descrição |
|--------|----------|-------------|------|----------|--------|-----------|
| GET | `/api/pets` | `especie`, `genero`, `idade`, `status` (default: "disponivel"), `page` (default: 0), `size` (default: 20) | — | `Page<Pet>` | 200 | Lista pets com filtros e paginação |
| POST | `/api/pets` | — | `Pet` | `Pet` | 201 | Cria novo pet |
| PUT | `/api/pets/{id}` | — | `Pet` | `Pet` | 200 | Atualiza pet (nome, espécie, idade, gênero, descrição, foto) |
| DELETE | `/api/pets/{id}` | — | — | — | 204 | Soft delete (ativo=false, status="excluido") |
| PATCH | `/api/pets/{id}/adotado` | — | — | — | 204 | Marca como adotado (status="adotado") |

**Corpo POST/PUT (Pet):**
```json
{
  "nome": "string",
  "especie": "string",
  "idade": "string",
  "genero": "string",
  "descricao": "string",
  "urlFoto": "string"
}
```

---

### `/api/eventos`

| Método | Endpoint | Query Params | Body | Resposta | Código | Descrição |
|--------|----------|-------------|------|----------|--------|-----------|
| GET | `/api/eventos` | `paged` (boolean, default: false), `page`, `size` | — | `List<Evento>` ou `Page<Evento>` | 200 | Lista eventos futuros (data >= hoje) |
| POST | `/api/eventos` | — | `Evento` | `Evento` | 201 | Cria novo evento |
| PUT | `/api/eventos/{id}` | — | `Evento` | `Evento` | 200 | Atualiza evento |
| DELETE | `/api/eventos/{id}` | — | — | — | 204 | Soft delete (ativo=false) |

**Corpo POST/PUT (Evento):**
```json
{
  "titulo": "string",
  "descricao": "string",
  "endereco": "string",
  "data": "YYYY-MM-DD",
  "horaISO": "HH:MM:SS",
  "urlFoto": "string"
}
```

---

### `/api/estatisticas`

| Método | Endpoint | Body | Resposta | Código | Descrição |
|--------|----------|------|----------|--------|-----------|
| GET | `/api/estatisticas/publico` | — | `PublicStatsDTO` | 200 | Estatísticas públicas (hero section) |
| GET | `/api/estatisticas/dashboard` | — | `EstatisticasDTO` | 200 | Dashboard completo (admin) |

---

## 4. Componentes Core do Frontend

### Estrutura de Pastas
```
src/
├── components/
│   ├── Layout/          Navbar, NavBarAdmin, Footer, AdminFooter
│   ├── HeroSection/     HeroSection
│   ├── Pets/            PetCard, PetModal, DogSection, CatSection
│   ├── Event/           EventCard, EventModal, EventSection
│   ├── CommitmentSection/
│   ├── Filters/         PetFilters
│   ├── Stats/           AdminStats, PublicStats
│   ├── Denuncia/        EmergencyBanner, StepGuide, OfficialChannel, SupportChannels
│   ├── FormPetAdmin/    PetForm, PetPreview
│   ├── FormEventoAdmin/ EventoForm, EventoPreview
│   ├── AdminSection/    ManagementList
│   └── Loading/         PetSkeleton, ErrorMessage
├── pages/
│   ├── Home/            Index.jsx
│   ├── Catalogo/        Catalogo.jsx, PetCatalog.jsx, HeroCatalog.jsx
│   ├── Denuncia/        Denuncia.jsx
│   ├── Admin/           AdminHome.jsx, PostPet.jsx, PostEvento.jsx
│   └── Sobre/           SobreNos.jsx, Pilares.jsx, HistorySection.jsx
├── services/
│   ├── petService.js
│   ├── eventService.js
│   ├── statsService.js
│   └── cloudinaryService.js
└── utils/
    ├── swalHelper.js
    ├── constants.js
    └── cropImage.js
```

---

### Roteamento (`App.jsx`)
| Rota | Componente | Observação |
|------|------------|------------|
| `/home` | `Home/Index` | Página principal pública |
| `/catalogo` | `Catalogo` | Catálogo com filtros e paginação |
| `/denuncia` | `Denuncia` | Central de denúncias |
| `/termos` | `Termos` | Termos de uso + LGPD |
| `/admin` | `AdminHome` | Dashboard admin (sem auth ainda) |
| `/admin/post-pet` | `PostPet` | Cadastrar pet |
| `/admin/edit-pet/:id` | `PostPet` | Editar pet (estado via router) |
| `/admin/post-evento` | `PostEvento` | Cadastrar evento |
| `/admin/edit-evento/:id` | `PostEvento` | Editar evento |
| `*` | 404 page | — |

---

### Componentes Principais

#### `PetCard`
- **Props:** `pet { nome, idade, genero, especie, urlFoto }`, `onOpenModal`
- Exibe imagem 1:1, nome, espécie/gênero/idade
- Botão "CONHECER" abre `PetModal`

#### `PetModal`
- **Props:** `pet`, `show`, `onClose`
- Modal centralizado com imagem + dados + badge de espécie
- Link "Quero Adotar" → WhatsApp

#### `DogSection` / `CatSection`
- **Props:** `pets[]`, `onOpenModal`
- Filtra pets por espécie e renderiza grade de `PetCard`

#### `EventCard`
- **Props:** `evento { url_foto, title, date, horario, descricao }`, `onOpenModal`
- Badge "EVENTO AGENDADO", data formatada, link "SAIBA MAIS"

#### `EventModal`
- **Props:** `evento`, `show`, `onClose`
- Imagem 4:3, data/hora formatada, endereço

#### `PetFilters`
- **Props:** `filters { especie, genero, idade }`, `setFilters`, `onApply`
- 3 grupos: Espécie (Todas/Cão/Gato), Gênero (Todos/Macho/Fêmea), Idade (Todos/Filhote/Adulto)
- Desktop: horizontal | Mobile: Offcanvas lateral
- Aplica filtro na busca paginada

#### `PublicStats`
- Chama `GET /api/estatisticas/publico`
- Exibe: Vidas Salvas, Adotados, Esperando por você

#### `AdminStats`
- Chama `GET /api/estatisticas/dashboard`
- 6 cards: Pets Ativos, Adotados, Aguardando Lar, Total Histórico, Eventos Próximos, Total Eventos

#### `ManagementList`
- **Props:** `title`, `items[]`, `onAdd`, `onEdit`, `onDelete`, `onAdopt`
- Lista scrollável (max 400px) com ações por item
- Avatar 45×45px | Botões: Adotar, Editar, Excluir

#### `PetForm` / `EventoForm`
- Formulário controlado com cropper de imagem (react-easy-crop)
- PetForm: aspect 4:3 | EventoForm: aspect 16:9
- Upload via Cloudinary após confirmar crop
- `savePet` / `updatePet` / `saveEvent` / `updateEvent` via services

#### `PetSkeleton`
- Placeholder animado Bootstrap durante carregamento

#### `ErrorMessage`
- **Props:** `mensagem`, `retry`
- Exibe ícone + mensagem + botão de retry

---

### Lógica de Filtragem e Busca

**`PetCatalog.jsx` (Catálogo público):**
1. Estado: `filters { especie, genero, idade }` + `page`
2. `getPetsPaginados(page, 12, filters.especie)` — 12 pets por página
3. Filtros de gênero/idade aplicados no backend via query params
4. Paginação Bootstrap com navegação por número de página

**`Home/Index.jsx` (Homepage):**
1. `getPets({ status: 'disponivel', paginado: true, size: 8 })` — 4 cães + 4 gatos
2. `getFeaturedEvents(3)` — 3 eventos em destaque

**`AdminHome.jsx` (Painel admin):**
1. `getPets({ status: 'disponivel', paginado: true, size: 50 })` — todos os pets
2. `getEventsPaginados({ page: 0, size: 50 })` — todos os eventos

---

### Services

#### `petService.js`
| Função | Método HTTP | Endpoint |
|--------|-------------|----------|
| `getPets(params)` | GET | `/pets` |
| `getPetsPaginados(page, size, filtros)` | GET | `/pets?paginado=true&...` |
| `savePet(petData)` | POST | `/pets` |
| `updatePet(id, data)` | PUT | `/pets/{id}` |
| `adotarPet(id)` | PATCH | `/pets/{id}/adotado` |
| `deletePet(id)` | DELETE | `/pets/{id}` |

#### `eventService.js`
| Função | Método HTTP | Endpoint |
|--------|-------------|----------|
| `getFeaturedEvents(limit)` | GET | `/eventos` |
| `getEventsPaginados(params)` | GET | `/eventos?paged=true&...` |
| `saveEvent(data)` | POST | `/eventos` |
| `updateEvent(id, data)` | PUT | `/eventos/{id}` |
| `deleteEvent(id)` | DELETE | `/eventos/{id}` |

#### `statsService.js`
| Função | Método HTTP | Endpoint |
|--------|-------------|----------|
| `getDashboardDataPublic()` | GET | `/estatisticas/publico` |
| `getDashboardDataAdmin()` | GET | `/estatisticas/dashboard` |

#### `cloudinaryService.js`
- `uploadImage(file)` → POST para Cloudinary API → retorna URL com `q_auto,f_auto`

---

## 5. Estado da Interface (UI)

### Paleta de Cores

| Variável CSS | Hex | Uso |
|-------------|-----|-----|
| `--primary-color` | `#f39c12` | Cor principal, botões, destaques |
| `--secondary-color` | `#2980b9` | Ações secundárias |
| `--bg-color-ligth` | `#d1eafd` | Fundo seção CommitmentSection |
| `--text-color` | `#333333` | Texto padrão |
| `--background-color` | `#f8f9fa` | Fundo geral |
| `--border-radius-pill` | `8px` | Botões e cards pequenos |
| `--border-radius-lg` | `20px` | Cards grandes e seções |

**Cores complementares:**
| Elemento | Hex |
|----------|-----|
| Footer background | `#1a1a1a` |
| EventCard link "Saiba Mais" | `#E8AC43` |
| Ícone calendário | `#00AEEF` |
| PetPreview background | `#FFFBEB` |
| Botão filtro ativo | `#fbaf03` |
| Status Online | `#28a745` |
| Status Offline | `#dc3545` |
| Instagram gradient | `radial-gradient(circle at 30% 107%, #fdf497, #fd5949, #d6249f, #285AEB)` |
| Facebook | `#1877F2` |

### Padrão Visual
- **Fonte:** Poppins (Google Fonts) — todas as seções
- **Ícones:** Font Awesome 6 (CDN) + Bootstrap Icons
- **Cards:** `border-0`, `shadow-sm`, `border-radius: 20px`
- **Botões:** `border-radius: 8px`, hover com `scale(1.02)` + `box-shadow`
- **Imagens de pet:** proporção 1:1 com `object-fit: cover`
- **Imagens de evento:** proporção 4:3 / 16:9 dependendo do contexto
- **UI Library:** Bootstrap 5 + React Bootstrap

---

## 6. Padrões Arquiteturais Relevantes para a Próxima Fase

### O que já existe
- Soft delete funcional em Pet e Evento
- Paginação e filtragem dinâmica (Specification pattern no backend)
- Upload de imagens via Cloudinary com crop no frontend
- CRUD completo de pets e eventos
- Estatísticas públicas e privadas separadas por endpoint

### O que NÃO existe ainda (Fase de Autenticação)
- Nenhum sistema de login/JWT no backend
- Nenhum contexto de autenticação no frontend
- Rotas `/admin/*` totalmente abertas (sem proteção)
- Sem entidade `Usuario` / `Perfil`
- CORS fixado para `localhost:5173` — precisará de ajuste em produção

### Impactos esperados da fase de Auth
| Área | Impacto |
|------|---------|
| Backend | Adicionar Spring Security + JWT, entidade Usuario, roles |
| Frontend | Adicionar AuthContext, PrivateRoute, tela de Login |
| Rotas | `/admin/*` → protegidas por PrivateRoute |
| CORS | Adicionar URLs de produção |
| Endpoints | POST/PUT/DELETE/PATCH precisarão de Authorization header |

---

## 7. Diagrama de Fluxo de Dados — Cadastro e Exibição de Pet

Fluxo completo desde a seleção da foto até a exibição no catálogo.

```
┌─────────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React)                             │
│                                                                     │
│  [Usuário seleciona arquivo]                                        │
│          │                                                          │
│          ▼                                                          │
│  PetForm.jsx                                                        │
│  ├── Lê o arquivo com FileReader → data URL (base64)                │
│  ├── Exibe react-easy-crop (aspect 4:3, zoom 1–3)                   │
│  └── Ao confirmar crop:                                             │
│       getCroppedImg(imageSrc, pixelCrop)   [cropImage.js]           │
│       └── Canvas API → retorna blob: URL (JPEG)                     │
│                │                                                    │
│                ▼                                                    │
│  cloudinaryService.uploadImage(file)                                │
│  ├── FormData { file, upload_preset }                               │
│  ├── POST https://api.cloudinary.com/v1_1/{CLOUD}/image/upload      │
│  └── Retorna: { secure_url } + withAutoDelivery()                   │
│       → URL final: ...cloudinary.com/.../q_auto,f_auto/foto.jpg     │
│                │                                                    │
│                ▼                                                    │
│  petService.savePet(payload)  ──ou──  petService.updatePet(id, …)   │
│  ├── Payload: { nome, especie, idade, genero, descricao, urlFoto }  │
│  └── POST /api/pets   ──ou──   PUT /api/pets/{id}                   │
└────────────────────────────┬────────────────────────────────────────┘
                             │  HTTP (JSON)
                             ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      BACKEND (Spring Boot)                          │
│                                                                     │
│  PetController                                                      │
│  └── @PostMapping / @PutMapping                                     │
│       │                                                             │
│       ▼                                                             │
│  PetService.salvar() / PetService.atualizar()                       │
│  ├── Normaliza campos (capitaliza strings)                          │
│  ├── salvar(): define ativo=true, status="disponivel"               │
│  └── Persiste via PetRepository.save(pet)                          │
│       │                                                             │
│       ▼                                                             │
│  Tabela `pet` no PostgreSQL (Supabase)                              │
│  ├── urlFoto = "https://res.cloudinary.com/..."  (armazena só URL) │
│  └── Retorna entidade salva → 201 Created / 200 OK                 │
└────────────────────────────┬────────────────────────────────────────┘
                             │  HTTP (JSON)
                             ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React)                             │
│                                                                     │
│  petService.getPets() / getPetsPaginados()                          │
│  └── GET /api/pets?status=disponivel&...                            │
│       │                                                             │
│       ▼                                                             │
│  PetCard.jsx                                                        │
│  └── <img src={pet.urlFoto} />                                      │
│       └── Navegador faz GET direto na URL do Cloudinary             │
│            Cloudinary entrega imagem otimizada (q_auto, f_auto)    │
└─────────────────────────────────────────────────────────────────────┘
```

**Pontos-chave:**
- O Spring Boot **nunca armazena bytes de imagem** — guarda apenas a URL do Cloudinary.
- O crop acontece 100% no cliente via Canvas API, antes do upload.
- A otimização de qualidade/formato (`q_auto,f_auto`) é aplicada pela URL do Cloudinary em tempo de entrega, sem nenhuma lógica extra no backend.
- Em modo de edição (`PUT`), o frontend reenvia a URL existente se o usuário não trocar a foto, preservando a imagem original.

---

## 8. Glossário de Status do Pet

Cada pet possui dois campos que controlam sua visibilidade: `status` (string) e `ativo` (boolean). Ambos atuam em conjunto.

### Estados possíveis

| Status | `ativo` | Visível na API? | Visível no Admin? | Contabilizado nas Estatísticas? | Descrição |
|--------|---------|-----------------|-------------------|---------------------------------|-----------|
| `disponivel` | `true` | **Sim** | **Sim** | Sim — `petsDisponiveis` | Estado padrão após cadastro. Pet aparece no catálogo público e no painel admin. |
| `adotado` | `true` | **Não** (filtrado por padrão) | **Não** (admin busca só `disponivel`) | Sim — `petsAdotados` + `totalPetsHistorico` | Marcado via `PATCH /pets/{id}/adotado`. Pet sai do catálogo mas conta no histórico e nas estatísticas públicas ("Vidas Salvas"). |
| `excluido` | `false` | **Nunca** | **Nunca** | **Não** | Resultado do soft delete (`DELETE /pets/{id}`). A anotação `@SQLRestriction(ativo=true)` faz o Hibernate **ignorar automaticamente** esses registros em todas as queries. O registro existe na tabela bruta do banco, mas é **completamente invisível** para a API. |

### Comportamento do Soft Delete

```
Admin clica "Excluir"
        │
        ▼
DELETE /api/pets/{id}
        │
        ▼
@SQLDelete intercepta → executa:
UPDATE pet SET ativo = false, status = 'excluido' WHERE id = ?
        │
        ▼
@SQLRestriction(ativo = true) ativo em todas as queries JPA
→ pet nunca mais retorna em nenhum endpoint
→ estatísticas NÃO contabilizam pets excluídos
```

> **Conclusão:** `excluido` é uma exclusão **efetiva** para fins de produto — o pet não aparece para ninguém, nem no admin, nem nas estatísticas. O registro permanece na tabela apenas como segurança contra perda acidental de dados; não existe tela ou endpoint que o recupere atualmente.

### Transições de Estado válidas

```
[cadastro] ──→ disponivel
disponivel ──→ adotado     (via PATCH /pets/{id}/adotado)
disponivel ──→ excluido    (via DELETE /pets/{id})
adotado    ──→ excluido    (via DELETE /pets/{id})  ← possível, mas sem UI dedicada
```

Não existe endpoint para reverter `adotado → disponivel` ou `excluido → qualquer estado` na versão atual.

---

## Verificação / Como Testar o Estado Atual

```bash
# Backend — listar pets disponíveis
GET http://localhost:8080/api/pets?status=disponivel&page=0&size=5

# Backend — estatísticas públicas
GET http://localhost:8080/api/estatisticas/publico

# Backend — listar eventos futuros
GET http://localhost:8080/api/eventos

# Frontend — iniciar servidor de dev
cd patudos-react
npm run dev
# Acesse: http://localhost:5173/home
```

# Patudos — Web

Interface web da **Patudos**, plataforma de gestão para ONGs de adoção e resgate animal.

Reúne dois produtos em uma só aplicação: a **vitrine pública**, onde adotantes encontram animais disponíveis e acompanham eventos, e o **painel administrativo**, onde a equipe da organização gerencia o dia a dia — do cadastro dos animais à condução de cada processo de adoção.

Construída com **React 19** e **Vite**, consumindo a [API REST da plataforma](https://github.com/italodavii/Spring_Boot_PATUDOS).

---

## Status do projeto

Em desenvolvimento ativo. A vitrine pública, a área do adotante e o painel administrativo estão implementados e em operação. A evolução em curso prepara a interface para o modelo **multi-tenant**, no qual cada organização terá sua própria vitrine, identidade visual e conjunto de módulos. Veja o [Roadmap](#roadmap).

---

## Stack

| Camada | Tecnologia |
|---|---|
| Biblioteca | React 19 |
| Build | Vite 8 |
| Rotas | React Router 7 |
| UI | Bootstrap 5 + React Bootstrap + Bootstrap Icons |
| Login social | `@react-oauth/google` |
| Imagens | `react-easy-crop` + Cloudinary |
| Feedback | SweetAlert2, `canvas-confetti` |
| Qualidade | ESLint |

---

## Funcionalidades

### Vitrine pública
- **Home** com destaques, estatísticas da organização, seções por espécie e chamadas para ação.
- **Catálogo** de animais com filtros (espécie, gênero, idade), paginação e estados de carregamento com *skeletons*.
- **Detalhe do animal** em modal, com indicadores de cuidados veterinários.
- **Agenda de eventos** com modal de detalhes.
- Páginas de apoio: Sobre, Como Ajudar, Voluntariado, Doação de itens, Denúncia de maus-tratos e Termos.
- Tema claro/escuro com alternância persistida.

### Área do adotante
- Cadastro e login por e-mail/senha ou **conta Google**.
- Verificação de e-mail por código e troca protegida de e-mail pelo perfil.
- **Favoritos** — salvar animais de interesse.
- **Intenção de adoção** — formulário guiado com dados pessoais, endereço, entrevista de triagem e aceite do termo de responsabilidade.
- Perfil com dados pessoais, endereço e acompanhamento das solicitações.

### Painel administrativo
- **Dashboard** com KPIs, gráfico de distribuição por espécie, agenda de eventos e animal em destaque.
- **Gestão de animais e eventos** — cadastro e edição com pré-visualização em tempo real e recorte de imagem antes do upload.
- **Fila de intenções** — análise das fichas de adoção com aprovação e recusa.
- Layout próprio, com sidebar e navegação separada da vitrine.

---

## Como rodar localmente

### Pré-requisitos
- Node.js 20+
- A [API](../Spring%20JPA%20-%20Patudos) rodando (por padrão em `http://localhost:8081`)

### 1. Instale as dependências

```bash
npm install
```

### 2. Configure as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
VITE_API_BASE_URL=http://localhost:8081/api
VITE_GOOGLE_CLIENT_ID=seu-client-id.apps.googleusercontent.com
VITE_CLOUDINARY_CLOUD_NAME=seu-cloud-name
VITE_CLOUDINARY_UPLOAD_PRESET=seu-preset-unsigned
```

| Variável | Descrição |
|---|---|
| `VITE_API_BASE_URL` | URL base da API, incluindo `/api` |
| `VITE_GOOGLE_CLIENT_ID` | Client ID do OAuth Google (deve ser o mesmo configurado na API) |
| `VITE_CLOUDINARY_CLOUD_NAME` | Nome da conta no Cloudinary |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Preset *unsigned* para upload direto do navegador |

### 3. Suba o servidor de desenvolvimento

```bash
npm run dev
```

A aplicação fica disponível em **http://localhost:5173**.

> Essa origem já vem liberada no CORS da API em ambiente de desenvolvimento.

### Demais comandos

```bash
npm run build     # build de produção
npm run preview   # pré-visualiza o build
npm run lint      # análise estática com ESLint
```

---

## Rotas

### Públicas
`/` e `/home` · `/catalogo` · `/sobre` · `/voluntario` · `/como-ajudar` · `/doacao` · `/denuncia` · `/termos`

### Autenticadas
`/perfil` · `/quero-adotar/:id`

### Administrativas (`ADMIN`)
`/admin` · `/admin/intencoes` · `/admin/post-pet` · `/admin/edit-pet/:id` · `/admin/post-evento` · `/admin/edit-evento/:id`

O controle de acesso é feito pelos componentes `RequireAuth` e `RequireAdmin`, que envolvem as rotas protegidas e redirecionam quem não tem permissão.

---

## Estrutura do projeto

```
src/
├── components/    # Componentes por domínio (Admin, Auth, Pets, Event, Layout...)
├── context/       # AuthContext + guardas de rota
├── pages/         # Páginas de cada rota
├── services/      # Chamadas à API e upload ao Cloudinary
├── utils/         # Helpers: tema, recorte de imagem, alertas, constantes
├── App.jsx        # Definição das rotas
└── main.jsx       # Ponto de entrada
```

### Como a comunicação com a API funciona

Cada domínio tem seu módulo em `services/`. O `authService` guarda o token JWT e expõe um helper `authHeader()` que os demais serviços usam para assinar as requisições protegidas. As imagens não passam pela API: são enviadas direto do navegador ao Cloudinary pelo `cloudinaryService`, que devolve a URL otimizada (`q_auto,f_auto`) já pronta para ser salva junto do registro.

---

## Roadmap

A interface evolui para atender o modelo **multi-tenant** da plataforma, no qual várias organizações compartilham a mesma base de código — cada uma com sua vitrine, sua marca e seus módulos.

**Plataforma**
- [ ] Vitrine pública por organização (`/ong/:slug`) e landing da plataforma na raiz
- [ ] Tematização dinâmica (logo e cores por organização) via CSS variables
- [ ] Renderização condicional de telas conforme os módulos ativos
- [ ] Fluxo de cadastro autônomo de novas organizações
- [ ] Conteúdo institucional editável pela própria organização

**Experiência**
- [ ] SEO e metatags dinâmicas para compartilhamento de animais
- [ ] Compartilhamento social com imagem gerada
- [ ] Evolução para PWA

---

## Licença

Projeto privado — todos os direitos reservados. Não é open source. Veja [LICENSE](LICENSE).

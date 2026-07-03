# Planejamento de Features — Patudos da Rua

Documento vivo de roadmap. Cada feature planejada vira uma seção abaixo, com seu
status. Mantido no repositório do front para que nenhum planejamento se perca.
(O backend fica em outro repo: `italodavii/Spring_Boot_PATUDOS`.)

## Índice

| # | Feature | Status |
|---|---------|--------|
| 1 | Autenticação + Perfis, Favoritos e Intenção de Adoção | ✅ Fases 1–3 implementadas e verificadas e2e (local, não deployadas) |

---

# 1. Autenticação + Perfis, Favoritos e Intenção de Adoção

> Status: **Planejado** — aprovado pelo dono, aguardando início da implementação.
> Entrega **faseada**: Fase 1 → Fase 2 → Fase 3 (cada fase testada/entregue antes da próxima).

## Contexto
O site hoje não tem autenticação: `/admin` é uma **rota pública aberta** (qualquer um
acessa o painel) e não há usuários. Esta feature introduz login/cadastro com dois perfis
(ADMIN da ONG e ADOTANTE/USER), protege o painel, cria a página de perfil do adotante, e
adiciona engajamento (favoritar pets, intenção de adoção com termo) + gestão dessas
intenções no admin.

Decisões aprovadas pelo dono:
- **Email + senha** (hash BCrypt, token **JWT**). O cadastro ganha um campo senha (Nome, Email, Telefone, Senha).
- **Spring Security + JWT** no backend.
- **Entrega faseada** (Fase 1 → 2 → 3).

Estado atual (confirmado): backend sem nenhum security/User (entidades só Pet/Evento;
`CorsConfig` global existe); front sem nada de auth (só `theme.js` usa localStorage).
`PetCard` não tem coração; `PetModal` tem "Quero Adotar" apontando pra `wa.me`;
`Termos.jsx` é a página de Termos/Privacidade do site (≠ termo de adoção, que será novo).

> Nota: havia mudanças não commitadas de uma tarefa anterior (tags veterinárias, dark mode,
> filtros do catálogo) nos dois repos. Não bloqueiam este plano, mas devem ser
> commitadas/deployadas em algum momento.

## Arquitetura geral
- **Token JWT** no `localStorage` (mesmo padrão de persistência do `theme.js`). Enviado em `Authorization: Bearer <token>`.
- **AuthContext** (React) como fonte única de verdade: `user`, `token`, `isAuthenticated`, `isAdmin`, `login()`, `register()`, `logout()`, `openAuthModal()`. Ao montar, se há token, chama `GET /api/auth/me`.
- Backend stateless; `SecurityFilterChain` com matchers de path/role. **CORS** reusa o `CorsConfig` existente (precisa ser habilitado dentro do filter chain).
- Roles: `ADMIN`, `USER`.

## FASE 1 — Autenticação, perfis e proteção ✅ IMPLEMENTADA (verificada local; pendente deploy)

> Backend: `pom` (security+jjwt), `Role`, `Usuario`, `UsuarioRepository`, `security/` (JwtService, JwtAuthenticationFilter, CustomUserDetailsService), `config/SecurityConfig` (401 no entry point / 403 no accessDenied via `setStatus` — **não** `sendError`, que faz forward pro /error e mascara o 403), `CorsConfig` virou `CorsConfigurationSource`, `AuthService` + `AuthController` (register/login/me GET+PATCH), `AdminSeeder`, props jwt/admin. Front: `AuthContext` (+ RequireAuth/RequireAdmin), `authService`, `AuthModal`, Navbar (Login/Perfil/Painel), Footer (WhatsApp), `pages/Perfil`, `App` (guards), `authHeader()` nas mutações + no `getDashboardDataAdmin`. **Deploy pendente:** setar `JWT_SECRET`/`ADMIN_EMAIL`/`ADMIN_PASSWORD` no Railway + push dos 2 repos. (Detalhe abaixo era o plano.)

### Backend (`Spring JPA - Patudos`)
- **`pom.xml`**: adicionar `spring-boot-starter-security` e JJWT (`io.jsonwebtoken:jjwt-api/impl/jackson`, ~0.12.x).
- **`model/Usuario.java`** (entidade nova): `id`, `nomeCompleto`, `email` (unique), `telefone`, `senhaHash`, `role` (enum `Role`), `receberEmails` (boolean, `@ColumnDefault("true")`), `criadoEm` (`@CreatedDate`), **+ endereço (todos nullable, NÃO pedidos no cadastro):** `cidade`, `logradouro`, `numero`, `bairro`, `cep`. Enum `model/Role.java` (`ADMIN`, `USER`).
  - **Cadastro coleta só:** `nomeCompleto`, `email`, `telefone`, `senha`. Endereço é coletado na intenção de adoção (Fase 3) e fica editável no perfil — decisão de LGPD/minimização (não coletar endereço de quem só navega/favorita).
- **`repository/UsuarioRepository.java`**: `findByEmail`, `existsByEmail`.
- **Segurança** (pacote `security/`):
  - `JwtService` — gera/valida token (subject = email; claim `role`); usa `jwt.secret`/`jwt.expiration` de `application.properties` (`${JWT_SECRET:...}`).
  - `JwtAuthenticationFilter extends OncePerRequestFilter` — lê o Bearer, valida, popula o `SecurityContext`.
  - `CustomUserDetailsService implements UserDetailsService` — carrega por email.
  - `config/SecurityConfig` — `SecurityFilterChain`: CSRF off, sessão STATELESS, `http.cors()` (usa o `CorsConfig`), adiciona o filtro JWT, e os matchers:
    - **permitAll**: `POST /api/auth/**`, `GET /api/pets/**`, `GET /api/eventos/**`, `GET /api/estatisticas/publico`, `OPTIONS /**`.
    - **hasRole ADMIN**: `POST/PUT/DELETE/PATCH /api/pets/**`, mutações de `/api/eventos/**`, `GET /api/estatisticas/dashboard`.
    - **authenticated**: `GET /api/auth/me`.
  - `PasswordEncoder` (BCrypt) bean.
  - **Crítico**: hoje os GETs públicos do catálogo/home não têm auth — os matchers `permitAll` acima precisam estar certos senão o site público quebra.
  - **Entry point 401**: configurar `AuthenticationEntryPoint` para retornar **401 limpo** (não 403/500) em token inválido/expirado.
- **`controller/AuthController.java`**: `POST /api/auth/register` (nome, email, telefone, senha → cria USER, retorna token), `POST /api/auth/login` (email, senha → token), `GET /api/auth/me` (usuário atual). DTOs `dto/auth/*` (RegisterRequest, LoginRequest, AuthResponse, UsuarioDTO — **nunca** expor `senhaHash`).
- **Seed do admin**: `CommandLineRunner` cria um ADMIN se não existir, lendo `ADMIN_EMAIL`/`ADMIN_PASSWORD` do ambiente (configurar no Railway).

### Frontend (`ONG-patudo-da-rua`)
- **`context/AuthContext.jsx`** (+ `useAuth` hook) — estado/ações acima; persiste token no localStorage; `RequireAdmin`/`RequireAuth` wrappers de rota. **Validação na carga:** ao montar, se há token, chama `GET /api/auth/me`; se a resposta for **401** (token expirado/inválido), **limpa o localStorage imediatamente e zera o estado, sem retry** (evita loop de requisições).
- **`services/authService.js`** — `register`, `login`, `me`. Helper **`authHeader()`** (lê o token) a ser usado nas chamadas protegidas.
- **`services/petService.js` / `eventService.js`** — incluir `authHeader()` nas **mutações** (save/update/delete/adotar/eventos), que agora exigem ADMIN.
- **`components/Auth/AuthModal.jsx`** — modal centralizado com **Login** (email+senha) e **Cadastro** (nome, email, telefone, senha) lado a lado / abas. Sucesso → guarda token, atualiza contexto, fecha.
- **`components/Layout/Navbar.jsx`** — trocar o botão **"Contato" por "Login"** (abre `AuthModal`) quando deslogado; logado USER → **"Meu Perfil"** (`/perfil`) + sair; logado ADMIN → link "Painel" (`/admin`) + sair.
- **`components/Layout/Footer.jsx`** — como o Login ocupa o lugar do "Contato", **mover o canal de contato (WhatsApp `wa.me/47989134439`) para o rodapé**.
- **`pages/Perfil/Perfil.jsx`** (rota `/perfil`, protegida) — 4 seções: **Meus Dados** (nome, telefone, "Membro desde {mês de criadoEm}" + **endereço editável** — cidade, logradouro, número, bairro, CEP, opcionais), **Pets Favoritos** (placeholder na Fase 1), **Meu Pet Adotado** (placeholder "em breve"), **Configurações** (toggle `receberEmails` → `PATCH /api/auth/me`). Endereço editável aqui (não é pedido no cadastro).
- **`App.jsx`** — envolver em `<AuthProvider>`; rota `/perfil` (RequireAuth) e **proteger `/admin/*` com `RequireAdmin`** (redireciona deslogado/USER pra home + abre modal).

### Verificação Fase 1
Back local contra Postgres (porta app 8081, Postgres docker 5433) ou deploy no Railway;
front no preview (porta 5173, CORS). Testar: registrar USER, login USER e ADMIN (seed),
navbar muda (Login → Meu Perfil/Painel), **`/admin` redireciona** USER/deslogado, perfil
mostra "Membro desde ...", toggle de email persiste, e o **catálogo/home públicos continuam
abrindo sem login**. `npm run build` + `mvn compile`.

## FASE 2 — Favoritos (coração) — ✅ IMPLEMENTADA (verificada local, não deployada)
- **Backend** (`Spring JPA - Patudos`): entidade `model/Favorito.java` (usuario + pet `@ManyToOne`, `criadoEm`, unique `usuario_id+pet_id`), `repository/FavoritoRepository.java`, `service/FavoritoService.java`, `controller/FavoritoController.java`. Endpoints (autenticado): `GET /api/favoritos` (retorna `List<Pet>` completos, filtrando pets soft-deletados via `@SQLRestriction`) e **`POST /api/favoritos/{petId}` TOGGLE** (retorna `{petId, favorito}`). `SecurityConfig` ganhou matcher explícito `/api/favoritos/** → authenticated`. `ddl-auto=update` cria a tabela `favorito`.
- **Frontend**: `services/favoritoService.js` (`getFavoritos`, `toggleFavorito`). `AuthContext` carrega `favoritoIds` (Set) na sessão (me/login) e expõe `isFavorito`/`toggleFavorito`/`carregarFavoritos`. Coração sobreposto na foto do `PetCard` (canto sup. dir., `stopPropagation`, `fas/far fa-heart`): deslogado → `openAuthModal('login')`; logado → toggle via API. Seção **"Pets Favoritos"** do `Perfil.jsx` lista os pets favoritados (thumb + nome + remover), com badge "Adotado" quando aplicável.
- **Gotchas (pegos no teste e2e):**
  1. `Pet` tem `@SQLRestriction("ativo = true")`. Um `@ManyToOne` (eager) para um pet soft-deletado **lança exceção** ao carregar o `Favorito` (não devolve null) → `GET /favoritos` dava **500**. Fix: `FavoritoService.listar` **não** navega a associação — `FavoritoRepository.findPetIdsByUsuario` projeta só `f.pet.id` (coluna FK, sem join na PET) e os pets são carregados via `PetRepository.findAllById`, que aplica o `@SQLRestriction` e descarta os excluídos.
  2. `ResponseStatusException` (ex.: 404 de pet inexistente) vinda de um controller faz dispatch interno pro `/error`, que re-entra na cadeia como anônimo e seria mascarado como **401**. Fix: `.requestMatchers("/error").permitAll()` no `SecurityConfig` (mesma família do gotcha `setStatus` da Fase 1).
- **Teste e2e completo (verificado):** backend via curl (registrar/login/toggle on/off/listar/404/401 + caso de borda soft-delete → []) e UI via preview (coração deslogado abre modal → login → favoritar acende → reload persiste → perfil lista → remover esvazia). Builds OK: `npm run build` ✓ e `mvnw compile` EXIT=0.

## FASE 3 — Intenção de adoção: termo + entrevista de triagem + gestão no admin — ✅ IMPLEMENTADA (verificada e2e, não deployada)

> **Implementação entregue.** Backend (`Spring JPA - Patudos`): `model/StatusIntencao.java` (PENDENTE/APROVADA/RECUSADA), `model/IntencaoAdocao.java` (FKs LAZY usuario/pet + **snapshots** de adotante/pet/endereço + colunas estruturadas da entrevista + status), `repository/IntencaoAdocaoRepository.java`, `dto/intencao/{CriarIntencaoRequest,IntencaoDTO}.java`, `service/IntencaoAdocaoService.java` (valida termo + obrigatórias + condicionais; salva endereço de volta no perfil), `controller/IntencaoAdocaoController.java`. Endpoints: `POST /api/intencoes` (USER), `GET /api/intencoes` + `GET /api/intencoes/pendentes/count` (ADMIN), `PATCH /api/intencoes/{id}/aprovar|recusar` (ADMIN). Também adicionado **`GET /api/pets/{id}`** (público) para a tela suportar link direto/refresh. Matchers no `SecurityConfig`. Front: `utils/termoAdocao.js`, `utils/intencaoOptions.js` (códigos+labels+flag `risco`), `services/intencaoService.js`, `pages/Adocao/QueroAdotar.jsx` (3 blocos, escolhas NÃO pré-selecionadas, botão travado até completo), `PetModal` "Quero Adotar" (deslogado→login, logado→`/quero-adotar/:id`), `pages/Admin/Intencoes.jsx` (lista + Ficha do Adotante com alertas vermelhos), `AdminSidebar` (item + badge pendentes **ao vivo** via evento `intencoes:changed`), rotas no `App.jsx`.
>
> **Decisão-chave (lição da Fase 2):** a `IntencaoAdocao` **snapshota** adotante/pet/endereço no envio. A ficha do admin nunca navega a associação `Pet` (que tem `@SQLRestriction` e estouraria se o pet fosse excluído) — verificado: soft-deletar o pet mantém a ficha intacta (`petNome` preservado, sem 500). `IntencaoDTO.de` usa `getPet().getId()` no proxy lazy (não inicializa → não dispara o restriction).
>
> **Teste e2e (verificado):** backend via curl — POST 201 + condicionais, validações 400 (sem termo / alugado sem autorização), GET lista/count (admin), segurança (USER GET→403, sem token→401, USER aprovar→403), aprovar→APROVADA + count decrementa, pet inexistente→404, robustez pós soft-delete→200. UI via preview — "Quero Adotar" deslogado→login; link direto `/quero-adotar/7` carrega pet via `getPetById`; botão Enviar travado→habilita ao completar; envio→sucesso→`/perfil`; USER barrado em `/admin/intencoes`→`/home`; ficha mostra adotante/telefone/endereço + 4 alertas corretos; aprovar via SweetAlert→Aprovada; badge pendentes atualiza ao vivo (1→0). Builds: `npm run build` ✓ e `mvnw compile` EXIT=0.

### Especificação original

A tela **`/quero-adotar/:id`** (RequireAuth) tem **3 blocos sequenciais**.

### Bloco 1 — Termo de Responsabilidade
Caixa de texto rolável com o termo + checkbox obrigatório "Li e concordo". Guardar o texto numa constante reutilizável (ex.: `utils/termoAdocao.js`).

> **TERMO DE ADOÇÃO RESPONSÁVEL E COMPROMISSO**
> Ao enviar esta solicitação de intenção de adoção, declaro estar ciente e de acordo com as seguintes condições de bem-estar para com o animal escolhido:
> 1. **Compromisso de Proteção:** garantir as condições de dignidade do animal — abrigo seguro (casa ou apartamento telado/fechado, sem rotas de fuga), alimentação de qualidade e água limpa constante.
> 2. **Cuidados de Saúde:** fornecer assistência veterinária sempre que necessário, mantendo vacinas e vermifugação em dia conforme orientação veterinária.
> 3. **Guarda Responsável:** jamais abandonar, acorrentar de forma permanente, isolar ou submeter o animal a maus-tratos. Estou ciente de que o abandono de animais é crime previsto na Lei Federal nº 9.605/98.
> 4. **Acompanhamento da ONG:** autorizar a equipe da Patudos da Rua a realizar visitas virtuais ou presenciais pós-adoção, mediante aviso prévio, para acompanhar a adaptação do pet.
> 5. **Devolução Responsável:** caso ocorra algum imprevisto de força maior que impossibilite a permanência do animal sob minha tutela, comprometo-me a **não** repassá-lo a terceiros nem abandoná-lo, mas a entrar em contato imediato com a ONG para devolvê-lo de forma segura.
>
> Declaro que os dados informados no meu perfil são verdadeiros e que possuo condições financeiras e psicológicas para arcar com os custos de manutenção de uma vida animal. **Estou ciente de que esta é uma intenção de adoção, sujeita à análise e aprovação da ONG.**

### Bloco 2 — Entrevista de triagem
**Todas as perguntas da entrevista são obrigatórias.** As condicionais (autorização do proprietário; vacinação dos animais) tornam-se obrigatórias apenas quando exibidas. A obrigatoriedade controla o botão de envio.

**Endereço (para a visita domiciliar)** — sub-bloco obrigatório no topo, com `logradouro`, `numero`, `bairro`, `cidade`, `cep`. **Pré-preenchido** com o endereço do perfil (se houver); ao enviar, é **salvo de volta no perfil** do usuário (`PATCH /api/auth/me`), pra não digitar de novo numa próxima adoção. (Não é coletado no cadastro — só aqui, onde a ONG precisa dele.)

**A. Estrutura do lar e rotina** (múltipla escolha, obrigatórias)
- Tipo de residência: Casa | Apartamento
- Imóvel seguro (telas nas janelas/sacadas ou muros altos sem rota de fuga): Sim, totalmente seguro/telado | Não possui atualmente
- Posse do imóvel: Próprio | Alugado → **se Alugado**, pergunta condicional obrigatória: "O proprietário autoriza animais? Sim | Não"
- Tempo sozinho por dia: Menos de 4h | 4–8h | Mais de 8h

**B. Histórico com pets**
- Já possui outros animais? Não possuo | Cachorro(s) | Gato(s) | Outros
- **Se possui**, obrigatória: "São/eram vacinados e castrados? Sim, todos | Alguns | Não"
- Todos em casa concordam com o novo pet? Sim, todos aprovam | Há divergências

**C. Planejamento de futuro** (texto curto, obrigatórios)
- O que acontece com o pet em viagens ou mudança de cidade/estado?
- Em problemas de comportamento na adaptação (morder móvel, urinar em local errado), como pretende lidar?

(Opcional, não faz parte da triagem) Mensagem livre: "Por que quer adotar este pet?" — um toque pessoal; não bloqueia o envio.

### Bloco 3 — Envio
Botão "Enviar Intenção" **desabilitado** até: termo aceito **E** todas as obrigatórias respondidas → `POST /api/intencoes`.

### Backend
- Entidade `IntencaoAdocao`: `usuario`(FK), `pet`(FK), `termoAceito`, `mensagem`(text, opcional), `status` (enum `PENDENTE/APROVADA/RECUSADA`), `criadoEm`, **+ campos da entrevista em colunas estruturadas** (decisão travada — padrão profissional aqui; facilitam a ficha e a detecção de alertas no admin): `tipoResidencia`, `imovelSeguro`, `tipoPosse`, `alugadoAutorizaPets` (nullable), `tempoSozinho`, `outrosAnimais`, `animaisVacinadosCastrados` (nullable), `familiaDeAcordo`, `planoViagemMudanca`(text), `planoComportamento`(text). Tabela nova → `ddl-auto` cria tudo.
- Endpoints: `POST /api/intencoes` (USER), `GET /api/intencoes` + `GET /api/intencoes/pendentes/count` (ADMIN), `PATCH /api/intencoes/{id}/aprovar` e `/recusar` (ADMIN).
- **"Quero Adotar"** no `PetModal`: deslogado → `openAuthModal()`; logado → navega pra `/quero-adotar/:id`.

### Admin — "Ficha do Adotante"
Nova aba **"Intenções de Adoção"** no `AdminSidebar` com **badge vermelho** (`pendentes/count`). Lista as solicitações; ao abrir uma, a **Ficha do Adotante** mostra: dados básicos (nome, telefone) + **endereço completo** (logradouro, número, bairro, cidade, CEP — para a visita), confirmação do termo aceito, e o questionário respondido. **Alertas visuais (vermelho)** destacam respostas de risco para triagem rápida: imóvel não seguro, mais de 8h sozinho, alugado sem autorização do proprietário, animais não vacinados/castrados, divergências na família. Ações: **aprovar/recusar**. (Vincular aprovação ao status `adotado` do pet e ao "Meu Pet Adotado" fica para depois — fora do escopo agora.)

---

# Feature 2 — Auth Avançada: Verificação de e-mail + Esqueci a senha + Login Google

> **Decisão:** abandonada a ideia de "senha temporária"; unificado num mecanismo de **código (OTP) de 6 dígitos por e-mail**, reaproveitado pela verificação de e-mail e pela recuperação de senha.

**Infra compartilhada (implementada):** `model/CodigoVerificacao` (+ enum `TipoCodigo` VERIFICACAO_EMAIL/RESET_SENHA) — código de 6 díg. com **hash BCrypt**, expiração 15min, máx. 5 tentativas, cooldown 60s; `repository/CodigoVerificacaoRepository`; `service/CodigoVerificacaoService` (`gerarEEnviar` sem cooldown p/ ações deliberadas; `reenviar` com cooldown; `validar`); `service/email/EmailService` + `EmailServiceLogDev` (dev: loga no console) / `EmailServiceSmtp` (prod, `@ConditionalOnProperty app.email.enabled`). `Usuario` ganhou `emailVerificado`, `googleId`, e `senhaHash`/`telefone` viraram nullable (p/ contas Google).

## FASE A — Verificação de e-mail — ✅ IMPLEMENTADA (verificada e2e, não deployada)
- Cadastro cria conta `emailVerificado=false` e dispara código (login imediato, **não bloqueia**). `UsuarioDTO.emailVerificado` exposto.
- Endpoints (`AuthController`): `POST /api/auth/verificar-email {codigo}`, `POST /api/auth/reenviar-codigo`, `PATCH /api/auth/email {novoEmail}` (autenticados). **Troca de e-mail reemite o token** (o e-mail é o subject do JWT — senão deslogaria).
- **Gate de ação sensível** (front + backend): `POST /api/intencoes` exige `emailVerificado` (403 senão); no front `PetModal` e `QueroAdotar` redirecionam ao perfil com aviso.
- **Perfil:** banner "Confirme seu e-mail" (código + reenviar) + `AlterarEmailPerfil` (selo verificado/não verificado).
- **Troca de e-mail (revisado jun/2026 — "fluxo Agora"):**
  - **Não verificado:** campo editável, troca **direta** (`PATCH /api/auth/email`, dispara novo código). `PATCH /email` numa conta já verificada → **409** (deve usar o fluxo protegido).
  - **Verificado:** campo **read-only** + "Alterar"; fluxo protegido em 2 passos: `POST /api/auth/email/solicitar` (confirma identidade — **senha atual** p/ contas de senha **ou reautenticação Google** p/ contas Google; grava `emailPendente`; código vai ao **novo** e-mail; **avisa o e-mail antigo**) → `POST /api/auth/email/confirmar` (valida código, promove `email=emailPendente`, **reemite token**). `+ /email/reenviar` e `/email/cancelar`. `Usuario.emailPendente`; `UsuarioDTO` expõe `emailPendente` e `temSenha`. Componente `components/Auth/AlterarEmailPerfil.jsx`. **Verificado e2e** (caminho senha; Google reauth implementado, clique real depende do dono).
  - **NÃO implementado (decisão do dono):** "Estratégia B" (suporte/CPF) e a **contenção de e-mail vulnerável** (reverter troca, congelar conta, logout forçado). **Pré-requisito quando for fazer:** como o JWT é *stateless*, "logout forçado / revogar sessões" exige um **`securityStamp`/`tokenVersion`** no `Usuario` dentro do JWT.

## FASE B — Esqueci minha senha (OTP) — ✅ IMPLEMENTADA (verificada e2e, não deployada)
- `POST /api/auth/forgot-password {email}` (**permitAll**, sempre 204 anti-enumeração, usa `reenviar` c/ cooldown) e `POST /api/auth/reset-password {email,codigo,novaSenha}` (**permitAll**, valida o código RESET_SENHA, grava nova senha, código **uso único**).
- Front: link "Esqueci minha senha" no `AuthModal` → fluxo 2 passos (e-mail → código + nova senha + confirmar, reusando `CampoSenha`).

## FASE C — Login com Google — ✅ IMPLEMENTADA (verificada no que é automatizável; falta só o clique real do Google pelo dono)
- Backend: dep `com.google.api-client:google-api-client`; `security/GoogleTokenVerifier` (valida assinatura/audience/expiração via `GoogleIdTokenVerifier`); `POST /api/auth/google {idToken}` (**permitAll**) → `AuthService.loginComGoogle` **vincula por e-mail** (existe → seta `googleId`+`emailVerificado=true`; senão cria conta Google verificada, sem senha/telefone). `login()` por senha em conta só-Google → **409** ("usa login com o Google"). `CustomUserDetailsService` usa **placeholder** quando `senhaHash==null` (senão o `new User(...)` quebraria em toda req autenticada de conta Google). `google.client-id` no `application.properties` (default = Client ID do dono, é público).
- Front: `@react-oauth/google` (`GoogleOAuthProvider` no `main.jsx`, `VITE_GOOGLE_CLIENT_ID` no `.env`); botão `<GoogleLogin>` no `AuthModal` (envia `credential`/ID token → `authService.loginGoogle` → `AuthContext.loginComGoogle`).
- **Verificado (curl/UI):** token inválido→401; conta só-Google: login por senha→409 amigável e **requisições autenticadas funcionam** (JWT forjado c/ segredo dev → `/me`/favoritos 200); regressão senha OK; botão Google renderiza (iframe accounts.google.com). **Pendente (só o dono faz):** o clique real "Entrar com Google" no navegador (não posso digitar credenciais Google) → cria/vincula a conta de verdade.
- **Bug transversal corrigido junto:** `parseError`/`lerErro` no front usavam `body.error` (nome do status em inglês do Spring, ex.: "Conflict") e isso **sobrescrevia todos os fallbacks em PT**. Removido — agora as mensagens de erro do app inteiro aparecem em português.

### Gotchas (lições do projeto)
- **Migração nullability:** `senhaHash`/`telefone` viraram nullable, mas o `ddl-auto=update` **não** remove o `NOT NULL` de coluna existente — em dev rodar `ALTER TABLE usuario ALTER COLUMN senha_hash DROP NOT NULL;` (e `telefone`) **antes** da Fase C; em prod a tabela nasce certa. (Na Fase A/B não deu problema porque o cadastro ainda preenche os dois.)
- **Porta 8081 ocupada:** matar processo antigo antes de subir (vários falsos "exit 1" são só o backend anterior sendo morto).

---

## Cross-cutting / deploy
- **Env vars novas (Railway)**: `JWT_SECRET` (segredo forte), `ADMIN_EMAIL`, `ADMIN_PASSWORD`. **Feature 2:** `APP_EMAIL_ENABLED=true`, `APP_FROM_EMAIL`, `SPRING_MAIL_HOST`/`SPRING_MAIL_PORT`/`SPRING_MAIL_USERNAME`/`SPRING_MAIL_PASSWORD` (creds SMTP do Resend/SendGrid), e (Fase C) `GOOGLE_CLIENT_ID`. **Vercel:** `VITE_GOOGLE_CLIENT_ID`. `application.properties` lê com defaults de dev (`app.email.enabled=false` → códigos no console).
- **`ddl-auto=update`** cria as tabelas `usuario` (+ `favoritos`, `intencao_adocao` nas fases seguintes) automaticamente no deploy.
- **CORS + Security**: garantir `http.cors()` no filter chain e OPTIONS liberado.
- **Deploy por fase**: backend → Railway (branch `migracao-postgres-railway`), front → Vercel (branch `Patudos-react`).

# Guia de Deploy — Patudos da Rua

Backend (Spring Boot) → **Railway** · Front (React/Vite) → **Vercel** · Banco → **Postgres (Railway)**.

> **Regra de ouro:** segredos (senha do banco, `JWT_SECRET`, senha do admin, API key do Resend) vão **só nos painéis** (Railway/Vercel), **nunca** no Git. Os `.env.example` listam os nomes; os valores reais ficam nos painéis.

---

## Ordem do deploy (por causa das URLs cruzadas)
O front precisa da URL do backend e o backend precisa da URL do front. Faça assim:

1. **Deploy do backend** (Railway) → anote a URL pública (ex.: `https://xxx.up.railway.app`).
2. **Configure o front** (`VITE_API_BASE_URL = <url-railway>/api`) e **deploy do front** (Vercel) → anote a URL (ex.: `https://patudos.vercel.app`).
3. **Volte ao Railway** e ajuste `CORS_ALLOWED_ORIGINS` com a URL real do Vercel (redeploy do backend).
4. **Google Cloud Console** → adicione as origens de produção (ver seção Google).

---

## 1) Backend — Railway (branch `migracao-postgres-railway`)
Já existe `Dockerfile` (build Maven Java 21 → runtime Corretto 21). O Railway injeta `PORT` automaticamente.

**Variáveis de ambiente (Service → Variables):**

| Variável | Valor | Segredo? |
|---|---|---|
| `SPRING_PROFILES_ACTIVE` | `prod` | — |
| `DB_URL` | `jdbc:postgresql://<host>:<port>/<db>` (do plugin Postgres do Railway) | — |
| `DB_USER` | usuário do banco | — |
| `DB_PASSWORD` | senha do banco | **sim** |
| `CORS_ALLOWED_ORIGINS` | `https://<seu-front>.vercel.app,https://*.vercel.app` | — |
| `JWT_SECRET` | string aleatória ≥ 32 bytes | **sim** |
| `ADMIN_EMAIL` | e-mail do admin | — |
| `ADMIN_PASSWORD` | senha forte do admin | **sim** |
| `ADMIN_NOME` | nome do admin | — |
| `APP_EMAIL_ENABLED` | `true` | — |
| `APP_FROM_EMAIL` | o Gmail da ONG (mesmo do username) | — |
| `SPRING_MAIL_HOST` | `smtp.gmail.com` | — |
| `SPRING_MAIL_PORT` | `587` | — |
| `SPRING_MAIL_USERNAME` | Gmail da ONG | — |
| `SPRING_MAIL_PASSWORD` | **Senha de app** do Gmail (16 caracteres) | **sim** |
| `GOOGLE_CLIENT_ID` | `...apps.googleusercontent.com` | — (público) |

Notas:
- **`SPRING_PROFILES_ACTIVE=prod` (fail-fast de segredos):** com o profile `prod`, o `application-prod.properties` remove os defaults de dev de `DB_URL/DB_USER/DB_PASSWORD`, `JWT_SECRET` e `ADMIN_PASSWORD`. Se qualquer um faltar, **o deploy falha** (não sobe com credencial pública de dev). Garanta que todos estejam setados.
- `ddl-auto=update` (default) cria/atualiza as tabelas no 1º deploy (banco novo nasce com o schema certo). Depois de estável, dá pra trocar para `validate` (env `DDL_AUTO=validate`).
- **E-mail (ATUAL): Gmail + Senha de app.** Como ainda não há domínio próprio, usamos o SMTP do Gmail (envia a qualquer destinatário, grátis). Requer 2FA na conta Google e uma "Senha de app" (Conta Google → Segurança → Senhas de app). Porta 587 com STARTTLS (já configurado).
- **🗓️ PENDÊNCIA / FUTURO: migrar para Resend com domínio verificado.** Quando a ONG tiver um domínio (ex.: `patudosdarua.com.br`) verificado no Resend (DNS), trocar só as vars de e-mail (`SPRING_MAIL_HOST=smtp.resend.com`, `SPRING_MAIL_USERNAME=resend`, `SPRING_MAIL_PASSWORD=<API key re_...>`, `APP_FROM_EMAIL=nao-responder@dominio`). **Não muda nada no código** — é provider-agnóstico (SMTP). Mais profissional e com melhor entregabilidade.

## 2) Front — Vercel (branch `Patudos-react`)
- **Framework preset:** Vite. **Build:** `vite build`. **Output:** `dist`. (auto-detectado)
- `vercel.json` já adiciona o fallback SPA (todas as rotas → `index.html`) — sem ele, refresh em `/perfil`, `/catalogo` etc. dá 404.

**Variáveis (Project → Settings → Environment Variables, escopo Production):**

| Variável | Valor |
|---|---|
| `VITE_API_BASE_URL` | `https://<seu-backend>.up.railway.app/api` |
| `VITE_GOOGLE_CLIENT_ID` | `...apps.googleusercontent.com` (mesmo do back) |
| `VITE_CLOUDINARY_CLOUD_NAME` | `dvtqnwyjk` |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | `pets_preset` |
| `VITE_CONTACT_PHONE_DISPLAY` / `VITE_CONTACT_PHONE_URL` / `VITE_CONTACT_EMAIL` / `VITE_CONTACT_CITY` | contato do rodapé |

## 3) Google Cloud Console (login Google em produção)
No OAuth Client ID, em **Origens JavaScript autorizadas**, adicione a URL do Vercel:
- `https://<seu-front>.vercel.app` (e qualquer domínio custom).
Mantenha `http://localhost:5173` para dev. (Sem URI de redirecionamento — usamos ID token.)

---

## Smoke test pós-deploy (rápido)
1. Abrir o site → catálogo carrega (back acessível + CORS ok).
2. Cadastrar uma conta → recebe o **código por e-mail** (Resend) → confirmar no perfil.
3. Login, "esqueci minha senha" (código por e-mail), favoritar, enviar uma intenção de adoção (exige e-mail verificado).
4. Login com Google.
5. Logar como admin (seed) → painel `/admin`, "Intenções de Adoção".
6. Dar **refresh** em `/perfil` e `/catalogo` (testa o `vercel.json`).

## Checklist de segredos (nunca no Git)
`DB_PASSWORD` · `JWT_SECRET` · `ADMIN_PASSWORD` · `SPRING_MAIL_PASSWORD` (API key Resend). Os `.env` locais estão no `.gitignore`.

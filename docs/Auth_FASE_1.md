✅ Fase 1 — Autenticação implementada e verificada

O que foi construído
Backend (Spring_Boot_PATUDOS):

- Usuario + Role (entidade/enum), UsuarioRepository
- Pacote security/: JwtService, JwtAuthenticationFilter, CustomUserDetailsService
- SecurityConfig (Spring Security + JWT, matchers por rota/role), CorsConfig convertido pra CorsConfigurationSource
- AuthService + AuthController (/register, /login, /me GET+PATCH), AdminSeeder
- spring-security + jjwt no pom; props de JWT/admin

Frontend (ONG-patudo-da-rua):

- AuthContext (estado global + RequireAuth/RequireAdmin), authService (token + authHeader())
- AuthModal (login/cadastro), Navbar (Login → Meu Perfil / Painel + Sair), Footer (WhatsApp movido do Contato)
- Página /perfil (Meus Dados + endereço + Configurações + placeholders de Favoritos/Pet Adotado)
- App com guards; authHeader() nas mutações + no dashboard admin

Verificação (tudo testado ao vivo)
Cenário	Resultado
GET público (pets/eventos/home) sem login	✅ abre
Cadastro pela UI → loga, navbar vira "Meu Perfil"	✅
/perfil mostra "Membro desde Junho de 2026"	✅
USER tenta /admin → redireciona pra home	✅
Login admin → navbar "Painel" → acessa /admin	✅
Backend: 401 sem token / 403 USER em rota admin / 200 admin	✅
CORS com Spring Security (preflight OPTIONS)	✅ 200
Dashboard admin com token → 200	✅
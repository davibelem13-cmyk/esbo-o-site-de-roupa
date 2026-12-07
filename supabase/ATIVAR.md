# Como ativar o painel (quando o cliente fechar)

O código já está pronto no ramo `painel`. Enquanto não for ativado, o site funciona igual a hoje.

1. **Supabase**: criar um projeto gratuito (região São Paulo, `sa-east-1`). Um projeto serve as duas lojas.
2. No SQL Editor, rodar `01-banco.sql` e depois `02-pecas.sql`.
3. Em Authentication:
   - Sign In / Providers: **desligar "Allow new users to sign up"** (só o dono cria contas).
   - Multi-Factor: TOTP ligado (já vem ligado).
   - URL Configuration: pôr o endereço do site em Site URL e `https://<site>/painel` em Redirect URLs (para "Esqueci a senha").
4. Criar a conta de quem vai usar o painel em Authentication > Users > Add user (marcar "Auto confirm"),
   depois rodar `03-dar-acesso.sql` com o e-mail e a loja.
5. No site, preencher a URL do projeto e a chave **publicável** (nunca a secret / service_role):
   - `index.html`: `const DB={url:"https://XXXX.supabase.co",chave:"sb_publishable_...",loja:"..."}`
   - `painel-arquivos/config.js`: os mesmos `url` e `chave`.
   - `vercel.json`: trocar `https://*.supabase.co wss://*.supabase.co` pelo endereço exato do projeto.
6. Juntar o ramo `painel` na `main` (o Vercel publica sozinho).
7. Primeiro acesso em `/painel`: entrar com e-mail e senha, ler o QR code com o Google Authenticator e digitar o código.

Ao adicionar peças novas no site, rodar `02-pecas.sql` de novo (gerado a partir do index.html).

Observação: projeto gratuito do Supabase pausa depois de 7 dias sem nenhum acesso. As visitas ao site
contam como acesso; se pausar mesmo assim, o site continua no ar com os preços fixos e é só reativar no painel do Supabase.

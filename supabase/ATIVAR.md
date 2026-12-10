# Como ativar o painel e o estoque (quando o cliente fechar)

Tudo já está pronto neste ramo. Enquanto não for ativado, o site funciona igual a hoje (peças fixas do `index.html`).

## O que o painel faz (`/painel`)
- **Peças**: cadastrar, editar, esconder (rascunho), arquivar ou apagar; nome, descrição, categoria, ocasião,
  "mais vendidos", "novidade", preço, preço antigo (promoção), custo, peso, fotos (enviadas do celular, já reduzidas)
  e vídeo MP4.
- **Cores e tamanhos**: cada combinação (ex.: Preto · M) tem estoque, SKU, preço especial opcional e aviso de estoque baixo.
- **Estoque**: entrada, venda no balcão, devolução, perda e ajuste; modo **Contagem** para digitar tudo de uma vez.
  Cada mudança fica registrada (quem, quando, quanto, por quê). O estoque só muda por aqui (o banco bloqueia o resto).
- **Pedidos**: cada pedido enviado pelo WhatsApp do site chega com um código (ex.: nº K7M2QX). "Confirmar venda"
  baixa o estoque sozinho; "Cancelar" não mexe em nada.
- **Resumo**: peças no site, unidades, valor e custo do estoque, esgotadas, estoque baixo, pedidos novos.
- **Shopify**: baixa o CSV de produtos no formato da Shopify e uma planilha de estoque.
- No site: tamanho sem estoque aparece riscado, a peça esgota sozinha quando todas as combinações zeram e o carrinho
  não deixa pedir mais do que tem.

## Passo a passo
1. **Supabase**: criar um projeto gratuito (região São Paulo, `sa-east-1`). Um projeto serve as duas lojas.
2. No SQL Editor, rodar `01-banco.sql` e depois `02-catalogo.sql` (carrega as 18 peças com cores e tamanhos).
   O estoque inicial é **provisório (2 por cor/tamanho)**: no painel, aba Estoque > Contagem, digitar o real.
3. Em Authentication:
   - Sign In / Providers: **desligar "Allow new users to sign up"** (só o dono cria contas).
   - Multi-Factor: TOTP ligado (já vem ligado).
   - URL Configuration: pôr o endereço do site em Site URL e `https://<site>/painel` em Redirect URLs.
4. Criar a conta de quem vai usar o painel em Authentication > Users > Add user (marcar "Auto confirm"),
   depois rodar `03-dar-acesso.sql` com o e-mail e a loja.
5. No site, preencher a URL do projeto e a chave **publicável** (nunca a secret / service_role):
   - `index.html`: em `const FONTE`, trocar `tipo:"fixo"` por `tipo:"supabase"` e preencher `supabase:{url, chave}`.
   - `painel-arquivos/config.js`: os mesmos `url` e `chave`.
   - `vercel.json`: trocar `https://*.supabase.co wss://*.supabase.co` pelo endereço exato do projeto.
6. Juntar o ramo na `main` (o Vercel publica sozinho).
7. Primeiro acesso em `/painel`: entrar com e-mail e senha, ler o QR code com o Google Authenticator e digitar o código.

## Segurança (testado em Postgres local)
- Visitante do site: só lê peças "no site" e estoque; não vê custo nem pedidos; não altera nada.
  Pode apenas registrar pedido, e o preço é conferido no banco (não confia no navegador). Limite de 40 pedidos a cada 10 min.
- Só senha não basta: alterar exige senha + código do celular (aal2) e estar na tabela `admins` daquela loja.
- Admin de uma loja não mexe na outra (nem nas fotos da outra).

## Custos
Supabase gratuito: 500 MB de banco e 1 GB de fotos/vídeos. O projeto pausa depois de 7 dias sem nenhum acesso;
as visitas ao site contam. Se pausar, o site continua no ar com as peças fixas e é só reativar no Supabase.

## Ao mudar as peças fixas do index.html
`node ferramentas/catalogo.mjs` gera de novo `02-catalogo.sql` e `shopify/produtos-vitrine.csv`.

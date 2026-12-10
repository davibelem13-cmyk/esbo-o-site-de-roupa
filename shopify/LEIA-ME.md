# Vitrine na Shopify

O site já entende a Shopify. Há três caminhos, do mais simples ao mais completo:

## 1. Levar o catálogo para a Shopify (CSV)
`produtos-vitrine.csv` tem as 18 peças com cores, tamanhos, SKU, estoque (provisório: 2 por variante), preços,
descrição e fotos (puxadas de https://vitrine-moda-steel.vercel.app). Usa as colunas do modelo atual da Shopify.
Na Shopify: **Produtos > Importar > escolher o arquivo**. Depois que o painel estiver ativo, baixe o CSV atualizado
pelo painel (aba Shopify), que leva o estoque real e as peças novas.

Como o site guarda as informações extras na Shopify (para ler de volta):
- Categoria principal = **Type**; outras categorias = tags (`moda-festa`, `shorts`, `jeans`...).
- Ocasião = tag `ocasiao-trabalho|festas|casuais|noite|especiais`; tags `destaque` (Mais vendidos) e `novidade`.
- Opções: **Cor** (Option1) e **Tamanho** (Option2). Cor com amostra (swatch) vira a bolinha de cor no site.
- Vídeos do site não vão pelo CSV (a Shopify não importa vídeo assim): enviar na própria Shopify, se quiser.

## 2. Site lendo direto da Shopify (estoque e preço da Shopify)
No `index.html`, em `const FONTE`: `tipo:"shopify"` e preencher `shopify.dominio` (ex.: `vitrine.myshopify.com`)
e `shopify.token` (token **público** da Storefront API, do app "Headless" da Shopify, com a permissão
`unauthenticated_read_product_inventory` para mostrar quantidades). Nada secreto fica no site.
- `checkout:"whatsapp"` (padrão): continua fechando pelo WhatsApp.
- `checkout:"shopify"`: o botão de finalizar abre o carrinho da Shopify (pagamento pela Shopify).
Se a Shopify não responder, o site mostra as peças fixas.

## 3. Painel próprio (Supabase) e Shopify juntos
O painel (`/painel`) guarda os ids da Shopify em cada peça e variante (`shopify_id`, `shopify_variant_id`,
`shopify_inventory_item_id`). Com a Shopify ligada ao Claude, dá para sincronizar estoque e produtos nos dois sentidos.

## Custo
A Shopify é paga: plano Basic a partir de US$ 29/mês (anual) ou US$ 39 (mensal), com 3 dias grátis e depois
US$ 1/mês por 3 meses (shopify.com/pricing, dez/2026). O painel próprio com Supabase sai de graça.

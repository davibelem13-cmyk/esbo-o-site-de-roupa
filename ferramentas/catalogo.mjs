// Gera, a partir das peças fixas do index.html:
//   supabase/02-catalogo.sql      -> carrega as peças no banco do painel (com cores x tamanhos)
//   shopify/produtos-vitrine.csv  -> arquivo para importar na Shopify (Produtos > Importar)
// Uso: node ferramentas/catalogo.mjs [estoque_inicial_por_variante]
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LOJA = "vitrine", MARCA = "Vitrine", SITE = "https://vitrine-moda-steel.vercel.app/";
const ESTOQUE = Number(process.argv[2] ?? 2);

const html = fs.readFileSync(path.join(raiz, "index.html"), "utf8");
const ini = html.indexOf("const TM="), fim = html.indexOf("P.forEach(p=>p.p=PR[p.id]);");
if (ini < 0 || fim < 0) throw new Error("Não achei a lista de peças no index.html");
const ctx = {};
vm.runInNewContext(html.slice(ini, fim) + "P.forEach(p=>p.p=PR[p.id]);this.P=P;this.TC=TC;", ctx);
const P = ctx.P;

export const slug = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 120);
const sigla = s => slug(s).replace(/-/g, "").slice(0, 4).toUpperCase() || "UN";
const OCAS = ["trabalho", "festas", "casuais", "noite", "especiais"];

const produtos = P.map((p, i) => {
  const cores = p.cores.map(c => ({ nome: c[0], hex: c[1], foto: c[2] ?? null }));
  const grade = p.t === ctx.TC ? "calcado" : "roupa";
  const variantes = [];
  cores.forEach((c, ci) => p.t.forEach((t, ti) => variantes.push({
    cor: c.nome, cor_hex: c.hex, foto_idx: c.foto, tamanho: t,
    sku: `VIT-${String(p.id).padStart(3, "0")}-${sigla(c.nome)}-${t.replace("/", "")}`,
    estoque: ESTOQUE, ordem: ci * 10 + ti,
  })));
  return {
    id: p.id, handle: slug(p.n), titulo: p.n, descricao: p.d, categoria: p.c, tags: p.tags,
    ocasiao: p.o, destaque: !!p.best, novidade: !!p.nov, preco: p.p, preco_antigo: p.old || null,
    grade, video: p.vid || null, fotos: p.fotos, ordem: i, variantes,
  };
});

/* ---------- SQL ---------- */
const q = v => v == null ? "null" : typeof v === "number" ? String(v) : typeof v === "boolean" ? String(v)
  : "'" + String(v).replace(/'/g, "''") + "'";
const arr = a => "array[" + a.map(q).join(", ") + "]::text[]";
let sql = `-- Peças da loja ${MARCA} (gerado por ferramentas/catalogo.mjs a partir do index.html).
-- Estoque inicial PROVISÓRIO: ${ESTOQUE} un. por cor/tamanho. Conferir no painel (aba Estoque > Contagem).
-- Rodar depois do 01-banco.sql. Não apaga nada: peças que já existem (mesmo handle) ficam como estão.
begin;
`;
for (const p of produtos) {
  sql += `insert into public.loja_produtos (id, loja, handle, titulo, descricao, categoria, tags, fornecedor, ocasiao, destaque, novidade, preco, preco_antigo, grade, video, fotos, ordem)
values (${p.id}, '${LOJA}', ${q(p.handle)}, ${q(p.titulo)}, ${q(p.descricao)}, ${q(p.categoria)}, ${arr(p.tags)}, ${q(MARCA)}, ${p.ocasiao}, ${p.destaque}, ${p.novidade}, ${p.preco}, ${q(p.preco_antigo)}, ${q(p.grade)}, ${q(p.video)}, ${arr(p.fotos)}, ${p.ordem})
on conflict (loja, handle) do nothing;
insert into public.loja_variantes (produto_id, cor, cor_hex, foto_idx, tamanho, sku, estoque, ordem)
select pr.id, v.cor, v.hex, v.foto, v.tam, v.sku, v.est, v.ord
from public.loja_produtos pr, (values
${p.variantes.map(v => `  (${q(v.cor)}, ${q(v.cor_hex)}, ${v.foto_idx == null ? "null::smallint" : v.foto_idx + "::smallint"}, ${q(v.tamanho)}, ${q(v.sku)}, ${v.estoque}, ${v.ordem})`).join(",\n")}
) as v(cor, hex, foto, tam, sku, est, ord)
where pr.loja = '${LOJA}' and pr.handle = ${q(p.handle)}
on conflict (produto_id, cor, tamanho) do nothing;
`;
}
sql += `-- os próximos produtos criados no painel ganham id depois dos que já existem
select setval(pg_get_serial_sequence('public.loja_produtos', 'id'), greatest((select max(id) from public.loja_produtos), 1));
commit;
`;
fs.writeFileSync(path.join(raiz, "supabase/02-catalogo.sql"), sql);

/* ---------- CSV da Shopify ---------- */
// Mesmo formato que o painel exporta (painel-arquivos/shopify.js). Colunas do modelo atual da Shopify.
const shopify = (await import(path.join(raiz, "painel-arquivos/shopify.js"))).default;
const csv = shopify.csv(produtos.map(p => ({ ...p, fornecedor: MARCA, status: "ativo" })), SITE);
fs.mkdirSync(path.join(raiz, "shopify"), { recursive: true });
fs.writeFileSync(path.join(raiz, "shopify/produtos-vitrine.csv"), csv);
console.log(`${produtos.length} peças, ${produtos.reduce((s, p) => s + p.variantes.length, 0)} variantes (cor x tamanho)`);

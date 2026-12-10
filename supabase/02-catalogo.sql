-- Peças da loja Vitrine (gerado por ferramentas/catalogo.mjs a partir do index.html).
-- Estoque inicial PROVISÓRIO: 2 un. por cor/tamanho. Conferir no painel (aba Estoque > Contagem).
-- Rodar depois do 01-banco.sql. Não apaga nada: peças que já existem (mesmo handle) ficam como estão.
begin;
insert into public.loja_produtos (id, loja, handle, titulo, descricao, categoria, tags, fornecedor, ocasiao, destaque, novidade, preco, preco_antigo, grade, video, fotos, ordem)
values (1, 'vitrine', 'vestido-curto-drapeado-ombro-so-vinho', 'Vestido Curto Drapeado Ombro Só Vinho', 'Vestido curto franzido no corpo, um ombro só e faixa longa que cai pelas costas. Tom vinho que valoriza a pele.', 'Vestidos', array['Moda festa']::text[], 'Vitrine', 3, true, true, 229.9, null, 'roupa', 'assets/produtos/v01.mp4', array['assets/produtos/p01.webp']::text[], 0)
on conflict (loja, handle) do nothing;
insert into public.loja_variantes (produto_id, cor, cor_hex, foto_idx, tamanho, sku, estoque, ordem)
select pr.id, v.cor, v.hex, v.foto, v.tam, v.sku, v.est, v.ord
from public.loja_produtos pr, (values
  ('Vinho', '#6E1F33', null::smallint, 'P', 'VIT-001-VINH-P', 2, 0),
  ('Vinho', '#6E1F33', null::smallint, 'M', 'VIT-001-VINH-M', 2, 1),
  ('Vinho', '#6E1F33', null::smallint, 'G', 'VIT-001-VINH-G', 2, 2),
  ('Vinho', '#6E1F33', null::smallint, 'GG', 'VIT-001-VINH-GG', 2, 3)
) as v(cor, hex, foto, tam, sku, est, ord)
where pr.loja = 'vitrine' and pr.handle = 'vestido-curto-drapeado-ombro-so-vinho'
on conflict (produto_id, cor, tamanho) do nothing;
insert into public.loja_produtos (id, loja, handle, titulo, descricao, categoria, tags, fornecedor, ocasiao, destaque, novidade, preco, preco_antigo, grade, video, fotos, ordem)
values (2, 'vitrine', 'vestido-longo-ombro-so-terracota', 'Vestido Longo Ombro Só Terracota', 'Vestido longo de caimento fluido, alça única e decote assimétrico. Elegante sem esforço, do dia à noite.', 'Vestidos', array['Moda festa']::text[], 'Vitrine', 1, true, false, 279.9, null, 'roupa', 'assets/produtos/v02.mp4', array['assets/produtos/p02.webp']::text[], 1)
on conflict (loja, handle) do nothing;
insert into public.loja_variantes (produto_id, cor, cor_hex, foto_idx, tamanho, sku, estoque, ordem)
select pr.id, v.cor, v.hex, v.foto, v.tam, v.sku, v.est, v.ord
from public.loja_produtos pr, (values
  ('Terracota', '#A8442A', null::smallint, 'P', 'VIT-002-TERR-P', 2, 0),
  ('Terracota', '#A8442A', null::smallint, 'M', 'VIT-002-TERR-M', 2, 1),
  ('Terracota', '#A8442A', null::smallint, 'G', 'VIT-002-TERR-G', 2, 2),
  ('Terracota', '#A8442A', null::smallint, 'GG', 'VIT-002-TERR-GG', 2, 3)
) as v(cor, hex, foto, tam, sku, est, ord)
where pr.loja = 'vitrine' and pr.handle = 'vestido-longo-ombro-so-terracota'
on conflict (produto_id, cor, tamanho) do nothing;
insert into public.loja_produtos (id, loja, handle, titulo, descricao, categoria, tags, fornecedor, ocasiao, destaque, novidade, preco, preco_antigo, grade, video, fotos, ordem)
values (3, 'vitrine', 'vestido-tubinho-preto-com-recorte', 'Vestido Tubinho Preto com Recorte', 'Tubinho preto canelado com recorte vazado no decote e argola dourada. Ajusta ao corpo e combina com tudo.', 'Vestidos', array[]::text[], 'Vitrine', 3, true, false, 199.9, null, 'roupa', 'assets/produtos/v03.mp4', array['assets/produtos/p03.webp']::text[], 2)
on conflict (loja, handle) do nothing;
insert into public.loja_variantes (produto_id, cor, cor_hex, foto_idx, tamanho, sku, estoque, ordem)
select pr.id, v.cor, v.hex, v.foto, v.tam, v.sku, v.est, v.ord
from public.loja_produtos pr, (values
  ('Preto', '#141210', null::smallint, 'P', 'VIT-003-PRET-P', 2, 0),
  ('Preto', '#141210', null::smallint, 'M', 'VIT-003-PRET-M', 2, 1),
  ('Preto', '#141210', null::smallint, 'G', 'VIT-003-PRET-G', 2, 2),
  ('Preto', '#141210', null::smallint, 'GG', 'VIT-003-PRET-GG', 2, 3)
) as v(cor, hex, foto, tam, sku, est, ord)
where pr.loja = 'vitrine' and pr.handle = 'vestido-tubinho-preto-com-recorte'
on conflict (produto_id, cor, tamanho) do nothing;
insert into public.loja_produtos (id, loja, handle, titulo, descricao, categoria, tags, fornecedor, ocasiao, destaque, novidade, preco, preco_antigo, grade, video, fotos, ordem)
values (4, 'vitrine', 'vestido-curto-terracota-com-recorte', 'Vestido Curto Terracota com Recorte', 'Vestido curto ajustado, com recorte frontal e detalhe metálico na barra. Moderno e confortável.', 'Vestidos', array[]::text[], 'Vitrine', 2, false, true, 189.9, null, 'roupa', 'assets/produtos/v04.mp4', array['assets/produtos/p04.webp']::text[], 3)
on conflict (loja, handle) do nothing;
insert into public.loja_variantes (produto_id, cor, cor_hex, foto_idx, tamanho, sku, estoque, ordem)
select pr.id, v.cor, v.hex, v.foto, v.tam, v.sku, v.est, v.ord
from public.loja_produtos pr, (values
  ('Terracota', '#B4482C', null::smallint, 'P', 'VIT-004-TERR-P', 2, 0),
  ('Terracota', '#B4482C', null::smallint, 'M', 'VIT-004-TERR-M', 2, 1),
  ('Terracota', '#B4482C', null::smallint, 'G', 'VIT-004-TERR-G', 2, 2),
  ('Terracota', '#B4482C', null::smallint, 'GG', 'VIT-004-TERR-GG', 2, 3)
) as v(cor, hex, foto, tam, sku, est, ord)
where pr.loja = 'vitrine' and pr.handle = 'vestido-curto-terracota-com-recorte'
on conflict (produto_id, cor, tamanho) do nothing;
insert into public.loja_produtos (id, loja, handle, titulo, descricao, categoria, tags, fornecedor, ocasiao, destaque, novidade, preco, preco_antigo, grade, video, fotos, ordem)
values (5, 'vitrine', 'vestido-curto-off-white-estampa-peixe', 'Vestido Curto Off White Estampa Peixe', 'Vestido de alcinha soltinho, decote nas costas e estampa artística de peixe em tons de azul.', 'Vestidos', array[]::text[], 'Vitrine', 2, false, true, 219.9, null, 'roupa', 'assets/produtos/v08.mp4', array['assets/produtos/p08.webp']::text[], 4)
on conflict (loja, handle) do nothing;
insert into public.loja_variantes (produto_id, cor, cor_hex, foto_idx, tamanho, sku, estoque, ordem)
select pr.id, v.cor, v.hex, v.foto, v.tam, v.sku, v.est, v.ord
from public.loja_produtos pr, (values
  ('Off white', '#EFE8DD', null::smallint, 'P', 'VIT-005-OFFW-P', 2, 0),
  ('Off white', '#EFE8DD', null::smallint, 'M', 'VIT-005-OFFW-M', 2, 1),
  ('Off white', '#EFE8DD', null::smallint, 'G', 'VIT-005-OFFW-G', 2, 2),
  ('Off white', '#EFE8DD', null::smallint, 'GG', 'VIT-005-OFFW-GG', 2, 3)
) as v(cor, hex, foto, tam, sku, est, ord)
where pr.loja = 'vitrine' and pr.handle = 'vestido-curto-off-white-estampa-peixe'
on conflict (produto_id, cor, tamanho) do nothing;
insert into public.loja_produtos (id, loja, handle, titulo, descricao, categoria, tags, fornecedor, ocasiao, destaque, novidade, preco, preco_antigo, grade, video, fotos, ordem)
values (6, 'vitrine', 'conjunto-regata-monograma-e-short-jeans', 'Conjunto Regata Monograma e Short Jeans', 'Regata de tricô off white com monograma e short jeans com bolso bordado em strass. Look completo para o dia a dia.', 'Conjuntos', array['Jeans', 'Shorts']::text[], 'Vitrine', 2, true, true, 249.9, null, 'roupa', 'assets/produtos/v06.mp4', array['assets/produtos/f07.webp', 'assets/produtos/f05.webp', 'assets/produtos/f09.webp', 'assets/produtos/f11.webp', 'assets/produtos/f14.webp']::text[], 5)
on conflict (loja, handle) do nothing;
insert into public.loja_variantes (produto_id, cor, cor_hex, foto_idx, tamanho, sku, estoque, ordem)
select pr.id, v.cor, v.hex, v.foto, v.tam, v.sku, v.est, v.ord
from public.loja_produtos pr, (values
  ('Off white e jeans', '#9FB3C8', null::smallint, 'P', 'VIT-006-OFFW-P', 2, 0),
  ('Off white e jeans', '#9FB3C8', null::smallint, 'M', 'VIT-006-OFFW-M', 2, 1),
  ('Off white e jeans', '#9FB3C8', null::smallint, 'G', 'VIT-006-OFFW-G', 2, 2),
  ('Off white e jeans', '#9FB3C8', null::smallint, 'GG', 'VIT-006-OFFW-GG', 2, 3)
) as v(cor, hex, foto, tam, sku, est, ord)
where pr.loja = 'vitrine' and pr.handle = 'conjunto-regata-monograma-e-short-jeans'
on conflict (produto_id, cor, tamanho) do nothing;
insert into public.loja_produtos (id, loja, handle, titulo, descricao, categoria, tags, fornecedor, ocasiao, destaque, novidade, preco, preco_antigo, grade, video, fotos, ordem)
values (7, 'vitrine', 'conjunto-frente-unica-e-saia-drapeada-nude', 'Conjunto Frente Única e Saia Drapeada Nude', 'Cropped frente única com faixa longa e saia curta drapeada. Tom nude acetinado para festas e eventos.', 'Moda festa', array['Conjuntos']::text[], 'Vitrine', 1, true, true, 269.9, null, 'roupa', 'assets/produtos/v10.mp4', array['assets/produtos/p10.webp']::text[], 6)
on conflict (loja, handle) do nothing;
insert into public.loja_variantes (produto_id, cor, cor_hex, foto_idx, tamanho, sku, estoque, ordem)
select pr.id, v.cor, v.hex, v.foto, v.tam, v.sku, v.est, v.ord
from public.loja_produtos pr, (values
  ('Nude', '#C9A792', null::smallint, 'P', 'VIT-007-NUDE-P', 2, 0),
  ('Nude', '#C9A792', null::smallint, 'M', 'VIT-007-NUDE-M', 2, 1),
  ('Nude', '#C9A792', null::smallint, 'G', 'VIT-007-NUDE-G', 2, 2),
  ('Nude', '#C9A792', null::smallint, 'GG', 'VIT-007-NUDE-GG', 2, 3)
) as v(cor, hex, foto, tam, sku, est, ord)
where pr.loja = 'vitrine' and pr.handle = 'conjunto-frente-unica-e-saia-drapeada-nude'
on conflict (produto_id, cor, tamanho) do nothing;
insert into public.loja_produtos (id, loja, handle, titulo, descricao, categoria, tags, fornecedor, ocasiao, destaque, novidade, preco, preco_antigo, grade, video, fotos, ordem)
values (8, 'vitrine', 'conjunto-cropped-assimetrico-e-short-saia-rose', 'Conjunto Cropped Assimétrico e Short-Saia Rosé', 'Cropped tomara que caia com barra assimétrica e fivela, mais short-saia de alfaiataria. Estruturado e marcante.', 'Conjuntos', array['Shorts']::text[], 'Vitrine', 4, false, true, 259.9, null, 'roupa', 'assets/produtos/v13.mp4', array['assets/produtos/p13.webp']::text[], 7)
on conflict (loja, handle) do nothing;
insert into public.loja_variantes (produto_id, cor, cor_hex, foto_idx, tamanho, sku, estoque, ordem)
select pr.id, v.cor, v.hex, v.foto, v.tam, v.sku, v.est, v.ord
from public.loja_produtos pr, (values
  ('Rosé', '#B86A78', null::smallint, 'P', 'VIT-008-ROSE-P', 2, 0),
  ('Rosé', '#B86A78', null::smallint, 'M', 'VIT-008-ROSE-M', 2, 1),
  ('Rosé', '#B86A78', null::smallint, 'G', 'VIT-008-ROSE-G', 2, 2),
  ('Rosé', '#B86A78', null::smallint, 'GG', 'VIT-008-ROSE-GG', 2, 3)
) as v(cor, hex, foto, tam, sku, est, ord)
where pr.loja = 'vitrine' and pr.handle = 'conjunto-cropped-assimetrico-e-short-saia-rose'
on conflict (produto_id, cor, tamanho) do nothing;
insert into public.loja_produtos (id, loja, handle, titulo, descricao, categoria, tags, fornecedor, ocasiao, destaque, novidade, preco, preco_antigo, grade, video, fotos, ordem)
values (9, 'vitrine', 'conjunto-blusa-estampada-e-saia-assimetrica', 'Conjunto Blusa Estampada e Saia Assimétrica', 'Blusa ampla estampada em degradê laranja e saia off white com barra assimétrica. Fluido e cheio de movimento.', 'Moda festa', array['Conjuntos']::text[], 'Vitrine', 4, false, false, 289.9, null, 'roupa', 'assets/produtos/v15.mp4', array['assets/produtos/p15.webp']::text[], 8)
on conflict (loja, handle) do nothing;
insert into public.loja_variantes (produto_id, cor, cor_hex, foto_idx, tamanho, sku, estoque, ordem)
select pr.id, v.cor, v.hex, v.foto, v.tam, v.sku, v.est, v.ord
from public.loja_produtos pr, (values
  ('Off white e laranja', '#E08A3C', null::smallint, 'P', 'VIT-009-OFFW-P', 2, 0),
  ('Off white e laranja', '#E08A3C', null::smallint, 'M', 'VIT-009-OFFW-M', 2, 1),
  ('Off white e laranja', '#E08A3C', null::smallint, 'G', 'VIT-009-OFFW-G', 2, 2),
  ('Off white e laranja', '#E08A3C', null::smallint, 'GG', 'VIT-009-OFFW-GG', 2, 3)
) as v(cor, hex, foto, tam, sku, est, ord)
where pr.loja = 'vitrine' and pr.handle = 'conjunto-blusa-estampada-e-saia-assimetrica'
on conflict (produto_id, cor, tamanho) do nothing;
insert into public.loja_produtos (id, loja, handle, titulo, descricao, categoria, tags, fornecedor, ocasiao, destaque, novidade, preco, preco_antigo, grade, video, fotos, ordem)
values (10, 'vitrine', 'conjunto-frente-unica-e-saia-franzida-verde-oliva', 'Conjunto Frente Única e Saia Franzida Verde Oliva', 'Top frente única com faixa e saia curta franzida no mesmo tecido. Verde oliva elegante para a noite.', 'Moda festa', array['Conjuntos']::text[], 'Vitrine', 3, true, false, 269.9, null, 'roupa', 'assets/produtos/v16.mp4', array['assets/produtos/p16.webp']::text[], 9)
on conflict (loja, handle) do nothing;
insert into public.loja_variantes (produto_id, cor, cor_hex, foto_idx, tamanho, sku, estoque, ordem)
select pr.id, v.cor, v.hex, v.foto, v.tam, v.sku, v.est, v.ord
from public.loja_produtos pr, (values
  ('Verde oliva', '#4F5537', null::smallint, 'P', 'VIT-010-VERD-P', 2, 0),
  ('Verde oliva', '#4F5537', null::smallint, 'M', 'VIT-010-VERD-M', 2, 1),
  ('Verde oliva', '#4F5537', null::smallint, 'G', 'VIT-010-VERD-G', 2, 2),
  ('Verde oliva', '#4F5537', null::smallint, 'GG', 'VIT-010-VERD-GG', 2, 3)
) as v(cor, hex, foto, tam, sku, est, ord)
where pr.loja = 'vitrine' and pr.handle = 'conjunto-frente-unica-e-saia-franzida-verde-oliva'
on conflict (produto_id, cor, tamanho) do nothing;
insert into public.loja_produtos (id, loja, handle, titulo, descricao, categoria, tags, fornecedor, ocasiao, destaque, novidade, preco, preco_antigo, grade, video, fotos, ordem)
values (11, 'vitrine', 'conjunto-colete-easy-e-short-de-botoes-caqui', 'Conjunto Colete Easy e Short de Botões Cáqui', 'Colete cropped com zíper e barra Easy, mais short de cintura alta com botões aparentes. Tons terrosos combinando.', 'Conjuntos', array['Shorts']::text[], 'Vitrine', 2, false, true, 229.9, null, 'roupa', null, array['assets/produtos/f18.webp', 'assets/produtos/f17.webp', 'assets/produtos/f19.webp', 'assets/produtos/f20.webp']::text[], 10)
on conflict (loja, handle) do nothing;
insert into public.loja_variantes (produto_id, cor, cor_hex, foto_idx, tamanho, sku, estoque, ordem)
select pr.id, v.cor, v.hex, v.foto, v.tam, v.sku, v.est, v.ord
from public.loja_produtos pr, (values
  ('Cáqui', '#A08C7A', null::smallint, 'P', 'VIT-011-CAQU-P', 2, 0),
  ('Cáqui', '#A08C7A', null::smallint, 'M', 'VIT-011-CAQU-M', 2, 1),
  ('Cáqui', '#A08C7A', null::smallint, 'G', 'VIT-011-CAQU-G', 2, 2),
  ('Cáqui', '#A08C7A', null::smallint, 'GG', 'VIT-011-CAQU-GG', 2, 3)
) as v(cor, hex, foto, tam, sku, est, ord)
where pr.loja = 'vitrine' and pr.handle = 'conjunto-colete-easy-e-short-de-botoes-caqui'
on conflict (produto_id, cor, tamanho) do nothing;
insert into public.loja_produtos (id, loja, handle, titulo, descricao, categoria, tags, fornecedor, ocasiao, destaque, novidade, preco, preco_antigo, grade, video, fotos, ordem)
values (12, 'vitrine', 'conjunto-colete-com-argolas-e-short-saia-off-white', 'Conjunto Colete com Argolas e Short-Saia Off White', 'Colete cropped de lapela com argolas metálicas e short-saia com cinto de fivela. Alfaiataria leve e moderna.', 'Conjuntos', array['Shorts']::text[], 'Vitrine', 0, false, false, 239.9, null, 'roupa', null, array['assets/produtos/f25.webp', 'assets/produtos/f21.webp', 'assets/produtos/f22.webp', 'assets/produtos/f26.webp']::text[], 11)
on conflict (loja, handle) do nothing;
insert into public.loja_variantes (produto_id, cor, cor_hex, foto_idx, tamanho, sku, estoque, ordem)
select pr.id, v.cor, v.hex, v.foto, v.tam, v.sku, v.est, v.ord
from public.loja_produtos pr, (values
  ('Off white', '#EDE3D0', null::smallint, 'P', 'VIT-012-OFFW-P', 2, 0),
  ('Off white', '#EDE3D0', null::smallint, 'M', 'VIT-012-OFFW-M', 2, 1),
  ('Off white', '#EDE3D0', null::smallint, 'G', 'VIT-012-OFFW-G', 2, 2),
  ('Off white', '#EDE3D0', null::smallint, 'GG', 'VIT-012-OFFW-GG', 2, 3)
) as v(cor, hex, foto, tam, sku, est, ord)
where pr.loja = 'vitrine' and pr.handle = 'conjunto-colete-com-argolas-e-short-saia-off-white'
on conflict (produto_id, cor, tamanho) do nothing;
insert into public.loja_produtos (id, loja, handle, titulo, descricao, categoria, tags, fornecedor, ocasiao, destaque, novidade, preco, preco_antigo, grade, video, fotos, ordem)
values (13, 'vitrine', 'conjunto-t-shirt-born-to-roam-e-short-marrom', 'Conjunto T-shirt Born to Roam e Short Marrom', 'T-shirt creme com estampa Easy e short de sarja marrom com barra dobrada. Casual com personalidade.', 'Conjuntos', array['Shorts']::text[], 'Vitrine', 2, false, false, 179.9, null, 'roupa', null, array['assets/produtos/f27.webp', 'assets/produtos/f23.webp', 'assets/produtos/f24.webp']::text[], 12)
on conflict (loja, handle) do nothing;
insert into public.loja_variantes (produto_id, cor, cor_hex, foto_idx, tamanho, sku, estoque, ordem)
select pr.id, v.cor, v.hex, v.foto, v.tam, v.sku, v.est, v.ord
from public.loja_produtos pr, (values
  ('Creme e marrom', '#7A5E4E', null::smallint, 'P', 'VIT-013-CREM-P', 2, 0),
  ('Creme e marrom', '#7A5E4E', null::smallint, 'M', 'VIT-013-CREM-M', 2, 1),
  ('Creme e marrom', '#7A5E4E', null::smallint, 'G', 'VIT-013-CREM-G', 2, 2),
  ('Creme e marrom', '#7A5E4E', null::smallint, 'GG', 'VIT-013-CREM-GG', 2, 3)
) as v(cor, hex, foto, tam, sku, est, ord)
where pr.loja = 'vitrine' and pr.handle = 'conjunto-t-shirt-born-to-roam-e-short-marrom'
on conflict (produto_id, cor, tamanho) do nothing;
insert into public.loja_produtos (id, loja, handle, titulo, descricao, categoria, tags, fornecedor, ocasiao, destaque, novidade, preco, preco_antigo, grade, video, fotos, ordem)
values (14, 'vitrine', 'conjunto-regata-brilho-e-short-jeans', 'Conjunto Regata Brilho e Short Jeans', 'Regata nude com aplicação de brilhos e short jeans de lavagem clara. Perfeito para sair à noite.', 'Conjuntos', array['Jeans', 'Shorts']::text[], 'Vitrine', 3, true, false, 219.9, null, 'roupa', null, array['assets/produtos/f30.webp', 'assets/produtos/f28.webp', 'assets/produtos/f29.webp']::text[], 13)
on conflict (loja, handle) do nothing;
insert into public.loja_variantes (produto_id, cor, cor_hex, foto_idx, tamanho, sku, estoque, ordem)
select pr.id, v.cor, v.hex, v.foto, v.tam, v.sku, v.est, v.ord
from public.loja_produtos pr, (values
  ('Nude e jeans', '#D9A77C', null::smallint, 'P', 'VIT-014-NUDE-P', 2, 0),
  ('Nude e jeans', '#D9A77C', null::smallint, 'M', 'VIT-014-NUDE-M', 2, 1),
  ('Nude e jeans', '#D9A77C', null::smallint, 'G', 'VIT-014-NUDE-G', 2, 2),
  ('Nude e jeans', '#D9A77C', null::smallint, 'GG', 'VIT-014-NUDE-GG', 2, 3)
) as v(cor, hex, foto, tam, sku, est, ord)
where pr.loja = 'vitrine' and pr.handle = 'conjunto-regata-brilho-e-short-jeans'
on conflict (produto_id, cor, tamanho) do nothing;
insert into public.loja_produtos (id, loja, handle, titulo, descricao, categoria, tags, fornecedor, ocasiao, destaque, novidade, preco, preco_antigo, grade, video, fotos, ordem)
values (15, 'vitrine', 'chinelo-easy-lanca-perfume-tira-de-strass', 'Chinelo Easy Lança Perfume Tira de Strass', 'Chinelo Lança Perfume Easy com tira toda bordada em strass e ponteira metálica. Palmilha macia com relevo de monograma. Brilho na medida certa para o dia a dia.', 'Chinelos', array[]::text[], 'Vitrine', 2, false, true, 179.9, null, 'calcado', null, array['assets/produtos/f31.webp', 'assets/produtos/f32.webp', 'assets/produtos/f33.webp', 'assets/produtos/f34.webp']::text[], 14)
on conflict (loja, handle) do nothing;
insert into public.loja_variantes (produto_id, cor, cor_hex, foto_idx, tamanho, sku, estoque, ordem)
select pr.id, v.cor, v.hex, v.foto, v.tam, v.sku, v.est, v.ord
from public.loja_produtos pr, (values
  ('Branco', '#EDEAE4', 0::smallint, '33/34', 'VIT-015-BRAN-3334', 2, 0),
  ('Branco', '#EDEAE4', 0::smallint, '35/36', 'VIT-015-BRAN-3536', 2, 1),
  ('Branco', '#EDEAE4', 0::smallint, '37/38', 'VIT-015-BRAN-3738', 2, 2),
  ('Branco', '#EDEAE4', 0::smallint, '39/40', 'VIT-015-BRAN-3940', 2, 3),
  ('Preto', '#141210', 1::smallint, '33/34', 'VIT-015-PRET-3334', 2, 10),
  ('Preto', '#141210', 1::smallint, '35/36', 'VIT-015-PRET-3536', 2, 11),
  ('Preto', '#141210', 1::smallint, '37/38', 'VIT-015-PRET-3738', 2, 12),
  ('Preto', '#141210', 1::smallint, '39/40', 'VIT-015-PRET-3940', 2, 13),
  ('Caramelo', '#B07A48', 2::smallint, '33/34', 'VIT-015-CARA-3334', 2, 20),
  ('Caramelo', '#B07A48', 2::smallint, '35/36', 'VIT-015-CARA-3536', 2, 21),
  ('Caramelo', '#B07A48', 2::smallint, '37/38', 'VIT-015-CARA-3738', 2, 22),
  ('Caramelo', '#B07A48', 2::smallint, '39/40', 'VIT-015-CARA-3940', 2, 23)
) as v(cor, hex, foto, tam, sku, est, ord)
where pr.loja = 'vitrine' and pr.handle = 'chinelo-easy-lanca-perfume-tira-de-strass'
on conflict (produto_id, cor, tamanho) do nothing;
insert into public.loja_produtos (id, loja, handle, titulo, descricao, categoria, tags, fornecedor, ocasiao, destaque, novidade, preco, preco_antigo, grade, video, fotos, ordem)
values (16, 'vitrine', 'rasteira-trancada-lanca-perfume', 'Rasteira Trançada Lança Perfume', 'Rasteira de dedo com tiras finas trançadas e nó com o monograma LP em metal. Palmilha com costura aparente, leve e elegante.', 'Chinelos', array[]::text[], 'Vitrine', 2, false, true, 149.9, null, 'calcado', null, array['assets/produtos/f35.webp', 'assets/produtos/f36.webp', 'assets/produtos/f37.webp', 'assets/produtos/f38.webp']::text[], 15)
on conflict (loja, handle) do nothing;
insert into public.loja_variantes (produto_id, cor, cor_hex, foto_idx, tamanho, sku, estoque, ordem)
select pr.id, v.cor, v.hex, v.foto, v.tam, v.sku, v.est, v.ord
from public.loja_produtos pr, (values
  ('Dourado', '#C9A24B', 0::smallint, '33/34', 'VIT-016-DOUR-3334', 2, 0),
  ('Dourado', '#C9A24B', 0::smallint, '35/36', 'VIT-016-DOUR-3536', 2, 1),
  ('Dourado', '#C9A24B', 0::smallint, '37/38', 'VIT-016-DOUR-3738', 2, 2),
  ('Dourado', '#C9A24B', 0::smallint, '39/40', 'VIT-016-DOUR-3940', 2, 3),
  ('Prata', '#BFC0C2', 1::smallint, '33/34', 'VIT-016-PRAT-3334', 2, 10),
  ('Prata', '#BFC0C2', 1::smallint, '35/36', 'VIT-016-PRAT-3536', 2, 11),
  ('Prata', '#BFC0C2', 1::smallint, '37/38', 'VIT-016-PRAT-3738', 2, 12),
  ('Prata', '#BFC0C2', 1::smallint, '39/40', 'VIT-016-PRAT-3940', 2, 13),
  ('Preto', '#141210', 3::smallint, '33/34', 'VIT-016-PRET-3334', 2, 20),
  ('Preto', '#141210', 3::smallint, '35/36', 'VIT-016-PRET-3536', 2, 21),
  ('Preto', '#141210', 3::smallint, '37/38', 'VIT-016-PRET-3738', 2, 22),
  ('Preto', '#141210', 3::smallint, '39/40', 'VIT-016-PRET-3940', 2, 23)
) as v(cor, hex, foto, tam, sku, est, ord)
where pr.loja = 'vitrine' and pr.handle = 'rasteira-trancada-lanca-perfume'
on conflict (produto_id, cor, tamanho) do nothing;
insert into public.loja_produtos (id, loja, handle, titulo, descricao, categoria, tags, fornecedor, ocasiao, destaque, novidade, preco, preco_antigo, grade, video, fotos, ordem)
values (17, 'vitrine', 'chinelo-lanca-perfume-logo-lp', 'Chinelo Lança Perfume Logo LP', 'Chinelo com tira lisa e logo LP em destaque. Solado com relevo de monograma, confortável para usar o dia inteiro.', 'Chinelos', array[]::text[], 'Vitrine', 2, false, true, 119.9, null, 'calcado', null, array['assets/produtos/f39.webp', 'assets/produtos/f40.webp', 'assets/produtos/f41.webp']::text[], 16)
on conflict (loja, handle) do nothing;
insert into public.loja_variantes (produto_id, cor, cor_hex, foto_idx, tamanho, sku, estoque, ordem)
select pr.id, v.cor, v.hex, v.foto, v.tam, v.sku, v.est, v.ord
from public.loja_produtos pr, (values
  ('Vinho', '#7A1E2C', 0::smallint, '33/34', 'VIT-017-VINH-3334', 2, 0),
  ('Vinho', '#7A1E2C', 0::smallint, '35/36', 'VIT-017-VINH-3536', 2, 1),
  ('Vinho', '#7A1E2C', 0::smallint, '37/38', 'VIT-017-VINH-3738', 2, 2),
  ('Vinho', '#7A1E2C', 0::smallint, '39/40', 'VIT-017-VINH-3940', 2, 3),
  ('Preto', '#141210', 1::smallint, '33/34', 'VIT-017-PRET-3334', 2, 10),
  ('Preto', '#141210', 1::smallint, '35/36', 'VIT-017-PRET-3536', 2, 11),
  ('Preto', '#141210', 1::smallint, '37/38', 'VIT-017-PRET-3738', 2, 12),
  ('Preto', '#141210', 1::smallint, '39/40', 'VIT-017-PRET-3940', 2, 13),
  ('Nude', '#E3C9A6', 1::smallint, '33/34', 'VIT-017-NUDE-3334', 2, 20),
  ('Nude', '#E3C9A6', 1::smallint, '35/36', 'VIT-017-NUDE-3536', 2, 21),
  ('Nude', '#E3C9A6', 1::smallint, '37/38', 'VIT-017-NUDE-3738', 2, 22),
  ('Nude', '#E3C9A6', 1::smallint, '39/40', 'VIT-017-NUDE-3940', 2, 23),
  ('Azul', '#8FA9C9', 2::smallint, '33/34', 'VIT-017-AZUL-3334', 2, 30),
  ('Azul', '#8FA9C9', 2::smallint, '35/36', 'VIT-017-AZUL-3536', 2, 31),
  ('Azul', '#8FA9C9', 2::smallint, '37/38', 'VIT-017-AZUL-3738', 2, 32),
  ('Azul', '#8FA9C9', 2::smallint, '39/40', 'VIT-017-AZUL-3940', 2, 33)
) as v(cor, hex, foto, tam, sku, est, ord)
where pr.loja = 'vitrine' and pr.handle = 'chinelo-lanca-perfume-logo-lp'
on conflict (produto_id, cor, tamanho) do nothing;
insert into public.loja_produtos (id, loja, handle, titulo, descricao, categoria, tags, fornecedor, ocasiao, destaque, novidade, preco, preco_antigo, grade, video, fotos, ordem)
values (18, 'vitrine', 'chinelo-easy-plataforma-tiras-finas', 'Chinelo Easy Plataforma Tiras Finas', 'Chinelo Lança Perfume Easy com plataforma baixa, tiras finas e detalhe dourado. Lateral com a assinatura da marca.', 'Chinelos', array[]::text[], 'Vitrine', 2, false, true, 139.9, null, 'calcado', null, array['assets/produtos/f42.webp']::text[], 17)
on conflict (loja, handle) do nothing;
insert into public.loja_variantes (produto_id, cor, cor_hex, foto_idx, tamanho, sku, estoque, ordem)
select pr.id, v.cor, v.hex, v.foto, v.tam, v.sku, v.est, v.ord
from public.loja_produtos pr, (values
  ('Rosa', '#D9A3A0', 0::smallint, '33/34', 'VIT-018-ROSA-3334', 2, 0),
  ('Rosa', '#D9A3A0', 0::smallint, '35/36', 'VIT-018-ROSA-3536', 2, 1),
  ('Rosa', '#D9A3A0', 0::smallint, '37/38', 'VIT-018-ROSA-3738', 2, 2),
  ('Rosa', '#D9A3A0', 0::smallint, '39/40', 'VIT-018-ROSA-3940', 2, 3),
  ('Terracota', '#9A4E3E', 0::smallint, '33/34', 'VIT-018-TERR-3334', 2, 10),
  ('Terracota', '#9A4E3E', 0::smallint, '35/36', 'VIT-018-TERR-3536', 2, 11),
  ('Terracota', '#9A4E3E', 0::smallint, '37/38', 'VIT-018-TERR-3738', 2, 12),
  ('Terracota', '#9A4E3E', 0::smallint, '39/40', 'VIT-018-TERR-3940', 2, 13)
) as v(cor, hex, foto, tam, sku, est, ord)
where pr.loja = 'vitrine' and pr.handle = 'chinelo-easy-plataforma-tiras-finas'
on conflict (produto_id, cor, tamanho) do nothing;
-- os próximos produtos criados no painel ganham id depois dos que já existem
select setval(pg_get_serial_sequence('public.loja_produtos', 'id'), greatest((select max(id) from public.loja_produtos), 1));
commit;

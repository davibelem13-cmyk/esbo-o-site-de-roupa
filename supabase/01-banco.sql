-- Painel das lojas: banco e regras de segurança.
-- Rodar uma vez no projeto Supabase (SQL Editor) quando o cliente fechar negócio.
-- Serve para as duas lojas no mesmo projeto: cada linha tem a coluna "loja".

-- 1) Tabelas -----------------------------------------------------------------
create table if not exists public.produtos (
  loja           text    not null check (loja in ('vitrine', 'andresa')),
  id             integer not null,
  nome           text    not null,
  foto           text,
  categoria      text,
  ordem          integer not null default 0,
  disponivel     boolean not null default true,
  preco          numeric(10,2) check (preco is null or (preco > 0 and preco < 100000)),
  atualizado_em  timestamptz not null default now(),
  atualizado_por uuid references auth.users(id) on delete set null,
  primary key (loja, id)
);

-- Quem pode mexer em qual loja (só o dono do Supabase adiciona linhas aqui).
create table if not exists public.admins (
  user_id uuid not null references auth.users(id) on delete cascade,
  loja    text not null check (loja in ('vitrine', 'andresa')),
  primary key (user_id, loja)
);

-- Registro de cada mudança (quem, quando, o que mudou).
create table if not exists public.historico (
  id         bigint generated always as identity primary key,
  loja       text    not null,
  produto_id integer not null,
  campo      text    not null,
  antes      text,
  depois     text,
  por        uuid,
  email      text,
  em         timestamptz not null default now()
);
create index if not exists historico_loja_em on public.historico (loja, em desc);

alter table public.produtos  enable row level security;
alter table public.admins    enable row level security;
alter table public.historico enable row level security;

-- 2) Permissões por coluna ----------------------------------------------------
-- Visitante do site (anon): só lê id, disponível e preço. Não escreve nada.
revoke all on public.produtos, public.admins, public.historico from anon, authenticated;
grant select (loja, id, disponivel, preco) on public.produtos to anon;
-- Usuário logado: lê tudo, mas só pode alterar "disponivel" e "preco".
grant select on public.produtos to authenticated;
grant update (disponivel, preco) on public.produtos to authenticated;
grant select on public.admins, public.historico to authenticated;

-- 3) Função que decide se a pessoa é admin da loja ----------------------------
-- Exige: estar na tabela admins para aquela loja E ter entrado com o código
-- do aplicativo autenticador (aal2). Só senha não basta para alterar nada.
create schema if not exists privado;
revoke all on schema privado from public, anon;
grant usage on schema privado to authenticated;

create or replace function privado.e_admin(l text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce((select auth.jwt() ->> 'aal'), '') = 'aal2'
     and exists (select 1 from public.admins a
                 where a.user_id = (select auth.uid()) and a.loja = l);
$$;
revoke all on function privado.e_admin(text) from public, anon;
grant execute on function privado.e_admin(text) to authenticated;

-- 4) Regras de acesso (RLS) ---------------------------------------------------
drop policy if exists "site le produtos" on public.produtos;
create policy "site le produtos" on public.produtos
  for select to anon, authenticated using (true);

drop policy if exists "admin altera produtos da sua loja" on public.produtos;
create policy "admin altera produtos da sua loja" on public.produtos
  for update to authenticated
  using (privado.e_admin(loja)) with check (privado.e_admin(loja));

drop policy if exists "ve so o proprio acesso" on public.admins;
create policy "ve so o proprio acesso" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "admin ve historico da sua loja" on public.historico;
create policy "admin ve historico da sua loja" on public.historico
  for select to authenticated using (privado.e_admin(loja));

-- 5) Carimbo de quem mudou + histórico ----------------------------------------
create or replace function privado.ao_alterar_produto()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare quem text := (select auth.jwt() ->> 'email');
begin
  -- nome, foto, categoria e ordem não podem ser trocados pelo painel
  new.nome := old.nome; new.foto := old.foto; new.categoria := old.categoria;
  new.ordem := old.ordem; new.loja := old.loja; new.id := old.id;
  new.atualizado_em := now();
  new.atualizado_por := (select auth.uid());
  if new.disponivel is distinct from old.disponivel then
    insert into public.historico (loja, produto_id, campo, antes, depois, por, email)
    values (old.loja, old.id, 'disponivel', old.disponivel::text, new.disponivel::text, new.atualizado_por, quem);
  end if;
  if new.preco is distinct from old.preco then
    insert into public.historico (loja, produto_id, campo, antes, depois, por, email)
    values (old.loja, old.id, 'preco', old.preco::text, new.preco::text, new.atualizado_por, quem);
  end if;
  return new;
end;
$$;
revoke all on function privado.ao_alterar_produto() from public, anon, authenticated;

drop trigger if exists produtos_ao_alterar on public.produtos;
create trigger produtos_ao_alterar
  before update on public.produtos
  for each row
  when (current_user in ('authenticated', 'anon'))
  execute function privado.ao_alterar_produto();

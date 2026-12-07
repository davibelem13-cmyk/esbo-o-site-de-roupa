-- Dar acesso ao painel a uma pessoa (rodar depois que ela tiver conta em
-- Authentication > Users). Troque o e-mail e a loja ('vitrine' ou 'andresa').
insert into public.admins (user_id, loja)
select id, 'vitrine' from auth.users where email = 'EMAIL_DA_PESSOA@exemplo.com'
on conflict do nothing;

-- Tirar o acesso:
-- delete from public.admins where loja = 'vitrine'
--   and user_id = (select id from auth.users where email = 'EMAIL_DA_PESSOA@exemplo.com');

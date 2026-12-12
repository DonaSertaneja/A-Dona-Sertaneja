-- ============================================================================
-- A Dona Sertaneja — Configuração do Cardápio do Dia em Nuvem (Supabase Free)
-- Como ativar (2 minutos):
--   1. Crie um projeto gratuito em https://supabase.com (plano Free)
--   2. No menu lateral, abra "SQL Editor" -> "New query"
--   3. Cole todo este arquivo e clique em "Run"
--   4. Vá em "Project Settings" -> "API" e copie:
--        • Project URL
--        • Publishable / anon public key
--      e cole no arquivo js/cloud-config.js
-- ============================================================================

create table if not exists public.dona_sertaneja_config (
  id integer primary key default 1 check (id = 1),
  active_menu text not null default 'feijoada' check (active_menu in ('feijoada', 'baiao', 'ambos')),
  orders_open boolean not null default true,
  weekend_note text not null default 'Pedidos limitados • Entrega fixa Praia de Pitangui R$ 5,00',
  admin_pin text not null default '1234',
  prices jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.dona_sertaneja_config (id, active_menu, orders_open, weekend_note, admin_pin)
values (
  1,
  'feijoada',
  true,
  'Pedidos limitados • Entrega fixa Praia de Pitangui R$ 5,00',
  '1234'
)
on conflict (id) do nothing;

-- Segurança: Row Level Security (RLS) ativado.
-- Ninguém lê o PIN nem altera a tabela diretamente; tudo passa pelas funções RPC abaixo.
alter table public.dona_sertaneja_config enable row level security;

-- 1. Leitura pública (usada pelo aplicativo dos clientes ao abrir)
create or replace function public.ds_get_public_config()
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'activeMenu', c.active_menu,
    'ordersOpen', c.orders_open,
    'weekendNote', c.weekend_note,
    'prices', c.prices,
    'updatedAt', c.updated_at
  )
  from public.dona_sertaneja_config c
  where c.id = 1;
$$;

-- 2. Atualização pelo Painel da Dona (validada por PIN no servidor)
create or replace function public.ds_update_config(
  p_pin text,
  p_active_menu text,
  p_orders_open boolean default true,
  p_weekend_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pin text;
  v_row public.dona_sertaneja_config;
begin
  select admin_pin into v_pin from public.dona_sertaneja_config where id = 1;

  if coalesce(trim(p_pin), '') <> v_pin then
    raise exception 'PIN incorreto';
  end if;

  if p_active_menu not in ('feijoada', 'baiao', 'ambos') then
    raise exception 'Cardápio inválido';
  end if;

  update public.dona_sertaneja_config
  set
    active_menu = p_active_menu,
    orders_open = coalesce(p_orders_open, true),
    weekend_note = coalesce(nullif(trim(p_weekend_note), ''), weekend_note),
    updated_at = now()
  where id = 1
  returning * into v_row;

  return jsonb_build_object(
    'activeMenu', v_row.active_menu,
    'ordersOpen', v_row.orders_open,
    'weekendNote', v_row.weekend_note,
    'updatedAt', v_row.updated_at
  );
end;
$$;

-- 3. Trocar o PIN da Dona (exige o PIN atual)
create or replace function public.ds_change_pin(
  p_current_pin text,
  p_new_pin text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pin text;
  v_clean text;
begin
  select admin_pin into v_pin from public.dona_sertaneja_config where id = 1;

  if coalesce(trim(p_current_pin), '') <> v_pin then
    raise exception 'PIN atual incorreto';
  end if;

  v_clean := trim(coalesce(p_new_pin, ''));
  if length(v_clean) < 4 or length(v_clean) > 12 then
    raise exception 'O novo PIN deve ter entre 4 e 12 caracteres';
  end if;

  update public.dona_sertaneja_config
  set admin_pin = v_clean, updated_at = now()
  where id = 1;

  return jsonb_build_object('ok', true);
end;
$$;

-- 4. Salvar preços da Dona (validado por PIN no servidor)
create or replace function public.ds_update_prices(
  p_pin text,
  p_prices jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pin text;
  v_clean jsonb := '{}'::jsonb;
  v_key text;
  v_val jsonb;
  v_num numeric;
  v_row public.dona_sertaneja_config;
begin
  select admin_pin into v_pin from public.dona_sertaneja_config where id = 1;

  if coalesce(trim(p_pin), '') <> v_pin then
    raise exception 'PIN incorreto';
  end if;

  if p_prices is null or jsonb_typeof(p_prices) <> 'object' then
    raise exception 'Preços inválidos';
  end if;

  for v_key, v_val in select key, value from jsonb_each(p_prices) loop
    if length(v_key) > 60 or v_key !~ '^[a-z0-9-]+$' then
      raise exception 'Item inválido: %', v_key;
    end if;
    if jsonb_typeof(v_val) <> 'number' then
      raise exception 'Preço inválido para %', v_key;
    end if;
    v_num := (v_val #>> '{}')::numeric;
    if v_num <= 0 or v_num > 9999 then
      raise exception 'Preço fora do limite para %', v_key;
    end if;
    v_clean := v_clean || jsonb_build_object(v_key, round(v_num, 2));
  end loop;

  update public.dona_sertaneja_config
  set prices = v_clean, updated_at = now()
  where id = 1
  returning * into v_row;

  return jsonb_build_object('prices', v_row.prices, 'updatedAt', v_row.updated_at);
end;
$$;

grant execute on function public.ds_get_public_config() to anon, authenticated;
grant execute on function public.ds_update_prices(text, jsonb) to anon, authenticated;
grant execute on function public.ds_update_config(text, text, boolean, text) to anon, authenticated;
grant execute on function public.ds_change_pin(text, text) to anon, authenticated;

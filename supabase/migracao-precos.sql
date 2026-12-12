-- ============================================================================
-- A Dona Sertaneja — MIGRAÇÃO: preços editáveis pela Dona
-- Rode UMA vez no Supabase: SQL Editor -> New query -> cole tudo -> Run.
-- É seguro rodar de novo (não apaga nada do que já existe).
-- ============================================================================

-- 1. Nova coluna: guarda só os preços que a Dona alterou, ex.: {"feijoada-casal": 38}
alter table public.dona_sertaneja_config
  add column if not exists prices jsonb not null default '{}'::jsonb;

-- 2. Leitura pública passa a devolver também os preços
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

-- 3. Salvar preços (validado por PIN no servidor)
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

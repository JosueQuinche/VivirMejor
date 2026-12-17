-- =============================================================================
-- Recordatorios automáticos por WhatsApp al celular de cada usuario.
--
-- 1. El perfil guarda nombres, apellidos y celular (formato internacional, +593…).
-- 2. Cada usuario decide si quiere recibir sus recordatorios por WhatsApp.
-- 3. La Edge Function `send-reminders` los envía con la API oficial de WhatsApp (Meta).
-- Se puede ejecutar varias veces.
-- =============================================================================

alter table public.profiles
  add column if not exists first_name text check (char_length(first_name) <= 40),
  add column if not exists last_name text check (char_length(last_name) <= 40),
  add column if not exists phone text check (phone ~ '^\+[1-9][0-9]{7,14}$');

comment on column public.profiles.phone is 'Celular en formato internacional (+593991234567) para los recordatorios por WhatsApp.';

-- El usuario puede editar sus nombres y su celular (el rol sigue sin poder cambiarse).
grant update (first_name, last_name, phone) on public.profiles to authenticated;

alter table public.reminders
  add column if not exists whatsapp_enabled boolean not null default false;

comment on column public.reminders.whatsapp_enabled is 'El usuario aceptó recibir sus recordatorios por WhatsApp en su celular.';

create index if not exists reminders_whatsapp_idx on public.reminders (whatsapp_enabled)
  where whatsapp_enabled;

-- Al registrarse con Google, se llenan los nombres y apellidos de su cuenta.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, first_name, last_name)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'), 60),
    left(new.raw_user_meta_data ->> 'given_name', 40),
    left(new.raw_user_meta_data ->> 'family_name', 40)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

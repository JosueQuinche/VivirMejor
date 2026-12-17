-- =============================================================================
-- Vivir Mejor · Esquema de la base de datos (PostgreSQL en Supabase)
-- 9 tablas, todas con seguridad a nivel de fila (RLS): cada usuario solo ve sus
-- propios datos y el panel de administración queda restringido por rol.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. profiles: nombre, edad aproximada, nivel de actividad y rol
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text check (char_length(full_name) <= 60),
  age_range text check (age_range in ('18-25', '26-35', '36-45', '46-60')),
  activity_level text check (activity_level in ('sedentario', 'poco_activo', 'activo')),
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.profiles is 'Perfil de cada usuario y su rol (usuario o administrador).';

-- ¿El usuario actual es del equipo? (security definer para evitar recursión en RLS)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Crea el perfil automáticamente al registrarse (Google o enlace al correo).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'), 60)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 2. routines: catálogo de rutinas
-- ---------------------------------------------------------------------------
create table public.routines (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 3 and 80),
  description text not null default '',
  duration_minutes smallint not null check (duration_minutes in (10, 15)),
  places text[] not null check (
    cardinality(places) > 0 and places <@ array['casa', 'oficina', 'estudio']
  ),
  discomfort text not null check (discomfort in ('espalda_cuello', 'cansancio', 'estres', 'movilidad')),
  body_zone text not null default '',
  level text not null default 'basico' check (level in ('basico', 'intermedio')),
  is_visible boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.routines is 'Rutinas de pausas activas: duración, lugar, molestia que atiende, nivel y visibilidad.';
create index routines_position_idx on public.routines (position);

create trigger routines_updated_at before update on public.routines
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 3. exercises: ejercicios reutilizables
-- ---------------------------------------------------------------------------
create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 3 and 80),
  illustration text not null default 'reach_up',
  steps text[] not null default '{}',
  reps smallint check (reps > 0),
  seconds smallint check (seconds > 0),
  caution text not null default '',
  created_at timestamptz not null default now(),
  constraint exercises_amount check (reps is not null or seconds is not null)
);
comment on table public.exercises is 'Ejercicios: nombre, ilustración, pasos, repeticiones o segundos y precaución.';

-- ---------------------------------------------------------------------------
-- 4. routine_exercises: qué ejercicios forman cada rutina y en qué orden
-- ---------------------------------------------------------------------------
create table public.routine_exercises (
  routine_id uuid not null references public.routines (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id) on delete restrict,
  position smallint not null check (position between 1 and 5),
  duration_seconds smallint not null check (duration_seconds between 20 and 600),
  primary key (routine_id, position)
);
comment on table public.routine_exercises is 'Ejercicios de cada rutina, su orden y el tiempo de cada bloque.';
create index routine_exercises_exercise_idx on public.routine_exercises (exercise_id);

-- ---------------------------------------------------------------------------
-- 5. diagnostics: respuestas del diagnóstico y rutina asignada
-- ---------------------------------------------------------------------------
create table public.diagnostics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  place text not null check (place in ('casa', 'oficina', 'estudio')),
  duration_minutes smallint not null check (duration_minutes in (10, 15)),
  discomfort text not null check (discomfort in ('espalda_cuello', 'cansancio', 'estres', 'movilidad')),
  routine_id uuid references public.routines (id) on delete set null,
  created_at timestamptz not null default now()
);
comment on table public.diagnostics is 'Respuestas del diagnóstico rápido y la rutina asignada.';
create index diagnostics_user_created_idx on public.diagnostics (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 6. sessions: cada pausa completada
-- ---------------------------------------------------------------------------
create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  routine_id uuid references public.routines (id) on delete set null,
  completed_at timestamptz not null default now(),
  minutes smallint not null check (minutes between 1 and 60),
  rating smallint check (rating between 1 and 5)
);
comment on table public.sessions is 'Pausas completadas: usuario, rutina, fecha, minutos y calificación. La racha y los logros se calculan desde aquí.';
create index sessions_user_completed_idx on public.sessions (user_id, completed_at);
create index sessions_routine_idx on public.sessions (routine_id);

-- ---------------------------------------------------------------------------
-- 7. favorites: rutinas favoritas
-- ---------------------------------------------------------------------------
create table public.favorites (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  routine_id uuid not null references public.routines (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, routine_id)
);
comment on table public.favorites is 'Rutinas favoritas de cada usuario.';
create index favorites_routine_idx on public.favorites (routine_id);

-- ---------------------------------------------------------------------------
-- 8. reminders: horarios, días y suscripción del dispositivo
-- ---------------------------------------------------------------------------
create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique default auth.uid() references auth.users (id) on delete cascade,
  times text[] not null default '{}' check (
    cardinality(times) <= 6
    and array_to_string(times, ',') ~ '^(([01][0-9]|2[0-3]):[0-5][0-9](,|$))*$'
  ),
  days smallint[] not null default '{1,2,3,4,5}' check (days <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[]),
  timezone text not null default 'America/Guayaquil',
  enabled boolean not null default false,
  push_subscription jsonb,
  last_sent_at timestamptz,
  updated_at timestamptz not null default now()
);
comment on table public.reminders is 'Horarios y días elegidos por cada usuario y la suscripción Web Push de su dispositivo.';
create index reminders_enabled_idx on public.reminders (enabled) where enabled and push_subscription is not null;

create trigger reminders_updated_at before update on public.reminders
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 9. survey_responses: encuesta de satisfacción del piloto
-- ---------------------------------------------------------------------------
create table public.survey_responses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  answers jsonb not null check (jsonb_typeof(answers) = 'object' and pg_column_size(answers) < 8192),
  created_at timestamptz not null default now()
);
comment on table public.survey_responses is 'Respuestas de la encuesta de satisfacción (anónimas si el usuario no inició sesión).';

-- =============================================================================
-- Seguridad a nivel de fila (RLS)
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.routines enable row level security;
alter table public.exercises enable row level security;
alter table public.routine_exercises enable row level security;
alter table public.diagnostics enable row level security;
alter table public.sessions enable row level security;
alter table public.favorites enable row level security;
alter table public.reminders enable row level security;
alter table public.survey_responses enable row level security;

-- profiles: cada uno ve y edita el suyo; el equipo ve todos (para contar usuarios).
create policy "perfil propio o admin" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or (select public.is_admin()));
create policy "editar perfil propio" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
-- Nadie puede cambiarse el rol desde la app: solo se actualizan estas columnas.
revoke update on public.profiles from anon, authenticated;
grant update (full_name, age_range, activity_level) on public.profiles to authenticated;

-- Catálogo: todos leen lo visible; el equipo lee todo y edita.
create policy "leer rutinas visibles" on public.routines
  for select to anon, authenticated using (is_visible or (select public.is_admin()));
create policy "admin crea rutinas" on public.routines
  for insert to authenticated with check ((select public.is_admin()));
create policy "admin edita rutinas" on public.routines
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin borra rutinas" on public.routines
  for delete to authenticated using ((select public.is_admin()));

create policy "leer ejercicios" on public.exercises
  for select to anon, authenticated using (true);
create policy "admin crea ejercicios" on public.exercises
  for insert to authenticated with check ((select public.is_admin()));
create policy "admin edita ejercicios" on public.exercises
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin borra ejercicios" on public.exercises
  for delete to authenticated using ((select public.is_admin()));

create policy "leer ejercicios de rutinas" on public.routine_exercises
  for select to anon, authenticated using (true);
create policy "admin crea ejercicios de rutinas" on public.routine_exercises
  for insert to authenticated with check ((select public.is_admin()));
create policy "admin edita ejercicios de rutinas" on public.routine_exercises
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin borra ejercicios de rutinas" on public.routine_exercises
  for delete to authenticated using ((select public.is_admin()));

-- Datos personales: cada usuario solo los suyos; el equipo puede leer (estadísticas).
create policy "leer diagnosticos propios" on public.diagnostics
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "crear diagnosticos propios" on public.diagnostics
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "editar diagnosticos propios" on public.diagnostics
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "borrar diagnosticos propios" on public.diagnostics
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "leer pausas propias" on public.sessions
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "crear pausas propias" on public.sessions
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "calificar pausas propias" on public.sessions
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "borrar pausas propias" on public.sessions
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "leer favoritas propias" on public.favorites
  for select to authenticated using (user_id = (select auth.uid()));
create policy "crear favoritas propias" on public.favorites
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "editar favoritas propias" on public.favorites
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "borrar favoritas propias" on public.favorites
  for delete to authenticated using (user_id = (select auth.uid()));

-- Recordatorios: solo el dueño (la Edge Function usa la clave de servicio).
create policy "leer recordatorios propios" on public.reminders
  for select to authenticated using (user_id = (select auth.uid()));
create policy "crear recordatorios propios" on public.reminders
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "editar recordatorios propios" on public.reminders
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "borrar recordatorios propios" on public.reminders
  for delete to authenticated using (user_id = (select auth.uid()));

-- Encuesta: cualquiera responde (anónimo o con su cuenta); solo el equipo lee.
create policy "responder encuesta" on public.survey_responses
  for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));
create policy "admin lee encuesta" on public.survey_responses
  for select to authenticated using ((select public.is_admin()));

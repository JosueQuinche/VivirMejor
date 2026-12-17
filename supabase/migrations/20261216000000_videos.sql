-- =============================================================================
-- Videos de pausas activas (YouTube). El equipo los agrega, edita, ordena y oculta
-- desde el panel de administración; todos ven los visibles.
-- =============================================================================

create table public.videos (
  id uuid primary key default gen_random_uuid(),
  -- Solo el id de YouTube (11 caracteres); la app arma los enlaces y el reproductor.
  youtube_id text not null unique check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  title text not null check (char_length(title) between 3 and 120),
  channel text not null default '' check (char_length(channel) <= 80),
  language text not null default 'es' check (language in ('es', 'en')),
  -- Video vertical (YouTube Shorts).
  is_short boolean not null default false,
  is_visible boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.videos is 'Videos de YouTube con pausas activas: título, canal, idioma, formato, orden y visibilidad.';
create index videos_position_idx on public.videos (position);

create trigger videos_updated_at before update on public.videos
  for each row execute function public.set_updated_at();

alter table public.videos enable row level security;

-- Todos leen los visibles; el equipo lee todo y edita.
create policy "leer videos visibles" on public.videos
  for select to anon, authenticated using (is_visible or (select public.is_admin()));
create policy "admin crea videos" on public.videos
  for insert to authenticated with check ((select public.is_admin()));
create policy "admin edita videos" on public.videos
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin borra videos" on public.videos
  for delete to authenticated using ((select public.is_admin()));

-- Permisos de la API de datos (anon = visitante, authenticated = usuario con sesión).
--
-- En los proyectos nuevos de Supabase las tablas pueden quedar sin permisos para la app
-- (opción "exponer tablas nuevas automáticamente" desactivada). Sin estos GRANT la app muestra
-- "Algo salió mal" con el error "permission denied for table ...".
--
-- Los GRANT solo abren la puerta a nivel de tabla: QUÉ filas se ven o se cambian lo siguen
-- decidiendo las políticas RLS de las otras migraciones. Se puede ejecutar varias veces.

grant usage on schema public to anon, authenticated, service_role;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- Catálogo: todos leen; solo el equipo (admin) crea, edita y borra, según RLS.
grant select on public.routines, public.exercises, public.routine_exercises, public.videos
  to anon, authenticated;
grant insert, update, delete on public.routines, public.exercises, public.routine_exercises, public.videos
  to authenticated;

-- Perfil: cada usuario lee el suyo y solo edita nombre, edad y nivel de actividad.
-- (El perfil lo crea el trigger al registrarse; el rol no se puede cambiar desde la app.)
grant select on public.profiles to authenticated;
revoke update on public.profiles from anon, authenticated;
grant update (full_name, age_range, activity_level) on public.profiles to authenticated;
-- Nombres y celular (si ya se ejecutó la migración de WhatsApp).
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'phone'
  ) then
    grant update (first_name, last_name, phone) on public.profiles to authenticated;
  end if;
end;
$$;

-- Datos personales: solo usuarios con sesión, cada uno los suyos (RLS).
grant select, insert, update, delete
  on public.diagnostics, public.sessions, public.favorites, public.reminders
  to authenticated;

-- Encuesta: cualquiera responde; solo el equipo lee las respuestas (RLS).
grant insert on public.survey_responses to anon, authenticated;
grant select on public.survey_responses to authenticated;

-- Funciones del servidor (Edge Functions con la clave secreta): acceso completo.
grant all on all tables in schema public to service_role;

-- =============================================================================
-- Recordatorios automáticos: pg_cron llama cada minuto a la Edge Function
-- `send-reminders`, que envía las notificaciones push de los horarios que tocan.
--
-- Antes de que funcione, guarda dos secretos en Vault (SQL Editor de Supabase):
--   select vault.create_secret('https://TU-PROYECTO.supabase.co', 'project_url');
--   select vault.create_secret('UNA-CLAVE-LARGA-ALEATORIA', 'cron_secret');
-- y la misma clave como secreto de la función: supabase secrets set CRON_SECRET=...
-- =============================================================================
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

select cron.schedule(
  'vivir-mejor-send-reminders',
  '* * * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url')
           || '/functions/v1/send-reminders',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
    ),
    body := jsonb_build_object('sent_at', now()),
    timeout_milliseconds := 10000
  );
  $$
);

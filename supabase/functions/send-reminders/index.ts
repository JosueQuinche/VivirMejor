// Edge Function: envía los recordatorios que tocan ahora, por notificación push y/o por WhatsApp
// al celular de cada usuario. La invoca pg_cron cada minuto (ver *_reminders_cron.sql).
//
// Secretos (supabase secrets set ...):
//   CRON_SECRET                                   siempre
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT   para las notificaciones push (opcional)
//   WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID       para WhatsApp (opcional)
//   WHATSAPP_TEMPLATE (recordatorio_pausa), WHATSAPP_TEMPLATE_LANG (es)   opcionales
// SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY los inyecta Supabase automáticamente.
import { createClient } from 'npm:@supabase/supabase-js@2'
import webpush from 'npm:web-push@3.6.7'
import { json } from '../_shared/cors.ts'
import { dueSlot } from '../_shared/schedule.ts'
import { sendWhatsApp, whatsappConfig } from '../_shared/whatsapp.ts'

interface ReminderRow {
  id: string
  user_id: string
  times: string[]
  days: number[]
  timezone: string
  enabled: boolean
  last_sent_at: string | null
  push_subscription: webpush.PushSubscription | null
  whatsapp_enabled: boolean
}

const MESSAGES = [
  'Tómate unos minutos para moverte. Tu rutina ya está lista.',
  'Tu cuerpo te pide una pausa: estira, respira y vuelve con más energía.',
  'Es hora de tu pausa activa. ¡Solo 10 minutos!',
]

Deno.serve(async (req) => {
  const cronSecret = Deno.env.get('CRON_SECRET')
  if (!cronSecret || req.headers.get('Authorization') !== `Bearer ${cronSecret}`) {
    return json({ error: 'No autorizado' }, 401)
  }

  const vapidPublic = Deno.env.get('VAPID_PUBLIC_KEY')
  const vapidPrivate = Deno.env.get('VAPID_PRIVATE_KEY')
  const pushReady = Boolean(vapidPublic && vapidPrivate)
  if (pushReady) {
    webpush.setVapidDetails(
      Deno.env.get('VAPID_SUBJECT') ?? 'mailto:equipo@vivirmejor.app',
      vapidPublic!,
      vapidPrivate!,
    )
  }
  const whatsapp = whatsappConfig((k) => Deno.env.get(k))

  const db = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    {
      auth: { persistSession: false },
    },
  )

  const { data, error } = await db
    .from('reminders')
    .select(
      'id, user_id, times, days, timezone, enabled, last_sent_at, push_subscription, whatsapp_enabled',
    )
    .or('and(enabled.eq.true,push_subscription.not.is.null),whatsapp_enabled.eq.true')
  if (error) return json({ error: error.message }, 500)

  const now = new Date()
  const due = (data as ReminderRow[]).filter((r) => dueSlot(r, now) !== null)
  const result = {
    checked: data.length,
    due: due.length,
    push: 0,
    whatsapp: 0,
    expired: 0,
    failed: 0,
  }

  await Promise.all(
    due.map(async (r) => {
      let delivered = false

      // Notificación push en el dispositivo.
      if (pushReady && r.enabled && r.push_subscription) {
        // Acceso directo a la rutina de su último diagnóstico.
        const { data: diag } = await db
          .from('diagnostics')
          .select('routine_id')
          .eq('user_id', r.user_id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle()
        const url = diag?.routine_id ? `/rutinas/${diag.routine_id}` : '/diagnostico'
        const body = MESSAGES[Math.floor(Math.random() * MESSAGES.length)]
        try {
          await webpush.sendNotification(
            r.push_subscription,
            JSON.stringify({ title: 'Hora de tu pausa activa 🌿', body, url }),
            { TTL: 60 * 30, urgency: 'normal' },
          )
          result.push++
          delivered = true
        } catch (err) {
          const status = (err as { statusCode?: number }).statusCode
          if (status === 404 || status === 410) {
            // El usuario desinstaló la app o revocó el permiso: se quita la suscripción.
            result.expired++
            await db.from('reminders').update({ push_subscription: null }).eq('id', r.id)
          } else {
            result.failed++
            console.error('Error enviando push', r.id, status, err)
          }
        }
      }

      // WhatsApp al celular que la persona registró en su perfil.
      if (whatsapp && r.whatsapp_enabled) {
        const { data: profile } = await db
          .from('profiles')
          .select('first_name, full_name, phone')
          .eq('id', r.user_id)
          .maybeSingle()
        if (profile?.phone) {
          const name = profile.first_name || (profile.full_name ?? '').split(' ')[0] || ''
          const sent = await sendWhatsApp(whatsapp, profile.phone, name)
          if (sent.ok) {
            result.whatsapp++
            delivered = true
          } else {
            result.failed++
            console.error('Error enviando WhatsApp', r.id, sent.status, sent.error)
          }
        }
      }

      if (delivered) {
        await db.from('reminders').update({ last_sent_at: now.toISOString() }).eq('id', r.id)
      }
    }),
  )

  return json(result)
})

import { useEffect } from 'react'
import { dueSlot } from '../../supabase/functions/_shared/schedule.ts'
import { showLocalNotification } from '@/lib/push'
import { readJSON, writeJSON } from '@/services/local/storage'
import { useDiagnostic, useReminder } from './useData'

const LAST_SENT = 'reminder:lastSent'

/**
 * Avisos mientras la app está abierta, para quien todavía no activó las notificaciones push del
 * servidor (modo invitado o sin conexión con Supabase). Con push activo, avisa la Edge Function.
 */
export function useLocalReminders() {
  const reminder = useReminder()
  const diagnostic = useDiagnostic()
  const settings = reminder.data
  const routineId = diagnostic.data?.routineId

  useEffect(() => {
    if (!settings?.enabled || settings.pushEnabled || settings.times.length === 0) return
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return

    const tick = () => {
      const now = new Date()
      const slot = dueSlot(
        { ...settings, last_sent_at: readJSON<string | null>(LAST_SENT, null) },
        now,
      )
      if (!slot) return
      writeJSON(LAST_SENT, now.toISOString())
      void showLocalNotification(
        'Hora de tu pausa activa 🌿',
        'Tómate 10 minutos para moverte. Tu rutina ya está lista.',
        routineId ? `/rutinas/${routineId}` : '/diagnostico',
      )
    }
    tick()
    const id = window.setInterval(tick, 30_000)
    return () => window.clearInterval(id)
  }, [settings, routineId])
}

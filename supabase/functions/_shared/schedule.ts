/**
 * Lógica de horarios de los recordatorios. La usan la Edge Function `send-reminders`
 * (Deno, en Supabase) y la app (avisos locales en modo invitado), y está cubierta por pruebas.
 */

export interface ReminderSchedule {
  times: string[] // "HH:MM" en la hora local del usuario
  days: number[] // 0 = domingo … 6 = sábado
  timezone: string // zona IANA, p. ej. "America/Guayaquil"
  last_sent_at?: string | null
}

const WEEKDAYS: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }

export function localTimeParts(date: Date, timeZone: string) {
  let parts: Intl.DateTimeFormatPart[]
  try {
    parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      weekday: 'short',
      hourCycle: 'h23',
    }).formatToParts(date)
  } catch {
    // Zona horaria inválida: se usa la de Ecuador, donde está el piloto.
    return localTimeParts(date, 'America/Guayaquil')
  }
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  const hour = Number(get('hour')) % 24
  const minute = Number(get('minute'))
  return {
    hhmm: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
    minutes: hour * 60 + minute,
    dow: WEEKDAYS[get('weekday')] ?? 0,
  }
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/**
 * Devuelve el horario que toca avisar ahora (o null). Se tolera una ventana de unos minutos por si
 * la tarea programada se retrasa, y no se repite el aviso si ya se envió dentro de esa ventana.
 */
export function dueSlot(r: ReminderSchedule, now: Date, windowMinutes = 5): string | null {
  const { minutes, dow } = localTimeParts(now, r.timezone)
  if (!r.days.includes(dow)) return null
  if (r.last_sent_at) {
    const elapsed = (now.getTime() - new Date(r.last_sent_at).getTime()) / 60000
    if (elapsed < windowMinutes * 2) return null
  }
  for (const t of [...r.times].sort()) {
    const diff = minutes - timeToMinutes(t)
    if (diff >= 0 && diff < windowMinutes) return t
  }
  return null
}

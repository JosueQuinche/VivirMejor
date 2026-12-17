import type { Session } from '@/types'

/** Clave de día local (YYYY-MM-DD) para agrupar pausas por día en la zona horaria del usuario. */
export function dayKey(date: Date): string {
  const y = date.getFullYear()
  const m = (date.getMonth() + 1).toString().padStart(2, '0')
  const d = date.getDate().toString().padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d
}

/** Lunes de la semana de `date`. */
export function startOfWeek(date: Date): Date {
  const d = startOfDay(date)
  const offset = (d.getDay() + 6) % 7
  return addDays(d, -offset)
}

export function countByDay(sessions: Session[]): Map<string, number> {
  const map = new Map<string, number>()
  for (const s of sessions) {
    const key = dayKey(new Date(s.completedAt))
    map.set(key, (map.get(key) ?? 0) + 1)
  }
  return map
}

export function pausesOnDay(sessions: Session[], date: Date): number {
  const key = dayKey(date)
  return sessions.filter((s) => dayKey(new Date(s.completedAt)) === key).length
}

/** Minutos activos de la semana actual (lunes a domingo). */
export function weeklyMinutes(sessions: Session[], now = new Date()): number {
  const from = startOfWeek(now).getTime()
  const to = addDays(startOfWeek(now), 7).getTime()
  return sessions
    .filter((s) => {
      const t = new Date(s.completedAt).getTime()
      return t >= from && t < to
    })
    .reduce((sum, s) => sum + s.minutes, 0)
}

/**
 * Racha de días seguidos con al menos una pausa. Si hoy todavía no hay pausa,
 * la racha de ayer sigue viva (el usuario aún puede completarla hoy).
 */
export function currentStreak(sessions: Session[], now = new Date()): number {
  const days = countByDay(sessions)
  let cursor = startOfDay(now)
  if (!days.has(dayKey(cursor))) cursor = addDays(cursor, -1)
  let streak = 0
  while (days.has(dayKey(cursor))) {
    streak++
    cursor = addDays(cursor, -1)
  }
  return streak
}

/** La racha más larga de toda la historia (para los logros). */
export function longestStreak(sessions: Session[]): number {
  const keys = [...countByDay(sessions).keys()].sort()
  let best = 0
  let run = 0
  let prev: Date | null = null
  for (const key of keys) {
    const [y, m, d] = key.split('-').map(Number)
    const date = new Date(y, m - 1, d)
    run = prev && dayKey(addDays(prev, 1)) === key ? run + 1 : 1
    best = Math.max(best, run)
    prev = date
  }
  return best
}

export interface WeekDayStat {
  key: string
  label: string
  pausas: number
  minutos: number
  isToday: boolean
}

const SHORT_DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

/** Datos del gráfico semanal (lunes a domingo de la semana actual). */
export function weeklyChart(sessions: Session[], now = new Date()): WeekDayStat[] {
  const monday = startOfWeek(now)
  const today = dayKey(now)
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i)
    const key = dayKey(date)
    const daySessions = sessions.filter((s) => dayKey(new Date(s.completedAt)) === key)
    return {
      key,
      label: SHORT_DAYS[date.getDay()],
      pausas: daySessions.length,
      minutos: daySessions.reduce((sum, s) => sum + s.minutes, 0),
      isToday: key === today,
    }
  })
}

export interface CalendarDay {
  key: string
  day: number
  count: number
  inMonth: boolean
  isToday: boolean
}

/** Cuadrícula del calendario del mes (semanas de lunes a domingo). */
export function monthCalendar(sessions: Session[], year: number, month: number, now = new Date()) {
  const counts = countByDay(sessions)
  const first = new Date(year, month, 1)
  const start = startOfWeek(first)
  const last = new Date(year, month + 1, 0)
  const end = addDays(startOfWeek(last), 6)
  const days: CalendarDay[] = []
  for (let d = start; d <= end; d = addDays(d, 1)) {
    const key = dayKey(d)
    days.push({
      key,
      day: d.getDate(),
      count: counts.get(key) ?? 0,
      inMonth: d.getMonth() === month,
      isToday: key === dayKey(now),
    })
  }
  return days
}

export interface Achievement {
  id: string
  title: string
  description: string
  unlocked: boolean
  progress: number
  goal: number
}

export function achievements(sessions: Session[]): Achievement[] {
  const total = sessions.length
  const best = longestStreak(sessions)
  const minutes = sessions.reduce((sum, s) => sum + s.minutes, 0)
  const make = (id: string, title: string, description: string, value: number, goal: number) => ({
    id,
    title,
    description,
    goal,
    progress: Math.min(value, goal),
    unlocked: value >= goal,
  })
  return [
    make('primera-pausa', 'Primera pausa', 'Completa tu primera pausa activa.', total, 1),
    make('tres-dias', '3 días seguidos', 'Haz al menos una pausa 3 días seguidos.', best, 3),
    make('cinco-dias', '5 días seguidos', 'Mantén una racha de 5 días seguidos.', best, 5),
    make('diez-pausas', '10 pausas', 'Completa 10 pausas activas.', total, 10),
    make('veinte-pausas', '20 pausas', 'Completa 20 pausas activas.', total, 20),
    make('cien-minutos', '100 minutos activos', 'Suma 100 minutos de pausas.', minutes, 100),
  ]
}

/** Logros que se desbloquean justo con la nueva pausa (para celebrarlos). */
export function newlyUnlocked(before: Session[], after: Session[]): Achievement[] {
  const prev = new Set(
    achievements(before)
      .filter((a) => a.unlocked)
      .map((a) => a.id),
  )
  return achievements(after).filter((a) => a.unlocked && !prev.has(a.id))
}

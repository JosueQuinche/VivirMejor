import type { AdminSessionRow } from '@/services/types'
import type { Routine } from '@/types'
import { addDays, dayKey, startOfDay } from './progress'

export interface RoutineUsage {
  routineId: string
  name: string
  pausas: number
  ratingAvg: number | null
  ratingCount: number
}

export interface AdminStats {
  totalSessions: number
  totalMinutes: number
  ratingAvg: number | null
  ratingCount: number
  usage: RoutineUsage[]
  perDay: Array<{ key: string; label: string; pausas: number }>
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null)

export function computeAdminStats(
  sessions: AdminSessionRow[],
  routines: Routine[],
  now = new Date(),
  days = 14,
): AdminStats {
  const names = new Map(routines.map((r) => [r.id, r.name]))
  const byRoutine = new Map<string, AdminSessionRow[]>()
  for (const s of sessions) byRoutine.set(s.routineId, [...(byRoutine.get(s.routineId) ?? []), s])

  const usage = [...byRoutine.entries()]
    .map(([routineId, rows]) => {
      const ratings = rows.map((r) => r.rating).filter((r): r is number => r !== null)
      return {
        routineId,
        name: names.get(routineId) ?? 'Rutina eliminada',
        pausas: rows.length,
        ratingAvg: avg(ratings),
        ratingCount: ratings.length,
      }
    })
    .sort((a, b) => b.pausas - a.pausas || a.name.localeCompare(b.name, 'es'))

  const counts = new Map<string, number>()
  for (const s of sessions) {
    const k = dayKey(new Date(s.completedAt))
    counts.set(k, (counts.get(k) ?? 0) + 1)
  }
  const start = addDays(startOfDay(now), -(days - 1))
  const perDay = Array.from({ length: days }, (_, i) => {
    const d = addDays(start, i)
    const key = dayKey(d)
    return { key, label: `${d.getDate()}/${d.getMonth() + 1}`, pausas: counts.get(key) ?? 0 }
  })

  const ratings = sessions.map((s) => s.rating).filter((r): r is number => r !== null)
  return {
    totalSessions: sessions.length,
    totalMinutes: sessions.reduce((sum, s) => sum + s.minutes, 0),
    ratingAvg: avg(ratings),
    ratingCount: ratings.length,
    usage,
    perDay,
  }
}

import type { Session } from '@/types'
import {
  achievements,
  currentStreak,
  longestStreak,
  monthCalendar,
  newlyUnlocked,
  pausesOnDay,
  weeklyChart,
  weeklyMinutes,
} from './progress'

let n = 0
const at = (y: number, m: number, d: number, h = 10, minutes = 10): Session => ({
  id: `s${n++}`,
  routineId: 'r',
  completedAt: new Date(y, m - 1, d, h).toISOString(),
  minutes,
  rating: null,
})

// Miércoles 9 de diciembre de 2026
const NOW = new Date(2026, 11, 9, 18)

describe('progreso', () => {
  it('cuenta pausas por día', () => {
    const s = [at(2026, 12, 9, 9), at(2026, 12, 9, 15), at(2026, 12, 8)]
    expect(pausesOnDay(s, NOW)).toBe(2)
  })

  it('suma minutos solo de la semana actual (lunes a domingo)', () => {
    const s = [
      at(2026, 12, 7, 9, 10), // lunes
      at(2026, 12, 9, 9, 15), // miércoles
      at(2026, 12, 6, 9, 15), // domingo anterior
    ]
    expect(weeklyMinutes(s, NOW)).toBe(25)
  })

  it('calcula la racha actual incluso si hoy aún no hay pausa', () => {
    const s = [at(2026, 12, 8), at(2026, 12, 7), at(2026, 12, 6), at(2026, 12, 4)]
    expect(currentStreak(s, NOW)).toBe(3)
    expect(currentStreak([...s, at(2026, 12, 9)], NOW)).toBe(4)
    expect(currentStreak([at(2026, 12, 6)], NOW)).toBe(0)
    expect(currentStreak([], NOW)).toBe(0)
  })

  it('calcula la racha más larga y cruza meses', () => {
    const s = [
      at(2026, 11, 29),
      at(2026, 11, 30),
      at(2026, 12, 1),
      at(2026, 12, 1, 18),
      at(2026, 12, 5),
    ]
    expect(longestStreak(s)).toBe(3)
  })

  it('arma el gráfico semanal de lunes a domingo', () => {
    const chart = weeklyChart([at(2026, 12, 9, 9, 15), at(2026, 12, 9, 12, 10)], NOW)
    expect(chart.map((d) => d.label)).toEqual(['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'])
    expect(chart[2]).toMatchObject({ pausas: 2, minutos: 25, isToday: true })
  })

  it('arma el calendario del mes en semanas completas', () => {
    const days = monthCalendar([at(2026, 12, 9)], 2026, 11, NOW)
    expect(days.length % 7).toBe(0)
    expect(days[0].key).toBe('2026-11-30') // lunes anterior al 1 de diciembre
    expect(days.find((d) => d.key === '2026-12-09')).toMatchObject({ count: 1, isToday: true })
  })

  it('desbloquea logros: primera pausa, 5 días seguidos y 20 pausas', () => {
    const five = [5, 6, 7, 8, 9].map((d) => at(2026, 12, d))
    const ids = (s: Session[]) =>
      achievements(s)
        .filter((a) => a.unlocked)
        .map((a) => a.id)
    expect(ids([])).toEqual([])
    expect(ids(five)).toEqual(expect.arrayContaining(['primera-pausa', 'cinco-dias']))
    const twenty = Array.from({ length: 20 }, (_, i) => at(2026, 12, 1 + (i % 9), 8 + i))
    expect(ids(twenty)).toContain('veinte-pausas')
    expect(newlyUnlocked([], [at(2026, 12, 9)]).map((a) => a.id)).toEqual(['primera-pausa'])
  })
})

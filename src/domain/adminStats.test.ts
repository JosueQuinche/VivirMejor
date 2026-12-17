import { SEED_ROUTINES } from '@/data/seed'
import { toCsv } from '@/lib/csv'
import { computeAdminStats } from './adminStats'

const [r1, r2] = SEED_ROUTINES
const NOW = new Date(2026, 11, 16, 12)
const row = (routineId: string, d: number, rating: number | null, minutes = 10) => ({
  routineId,
  completedAt: new Date(2026, 11, d, 9).toISOString(),
  minutes,
  rating,
})

describe('estadísticas del panel', () => {
  it('resume pausas, minutos, calificaciones y rutinas más usadas', () => {
    const s = computeAdminStats(
      [row(r1.id, 15, 5), row(r1.id, 16, 3), row(r2.id, 16, null, 15), row('x', 1, null)],
      SEED_ROUTINES,
      NOW,
    )
    expect(s.totalSessions).toBe(4)
    expect(s.totalMinutes).toBe(45)
    expect(s.ratingAvg).toBe(4)
    expect(s.usage[0]).toMatchObject({ routineId: r1.id, pausas: 2, ratingAvg: 4, ratingCount: 2 })
    expect(s.usage.find((u) => u.routineId === 'x')?.name).toBe('Rutina eliminada')
    expect(s.perDay).toHaveLength(14)
    expect(s.perDay.at(-1)).toMatchObject({ label: '16/12', pausas: 2 })
    expect(s.perDay.find((d) => d.label === '1/12')).toBeUndefined() // fuera de los 14 días
  })

  it('sin datos no divide por cero', () => {
    expect(computeAdminStats([], SEED_ROUTINES, NOW)).toMatchObject({
      totalSessions: 0,
      ratingAvg: null,
    })
  })
})

describe('CSV', () => {
  it('escapa comillas, separadores y saltos de línea', () => {
    expect(
      toCsv(
        ['a', 'b'],
        [
          ['hola; "tú"', 3],
          [null, 'x\ny'],
        ],
      ),
    ).toBe('a;b\r\n"hola; ""tú""";3\r\n;"x\ny"')
  })
})

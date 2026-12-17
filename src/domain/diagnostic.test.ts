import { SEED_ROUTINES } from '@/data/seed'
import type { Discomfort, DurationMinutes, Place, Routine } from '@/types'
import { joinSpanish, recommendRoutine, scoreRoutine } from './diagnostic'

const places: Place[] = ['casa', 'oficina', 'estudio']
const durations: DurationMinutes[] = [10, 15]
const discomforts: Discomfort[] = ['espalda_cuello', 'cansancio', 'estres', 'movilidad']

describe('recommendRoutine', () => {
  it('asigna una rutina que atiende la molestia y el tiempo en todas las combinaciones', () => {
    for (const place of places)
      for (const duration of durations)
        for (const discomfort of discomforts) {
          const rec = recommendRoutine(SEED_ROUTINES, { place, duration, discomfort })
          expect(rec, `${place}/${duration}/${discomfort}`).not.toBeNull()
          expect(rec!.routine.discomfort).toBe(discomfort)
          expect(rec!.routine.durationMinutes).toBe(duration)
          expect(rec!.routine.places).toContain(place)
          expect(rec!.explanation).toContain(rec!.routine.name)
        }
  })

  it('prioriza la molestia sobre el tiempo y el lugar', () => {
    const base = SEED_ROUTINES[0]
    const a: Routine = {
      ...base,
      id: 'a',
      discomfort: 'estres',
      durationMinutes: 10,
      places: ['casa'],
    }
    const b: Routine = {
      ...base,
      id: 'b',
      discomfort: 'cansancio',
      durationMinutes: 15,
      places: ['oficina'],
    }
    const answers = { place: 'oficina', duration: 15, discomfort: 'estres' } as const
    expect(scoreRoutine(a, answers)).toBeGreaterThan(scoreRoutine(b, answers))
    expect(recommendRoutine([b, a], answers)!.routine.id).toBe('a')
  })

  it('ignora rutinas ocultas o sin ejercicios', () => {
    const hidden = { ...SEED_ROUTINES[0], isVisible: false }
    const empty = { ...SEED_ROUTINES[1], exercises: [] }
    expect(
      recommendRoutine([hidden, empty], {
        place: 'casa',
        duration: 10,
        discomfort: 'espalda_cuello',
      }),
    ).toBeNull()
  })

  it('explica por qué cuando no hay coincidencia exacta', () => {
    const only = {
      ...SEED_ROUTINES[0],
      places: ['oficina'] as Place[],
      durationMinutes: 10 as const,
    }
    const rec = recommendRoutine([only], { place: 'casa', duration: 15, discomfort: 'estres' })!
    expect(rec.explanation).toMatch(/más cercana/)
    expect(rec.explanation).toMatch(/cabe en tu tiempo/)
    expect(rec.explanation).toMatch(/adaptar a tu casa/)
  })
})

describe('joinSpanish', () => {
  it('une con comas y "y"', () => {
    expect(joinSpanish(['a'])).toBe('a')
    expect(joinSpanish(['a', 'b'])).toBe('a y b')
    expect(joinSpanish(['a', 'b', 'c'])).toBe('a, b y c')
  })
})

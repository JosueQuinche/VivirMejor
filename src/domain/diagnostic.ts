import { DISCOMFORT_LABEL, PLACE_LABEL } from '@/data/labels'
import type { DiagnosticAnswers, Routine } from '@/types'

export interface Recommendation {
  routine: Routine
  score: number
  reasons: string[]
  /** Frase lista para mostrar: por qué se recomienda la rutina. */
  explanation: string
}

const DISCOMFORT_REASON: Record<DiagnosticAnswers['discomfort'], string> = {
  espalda_cuello: 'atiende la tensión de espalda y cuello',
  cansancio: 'activa tu circulación para combatir el cansancio',
  estres: 'combina respiración y estiramientos suaves para bajar el estrés',
  movilidad: 'mueve las articulaciones que se quedan quietas al estar sentado',
}

/**
 * Puntaje de una rutina frente a las respuestas del diagnóstico.
 * La molestia pesa más (es el motivo de la pausa), luego el tiempo disponible y por último el lugar.
 */
export function scoreRoutine(routine: Routine, answers: DiagnosticAnswers): number {
  let score = 0
  if (routine.discomfort === answers.discomfort) score += 100
  if (routine.durationMinutes === answers.duration) score += 10
  else if (routine.durationMinutes < answers.duration) score += 5 // cabe en el tiempo disponible
  if (routine.places.includes(answers.place)) score += 3
  if (routine.level === 'basico') score += 1 // ante empate, la más accesible
  return score
}

/** Asigna automáticamente la rutina más adecuada y explica por qué. */
export function recommendRoutine(
  routines: Routine[],
  answers: DiagnosticAnswers,
): Recommendation | null {
  const candidates = routines.filter((r) => r.isVisible && r.exercises.length > 0)
  if (candidates.length === 0) return null

  const ranked = candidates
    .map((routine) => ({ routine, score: scoreRoutine(routine, answers) }))
    .sort((a, b) => b.score - a.score || a.routine.position - b.routine.position)

  const { routine, score } = ranked[0]
  const reasons: string[] = []

  if (routine.discomfort === answers.discomfort) {
    reasons.push(DISCOMFORT_REASON[answers.discomfort])
  } else {
    reasons.push(
      `es la más cercana a tu molestia (${DISCOMFORT_LABEL[answers.discomfort].toLowerCase()})`,
    )
  }
  if (routine.durationMinutes === answers.duration) {
    reasons.push(`dura ${routine.durationMinutes} minutos, justo el tiempo que tienes`)
  } else {
    reasons.push(`dura ${routine.durationMinutes} minutos y cabe en tu tiempo`)
  }
  const place = PLACE_LABEL[answers.place].toLowerCase()
  if (routine.places.includes(answers.place)) {
    reasons.push(
      answers.place === 'casa'
        ? 'se puede hacer en casa sin equipos'
        : `se puede hacer en tu ${place} sin equipos`,
    )
  } else {
    reasons.push(`no necesita equipos, así que la puedes adaptar a tu ${place}`)
  }

  const explanation = `Te recomendamos «${routine.name}» porque ${joinSpanish(reasons)}.`
  return { routine, score, reasons, explanation }
}

export function joinSpanish(items: string[]): string {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`
}

/**
 * Datos de ejemplo SOLO para la vista previa en un solo HTML (npm run build:preview):
 * algunas pausas de los últimos días, un diagnóstico, favoritas y respuestas de encuesta,
 * para que Mi progreso y el Panel no aparezcan vacíos. No se usa en la app real.
 */
import { SEED_ROUTINES } from '@/data/seed'
import { GUEST_KEYS } from '@/services/local/localUserData'
import { readJSON, writeJSON } from '@/services/local/storage'
import type { Diagnostic, Session, SurveyAnswers, SurveyResponse } from '@/types'

const SEEDED = 'preview:seeded'

export function seedPreviewData() {
  if (readJSON(SEEDED, false)) return
  const now = new Date()
  const at = (daysAgo: number, hour: number) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, hour, 15)
    return d.getTime() > now.getTime() ? new Date(now.getTime() - 60 * 60 * 1000) : d
  }
  // [días atrás, hora, rutina, calificación]
  const plan: Array<[number, number, number, number | null]> = [
    [11, 10, 3, 4],
    [9, 16, 0, 5],
    [8, 10, 5, null],
    [6, 11, 0, 4],
    [6, 16, 7, 5],
    [4, 10, 3, 5],
    [3, 10, 0, null],
    [3, 16, 5, 4],
    [2, 11, 1, 5],
    [1, 10, 3, 4],
    [1, 16, 7, null],
    [0, 9, 0, 5],
  ]
  const sessions: Session[] = plan.map(([days, hour, r, rating], i) => ({
    id: `demo-${i}`,
    routineId: SEED_ROUTINES[r].id,
    completedAt: at(days, hour).toISOString(),
    minutes: SEED_ROUTINES[r].durationMinutes,
    rating,
  }))
  const diagnostic: Diagnostic = {
    id: 'demo-diag',
    place: 'oficina',
    duration: 10,
    discomfort: 'espalda_cuello',
    routineId: SEED_ROUTINES[0].id,
    createdAt: at(0, 8).toISOString(),
  }
  const answers: SurveyAnswers[] = [
    {
      satisfaccion: 5,
      adaptacion: 4,
      facilidad: 5,
      beneficio: 'Sí, bastante',
      pausas_dia: '2',
      recordatorios: 'Sí',
      recomendaria: 'Sí',
      mejoras: 'Más rutinas para hacer de pie.',
    },
    {
      satisfaccion: 4,
      adaptacion: 4,
      facilidad: 5,
      beneficio: 'Un poco',
      pausas_dia: '1',
      recordatorios: 'A veces',
      recomendaria: 'Sí',
    },
    {
      satisfaccion: 5,
      adaptacion: 5,
      facilidad: 4,
      beneficio: 'Sí, bastante',
      pausas_dia: '3 o más',
      recordatorios: 'Sí',
      recomendaria: 'Sí',
      mejoras: 'Que tenga música relajante.',
    },
    {
      satisfaccion: 3,
      adaptacion: 3,
      facilidad: 4,
      beneficio: 'No noté cambios',
      pausas_dia: '1',
      recordatorios: 'No los activé',
      recomendaria: 'Tal vez',
    },
  ]
  const survey: SurveyResponse[] = answers.map((a, i) => ({
    id: `demo-survey-${i}`,
    createdAt: at(i + 1, 18).toISOString(),
    answers: a,
  }))

  writeJSON(GUEST_KEYS.sessions, sessions)
  writeJSON(GUEST_KEYS.diagnostic, diagnostic)
  writeJSON(GUEST_KEYS.favorites, [SEED_ROUTINES[0].id, SEED_ROUTINES[5].id])
  writeJSON('survey:responses', survey)
  writeJSON(SEEDED, true)
}

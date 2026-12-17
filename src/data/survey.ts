/**
 * Preguntas de la encuesta de satisfacción del piloto.
 * Las respuestas se guardan como JSON (survey_responses.answers), así que se pueden cambiar
 * las preguntas aquí sin modificar la base de datos. Reemplazar por las preguntas definitivas del equipo.
 */
export type SurveyQuestion =
  | {
      id: string
      type: 'scale'
      label: string
      min: number
      max: number
      minLabel: string
      maxLabel: string
    }
  | { id: string; type: 'choice'; label: string; options: string[] }
  | { id: string; type: 'text'; label: string; placeholder?: string; optional?: boolean }

export const SURVEY_QUESTIONS: SurveyQuestion[] = [
  {
    id: 'satisfaccion',
    type: 'scale',
    label: 'En general, ¿qué tan satisfecho estás con Vivir Mejor?',
    min: 1,
    max: 5,
    minLabel: 'Nada',
    maxLabel: 'Muy satisfecho',
  },
  {
    id: 'adaptacion',
    type: 'scale',
    label: '¿Las rutinas se adaptaron a tu tiempo, tu lugar y tu molestia?',
    min: 1,
    max: 5,
    minLabel: 'Nada',
    maxLabel: 'Totalmente',
  },
  {
    id: 'facilidad',
    type: 'scale',
    label: '¿Qué tan fácil fue usar la app?',
    min: 1,
    max: 5,
    minLabel: 'Muy difícil',
    maxLabel: 'Muy fácil',
  },
  {
    id: 'beneficio',
    type: 'choice',
    label: 'Después de las pausas, ¿sentiste menos molestias o más energía?',
    options: ['Sí, bastante', 'Un poco', 'No noté cambios'],
  },
  {
    id: 'pausas_dia',
    type: 'choice',
    label: '¿Cuántas pausas hiciste en promedio por día durante el piloto?',
    options: ['Ninguna', '1', '2', '3 o más'],
  },
  {
    id: 'recordatorios',
    type: 'choice',
    label: '¿Los recordatorios te ayudaron a no olvidar tu pausa?',
    options: ['Sí', 'A veces', 'No', 'No los activé'],
  },
  {
    id: 'recomendaria',
    type: 'choice',
    label: '¿Recomendarías Vivir Mejor a un compañero de estudio o trabajo?',
    options: ['Sí', 'Tal vez', 'No'],
  },
  {
    id: 'mejoras',
    type: 'text',
    label: '¿Qué mejorarías o qué te gustaría que tenga la app?',
    placeholder: 'Escribe tu comentario (opcional)',
    optional: true,
  },
]

import type { ActivityLevel, AgeRange, Discomfort, Level, Place } from '@/types'

export const PLACE_LABEL: Record<Place, string> = {
  casa: 'Casa',
  oficina: 'Oficina',
  estudio: 'Estudio',
}

export const DISCOMFORT_LABEL: Record<Discomfort, string> = {
  espalda_cuello: 'Espalda o cuello',
  cansancio: 'Cansancio',
  estres: 'Estrés',
  movilidad: 'Falta de movilidad',
}

export const LEVEL_LABEL: Record<Level, string> = {
  basico: 'Básico',
  intermedio: 'Intermedio',
}

export const ACTIVITY_LABEL: Record<ActivityLevel, string> = {
  sedentario: 'Sedentario (casi no hago ejercicio)',
  poco_activo: 'Poco activo (1 a 2 veces por semana)',
  activo: 'Activo (3 o más veces por semana)',
}

export const AGE_RANGES: AgeRange[] = ['18-25', '26-35', '36-45', '46-60']

export const DAY_LABELS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'] as const
export const DAY_LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
/** Orden de la semana empezando el lunes (0 = domingo). */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]

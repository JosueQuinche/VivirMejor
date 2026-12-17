export type Place = 'casa' | 'oficina' | 'estudio'
export type DurationMinutes = 10 | 15
export type Discomfort = 'espalda_cuello' | 'cansancio' | 'estres' | 'movilidad'
export type Level = 'basico' | 'intermedio'
export type ActivityLevel = 'sedentario' | 'poco_activo' | 'activo'
export type AgeRange = '18-25' | '26-35' | '36-45' | '46-60'
export type Role = 'user' | 'admin'

export interface Exercise {
  id: string
  name: string
  /** Clave de una ilustración incluida (ver poses.ts) o URL de una imagen. */
  illustration: string
  steps: string[]
  reps: number | null
  seconds: number | null
  caution: string
}

export interface RoutineExercise {
  exerciseId: string
  position: number
  /** Tiempo del bloque de este ejercicio dentro de la rutina. */
  durationSeconds: number
}

export interface Routine {
  id: string
  name: string
  description: string
  durationMinutes: DurationMinutes
  places: Place[]
  discomfort: Discomfort
  bodyZone: string
  level: Level
  isVisible: boolean
  position: number
  exercises: RoutineExercise[]
}

/** Video de YouTube con una pausa activa. */
export interface Video {
  id: string
  /** Id de YouTube (11 caracteres). */
  youtubeId: string
  title: string
  channel: string
  language: 'es' | 'en'
  /** Video vertical (YouTube Shorts). */
  isShort: boolean
  isVisible: boolean
  position: number
}

/** Rutina con sus ejercicios ya resueltos, en orden. */
export interface RoutineDetail extends Routine {
  steps: Array<RoutineExercise & { exercise: Exercise }>
}

export interface Profile {
  /** Nombres y apellidos juntos (para mostrar). */
  fullName: string
  firstName: string
  lastName: string
  /** Celular en formato internacional (+593991234567) para los recordatorios por WhatsApp. */
  phone: string | null
  ageRange: AgeRange | null
  activityLevel: ActivityLevel | null
  role: Role
}

export interface DiagnosticAnswers {
  place: Place
  duration: DurationMinutes
  discomfort: Discomfort
}

export interface Diagnostic extends DiagnosticAnswers {
  id: string
  routineId: string
  createdAt: string
}

export interface Session {
  id: string
  routineId: string
  completedAt: string
  minutes: number
  rating: number | null
}

export interface ReminderSettings {
  times: string[]
  days: number[]
  timezone: string
  enabled: boolean
  pushEnabled: boolean
  /** Recibir los recordatorios por WhatsApp en el celular del perfil. */
  whatsappEnabled: boolean
}

export type SurveyAnswers = Record<string, string | number>

export interface SurveyResponse {
  id: string
  createdAt: string
  answers: SurveyAnswers
}

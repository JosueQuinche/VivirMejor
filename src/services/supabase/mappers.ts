import type {
  Diagnostic,
  Exercise,
  Profile,
  ReminderSettings,
  Routine,
  Session,
  SurveyResponse,
  Video,
} from '@/types'

/* Filas tal como las devuelve PostgreSQL (snake_case) ↔ modelos de la app (camelCase). */

export interface RoutineRow {
  id: string
  name: string
  description: string
  duration_minutes: number
  places: string[]
  discomfort: string
  body_zone: string
  level: string
  is_visible: boolean
  position: number
  routine_exercises?: Array<{ exercise_id: string; position: number; duration_seconds: number }>
}

export const toRoutine = (r: RoutineRow): Routine => ({
  id: r.id,
  name: r.name,
  description: r.description,
  durationMinutes: r.duration_minutes as Routine['durationMinutes'],
  places: r.places as Routine['places'],
  discomfort: r.discomfort as Routine['discomfort'],
  bodyZone: r.body_zone,
  level: r.level as Routine['level'],
  isVisible: r.is_visible,
  position: r.position,
  exercises: (r.routine_exercises ?? [])
    .map((x) => ({
      exerciseId: x.exercise_id,
      position: x.position,
      durationSeconds: x.duration_seconds,
    }))
    .sort((a, b) => a.position - b.position),
})

export const fromRoutine = (r: Routine) => ({
  id: r.id,
  name: r.name,
  description: r.description,
  duration_minutes: r.durationMinutes,
  places: r.places,
  discomfort: r.discomfort,
  body_zone: r.bodyZone,
  level: r.level,
  is_visible: r.isVisible,
  position: r.position,
})

export interface ExerciseRow {
  id: string
  name: string
  illustration: string
  steps: string[]
  reps: number | null
  seconds: number | null
  caution: string
}

export const toExercise = (e: ExerciseRow): Exercise => ({ ...e })
export const fromExercise = (e: Exercise): ExerciseRow => ({ ...e })

export interface SessionRow {
  id: string
  routine_id: string
  completed_at: string
  minutes: number
  rating: number | null
}

export const toSession = (s: SessionRow): Session => ({
  id: s.id,
  routineId: s.routine_id,
  completedAt: s.completed_at,
  minutes: s.minutes,
  rating: s.rating,
})

export interface DiagnosticRow {
  id: string
  place: string
  duration_minutes: number
  discomfort: string
  routine_id: string
  created_at: string
}

export const toDiagnostic = (d: DiagnosticRow): Diagnostic => ({
  id: d.id,
  place: d.place as Diagnostic['place'],
  duration: d.duration_minutes as Diagnostic['duration'],
  discomfort: d.discomfort as Diagnostic['discomfort'],
  routineId: d.routine_id,
  createdAt: d.created_at,
})

export interface ProfileRow {
  full_name: string | null
  first_name: string | null
  last_name: string | null
  phone: string | null
  age_range: string | null
  activity_level: string | null
  role: string
}

export const toProfile = (p: ProfileRow): Profile => ({
  fullName: p.full_name ?? '',
  firstName: p.first_name ?? '',
  lastName: p.last_name ?? '',
  phone: p.phone ?? null,
  ageRange: p.age_range as Profile['ageRange'],
  activityLevel: p.activity_level as Profile['activityLevel'],
  role: p.role === 'admin' ? 'admin' : 'user',
})

export interface ReminderRow {
  times: string[]
  days: number[]
  timezone: string
  enabled: boolean
  push_subscription: PushSubscriptionJSON | null
  whatsapp_enabled: boolean
}

export const toReminder = (r: ReminderRow): ReminderSettings => ({
  times: r.times,
  days: r.days,
  timezone: r.timezone,
  enabled: r.enabled,
  pushEnabled: r.push_subscription !== null,
  whatsappEnabled: r.whatsapp_enabled ?? false,
})

export const toSurveyResponse = (r: {
  id: string
  created_at: string
  answers: SurveyResponse['answers']
}): SurveyResponse => ({ id: r.id, createdAt: r.created_at, answers: r.answers })

export interface VideoRow {
  id: string
  youtube_id: string
  title: string
  channel: string
  language: string
  is_short: boolean
  is_visible: boolean
  position: number
}

export const VIDEO_SELECT = 'id,youtube_id,title,channel,language,is_short,is_visible,position'

export const toVideo = (v: VideoRow): Video => ({
  id: v.id,
  youtubeId: v.youtube_id,
  title: v.title,
  channel: v.channel,
  language: v.language === 'en' ? 'en' : 'es',
  isShort: v.is_short,
  isVisible: v.is_visible,
  position: v.position,
})

export const fromVideo = (v: Video): VideoRow => ({
  id: v.id,
  youtube_id: v.youtubeId,
  title: v.title,
  channel: v.channel,
  language: v.language,
  is_short: v.isShort,
  is_visible: v.isVisible,
  position: v.position,
})

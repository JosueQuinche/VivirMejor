import type { SupabaseClient } from '@supabase/supabase-js'

import { ApiError } from '@/lib/setupHint'

export type GetDb = () => Promise<SupabaseClient>
import type { CatalogApi, AdminApi, SurveyApi, UserDataApi } from '../types'
import {
  fromExercise,
  fromRoutine,
  fromVideo,
  toDiagnostic,
  toExercise,
  toProfile,
  toReminder,
  toRoutine,
  toSession,
  toSurveyResponse,
  toVideo,
  VIDEO_SELECT,
  type ExerciseRow,
  type RoutineRow,
  type VideoRow,
} from './mappers'

/** Lanza un error legible cuando Supabase responde con error. */
function check<T>(res: { data: T; error: { message: string; code?: string } | null }): T {
  if (res.error) throw new ApiError(res.error.message, res.error.code)
  return res.data
}

const ROUTINE_SELECT =
  'id,name,description,duration_minutes,places,discomfort,body_zone,level,is_visible,position,routine_exercises(exercise_id,position,duration_seconds)'

export function createSupabaseCatalogApi(getDb: GetDb): CatalogApi {
  return {
    async listRoutines(opts) {
      const db = await getDb()
      const rows = check(await db.from('routines').select(ROUTINE_SELECT).order('position'))
      return (rows as RoutineRow[]).map(toRoutine).filter((r) => opts?.includeHidden || r.isVisible)
    },
    async listExercises() {
      const db = await getDb()
      const rows = check(
        await db
          .from('exercises')
          .select('id,name,illustration,steps,reps,seconds,caution')
          .order('name'),
      )
      return (rows as ExerciseRow[]).map(toExercise)
    },
    async saveRoutine(routine) {
      const db = await getDb()
      let position = routine.position
      if (!position) {
        const last = check(
          await db
            .from('routines')
            .select('position')
            .order('position', { ascending: false })
            .limit(1),
        ) as Array<{ position: number }>
        position = (last[0]?.position ?? 0) + 1
      }
      check(await db.from('routines').upsert({ ...fromRoutine(routine), position }))
      check(await db.from('routine_exercises').delete().eq('routine_id', routine.id))
      if (routine.exercises.length > 0) {
        check(
          await db.from('routine_exercises').insert(
            routine.exercises.map((x) => ({
              routine_id: routine.id,
              exercise_id: x.exerciseId,
              position: x.position,
              duration_seconds: x.durationSeconds,
            })),
          ),
        )
      }
    },
    async saveExercise(exercise) {
      const db = await getDb()
      check(await db.from('exercises').upsert(fromExercise(exercise)))
    },
    async setRoutineVisibility(id, visible) {
      const db = await getDb()
      check(await db.from('routines').update({ is_visible: visible }).eq('id', id))
    },
    async reorderRoutines(orderedIds) {
      const db = await getDb()
      await Promise.all(
        orderedIds.map(async (id, i) =>
          check(
            await db
              .from('routines')
              .update({ position: i + 1 })
              .eq('id', id),
          ),
        ),
      )
    },
    async listVideos(opts) {
      const db = await getDb()
      const rows = check(await db.from('videos').select(VIDEO_SELECT).order('position'))
      return (rows as VideoRow[]).map(toVideo).filter((v) => opts?.includeHidden || v.isVisible)
    },
    async saveVideo(video) {
      const db = await getDb()
      let position = video.position
      if (!position) {
        const last = check(
          await db
            .from('videos')
            .select('position')
            .order('position', { ascending: false })
            .limit(1),
        ) as Array<{ position: number }>
        position = (last[0]?.position ?? 0) + 1
      }
      check(await db.from('videos').upsert({ ...fromVideo(video), position }))
    },
    async deleteVideo(id) {
      const db = await getDb()
      check(await db.from('videos').delete().eq('id', id))
    },
    async setVideoVisibility(id, visible) {
      const db = await getDb()
      check(await db.from('videos').update({ is_visible: visible }).eq('id', id))
    },
    async reorderVideos(orderedIds) {
      const db = await getDb()
      await Promise.all(
        orderedIds.map(async (id, i) =>
          check(
            await db
              .from('videos')
              .update({ position: i + 1 })
              .eq('id', id),
          ),
        ),
      )
    },
  }
}

export function createSupabaseUserApi(getDb: GetDb, userId: string): UserDataApi {
  return {
    async getProfile() {
      const db = await getDb()
      const row = check(
        await db
          .from('profiles')
          .select('full_name,first_name,last_name,phone,age_range,activity_level,role')
          .eq('id', userId)
          .maybeSingle(),
      )
      return row ? toProfile(row) : null
    },
    async saveProfile(p) {
      const db = await getDb()
      check(
        await db
          .from('profiles')
          .update({
            full_name: p.fullName,
            first_name: p.firstName || null,
            last_name: p.lastName || null,
            phone: p.phone,
            age_range: p.ageRange,
            activity_level: p.activityLevel,
          })
          .eq('id', userId),
      )
    },
    async listSessions() {
      const db = await getDb()
      const rows = check(
        await db
          .from('sessions')
          .select('id,routine_id,completed_at,minutes,rating')
          .eq('user_id', userId)
          .order('completed_at'),
      )
      return (rows ?? []).map(toSession)
    },
    async addSession(s) {
      const db = await getDb()
      check(
        await db.from('sessions').upsert({
          id: s.id,
          user_id: userId,
          routine_id: s.routineId,
          completed_at: s.completedAt,
          minutes: s.minutes,
          rating: s.rating,
        }),
      )
    },
    async rateSession(id, rating) {
      const db = await getDb()
      check(await db.from('sessions').update({ rating }).eq('id', id).eq('user_id', userId))
    },
    async listFavorites() {
      const db = await getDb()
      const rows = check(await db.from('favorites').select('routine_id').eq('user_id', userId))
      return (rows ?? []).map((r) => r.routine_id as string)
    },
    async setFavorite(routineId, favorite) {
      const db = await getDb()
      if (favorite) {
        check(await db.from('favorites').upsert({ user_id: userId, routine_id: routineId }))
      } else {
        check(await db.from('favorites').delete().eq('user_id', userId).eq('routine_id', routineId))
      }
    },
    async getLatestDiagnostic() {
      const db = await getDb()
      const row = check(
        await db
          .from('diagnostics')
          .select('id,place,duration_minutes,discomfort,routine_id,created_at')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
      )
      return row ? toDiagnostic(row) : null
    },
    async saveDiagnostic(d) {
      const db = await getDb()
      check(
        await db.from('diagnostics').upsert({
          id: d.id,
          user_id: userId,
          place: d.place,
          duration_minutes: d.duration,
          discomfort: d.discomfort,
          routine_id: d.routineId,
          created_at: d.createdAt,
        }),
      )
    },
    async getReminder() {
      const db = await getDb()
      const row = check(
        await db
          .from('reminders')
          .select('times,days,timezone,enabled,push_subscription,whatsapp_enabled')
          .eq('user_id', userId)
          .maybeSingle(),
      )
      return row ? toReminder(row) : null
    },
    async saveReminder(settings, subscription) {
      const db = await getDb()
      const payload: Record<string, unknown> = {
        user_id: userId,
        times: settings.times,
        days: settings.days,
        timezone: settings.timezone,
        enabled: settings.enabled,
        whatsapp_enabled: settings.whatsappEnabled,
      }
      // undefined = no tocar la suscripción; null = quitarla.
      if (subscription !== undefined) payload.push_subscription = subscription
      check(await db.from('reminders').upsert(payload, { onConflict: 'user_id' }))
    },
  }
}

export function createSupabaseAdminApi(getDb: GetDb): AdminApi {
  return {
    async countUsers() {
      const db = await getDb()
      const res = await db.from('profiles').select('id', { count: 'exact', head: true })
      if (res.error) throw new ApiError(res.error.message, res.error.code)
      return res.count ?? 0
    },
    async listAllSessions() {
      const db = await getDb()
      const rows = check(
        await db
          .from('sessions')
          .select('routine_id,completed_at,minutes,rating')
          .order('completed_at'),
      )
      return (rows ?? []).map((r) => ({
        routineId: r.routine_id as string,
        completedAt: r.completed_at as string,
        minutes: r.minutes as number,
        rating: r.rating as number | null,
      }))
    },
    async listSurveyResponses() {
      const db = await getDb()
      const rows = check(
        await db
          .from('survey_responses')
          .select('id,created_at,answers')
          .order('created_at', { ascending: false }),
      )
      return (rows ?? []).map(toSurveyResponse)
    },
  }
}

export function createSupabaseSurveyApi(getDb: GetDb, userId: string | null): SurveyApi {
  return {
    async submit(answers) {
      const db = await getDb()
      check(await db.from('survey_responses').insert({ user_id: userId, answers }))
    },
  }
}

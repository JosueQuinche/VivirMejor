import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { isBackendConfigured } from '@/lib/env'
import { useAuth } from '@/providers/AuthProvider'
import { catalogApi, getUserApi } from '@/services'
import type {
  Diagnostic,
  Exercise,
  Profile,
  ReminderSettings,
  Routine,
  RoutineDetail,
  Session,
  Video,
} from '@/types'

/* ---------- Catálogo (rutinas y ejercicios) ---------- */

export function useRoutines(opts?: { includeHidden?: boolean }) {
  return useQuery({
    queryKey: ['catalog', 'routines', { includeHidden: Boolean(opts?.includeHidden) }],
    queryFn: () => catalogApi.listRoutines(opts),
  })
}

export function useVideos(opts?: { includeHidden?: boolean }) {
  return useQuery<Video[]>({
    queryKey: ['catalog', 'videos', { includeHidden: Boolean(opts?.includeHidden) }],
    queryFn: () => catalogApi.listVideos(opts),
  })
}

export function useExercises() {
  return useQuery({ queryKey: ['catalog', 'exercises'], queryFn: () => catalogApi.listExercises() })
}

/** Une rutinas y ejercicios para mostrar los pasos completos. */
export function resolveRoutine(routine: Routine, exercises: Exercise[]): RoutineDetail {
  const byId = new Map(exercises.map((e) => [e.id, e]))
  return {
    ...routine,
    steps: routine.exercises
      .filter((x) => byId.has(x.exerciseId))
      .sort((a, b) => a.position - b.position)
      .map((x) => ({ ...x, exercise: byId.get(x.exerciseId)! })),
  }
}

export function useRoutineDetail(id: string | undefined) {
  const routines = useRoutines({ includeHidden: true })
  const exercises = useExercises()
  const data = useMemo(() => {
    const r = routines.data?.find((x) => x.id === id)
    return r && exercises.data ? resolveRoutine(r, exercises.data) : null
  }, [routines.data, exercises.data, id])
  return {
    data,
    isLoading: routines.isLoading || exercises.isLoading,
    error: routines.error ?? exercises.error,
    refetch: () => Promise.all([routines.refetch(), exercises.refetch()]),
  }
}

export function useCatalogMutation<T>(fn: (input: T) => Promise<void>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['catalog'] }),
  })
}

/* ---------- Datos del usuario (cuenta o invitado) ---------- */

function useUserScope() {
  const { user } = useAuth()
  const userId = isBackendConfigured ? (user?.id ?? null) : null
  const api = useMemo(() => getUserApi(userId), [userId])
  return { api, scope: userId ?? 'guest' }
}

export function useProfile() {
  const { api, scope } = useUserScope()
  return useQuery({ queryKey: ['user', scope, 'profile'], queryFn: () => api.getProfile() })
}

export function useSaveProfile() {
  const { api, scope } = useUserScope()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (p: Omit<Profile, 'role'>) => api.saveProfile(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['user', scope, 'profile'] }),
  })
}

export function useSessions() {
  const { api, scope } = useUserScope()
  return useQuery({ queryKey: ['user', scope, 'sessions'], queryFn: () => api.listSessions() })
}

export function useAddSession() {
  const { api, scope } = useUserScope()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (s: Session) => api.addSession(s),
    onMutate: async (s) => {
      const key = ['user', scope, 'sessions']
      await qc.cancelQueries({ queryKey: key })
      qc.setQueryData<Session[]>(key, (old) => [...(old ?? []), s])
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['user', scope, 'sessions'] }),
  })
}

export function useRateSession() {
  const { api, scope } = useUserScope()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, rating }: { id: string; rating: number }) => api.rateSession(id, rating),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['user', scope, 'sessions'] }),
  })
}

export function useFavorites() {
  const { api, scope } = useUserScope()
  return useQuery({ queryKey: ['user', scope, 'favorites'], queryFn: () => api.listFavorites() })
}

export function useToggleFavorite() {
  const { api, scope } = useUserScope()
  const qc = useQueryClient()
  const key = ['user', scope, 'favorites']
  return useMutation({
    mutationFn: ({ routineId, favorite }: { routineId: string; favorite: boolean }) =>
      api.setFavorite(routineId, favorite),
    onMutate: async ({ routineId, favorite }) => {
      await qc.cancelQueries({ queryKey: key })
      const previous = qc.getQueryData<string[]>(key)
      qc.setQueryData<string[]>(key, (old = []) =>
        favorite ? [...new Set([...old, routineId])] : old.filter((id) => id !== routineId),
      )
      return { previous }
    },
    onError: (_e, _v, ctx) => qc.setQueryData(key, ctx?.previous),
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  })
}

export function useDiagnostic() {
  const { api, scope } = useUserScope()
  return useQuery({
    queryKey: ['user', scope, 'diagnostic'],
    queryFn: () => api.getLatestDiagnostic(),
  })
}

export function useSaveDiagnostic() {
  const { api, scope } = useUserScope()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (d: Diagnostic) => api.saveDiagnostic(d),
    onSuccess: (_r, d) => qc.setQueryData(['user', scope, 'diagnostic'], d),
  })
}

export function useReminder() {
  const { api, scope } = useUserScope()
  return useQuery({ queryKey: ['user', scope, 'reminder'], queryFn: () => api.getReminder() })
}

export function useSaveReminder() {
  const { api, scope } = useUserScope()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      settings,
      subscription,
    }: {
      settings: ReminderSettings
      subscription?: PushSubscriptionJSON | null
    }) => api.saveReminder(settings, subscription),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['user', scope, 'reminder'] }),
  })
}

/** ¿Puede entrar al panel? En modo demostración, sí (para revisar el diseño); con Supabase, solo administradores. */
export function useIsAdmin() {
  const { user, loading } = useAuth()
  const profile = useProfile()
  if (!isBackendConfigured) return { isAdmin: true, isDemo: true, loading: false }
  return {
    isAdmin: Boolean(user && profile.data?.role === 'admin'),
    isDemo: false,
    loading: loading || (Boolean(user) && profile.isLoading),
  }
}

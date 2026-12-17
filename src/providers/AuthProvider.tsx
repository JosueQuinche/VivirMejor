import type { Session as AuthSession, User } from '@supabase/supabase-js'
import { useQueryClient } from '@tanstack/react-query'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { authErrorMessage, takeAuthErrorFromUrl } from '@/lib/authErrors'
import { env, isBackendConfigured } from '@/lib/env'
import { getSupabase } from '@/lib/supabase'
import { clearGuestData } from '@/services/local/localUserData'
import { migrateGuestData } from '@/services/migrateGuest'

interface AuthContextValue {
  user: User | null
  loading: boolean
  isConfigured: boolean
  signInWithGoogle: () => Promise<void>
  signInWithEmail: (email: string) => Promise<void>
  signOut: () => Promise<void>
  deleteAccount: () => Promise<void>
  /** Error al volver de Google o del enlace del correo, ya explicado en español. */
  authError: string | null
  clearAuthError: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

// Al volver de Google o del enlace del correo, la persona llega a Inicio.
const redirectTo = () => `${window.location.origin}/`

// Se lee al cargar la app, antes de que el router cambie de página y se pierda la dirección.
const initialAuthError = isBackendConfigured ? takeAuthErrorFromUrl() : null

/** ¿Está activado Google en Supabase? (null si no se pudo saber). */
async function googleEnabled(): Promise<boolean | null> {
  try {
    const res = await fetch(`${env.supabaseUrl}/auth/v1/settings`, {
      headers: { apikey: env.supabaseAnonKey! },
    })
    if (!res.ok) return null
    const settings = (await res.json()) as { external?: Record<string, boolean> }
    return settings.external ? Boolean(settings.external.google) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState<AuthSession | null>(null)
  const [loading, setLoading] = useState(isBackendConfigured)
  const [authError, setAuthError] = useState<string | null>(initialAuthError)
  const clearAuthError = useCallback(() => setAuthError(null), [])

  useEffect(() => {
    if (!isBackendConfigured) return
    let unsubscribe: (() => void) | undefined
    let cancelled = false
    getSupabase()
      .then((db) => {
        if (cancelled) return
        db.auth.getSession().then(({ data, error }) => {
          setSession(data.session)
          if (error) setAuthError(authErrorMessage(error.message))
          setLoading(false)
        })
        const { data } = db.auth.onAuthStateChange((event, next) => {
          setSession(next)
          if (event === 'SIGNED_IN' && next?.user) {
            setAuthError(null)
            const userId = next.user.id
            // Se difiere para no llamar a Supabase dentro del propio callback de auth.
            setTimeout(() => {
              migrateGuestData(db, userId)
                .then((moved) => {
                  if (moved) toast.success('Tu progreso como invitado se guardó en tu cuenta.')
                  return queryClient.invalidateQueries({ queryKey: ['user'] })
                })
                .catch(() =>
                  toast.error(
                    'No pudimos pasar tu progreso de invitado. Lo intentaremos de nuevo.',
                  ),
                )
            }, 0)
          }
          if (event === 'SIGNED_OUT') queryClient.removeQueries({ queryKey: ['user'] })
        })
        unsubscribe = () => data.subscription.unsubscribe()
      })
      .catch(() => setLoading(false))
    return () => {
      cancelled = true
      unsubscribe?.()
    }
  }, [queryClient])

  const signInWithGoogle = useCallback(async () => {
    // Si Google no está activado, Supabase mostraría una página de error en inglés: se avisa antes.
    if ((await googleEnabled()) === false) throw new Error('provider is not enabled')
    const db = await getSupabase()
    const { error } = await db.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: redirectTo() },
    })
    if (error) throw error
  }, [])

  const signInWithEmail = useCallback(async (email: string) => {
    const db = await getSupabase()
    const { error } = await db.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirectTo(), shouldCreateUser: true },
    })
    if (error) throw error
  }, [])

  const signOut = useCallback(async () => {
    if (isBackendConfigured) await (await getSupabase()).auth.signOut()
  }, [])

  const deleteAccount = useCallback(async () => {
    if (isBackendConfigured && session) {
      const db = await getSupabase()
      const { error } = await db.functions.invoke('delete-account', { method: 'POST' })
      if (error) throw error
      await db.auth.signOut()
    }
    clearGuestData()
    queryClient.clear()
  }, [queryClient, session])

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      loading,
      isConfigured: isBackendConfigured,
      signInWithGoogle,
      signInWithEmail,
      signOut,
      deleteAccount,
      authError,
      clearAuthError,
    }),
    [
      session,
      loading,
      signInWithGoogle,
      signInWithEmail,
      signOut,
      deleteAccount,
      authError,
      clearAuthError,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}

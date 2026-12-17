import type { SupabaseClient } from '@supabase/supabase-js'
import { env, isBackendConfigured } from './env'

let client: Promise<SupabaseClient> | null = null

/**
 * Cliente de Supabase cargado bajo demanda: la librería no entra en la carga inicial de la app,
 * así la portada abre más rápido con datos móviles.
 */
export function getSupabase(): Promise<SupabaseClient> {
  if (!isBackendConfigured)
    return Promise.reject(new Error('El backend todavía no está conectado.'))
  client ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(env.supabaseUrl!, env.supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    }),
  )
  return client
}

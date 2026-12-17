import { isBackendConfigured } from './env'

/** Error de Supabase con su código (por ejemplo 42501 = sin permiso, PGRST205 = falta la tabla). */
export class ApiError extends Error {
  code?: string
  constructor(message: string, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

/**
 * Explica en palabras simples los errores de configuración de Supabase (tablas, permisos, claves),
 * para que el equipo sepa qué corregir. Devuelve null si el error no es de configuración.
 */
export function setupHint(error: unknown, backend = isBackendConfigured): string | null {
  if (!backend || !(error instanceof Error)) return null
  const code = error instanceof ApiError ? error.code : undefined
  const msg = error.message.toLowerCase()

  if (code === '42501' || msg.includes('permission denied'))
    return 'Supabase no le da permiso a la app para leer los datos. En el SQL Editor ejecuta supabase/migrations/20261216000100_permisos.sql.'
  if (
    code === 'PGRST205' ||
    code === '42P01' ||
    msg.includes('could not find the table') ||
    msg.includes('does not exist')
  )
    return 'Faltan tablas en Supabase. En el SQL Editor ejecuta, en orden, los archivos de supabase/migrations (esquema, videos y permisos) y después supabase/seed.sql.'
  if (msg.includes('invalid api key') || msg.includes('no api key') || msg.includes('apikey'))
    return 'La clave de Supabase no es válida. Revisa VITE_SUPABASE_ANON_KEY en .env.local y .env.production: debe ser la "Publishable key" completa. Después reinicia npm run dev.'
  if (
    msg.includes('failed to fetch') ||
    msg.includes('fetch failed') ||
    msg.includes('networkerror') ||
    msg.includes('load failed')
  )
    return 'No se pudo conectar con Supabase. Revisa tu internet y que VITE_SUPABASE_URL sea https://TU-PROYECTO.supabase.co (sin espacios ni barra al final).'
  return null
}

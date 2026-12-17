import type { SupabaseClient } from '@supabase/supabase-js'
import { clearGuestData, hasGuestData, localUserApi } from './local/localUserData'
import { createSupabaseUserApi } from './supabase/supabaseApi'

/**
 * Pasa a la cuenta el progreso hecho en modo invitado (pausas, favoritos, diagnóstico,
 * perfil y horarios). Es idempotente: usa los mismos identificadores, así que repetirlo no duplica.
 * Devuelve true si había algo que trasladar.
 */
export async function migrateGuestData(db: SupabaseClient, userId: string): Promise<boolean> {
  if (!hasGuestData()) return false
  const remote = createSupabaseUserApi(() => Promise.resolve(db), userId)

  const [sessions, favorites, diagnostic, profile, reminder] = await Promise.all([
    localUserApi.listSessions(),
    localUserApi.listFavorites(),
    localUserApi.getLatestDiagnostic(),
    localUserApi.getProfile(),
    localUserApi.getReminder(),
  ])

  for (const s of sessions) await remote.addSession(s)
  for (const id of favorites) await remote.setFavorite(id, true)
  if (diagnostic) await remote.saveDiagnostic(diagnostic)

  const current = await remote.getProfile()
  if (profile && current && !current.ageRange && !current.activityLevel) {
    await remote.saveProfile({
      fullName: current.fullName || profile.fullName,
      firstName: current.firstName || profile.firstName,
      lastName: current.lastName || profile.lastName,
      phone: current.phone ?? profile.phone,
      ageRange: profile.ageRange,
      activityLevel: profile.activityLevel,
    })
  }
  if (reminder && !(await remote.getReminder())) {
    await remote.saveReminder({ ...reminder, pushEnabled: false, whatsappEnabled: false }, null)
  }

  clearGuestData()
  return true
}

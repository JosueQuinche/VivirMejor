import type { Diagnostic, Profile, ReminderSettings, Session, SurveyResponse } from '@/types'
import type { AdminApi, SurveyApi, UserDataApi } from '../types'
import { readJSON, removeKey, writeJSON } from './storage'
import { uid } from '@/lib/utils'

/** Datos del modo invitado: se guardan en el navegador y se pasan a la cuenta al registrarse. */
export const GUEST_KEYS = {
  profile: 'guest:profile',
  sessions: 'guest:sessions',
  favorites: 'guest:favorites',
  diagnostic: 'guest:diagnostic',
  reminder: 'guest:reminder',
} as const

const SURVEY_KEY = 'survey:responses'

export const localUserApi: UserDataApi = {
  async getProfile() {
    const p = readJSON<Partial<Profile> | null>(GUEST_KEYS.profile, null)
    // Perfiles guardados antes de pedir nombres y celular.
    return p
      ? ({
          fullName: p.fullName ?? '',
          firstName: p.firstName ?? '',
          lastName: p.lastName ?? '',
          phone: p.phone ?? null,
          ageRange: p.ageRange ?? null,
          activityLevel: p.activityLevel ?? null,
          role: 'user',
        } satisfies Profile)
      : null
  },
  async saveProfile(profile) {
    writeJSON(GUEST_KEYS.profile, { ...profile, role: 'user' } satisfies Profile)
  },
  async listSessions() {
    return readJSON<Session[]>(GUEST_KEYS.sessions, [])
  },
  async addSession(session) {
    const all = readJSON<Session[]>(GUEST_KEYS.sessions, [])
    writeJSON(GUEST_KEYS.sessions, [...all, session])
  },
  async rateSession(id, rating) {
    const all = readJSON<Session[]>(GUEST_KEYS.sessions, [])
    writeJSON(
      GUEST_KEYS.sessions,
      all.map((s) => (s.id === id ? { ...s, rating } : s)),
    )
  },
  async listFavorites() {
    return readJSON<string[]>(GUEST_KEYS.favorites, [])
  },
  async setFavorite(routineId, favorite) {
    const set = new Set(readJSON<string[]>(GUEST_KEYS.favorites, []))
    if (favorite) set.add(routineId)
    else set.delete(routineId)
    writeJSON(GUEST_KEYS.favorites, [...set])
  },
  async getLatestDiagnostic() {
    return readJSON<Diagnostic | null>(GUEST_KEYS.diagnostic, null)
  },
  async saveDiagnostic(diagnostic) {
    writeJSON(GUEST_KEYS.diagnostic, diagnostic)
  },
  async getReminder() {
    const r = readJSON<ReminderSettings | null>(GUEST_KEYS.reminder, null)
    return r ? { ...r, whatsappEnabled: r.whatsappEnabled ?? false } : null
  },
  async saveReminder(settings) {
    writeJSON(GUEST_KEYS.reminder, settings)
  },
}

export function hasGuestData(): boolean {
  return (
    readJSON<Session[]>(GUEST_KEYS.sessions, []).length > 0 ||
    readJSON<string[]>(GUEST_KEYS.favorites, []).length > 0 ||
    readJSON<Diagnostic | null>(GUEST_KEYS.diagnostic, null) !== null
  )
}

export function clearGuestData() {
  Object.values(GUEST_KEYS).forEach(removeKey)
}

export const localSurveyApi: SurveyApi = {
  async submit(answers) {
    const all = readJSON<SurveyResponse[]>(SURVEY_KEY, [])
    writeJSON(SURVEY_KEY, [...all, { id: uid(), createdAt: new Date().toISOString(), answers }])
  },
}

/** En modo demostración el panel muestra los datos de este navegador. */
export const localAdminApi: AdminApi = {
  async countUsers() {
    return null
  },
  async listAllSessions() {
    return readJSON<Session[]>(GUEST_KEYS.sessions, [])
  },
  async listSurveyResponses() {
    return readJSON<SurveyResponse[]>(SURVEY_KEY, [])
  },
}

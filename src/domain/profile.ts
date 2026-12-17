import type { Profile } from '@/types'

/** El perfil está listo cuando tiene nombres, apellidos, celular, edad y nivel de actividad. */
export function isProfileComplete(p: Profile | null | undefined): boolean {
  return Boolean(p?.firstName && p.lastName && p.phone && p.ageRange && p.activityLevel)
}

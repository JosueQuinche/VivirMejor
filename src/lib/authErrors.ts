/**
 * Errores del inicio de sesión en palabras simples. Supabase los devuelve en inglés, ya sea en la
 * dirección al volver de Google o del enlace del correo, o como respuesta al pedir el enlace.
 */
export function authErrorMessage(raw: string): string {
  const msg = raw.toLowerCase()
  if (msg.includes('provider is not enabled') || msg.includes('unsupported provider'))
    return 'El inicio con Google no está activado. En Supabase: Authentication → Sign In / Providers → Google → actívalo y pega el Client ID y el Client Secret.'
  if (
    msg.includes('exchange external code') ||
    msg.includes('invalid_client') ||
    msg.includes('client secret')
  )
    return 'Google no aceptó el inicio de sesión. Revisa en Supabase (Providers → Google) que el Client ID y el Client Secret sean los de Google Cloud, sin espacios.'
  if (msg.includes('redirect_uri_mismatch') || msg.includes('redirect uri'))
    return 'La dirección de regreso no coincide. En Google Cloud, la URI de redirección debe ser https://TU-PROYECTO.supabase.co/auth/v1/callback.'
  if (msg.includes('database error saving new user') || msg.includes('database error'))
    return 'Supabase no pudo crear tu perfil. Revisa que ejecutaste schema.sql en el SQL Editor (crea la tabla de perfiles).'
  if (
    msg.includes('expired') ||
    msg.includes('otp_expired') ||
    msg.includes('invalid or has expired')
  )
    return 'El enlace venció o ya se usó. Pide uno nuevo.'
  if (msg.includes('code verifier') || msg.includes('flow state') || msg.includes('both auth code'))
    return 'Abre el enlace en el mismo navegador donde lo pediste y vuelve a intentarlo.'
  if (msg.includes('not authorized') || msg.includes('not allowed'))
    return 'Supabase aún no puede enviar correos a esa dirección: con el servicio de correo de prueba solo llegan a los miembros del equipo del proyecto. Entra con Google o configura un SMTP (guía, paso 6).'
  if (msg.includes('rate limit') || msg.includes('too many') || msg.includes('security purposes'))
    return 'Se pidieron demasiados enlaces seguidos. Espera unos minutos y vuelve a intentarlo, o entra con Google.'
  if (msg.includes('signups not allowed') || msg.includes('signup is disabled'))
    return 'Los registros nuevos están desactivados. En Supabase: Authentication → Sign In / Providers → activa "Allow new users to sign up".'
  if (msg.includes('access_denied') || msg.includes('access denied'))
    return 'Se canceló el inicio de sesión. Vuelve a intentarlo.'
  if (msg.includes('failed to fetch') || msg.includes('network'))
    return 'No se pudo conectar con Supabase. Revisa tu internet.'
  return `No se pudo iniciar sesión: ${raw}`
}

/**
 * Lee el error que Supabase deja en la dirección al volver de Google o del correo
 * (?error_description=… o #error_description=…) y lo quita de la barra de direcciones.
 */
export function takeAuthErrorFromUrl(): string | null {
  if (typeof window === 'undefined') return null
  const url = new URL(window.location.href)
  const hash = new URLSearchParams(url.hash.replace(/^#/, ''))
  const pick = (k: string) => url.searchParams.get(k) ?? hash.get(k)
  const description = pick('error_description') ?? pick('error_code') ?? pick('error')
  if (!description) return null
  for (const k of ['error', 'error_code', 'error_description']) url.searchParams.delete(k)
  window.history.replaceState(window.history.state, '', url.pathname + url.search)
  return authErrorMessage(description.replace(/\+/g, ' '))
}

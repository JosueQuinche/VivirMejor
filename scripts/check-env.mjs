// Revisa los archivos .env antes de compilar.
// Solo pueden llevar valores públicos (VITE_*): la URL de Supabase, la clave anon/publishable,
// la clave pública VAPID y el número de WhatsApp. Si encuentra una clave secreta, detiene el build.
import { existsSync, readFileSync } from 'node:fs'

const ALLOWED = new Set([
  'VITE_SUPABASE_URL',
  'VITE_SUPABASE_ANON_KEY',
  'VITE_VAPID_PUBLIC_KEY',
  'VITE_WHATSAPP_NUMBER',
])

/** Rol dentro de una clave JWT de Supabase (anon, service_role…), o null si no es un JWT. */
function jwtRole(value) {
  const parts = value.split('.')
  if (parts.length !== 3) return null
  try {
    return JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')).role ?? null
  } catch {
    return null
  }
}

const problems = []
for (const file of ['.env.production', '.env', '.env.local']) {
  if (!existsSync(file)) continue
  const values = {}
  for (const [i, raw] of readFileSync(file, 'utf8').split(/\r?\n/).entries()) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    const name = line.slice(0, eq).trim()
    const value = line
      .slice(eq + 1)
      .trim()
      .replace(/^["']|["']$/g, '')
    const where = `${file}:${i + 1}`
    if (!ALLOWED.has(name)) problems.push(`${where}: ${name} no es una variable pública permitida.`)
    values[name] = value
    if (jwtRole(value) === 'service_role' || value.startsWith('sb_secret_'))
      problems.push(
        `${where}: es una clave SECRETA (service_role). Bórrala y cámbiala en Supabase.`,
      )
    else if (
      name === 'VITE_SUPABASE_ANON_KEY' &&
      value &&
      !value.startsWith('sb_publishable_') &&
      jwtRole(value) !== 'anon'
    )
      problems.push(
        `${where}: no parece la clave pública. Copia la "Publishable key" (sb_publishable_...) completa.`,
      )
    if (
      name === 'VITE_SUPABASE_URL' &&
      value &&
      !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(value)
    )
      problems.push(
        `${where}: la URL debe ser como https://TU-PROYECTO.supabase.co (sin barra al final).`,
      )
    if (name === 'VITE_WHATSAPP_NUMBER' && value && !/^\d{10,15}$/.test(value))
      problems.push(
        `${where}: el número de WhatsApp va solo con dígitos, por ejemplo 593991234567.`,
      )
  }
  // La URL y la clave van juntas: con una sola, la app no puede conectarse.
  const url = values.VITE_SUPABASE_URL
  const key = values.VITE_SUPABASE_ANON_KEY
  if (url && !key) problems.push(`${file}: falta VITE_SUPABASE_ANON_KEY (la Publishable key).`)
  if (key && !url) problems.push(`${file}: falta VITE_SUPABASE_URL.`)
}

if (problems.length) {
  console.error('\n✖ Revisa tus archivos .env:\n  ' + problems.join('\n  ') + '\n')
  process.exit(1)
}

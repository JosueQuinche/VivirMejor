/**
 * Celulares en formato internacional (E.164), que es el que pide WhatsApp: +593991234567.
 * Acepta cómo lo escriben las personas en Ecuador: 0991234567, 991234567, 593991234567,
 * +593 99 123 4567. Números de otros países se escriben con su + y código de país.
 */
const E164 = /^\+[1-9]\d{7,14}$/

export function normalizePhone(input: string): string | null {
  const raw = input.trim()
  if (!raw) return null
  const digits = raw.replace(/\D/g, '')
  let phone: string
  if (raw.startsWith('+')) phone = `+${digits}`
  else if (digits.startsWith('00')) phone = `+${digits.slice(2)}`
  else if (digits.startsWith('593')) phone = `+${digits}`
  else if (digits.length === 10 && digits.startsWith('0')) phone = `+593${digits.slice(1)}`
  else if (digits.length === 9 && digits.startsWith('9')) phone = `+593${digits}`
  else return null
  return E164.test(phone) ? phone : null
}

/** Para mostrar: +593 99 123 4567 (Ecuador) o el número tal cual. */
export function formatPhone(phone: string | null | undefined): string {
  if (!phone) return ''
  const ec = /^\+593(\d{2})(\d{3})(\d{4})$/.exec(phone)
  return ec ? `+593 ${ec[1]} ${ec[2]} ${ec[3]}` : phone
}

/** Para el campo del formulario: 0991234567 en Ecuador, o el número internacional. */
export function phoneForInput(phone: string | null | undefined): string {
  if (!phone) return ''
  return phone.startsWith('+593') ? `0${phone.slice(4)}` : phone
}

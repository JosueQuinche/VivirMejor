// Días y horas de los recordatorios en español.
import { DAY_LONG, WEEK_ORDER } from '@/data/labels'
import { joinSpanish } from '@/domain/diagnostic'

export function describeDays(days: number[]): string {
  const set = new Set(days)
  if (set.size === 7) return 'todos los días'
  if (set.size === 5 && [1, 2, 3, 4, 5].every((d) => set.has(d))) return 'de lunes a viernes'
  if (set.size === 2 && set.has(0) && set.has(6)) return 'los fines de semana'
  return joinSpanish(WEEK_ORDER.filter((d) => set.has(d)).map((d) => DAY_LONG[d]))
}

export function formatTime12(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number)
  const suffix = h < 12 ? 'a. m.' : 'p. m.'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`
}

/**
 * Enlace wa.me al WhatsApp de Vivir Mejor con el mensaje ya escrito: nombre, celular y horarios.
 * Con él, el equipo puede agregar a la persona (lista de difusión o lista de números de Meta).
 */
export function buildWhatsAppLink(
  number: string,
  times: string[],
  days: number[],
  name?: string | null,
  phone?: string | null,
) {
  const digits = number.replace(/\D/g, '')
  const horarios = joinSpanish([...times].sort().map(formatTime12))
  const saludo = name ? `Hola, soy ${name}.` : 'Hola, equipo Vivir Mejor.'
  const celular = phone ? ` Mi celular es ${phone}.` : ''
  const text =
    `${saludo} Quiero recibir mis recordatorios de pausas activas por WhatsApp.${celular} ` +
    `Mis horarios: ${horarios || 'por definir'}, ${describeDays(days)}.`
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
}

import { describe, expect, it } from 'vitest'
import { formatPhone, normalizePhone, phoneForInput } from './phone'

describe('normalizePhone', () => {
  it('entiende las formas comunes de escribir un celular de Ecuador', () => {
    for (const input of [
      '0991234567',
      '099 123 4567',
      '991234567',
      '593991234567',
      '+593 99 123 4567',
      '00593991234567',
    ])
      expect(normalizePhone(input)).toBe('+593991234567')
  })
  it('acepta otros países con su código', () => {
    expect(normalizePhone('+57 300 123 4567')).toBe('+573001234567')
  })
  it('rechaza lo que no es un celular', () => {
    for (const input of ['', '12345', '0991234', 'hola', '+0123456789'])
      expect(normalizePhone(input)).toBeNull()
  })
})

describe('formatPhone / phoneForInput', () => {
  it('muestra el número de forma legible y lo devuelve al formulario como se escribe', () => {
    expect(formatPhone('+593991234567')).toBe('+593 99 123 4567')
    expect(phoneForInput('+593991234567')).toBe('0991234567')
    expect(phoneForInput('+573001234567')).toBe('+573001234567')
    expect(formatPhone(null)).toBe('')
  })
})

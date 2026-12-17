import { dueSlot, localTimeParts } from './schedule'

// 10:31 en Guayaquil (UTC-5) del miércoles 9 de diciembre de 2026 = 15:31 UTC
const NOW = new Date('2026-12-09T15:31:00Z')
const base = { times: ['10:30', '16:00'], days: [1, 2, 3, 4, 5], timezone: 'America/Guayaquil' }

describe('horarios de recordatorios', () => {
  it('convierte a la hora local del usuario', () => {
    expect(localTimeParts(NOW, 'America/Guayaquil')).toEqual({
      hhmm: '10:31',
      minutes: 631,
      dow: 3,
    })
    expect(localTimeParts(NOW, 'Europe/Madrid').hhmm).toBe('16:31')
  })

  it('avisa dentro de la ventana del horario elegido', () => {
    expect(dueSlot(base, NOW)).toBe('10:30')
    expect(dueSlot(base, new Date('2026-12-09T15:36:00Z'))).toBeNull() // 6 minutos tarde
    expect(dueSlot(base, new Date('2026-12-09T15:29:00Z'))).toBeNull() // antes de la hora
  })

  it('respeta los días elegidos', () => {
    expect(dueSlot({ ...base, days: [0, 6] }, NOW)).toBeNull()
  })

  it('no repite un aviso ya enviado', () => {
    expect(dueSlot({ ...base, last_sent_at: '2026-12-09T15:30:10Z' }, NOW)).toBeNull()
    expect(dueSlot({ ...base, last_sent_at: '2026-12-08T21:00:00Z' }, NOW)).toBe('10:30')
  })

  it('usa la zona de Ecuador si la zona horaria es inválida', () => {
    expect(localTimeParts(NOW, 'Nada/Inventada').hhmm).toBe('10:31')
  })
})

import { buildWhatsAppLink, describeDays, formatTime12 } from './whatsapp'

describe('Horarios de los recordatorios', () => {
  it('describe los días en español', () => {
    expect(describeDays([1, 2, 3, 4, 5])).toBe('de lunes a viernes')
    expect(describeDays([0, 1, 2, 3, 4, 5, 6])).toBe('todos los días')
    expect(describeDays([6, 0])).toBe('los fines de semana')
    expect(describeDays([3, 1])).toBe('lunes y miércoles')
  })

  it('formatea la hora en 12 horas', () => {
    expect(formatTime12('10:30')).toBe('10:30 a. m.')
    expect(formatTime12('16:00')).toBe('4:00 p. m.')
    expect(formatTime12('00:05')).toBe('12:05 a. m.')
  })

  it('arma el enlace de WhatsApp con nombre, celular y horarios', () => {
    const url = buildWhatsAppLink(
      '+593 96 179 1009',
      ['16:00', '10:30'],
      [1, 2, 3, 4, 5],
      'Ana',
      '+593 99 123 4567',
    )
    expect(url.startsWith('https://wa.me/593961791009?text=')).toBe(true)
    expect(decodeURIComponent(url.split('text=')[1])).toBe(
      'Hola, soy Ana. Quiero recibir mis recordatorios de pausas activas por WhatsApp. ' +
        'Mi celular es +593 99 123 4567. Mis horarios: 10:30 a. m. y 4:00 p. m., de lunes a viernes.',
    )
  })
})

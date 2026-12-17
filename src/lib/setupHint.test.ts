import { describe, expect, it } from 'vitest'
import { ApiError, setupHint } from './setupHint'

describe('setupHint', () => {
  it('explica la falta de permisos', () => {
    const hint = setupHint(new ApiError('permission denied for table videos', '42501'), true)
    expect(hint).toContain('20261216000100_permisos.sql')
  })
  it('explica una tabla que no existe', () => {
    const e = new ApiError(
      "Could not find the table 'public.videos' in the schema cache",
      'PGRST205',
    )
    expect(setupHint(e, true)).toContain('Faltan tablas')
  })
  it('explica una clave inválida y un error de conexión', () => {
    expect(setupHint(new Error('Invalid API key'), true)).toContain('Publishable key')
    expect(setupHint(new TypeError('Failed to fetch'), true)).toContain('No se pudo conectar')
  })
  it('no dice nada en modo demostración ni con errores comunes', () => {
    expect(setupHint(new ApiError('permission denied', '42501'), false)).toBeNull()
    expect(setupHint(new Error('otra cosa'), true)).toBeNull()
    expect(setupHint('texto', true)).toBeNull()
  })
})

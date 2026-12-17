import { afterEach, describe, expect, it } from 'vitest'
import { authErrorMessage, takeAuthErrorFromUrl } from './authErrors'

describe('authErrorMessage', () => {
  it('traduce los errores comunes de Supabase y Google', () => {
    expect(authErrorMessage('Unsupported provider: provider is not enabled')).toContain(
      'no está activado',
    )
    expect(authErrorMessage('Unable to exchange external code: 4/0Ab')).toContain('Client Secret')
    expect(authErrorMessage('Email link is invalid or has expired')).toContain('venció')
    expect(authErrorMessage('email rate limit exceeded')).toContain('demasiados')
    expect(authErrorMessage('Database error saving new user')).toContain('schema.sql')
  })
  it('deja el texto original si no lo reconoce', () => {
    expect(authErrorMessage('algo raro')).toBe('No se pudo iniciar sesión: algo raro')
  })
})

describe('takeAuthErrorFromUrl', () => {
  afterEach(() => window.history.replaceState(null, '', '/'))
  it('lee el error de la dirección y lo quita', () => {
    window.history.replaceState(
      null,
      '',
      '/perfil?error=server_error&error_code=unexpected_failure&error_description=Unable+to+exchange+external+code',
    )
    expect(takeAuthErrorFromUrl()).toContain('Client Secret')
    expect(window.location.search).toBe('')
    expect(window.location.pathname).toBe('/perfil')
  })
  it('también lo lee del #hash y no hace nada si no hay error', () => {
    window.history.replaceState(
      null,
      '',
      '/perfil#error=access_denied&error_description=Email+link+is+invalid+or+has+expired',
    )
    expect(takeAuthErrorFromUrl()).toContain('venció')
    expect(window.location.hash).toBe('')
    window.history.replaceState(null, '', '/perfil?code=abc')
    expect(takeAuthErrorFromUrl()).toBeNull()
    expect(window.location.search).toBe('?code=abc')
  })
})

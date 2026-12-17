import { guidedReducer, initGuided, sessionMinutes } from './guidedRoutine'

describe('rutina guiada', () => {
  it('avanza al siguiente ejercicio cuando termina el tiempo y completa al final', () => {
    let s = initGuided([2, 3])
    s = guidedReducer(s, { type: 'tick', deltaMs: 1000 })
    expect(s.remainingMs).toBe(2000) // no corre antes de empezar
    s = guidedReducer(s, { type: 'start' })
    s = guidedReducer(s, { type: 'tick', deltaMs: 2500 })
    expect(s).toMatchObject({ index: 1, remainingMs: 3000, activeMs: 2000 })
    s = guidedReducer(s, { type: 'tick', deltaMs: 3000 })
    expect(s.phase).toBe('completed')
    expect(s.activeMs).toBe(5000)
  })

  it('pausa, reanuda y salta', () => {
    let s = guidedReducer(initGuided([10, 10, 10]), { type: 'start' })
    s = guidedReducer(s, { type: 'pause' })
    s = guidedReducer(s, { type: 'tick', deltaMs: 5000 })
    expect(s.remainingMs).toBe(10000)
    s = guidedReducer(s, { type: 'resume' })
    s = guidedReducer(s, { type: 'skip' })
    expect(s.index).toBe(1)
    s = guidedReducer(s, { type: 'skip' })
    s = guidedReducer(s, { type: 'skip' })
    expect(s.phase).toBe('completed')
  })

  it('registra al menos 1 minuto', () => {
    expect(sessionMinutes(10_000)).toBe(1)
    expect(sessionMinutes(600_000)).toBe(10)
  })
})

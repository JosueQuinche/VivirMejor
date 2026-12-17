/** Máquina de estados de la rutina guiada (sin efectos: fácil de probar). */
export type Phase = 'ready' | 'running' | 'completed'

export interface GuidedState {
  phase: Phase
  index: number
  remainingMs: number
  paused: boolean
  activeMs: number
  durations: number[] // ms por ejercicio
}

export type GuidedAction =
  | { type: 'start' }
  | { type: 'tick'; deltaMs: number }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'skip' }
  | { type: 'reset'; durations: number[] }

export function initGuided(durationsSeconds: number[]): GuidedState {
  const durations = durationsSeconds.map((s) => s * 1000)
  return {
    phase: 'ready',
    index: 0,
    remainingMs: durations[0] ?? 0,
    paused: false,
    activeMs: 0,
    durations,
  }
}

function next(state: GuidedState): GuidedState {
  if (state.index >= state.durations.length - 1)
    return { ...state, phase: 'completed', remainingMs: 0 }
  const index = state.index + 1
  return { ...state, index, remainingMs: state.durations[index] }
}

export function guidedReducer(state: GuidedState, action: GuidedAction): GuidedState {
  switch (action.type) {
    case 'reset':
      return initGuided(action.durations.map((ms) => ms / 1000))
    case 'start':
      return state.phase === 'ready' ? { ...state, phase: 'running', paused: false } : state
    case 'pause':
      return state.phase === 'running' ? { ...state, paused: true } : state
    case 'resume':
      return state.phase === 'running' ? { ...state, paused: false } : state
    case 'skip':
      return state.phase === 'running' ? next(state) : state
    case 'tick': {
      if (state.phase !== 'running' || state.paused) return state
      const delta = Math.max(0, Math.min(action.deltaMs, state.remainingMs))
      const updated = {
        ...state,
        remainingMs: state.remainingMs - delta,
        activeMs: state.activeMs + delta,
      }
      return updated.remainingMs <= 0 ? next(updated) : updated
    }
  }
}

/** Minutos que se registran: el tiempo real activo, mínimo 1. */
export const sessionMinutes = (activeMs: number) => Math.max(1, Math.round(activeMs / 60000))

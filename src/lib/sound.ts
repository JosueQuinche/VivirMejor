/** Sonido corto al cambiar de ejercicio (generado, sin archivos de audio). */
let ctx: AudioContext | null = null

export function unlockAudio() {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
  } catch {
    ctx = null
  }
}

export function playChime(kind: 'next' | 'done' = 'next') {
  try {
    ctx ??= new AudioContext()
    const notes = kind === 'done' ? [523.25, 659.25, 783.99] : [659.25, 880]
    notes.forEach((freq, i) => {
      const osc = ctx!.createOscillator()
      const gain = ctx!.createGain()
      const start = ctx!.currentTime + i * 0.14
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.35)
      osc.connect(gain).connect(ctx!.destination)
      osc.start(start)
      osc.stop(start + 0.4)
    })
  } catch {
    // Sin audio disponible: no es crítico.
  }
}

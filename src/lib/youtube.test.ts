import { describe, expect, it } from 'vitest'
import { youtubeId } from './youtube'

describe('youtubeId', () => {
  it('lee los formatos de enlace de YouTube', () => {
    expect(youtubeId('https://youtube.com/shorts/qi6KHvttttY?si=z2QFnCPqqBZx8-bP')).toBe(
      'qi6KHvttttY',
    )
    expect(youtubeId('https://youtu.be/Lg-fpy1vDP4?si=xta_V-1u6c2Dt_z5')).toBe('Lg-fpy1vDP4')
    expect(youtubeId('https://www.youtube.com/watch?v=fsVs5DfdpaQ&t=10s')).toBe('fsVs5DfdpaQ')
    expect(youtubeId('https://m.youtube.com/embed/CLsS4T4R7cQ')).toBe('CLsS4T4R7cQ')
  })

  it('rechaza enlaces que no son de YouTube o están incompletos', () => {
    expect(youtubeId('https://example.com/watch?v=fsVs5DfdpaQ')).toBeNull()
    expect(youtubeId('https://youtu.be/')).toBeNull()
    expect(youtubeId('no es un enlace')).toBeNull()
  })
})

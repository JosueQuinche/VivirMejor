import { beforeEach, describe, expect, it } from 'vitest'
import { SEED_VIDEOS } from '@/data/videos'
import { youtubeId } from '@/lib/youtube'
import type { Video } from '@/types'
import { localCatalogApi as api } from './local/localCatalog'
import { removeKey } from './local/storage'
import { fromVideo, toVideo } from './supabase/mappers'

const nuevo: Video = {
  id: 'v-nuevo',
  youtubeId: 'dQw4w9WgXcQ',
  title: 'Estiramiento de prueba',
  channel: 'Canal',
  language: 'es',
  isShort: false,
  isVisible: true,
  position: 0,
}

describe('videos en el catálogo local', () => {
  // Borra también la copia en memoria que guarda el envoltorio de almacenamiento.
  beforeEach(() => removeKey('catalog'))

  it('empieza con los videos iniciales en orden', async () => {
    const list = await api.listVideos()
    expect(list.map((v) => v.youtubeId)).toEqual(SEED_VIDEOS.map((v) => v.youtubeId))
  })

  it('agrega al final, edita, oculta, reordena y borra', async () => {
    await api.saveVideo(nuevo)
    let list = await api.listVideos()
    expect(list.at(-1)?.id).toBe('v-nuevo')
    expect(list.at(-1)?.position).toBe(SEED_VIDEOS.length + 1)

    await api.saveVideo({ ...list.at(-1)!, title: 'Título nuevo' })
    expect((await api.listVideos()).at(-1)?.title).toBe('Título nuevo')

    await api.setVideoVisibility('v-nuevo', false)
    expect((await api.listVideos()).some((v) => v.id === 'v-nuevo')).toBe(false)
    expect((await api.listVideos({ includeHidden: true })).some((v) => v.id === 'v-nuevo')).toBe(
      true,
    )

    const ids = (await api.listVideos({ includeHidden: true })).map((v) => v.id).reverse()
    await api.reorderVideos(ids)
    list = await api.listVideos({ includeHidden: true })
    expect(list.map((v) => v.id)).toEqual(ids)

    await api.deleteVideo('v-nuevo')
    expect((await api.listVideos({ includeHidden: true })).length).toBe(SEED_VIDEOS.length)
  })

  it('da los videos iniciales a catálogos guardados antes de que existieran', async () => {
    localStorage.setItem('vm:catalog', JSON.stringify({ routines: [], exercises: [] }))
    expect((await api.listVideos()).length).toBe(SEED_VIDEOS.length)
  })
})

describe('videos iniciales y filas de Supabase', () => {
  it('cada video inicial tiene un id de YouTube válido y no se repite', () => {
    const ids = SEED_VIDEOS.map((v) => v.youtubeId)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(youtubeId(`https://youtu.be/${id}`)).toBe(id)
  })

  it('convierte de la app a la fila y de vuelta sin perder datos', () => {
    for (const v of SEED_VIDEOS) expect(toVideo(fromVideo(v))).toEqual(v)
  })
})

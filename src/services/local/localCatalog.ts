import { SEED_EXERCISES, SEED_ROUTINES } from '@/data/seed'
import { SEED_VIDEOS } from '@/data/videos'
import type { Exercise, Routine, Video } from '@/types'
import type { CatalogApi } from '../types'
import { readJSON, writeJSON } from './storage'

/** Catálogo de ejemplo en el navegador: el panel de administración lo puede editar en modo demostración. */
const KEY = 'catalog'
interface Catalog {
  routines: Routine[]
  exercises: Exercise[]
  videos: Video[]
}

const load = (): Catalog => {
  const c = readJSON<Partial<Catalog>>(KEY, {})
  // Los catálogos guardados antes de que existieran los videos reciben los iniciales.
  // Copias: los cambios no deben tocar los datos iniciales en memoria.
  return {
    routines: [...(c.routines ?? SEED_ROUTINES)],
    exercises: [...(c.exercises ?? SEED_EXERCISES)],
    videos: [...(c.videos ?? SEED_VIDEOS)],
  }
}
const save = (c: Catalog) => writeJSON(KEY, c)

export const localCatalogApi: CatalogApi = {
  async listRoutines(opts) {
    const { routines } = load()
    return [...routines]
      .filter((r) => opts?.includeHidden || r.isVisible)
      .sort((a, b) => a.position - b.position)
  },
  async listExercises() {
    return [...load().exercises].sort((a, b) => a.name.localeCompare(b.name, 'es'))
  },
  async saveRoutine(routine) {
    const c = load()
    const i = c.routines.findIndex((r) => r.id === routine.id)
    if (i >= 0) c.routines[i] = routine
    else
      c.routines.push({
        ...routine,
        position: Math.max(0, ...c.routines.map((r) => r.position)) + 1,
      })
    save(c)
  },
  async saveExercise(exercise) {
    const c = load()
    const i = c.exercises.findIndex((e) => e.id === exercise.id)
    if (i >= 0) c.exercises[i] = exercise
    else c.exercises.push(exercise)
    save(c)
  },
  async setRoutineVisibility(id, visible) {
    const c = load()
    c.routines = c.routines.map((r) => (r.id === id ? { ...r, isVisible: visible } : r))
    save(c)
  },
  async reorderRoutines(orderedIds) {
    const c = load()
    c.routines = c.routines.map((r) => ({ ...r, position: orderedIds.indexOf(r.id) + 1 }))
    save(c)
  },
  async listVideos(opts) {
    return [...load().videos]
      .filter((v) => opts?.includeHidden || v.isVisible)
      .sort((a, b) => a.position - b.position)
  },
  async saveVideo(video) {
    const c = load()
    const i = c.videos.findIndex((v) => v.id === video.id)
    if (i >= 0) c.videos[i] = video
    else c.videos.push({ ...video, position: Math.max(0, ...c.videos.map((v) => v.position)) + 1 })
    save(c)
  },
  async deleteVideo(id) {
    const c = load()
    c.videos = c.videos.filter((v) => v.id !== id)
    save(c)
  },
  async setVideoVisibility(id, visible) {
    const c = load()
    c.videos = c.videos.map((v) => (v.id === id ? { ...v, isVisible: visible } : v))
    save(c)
  },
  async reorderVideos(orderedIds) {
    const c = load()
    c.videos = c.videos.map((v) => ({ ...v, position: orderedIds.indexOf(v.id) + 1 }))
    save(c)
  },
}

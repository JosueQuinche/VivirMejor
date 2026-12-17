import type { Video } from '../types.ts'

// Videos iniciales que envió el equipo. Títulos y canales tomados de YouTube (sin hashtags ni
// emojis); los que están en inglés llevan el título traducido. Con Supabase, estos datos se
// cargan con supabase/seed.sql y después se manejan desde el panel (pestaña Videos).
export const SEED_VIDEOS: Video[] = [
  {
    id: 'e7a4f1c0-ccb4-47c3-a7f9-d68bc6fe0f4c',
    youtubeId: 'qi6KHvttttY',
    title: 'Descubre 5 ejercicios revitalizantes para el trabajo',
    channel: 'Tecu',
    language: 'es',
    isShort: true,
    isVisible: true,
    position: 1,
  },
  {
    id: '8e1f8166-8dd1-4a92-b96b-d19062864aee',
    youtubeId: 'fOa5Y_p8QcU',
    title: '¡Actívate en el trabajo! 7 ejercicios para hacer en la oficina',
    channel: 'Sientete Joven',
    language: 'es',
    isShort: true,
    isVisible: true,
    position: 2,
  },
  {
    id: '57bf1da7-c25c-46da-a415-e97417e1e085',
    youtubeId: 'Lg-fpy1vDP4',
    title: 'Pausa activa lúdica de 3 minutos para la oficina o el teletrabajo',
    channel: 'Oficina Activa',
    language: 'es',
    isShort: false,
    isVisible: true,
    position: 3,
  },
  {
    id: '8082ede2-a655-4354-a0e4-43d376b6ab56',
    youtubeId: 'fsVs5DfdpaQ',
    title: 'Estiramientos energizantes en la silla, en 2 minutos',
    channel: 'Lizzie Williamson',
    language: 'en',
    isShort: false,
    isVisible: true,
    position: 4,
  },
  {
    id: 'facb5d59-2e04-4a27-8f65-cf11e9f64c5a',
    youtubeId: 'CLsS4T4R7cQ',
    title: 'Rutina de 1 minuto para hacer en el escritorio',
    channel: 'Wakeout',
    language: 'en',
    isShort: false,
    isVisible: true,
    position: 5,
  },
]

export const VIDEOS_INTRO =
  'Ejercicios cortos para activar el cuerpo y estirarte sin salir de tu puesto, ya sea en casa, en el trabajo o en la universidad. Dale play y síguelos al mismo ritmo.'

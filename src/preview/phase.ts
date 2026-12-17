// Alcance de la vista previa en un solo HTML. Por defecto muestra la app completa (100 %).
// Con VITE_AVANCE=50 se genera la versión del primer avance: los módulos del segundo avance
// se muestran como "Próximamente" y aparece la página /avance con el estado de los 8 módulos.

export const AVANCE = import.meta.env.VITE_AVANCE === '50' ? 50 : 100

export interface Modulo {
  nombre: string
  descripcion: string
  /** Rutas de la app que pertenecen al módulo. */
  rutas: string[]
  avance: 1 | 2
  incluye: string[]
}

export const MODULOS: Modulo[] = [
  {
    nombre: 'Inicio',
    descripcion: 'Portada con la propuesta de valor y acceso al diagnóstico.',
    rutas: ['/'],
    avance: 1,
    incluye: ['Mensaje principal y llamada al diagnóstico', 'Resumen de beneficios'],
  },
  {
    nombre: 'Diagnóstico',
    descripcion: 'Cuestionario corto que recomienda la rutina adecuada.',
    rutas: ['/diagnostico'],
    avance: 1,
    incluye: ['Lugar, tiempo disponible y molestia principal', 'Rutina recomendada al final'],
  },
  {
    nombre: 'Biblioteca de rutinas',
    descripcion: 'Rutinas de pausas activas con filtros, detalle de cada ejercicio y videos.',
    rutas: ['/rutinas', '/rutinas/:id', '/videos'],
    avance: 1,
    incluye: [
      'Filtros por zona, duración y lugar',
      'Detalle con ejercicios y favoritos',
      'Pausas activas en video',
    ],
  },
  {
    nombre: 'Rutina guiada',
    descripcion: 'Paso a paso con temporizador, ilustraciones y sonido.',
    rutas: ['/rutinas/:id/guiada'],
    avance: 1,
    incluye: ['Temporizador circular y pausa', 'Pantalla activa y calificación al terminar'],
  },
  {
    nombre: 'Registro e inicio de sesión',
    descripcion: 'Cuenta con Google o enlace mágico al correo (Supabase Auth).',
    rutas: ['/entrar', '/perfil'],
    avance: 2,
    incluye: [
      'Entrar con Google o con enlace al correo',
      'Perfil, datos guardados en la nube y borrar cuenta',
    ],
  },
  {
    nombre: 'Mi progreso',
    descripcion: 'Pausas, minutos activos, racha y logros.',
    rutas: ['/progreso'],
    avance: 2,
    incluye: ['Gráfico semanal y calendario del mes', 'Racha de días seguidos y logros'],
  },
  {
    nombre: 'Recordatorios',
    descripcion: 'Avisos para hacer la pausa a la hora elegida.',
    rutas: ['/recordatorios'],
    avance: 2,
    incluye: ['Notificaciones push (Web Push)', 'Recordatorio por WhatsApp'],
  },
  {
    nombre: 'Panel de administración',
    descripcion: 'Gestión de rutinas y ejercicios, estadísticas y encuesta del piloto.',
    rutas: ['/admin'],
    avance: 2,
    incluye: ['Crear y editar rutinas y ejercicios', 'Estadísticas, encuesta y exportar CSV'],
  },
]

/** Módulo pendiente al que pertenece una ruta, o null si ya está en este avance. */
export function moduloPendiente(ruta: string): Modulo | null {
  if (AVANCE === 100) return null
  return MODULOS.find((m) => m.avance === 2 && m.rutas.includes(ruta)) ?? null
}

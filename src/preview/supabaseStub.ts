// La vista previa funciona sin backend: este reemplazo evita incluir la librería de Supabase.
export function createClient(): never {
  throw new Error('La vista previa no se conecta a Supabase.')
}

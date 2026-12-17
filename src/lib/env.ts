export const env = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL as string | undefined,
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined,
  vapidPublicKey: import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined,
  /** WhatsApp de Vivir Mejor (solo dígitos, 593…) para el botón «Enviar mis horarios». */
  whatsappNumber: ((import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) ?? '').replace(
    /\D/g,
    '',
  ),
}

/**
 * true cuando la app está conectada a Supabase; si no, funciona en modo demostración.
 * La vista previa en un solo HTML (GitHub Pages) siempre usa el modo demostración,
 * aunque haya claves en un .env local.
 */
export const isBackendConfigured =
  import.meta.env.MODE !== 'preview-single' && Boolean(env.supabaseUrl && env.supabaseAnonKey)

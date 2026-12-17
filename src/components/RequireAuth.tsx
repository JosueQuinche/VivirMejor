import { Navigate, useLocation } from 'react-router'
import { useAuth } from '@/providers/AuthProvider'
import { PageLoader } from './States'

/**
 * Con Supabase conectado, las rutinas, videos, progreso y recordatorios piden iniciar sesión:
 * el visitante ve Inicio y desde ahí entra o crea su cuenta. En la versión de demostración
 * (sin Supabase) todo queda abierto en modo invitado.
 */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading, isConfigured } = useAuth()
  const location = useLocation()
  if (!isConfigured) return children
  if (loading) return <PageLoader />
  if (!user) return <Navigate to="/entrar" replace state={{ from: location.pathname }} />
  return children
}

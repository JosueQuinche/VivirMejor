import { lazy } from 'react'
import { createBrowserRouter, createMemoryRouter } from 'react-router'
import { AppShell } from '@/components/layout/AppShell'
import { RequireAuth } from '@/components/RequireAuth'
import HomePage from '@/pages/HomePage'
import { RouteError } from '@/pages/RouteError'
import { AVANCE, moduloPendiente } from '@/preview/phase'

// Carga por partes: cada pantalla se descarga solo cuando se visita (la portada va incluida).
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const ProfilePage = lazy(() => import('@/pages/ProfilePage'))
const DiagnosticPage = lazy(() => import('@/pages/DiagnosticPage'))
const LibraryPage = lazy(() => import('@/pages/LibraryPage'))
const RoutineDetailPage = lazy(() => import('@/pages/RoutineDetailPage'))
const GuidedRoutinePage = lazy(() => import('@/pages/GuidedRoutinePage'))
const ProgressPage = lazy(() => import('@/pages/ProgressPage'))
const RemindersPage = lazy(() => import('@/pages/RemindersPage'))
const SurveyPage = lazy(() => import('@/pages/SurveyPage'))
const PrivacyPage = lazy(() => import('@/pages/PrivacyPage'))
const VideosPage = lazy(() => import('@/pages/VideosPage'))
const AdminPage = lazy(() => import('@/pages/admin/AdminPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

const isPreview = import.meta.env.MODE === 'preview-single'

// Solo en la vista previa (el build normal no los incluye).
const AvancePage = isPreview
  ? lazy(() => import('@/preview/AvancePage').then((m) => ({ default: m.AvancePage })))
  : () => null
const ProximamentePage = isPreview
  ? lazy(() => import('@/preview/AvancePage').then((m) => ({ default: m.ProximamentePage })))
  : () => null

/** En la vista previa del primer avance (VITE_AVANCE=50), los módulos del segundo se ven como "Próximamente". */
function gate(path: string, element: React.ReactNode) {
  const modulo = isPreview ? moduloPendiente(path) : null
  return { path, element: modulo ? <ProximamentePage modulo={modulo} /> : element }
}

/** Pantalla que necesita sesión (con Supabase conectado). */
const priv = (element: React.ReactNode) => <RequireAuth>{element}</RequireAuth>

// La vista previa en un solo HTML navega en memoria: no depende de la dirección del archivo.
const createRouter = isPreview ? createMemoryRouter : createBrowserRouter

export const router = createRouter([
  {
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <HomePage /> },
      gate('/entrar', <LoginPage />),
      gate('/perfil', priv(<ProfilePage />)),
      { path: 'diagnostico', element: priv(<DiagnosticPage />) },
      { path: 'rutinas', element: priv(<LibraryPage />) },
      { path: 'rutinas/:id', element: priv(<RoutineDetailPage />) },
      { path: 'rutinas/:id/guiada', element: priv(<GuidedRoutinePage />) },
      gate('/progreso', priv(<ProgressPage />)),
      gate('/recordatorios', priv(<RemindersPage />)),
      { path: 'encuesta', element: <SurveyPage /> },
      { path: 'videos', element: priv(<VideosPage />) },
      { path: 'privacidad', element: <PrivacyPage /> },
      ...(isPreview && AVANCE < 100 ? [{ path: 'avance', element: <AvancePage /> }] : []),
      gate('/admin', priv(<AdminPage />)),
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

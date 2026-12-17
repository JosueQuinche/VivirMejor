import {
  ChartColumn,
  ClipboardList,
  Dumbbell,
  LibraryBig,
  Lock,
  LogIn,
  MonitorPlay,
} from 'lucide-react'
import { Link } from 'react-router'
import { Container, EmptyState, PageHeader, PageLoader } from '@/components/States'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useIsAdmin } from '@/hooks/useData'
import { useAuth } from '@/providers/AuthProvider'
import { ExercisesTab } from './ExercisesTab'
import { RoutinesTab } from './RoutinesTab'
import { StatsTab } from './StatsTab'
import { SurveyTab } from './SurveyTab'
import { VideosTab } from './VideosTab'

export default function AdminPage() {
  const { user } = useAuth()
  const { isAdmin, isDemo, loading } = useIsAdmin()

  if (loading) return <PageLoader />
  if (!isAdmin)
    return (
      <Container>
        <EmptyState icon={Lock} title="Acceso solo para el equipo">
          <p>El panel de administración es exclusivo para los integrantes de Vivir Mejor.</p>
          {!user && (
            <Button asChild className="mt-4">
              <Link to="/entrar">
                <LogIn /> Iniciar sesión
              </Link>
            </Button>
          )}
        </EmptyState>
      </Container>
    )

  return (
    <Container className="space-y-6">
      <PageHeader
        title="Panel de administración"
        description="Gestiona rutinas, ejercicios y videos sin tocar código y revisa cómo va el piloto."
      />
      {isDemo && (
        <p role="status" className="border-warning/50 bg-warning/10 rounded-xl border p-3 text-sm">
          <b>Modo demostración:</b> los cambios y estadísticas son solo de este navegador. Al
          conectar Supabase, el panel queda restringido a los correos del equipo y muestra los datos
          de todos los usuarios.
        </p>
      )}
      <Tabs defaultValue="resumen">
        <TabsList>
          <TabsTrigger value="resumen">
            <ChartColumn /> Estadísticas
          </TabsTrigger>
          <TabsTrigger value="rutinas">
            <LibraryBig /> Rutinas
          </TabsTrigger>
          <TabsTrigger value="ejercicios">
            <Dumbbell /> Ejercicios
          </TabsTrigger>
          <TabsTrigger value="videos">
            <MonitorPlay /> Videos
          </TabsTrigger>
          <TabsTrigger value="encuesta">
            <ClipboardList /> Encuesta
          </TabsTrigger>
        </TabsList>
        <TabsContent value="resumen">
          <StatsTab />
        </TabsContent>
        <TabsContent value="rutinas">
          <RoutinesTab />
        </TabsContent>
        <TabsContent value="ejercicios">
          <ExercisesTab />
        </TabsContent>
        <TabsContent value="videos">
          <VideosTab />
        </TabsContent>
        <TabsContent value="encuesta">
          <SurveyTab />
        </TabsContent>
      </Tabs>
    </Container>
  )
}

import { ArrowLeft, PlayCircle, SearchX, Timer, TriangleAlert } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { ExerciseIllustration } from '@/components/exercise/ExerciseIllustration'
import { FavoriteButton } from '@/components/routine/FavoriteButton'
import { RoutineMeta } from '@/components/routine/RoutineMeta'
import { Container, EmptyState, ErrorState, PageLoader } from '@/components/States'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useRoutineDetail } from '@/hooks/useData'
import { formatSeconds } from '@/lib/utils'
import { ExerciseAmount } from '@/components/exercise/ExerciseAmount'

export default function RoutineDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: routine, isLoading, error, refetch } = useRoutineDetail(id)

  if (isLoading) return <PageLoader />
  if (error)
    return (
      <Container>
        <ErrorState error={error} onRetry={() => void refetch()} />
      </Container>
    )
  if (!routine)
    return (
      <Container>
        <EmptyState icon={SearchX} title="Esta rutina no está disponible">
          <Button asChild className="mt-4">
            <Link to="/rutinas">Ver otras rutinas</Link>
          </Button>
        </EmptyState>
      </Container>
    )

  return (
    <Container className="max-w-3xl space-y-6">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => (history.length > 1 ? navigate(-1) : navigate('/rutinas'))}
      >
        <ArrowLeft /> Volver
      </Button>
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-3">
          <h1 className="text-3xl font-extrabold tracking-tight">{routine.name}</h1>
          <RoutineMeta routine={routine} showDiscomfort />
          <p className="text-muted-foreground">{routine.description}</p>
          <p className="text-sm font-semibold">Zona del cuerpo: {routine.bodyZone}</p>
        </div>
        <FavoriteButton routineId={routine.id} name={routine.name} />
      </div>

      <Button asChild size="lg" className="w-full sm:w-auto">
        <Link to={`/rutinas/${routine.id}/guiada`}>
          <PlayCircle /> Empezar rutina guiada
        </Link>
      </Button>

      <section aria-labelledby="ejercicios" className="space-y-3">
        <h2 id="ejercicios" className="text-xl font-bold">
          {routine.steps.length} ejercicios
        </h2>
        <ol className="space-y-3">
          {routine.steps.map((step, i) => (
            <li key={`${step.exerciseId}-${i}`}>
              <Card>
                <CardContent className="flex gap-4">
                  <div className="w-24 shrink-0 sm:w-28">
                    <ExerciseIllustration
                      illustration={step.exercise.illustration}
                      label={step.exercise.name}
                      animated={false}
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-primary text-sm font-bold">{i + 1}.</span>
                      <h3 className="font-bold">{step.exercise.name}</h3>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <ExerciseAmount exercise={step.exercise} />
                      <Badge variant="outline">
                        <Timer /> Bloque de {formatSeconds(step.durationSeconds)}
                      </Badge>
                    </div>
                    <ol className="text-muted-foreground list-inside list-decimal space-y-0.5 text-sm">
                      {step.exercise.steps.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                    <p className="flex gap-1.5 text-sm">
                      <TriangleAlert className="text-warning mt-0.5 size-4 shrink-0" />
                      <span>{step.exercise.caution}</span>
                    </p>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ol>
      </section>
    </Container>
  )
}

import { AnimatePresence, m } from 'framer-motion'
import {
  MonitorPlay,
  ArrowLeft,
  BatteryLow,
  Brain,
  Building2,
  Clock3,
  Clock4,
  GraduationCap,
  House,
  Move,
  PersonStanding,
  PlayCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { ExerciseIllustration } from '@/components/exercise/ExerciseIllustration'
import { RoutineMeta } from '@/components/routine/RoutineMeta'
import { Container, ErrorState, PageLoader } from '@/components/States'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { recommendRoutine, type Recommendation } from '@/domain/diagnostic'
import { useExercises, useRoutines, useSaveDiagnostic } from '@/hooks/useData'
import { cn, uid } from '@/lib/utils'
import type { DiagnosticAnswers, Discomfort, DurationMinutes, Place } from '@/types'

type Answers = Partial<DiagnosticAnswers>

interface Option<T> {
  value: T
  label: string
  hint: string
  icon: React.ComponentType<{ className?: string }>
}

interface Question<K extends keyof DiagnosticAnswers> {
  key: K
  title: string
  subtitle: string
  options: Option<DiagnosticAnswers[K]>[]
}

const PLACE_Q: Question<'place'> = {
  key: 'place',
  title: '¿Dónde estás ahora?',
  subtitle: 'Adaptamos los ejercicios a tu espacio.',
  options: [
    { value: 'casa' as Place, label: 'Casa', hint: 'Sala, cuarto o cualquier rincón', icon: House },
    { value: 'oficina' as Place, label: 'Oficina', hint: 'Junto a tu escritorio', icon: Building2 },
    {
      value: 'estudio' as Place,
      label: 'Estudio',
      hint: 'Biblioteca, aula o tu mesa de estudio',
      icon: GraduationCap,
    },
  ],
}

const TIME_Q: Question<'duration'> = {
  key: 'duration',
  title: '¿Cuánto tiempo tienes?',
  subtitle: 'Las dos opciones caben en una jornada ocupada.',
  options: [
    { value: 10 as DurationMinutes, label: '10 minutos', hint: 'Una pausa express', icon: Clock3 },
    {
      value: 15 as DurationMinutes,
      label: '15 minutos',
      hint: 'Una pausa más completa',
      icon: Clock4,
    },
  ],
}

const DISCOMFORT_Q: Question<'discomfort'> = {
  key: 'discomfort',
  title: '¿Qué sientes más hoy?',
  subtitle: 'Elige tu molestia o necesidad principal.',
  options: [
    {
      value: 'espalda_cuello' as Discomfort,
      label: 'Dolor de espalda o cuello',
      hint: 'Tensión, rigidez o carga',
      icon: PersonStanding,
    },
    {
      value: 'cansancio' as Discomfort,
      label: 'Cansancio',
      hint: 'Poca energía o sueño',
      icon: BatteryLow,
    },
    {
      value: 'estres' as Discomfort,
      label: 'Estrés',
      hint: 'Ansiedad o mente acelerada',
      icon: Brain,
    },
    {
      value: 'movilidad' as Discomfort,
      label: 'Falta de movilidad',
      hint: 'Cuerpo rígido de estar sentado',
      icon: Move,
    },
  ],
}

const QUESTIONS = [PLACE_Q, TIME_Q, DISCOMFORT_Q] as const

export default function DiagnosticPage() {
  const routines = useRoutines()
  const exercises = useExercises()
  const saveDiagnostic = useSaveDiagnostic()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [result, setResult] = useState<Recommendation | null>(null)
  const [direction, setDirection] = useState(1)

  if (routines.isLoading || exercises.isLoading)
    return <PageLoader label="Preparando tu diagnóstico…" />
  if (routines.error)
    return (
      <Container>
        <ErrorState error={routines.error} onRetry={() => routines.refetch()} />
      </Container>
    )

  const choose = (
    key: keyof DiagnosticAnswers,
    value: DiagnosticAnswers[keyof DiagnosticAnswers],
  ) => {
    const next = { ...answers, [key]: value }
    setAnswers(next)
    setDirection(1)
    if (step < QUESTIONS.length - 1) {
      setStep(step + 1)
      return
    }
    const complete = next as DiagnosticAnswers
    const rec = recommendRoutine(routines.data ?? [], complete)
    if (!rec) {
      toast.error('Todavía no hay rutinas disponibles. Inténtalo más tarde.')
      return
    }
    setResult(rec)
    saveDiagnostic.mutate(
      { id: uid(), ...complete, routineId: rec.routine.id, createdAt: new Date().toISOString() },
      {
        onError: () =>
          toast.error('No pudimos guardar tu diagnóstico, pero puedes hacer la rutina.'),
      },
    )
  }

  const restart = () => {
    setResult(null)
    setAnswers({})
    setStep(0)
    setDirection(-1)
  }

  if (result) {
    const cover = exercises.data?.find((e) => e.id === result.routine.exercises[0]?.exerciseId)
    return (
      <Container className="max-w-2xl">
        <m.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="space-y-2 text-center">
            <m.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 14, delay: 0.1 }}
              className="bg-accent text-accent-foreground mx-auto flex size-14 items-center justify-center rounded-full"
            >
              <Sparkles className="size-7" />
            </m.span>
            <p className="text-primary text-sm font-semibold">Tu rutina recomendada</p>
            <h1 className="text-3xl font-extrabold tracking-tight">{result.routine.name}</h1>
          </div>
          <Card>
            <CardContent className="space-y-5">
              <div className="mx-auto w-40">
                <ExerciseIllustration illustration={cover?.illustration ?? 'reach_up'} />
              </div>
              <RoutineMeta routine={result.routine} />
              <div className="bg-secondary rounded-xl p-4">
                <p className="text-secondary-foreground text-sm font-bold">¿Por qué esta rutina?</p>
                <p className="mt-1 text-pretty">{result.explanation}</p>
              </div>
              <p className="text-muted-foreground text-sm">{result.routine.description}</p>
            </CardContent>
          </Card>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="sm:flex-1">
              <Link to={`/rutinas/${result.routine.id}/guiada`}>
                <PlayCircle /> Empezar rutina
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="sm:flex-1">
              <Link to={`/rutinas/${result.routine.id}`}>Ver ejercicios</Link>
            </Button>
          </div>
          <Link
            to="/videos"
            className="bg-card hover:bg-secondary/60 flex items-center gap-4 rounded-2xl border p-4 transition-colors"
          >
            <span className="bg-secondary text-primary flex size-11 shrink-0 items-center justify-center rounded-xl">
              <MonitorPlay className="size-5" />
            </span>
            <span className="flex-1">
              <span className="block font-semibold">Pausas activas en video</span>
              <span className="text-muted-foreground block text-sm">
                ¿Prefieres seguir un video? Hay ejercicios cortos para hacer donde estés.
              </span>
            </span>
          </Link>
          <div className="text-center">
            <Button variant="ghost" onClick={restart}>
              <RotateCcw /> Repetir diagnóstico
            </Button>
          </div>
        </m.div>
      </Container>
    )
  }

  const q = QUESTIONS[step]
  const selected = answers[q.key]

  return (
    <Container className="max-w-2xl">
      <h1 className="sr-only">Diagnóstico</h1>
      <div className="space-y-2">
        <div className="text-muted-foreground flex items-center justify-between text-sm font-semibold">
          <span>
            Pregunta {step + 1} de {QUESTIONS.length}
          </span>
          {step > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setDirection(-1)
                setStep(step - 1)
              }}
            >
              <ArrowLeft /> Atrás
            </Button>
          )}
        </div>
        <Progress
          value={((step + (selected ? 1 : 0)) / QUESTIONS.length) * 100}
          aria-label="Avance del diagnóstico"
        />
      </div>

      <AnimatePresence mode="wait" custom={direction}>
        <m.fieldset
          key={q.key}
          custom={direction}
          initial={{ opacity: 0, x: 40 * direction }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 * direction }}
          transition={{ duration: 0.25 }}
          className="mt-8 space-y-6"
        >
          <legend className="space-y-1">
            <span className="block text-3xl font-extrabold tracking-tight">{q.title}</span>
            <span className="text-muted-foreground block">{q.subtitle}</span>
          </legend>
          <div className={cn('grid gap-3', q.options.length === 4 && 'sm:grid-cols-2')}>
            {q.options.map((opt) => {
              const Icon = opt.icon
              const isSelected = selected === opt.value
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => choose(q.key, opt.value)}
                  className={cn(
                    'bg-card hover:border-primary/60 hover:bg-secondary/50 focus-visible:ring-ring/50 flex min-h-20 items-center gap-4 rounded-2xl border-2 p-4 text-left transition-all outline-none focus-visible:ring-[3px] active:scale-[0.99]',
                    isSelected && 'border-primary bg-secondary',
                  )}
                >
                  <span
                    className={cn(
                      'bg-secondary text-primary flex size-12 shrink-0 items-center justify-center rounded-xl',
                      isSelected && 'bg-primary text-primary-foreground',
                    )}
                  >
                    <Icon className="size-6" />
                  </span>
                  <span>
                    <span className="block font-bold">{opt.label}</span>
                    <span className="text-muted-foreground block text-sm">{opt.hint}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </m.fieldset>
      </AnimatePresence>
    </Container>
  )
}

import { AnimatePresence, m } from 'framer-motion'
import {
  Award,
  ChartColumn,
  Flame,
  House,
  Pause,
  Play,
  SkipForward,
  Star,
  Timer,
  TriangleAlert,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { CircularTimer } from '@/components/exercise/CircularTimer'
import { ExerciseAmount } from '@/components/exercise/ExerciseAmount'
import { ExerciseIllustration } from '@/components/exercise/ExerciseIllustration'
import { RoutineMeta } from '@/components/routine/RoutineMeta'
import { Container, ErrorState, PageLoader } from '@/components/States'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { guidedReducer, initGuided, sessionMinutes } from '@/domain/guidedRoutine'
import { currentStreak, newlyUnlocked, type Achievement } from '@/domain/progress'
import { useAddSession, useRateSession, useRoutineDetail, useSessions } from '@/hooks/useData'
import { useWakeLock } from '@/hooks/useWakeLock'
import { playChime, unlockAudio } from '@/lib/sound'
import { readJSON, writeJSON } from '@/services/local/storage'
import { cn, formatSeconds, uid } from '@/lib/utils'
import type { RoutineDetail, Session } from '@/types'

export default function GuidedRoutinePage() {
  const { id } = useParams()
  const { data: routine, isLoading, error, refetch } = useRoutineDetail(id)

  if (isLoading) return <PageLoader label="Preparando tu pausa…" />
  if (error || !routine || routine.steps.length === 0)
    return (
      <Container>
        <ErrorState
          title={error ? 'Algo salió mal' : 'Esta rutina no está disponible'}
          message={
            error ? undefined : 'Puede que el equipo la haya ocultado. Elige otra en la biblioteca.'
          }
          error={error}
          onRetry={error ? () => void refetch() : undefined}
        />
        <div className="mt-4 text-center">
          <Button asChild variant="link">
            <Link to="/rutinas">Ir a la biblioteca</Link>
          </Button>
        </div>
      </Container>
    )
  return <GuidedRoutine key={routine.id} routine={routine} />
}

function GuidedRoutine({ routine }: { routine: RoutineDetail }) {
  const navigate = useNavigate()
  const sessions = useSessions()
  const addSession = useAddSession()
  const [state, dispatch] = useReducer(
    guidedReducer,
    routine.steps.map((s) => s.durationSeconds),
    initGuided,
  )
  const [sound, setSound] = useState(() => readJSON('sound', true))
  const [confirmExit, setConfirmExit] = useState(false)
  // Se fija al tocar «Comenzar»: id de la pausa y el historial previo (para detectar logros nuevos).
  const [run, setRun] = useState<{ id: string; startedAt: number; before: Session[] } | null>(null)
  const prevIndex = useRef(0)
  const saved = useRef(false)

  const running = state.phase === 'running'
  useWakeLock(running && !state.paused)

  // Reloj: descuenta el tiempo real transcurrido (no se desfasa aunque el navegador vaya lento).
  useEffect(() => {
    if (!running || state.paused) return
    let last = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      dispatch({ type: 'tick', deltaMs: now - last })
      last = now
    }, 200)
    return () => window.clearInterval(id)
  }, [running, state.paused])

  // Sonido al cambiar de ejercicio.
  useEffect(() => {
    if (state.index !== prevIndex.current && state.phase === 'running' && sound) playChime('next')
    prevIndex.current = state.index
  }, [state.index, state.phase, sound])

  // Resumen de la pausa completada y logros que se desbloquean con ella.
  const completion = useMemo<{
    session: Session
    unlocked: Achievement[]
    streak: number
  } | null>(() => {
    if (state.phase !== 'completed' || !run) return null
    const session: Session = {
      id: run.id,
      routineId: routine.id,
      completedAt: new Date(run.startedAt + state.activeMs).toISOString(),
      minutes: sessionMinutes(state.activeMs),
      rating: null,
    }
    const after = [...run.before, session]
    return { session, unlocked: newlyUnlocked(run.before, after), streak: currentStreak(after) }
  }, [state.phase, state.activeMs, run, routine.id])

  // Al terminar se guarda la pausa (una sola vez).
  useEffect(() => {
    if (!completion || saved.current) return
    saved.current = true
    if (sound) playChime('done')
    addSession.mutate(
      { ...completion.session, completedAt: new Date().toISOString() },
      { onError: () => toast.error('No pudimos guardar esta pausa. Revisa tu conexión.') },
    )
  }, [completion, sound, addSession])

  // Atajos de teclado: espacio = pausa/reanudar, flecha derecha = saltar.
  useEffect(() => {
    if (!running) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('button, input, textarea')) return
      if (e.code === 'Space') {
        e.preventDefault()
        dispatch({ type: state.paused ? 'resume' : 'pause' })
      }
      if (e.code === 'ArrowRight') dispatch({ type: 'skip' })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [running, state.paused])

  const toggleSound = () => {
    setSound((s: boolean) => {
      writeJSON('sound', !s)
      return !s
    })
  }

  if (state.phase === 'completed' && completion) {
    return <CompletedScreen routine={routine} {...completion} />
  }

  if (state.phase === 'ready') {
    const total = routine.steps.reduce((sum, s) => sum + s.durationSeconds, 0)
    return (
      <Container className="max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
            <X /> Cerrar
          </Button>
          <SoundToggle sound={sound} onToggle={toggleSound} />
        </div>
        <div className="space-y-3 text-center">
          <p className="text-primary text-sm font-semibold">
            Rutina guiada · {formatSeconds(total)} min
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight">{routine.name}</h1>
          <div className="flex justify-center">
            <RoutineMeta routine={routine} />
          </div>
        </div>
        <Card>
          <CardContent>
            <ol className="space-y-3">
              {routine.steps.map((s, i) => (
                <li key={i} className="flex items-center gap-3">
                  <div className="w-14 shrink-0">
                    <ExerciseIllustration
                      illustration={s.exercise.illustration}
                      animated={false}
                      label=""
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">
                      {i + 1}. {s.exercise.name}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {formatSeconds(s.durationSeconds)} min
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
        <p className="text-muted-foreground text-center text-sm">
          Hazlo a tu ritmo. Si algo duele, detente: la pausa es para sentirte mejor.
        </p>
        <Button
          size="lg"
          className="w-full"
          onClick={() => {
            unlockAudio()
            setRun({ id: uid(), startedAt: Date.now(), before: sessions.data ?? [] })
            dispatch({ type: 'start' })
          }}
        >
          <Play /> Comenzar
        </Button>
      </Container>
    )
  }

  const current = routine.steps[state.index]
  const upcoming = routine.steps[state.index + 1]
  const totalMs = current.durationSeconds * 1000

  return (
    <div className="bg-background flex min-h-dvh flex-col">
      {/* Barra superior */}
      <div className="mx-auto flex w-full max-w-5xl items-center gap-3 px-4 pt-4 sm:px-6">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Salir de la rutina"
          onClick={() => setConfirmExit(true)}
        >
          <X className="size-5" />
        </Button>
        <div className="flex-1">
          <p className="text-muted-foreground truncate text-center text-sm font-semibold">
            {routine.name}
          </p>
          <div
            className="mt-2 flex gap-1.5"
            aria-label={`Ejercicio ${state.index + 1} de ${routine.steps.length}`}
          >
            {routine.steps.map((_, i) => (
              <div key={i} className="bg-secondary h-1.5 flex-1 overflow-hidden rounded-full">
                <div
                  className="bg-primary h-full rounded-full transition-[width] duration-200"
                  style={{
                    width:
                      i < state.index
                        ? '100%'
                        : i > state.index
                          ? '0%'
                          : `${(1 - state.remainingMs / totalMs) * 100}%`,
                  }}
                />
              </div>
            ))}
          </div>
        </div>
        <SoundToggle sound={sound} onToggle={toggleSound} />
      </div>

      <AnimatePresence mode="wait">
        <m.div
          key={state.index}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.25 }}
          className="mx-auto grid w-full max-w-5xl flex-1 gap-6 px-4 py-6 sm:px-6 md:grid-cols-2 md:items-center md:gap-10"
        >
          <div className="relative mx-auto w-full max-w-sm">
            <ExerciseIllustration
              illustration={current.exercise.illustration}
              label={current.exercise.name}
              animated={!state.paused}
            />
            <CircularTimer
              remainingMs={state.remainingMs}
              totalMs={totalMs}
              paused={state.paused}
              className="bg-card ring-border absolute -right-2 -bottom-6 w-32 rounded-full shadow-lg ring-1 sm:w-36"
            />
          </div>

          <div className="space-y-4">
            <p className="text-primary text-sm font-bold">
              Ejercicio {state.index + 1} de {routine.steps.length}
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight" aria-live="polite">
              {current.exercise.name}
            </h1>
            <ExerciseAmount exercise={current.exercise} />
            <ol className="space-y-2.5">
              {current.exercise.steps.map((s, i) => (
                <li key={s} className="flex gap-3">
                  <span className="bg-secondary text-secondary-foreground flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{s}</span>
                </li>
              ))}
            </ol>
            <p className="bg-accent/60 text-accent-foreground flex gap-2 rounded-xl p-3 text-sm">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" />
              <span>
                <b>Precaución:</b> {current.exercise.caution}
              </span>
            </p>
            <p className="text-muted-foreground text-sm">
              Repite el ejercicio con calma hasta que termine el tiempo.
            </p>
          </div>
        </m.div>
      </AnimatePresence>

      {/* Controles */}
      <div className="pb-safe bg-background/95 sticky bottom-0 border-t backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
          <div className="hidden min-w-0 flex-1 sm:block">
            {upcoming ? (
              <p className="text-muted-foreground truncate text-sm">
                Siguiente:{' '}
                <span className="text-foreground font-semibold">{upcoming.exercise.name}</span>
              </p>
            ) : (
              <p className="text-primary text-sm font-semibold">¡Último ejercicio!</p>
            )}
          </div>
          <Button
            size="lg"
            className="flex-1 sm:w-48 sm:flex-none"
            variant={state.paused ? 'default' : 'secondary'}
            onClick={() => dispatch({ type: state.paused ? 'resume' : 'pause' })}
          >
            {state.paused ? (
              <>
                <Play /> Reanudar
              </>
            ) : (
              <>
                <Pause /> Pausar
              </>
            )}
          </Button>
          <Button size="lg" variant="outline" onClick={() => dispatch({ type: 'skip' })}>
            <SkipForward /> {upcoming ? 'Saltar' : 'Terminar'}
          </Button>
        </div>
      </div>

      <Dialog open={confirmExit} onOpenChange={setConfirmExit}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Salir de la rutina?</DialogTitle>
            <DialogDescription>
              Esta pausa no se guardará en tu progreso. Puedes retomarla cuando quieras.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Seguir con la pausa</Button>
            </DialogClose>
            <Button variant="destructive" onClick={() => navigate(`/rutinas/${routine.id}`)}>
              Salir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function SoundToggle({ sound, onToggle }: { sound: boolean; onToggle: () => void }) {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-pressed={sound}
      aria-label={sound ? 'Silenciar sonido' : 'Activar sonido'}
      onClick={onToggle}
    >
      {sound ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
    </Button>
  )
}

function CompletedScreen({
  routine,
  session,
  unlocked,
  streak,
}: {
  routine: RoutineDetail
  session: Session
  unlocked: Achievement[]
  streak: number
}) {
  const rate = useRateSession()
  const [rating, setRating] = useState<number | null>(null)
  const confetti = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        x: Math.cos((i / 18) * Math.PI * 2) * (90 + (i % 3) * 30),
        y: Math.sin((i / 18) * Math.PI * 2) * (90 + (i % 3) * 30),
        color: ['bg-primary', 'bg-energy', 'bg-warning', 'bg-chart-3'][i % 4],
      })),
    [],
  )

  const onRate = (value: number) => {
    setRating(value)
    rate.mutate(
      { id: session.id, rating: value },
      {
        onSuccess: () => toast.success('¡Gracias por calificar la rutina!'),
        onError: () => toast.error('No pudimos guardar tu calificación.'),
      },
    )
  }

  return (
    <Container className="max-w-xl space-y-6 text-center">
      <div className="relative mx-auto flex h-44 items-center justify-center">
        {confetti.map((p, i) => (
          <m.span
            key={i}
            aria-hidden
            className={cn('absolute size-2.5 rounded-full', p.color)}
            initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
            animate={{ x: p.x, y: p.y, opacity: 0, scale: 1 }}
            transition={{ duration: 1.1, ease: 'easeOut', delay: 0.15 }}
          />
        ))}
        <m.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 12 }}
          className="bg-primary text-primary-foreground flex size-28 items-center justify-center rounded-full shadow-xl"
        >
          <Award className="size-14" />
        </m.div>
      </div>

      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">¡Pausa completada!</h1>
        <p className="text-muted-foreground">
          Terminaste «{routine.name}». Tu cuerpo te lo agradece.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: Timer, value: `${session.minutes} min`, label: 'activos' },
          { icon: Play, value: routine.steps.length, label: 'ejercicios' },
          { icon: Flame, value: streak, label: streak === 1 ? 'día de racha' : 'días de racha' },
        ].map(({ icon: Icon, value, label }) => (
          <Card key={label}>
            <CardContent className="space-y-1 p-4 sm:p-4">
              <Icon className="text-primary mx-auto size-5" />
              <p className="text-xl font-extrabold">{value}</p>
              <p className="text-muted-foreground text-xs">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {unlocked.length > 0 && (
        <m.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="border-energy/40 bg-accent/50">
            <CardContent className="space-y-2">
              <p className="text-accent-foreground font-bold">🎉 ¡Nuevo logro!</p>
              {unlocked.map((a) => (
                <p key={a.id} className="font-semibold">
                  {a.title}
                </p>
              ))}
            </CardContent>
          </Card>
        </m.div>
      )}

      <Card>
        <CardContent className="space-y-3">
          <p className="font-bold">¿Qué te pareció esta rutina?</p>
          <div
            role="radiogroup"
            aria-label="Calificación de 1 a 5 estrellas"
            className="flex justify-center gap-1"
          >
            {[1, 2, 3, 4, 5].map((v) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={rating === v}
                aria-label={`${v} ${v === 1 ? 'estrella' : 'estrellas'}`}
                onClick={() => onRate(v)}
                className="focus-visible:ring-ring/50 rounded-lg p-1.5 transition-transform outline-none hover:scale-110 focus-visible:ring-[3px]"
              >
                <Star
                  className={cn(
                    'size-9',
                    rating && v <= rating
                      ? 'fill-warning text-warning'
                      : 'text-muted-foreground/50',
                  )}
                />
              </button>
            ))}
          </div>
          {rating && (
            <p className="text-muted-foreground text-sm">
              ¡Gracias! Nos ayuda a mejorar las rutinas.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg" className="sm:flex-1">
          <Link to="/progreso">
            <ChartColumn /> Ver mi progreso
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="sm:flex-1">
          <Link to="/">
            <House /> Volver al inicio
          </Link>
        </Button>
      </div>
      <p className="text-muted-foreground text-sm">
        ¿Participas en la prueba piloto?{' '}
        <Link
          to="/encuesta"
          className="text-primary font-semibold underline-offset-4 hover:underline"
        >
          Responde la encuesta
        </Link>
      </p>
    </Container>
  )
}

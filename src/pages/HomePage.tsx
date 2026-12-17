import { m } from 'framer-motion'
import {
  ArrowRight,
  Bell,
  ClipboardCheck,
  MonitorPlay,
  Flame,
  LogIn,
  MessageCircle,
  PlayCircle,
  UserRound,
  ShieldCheck,
  Smartphone,
  Timer,
} from 'lucide-react'
import { Link } from 'react-router'
import { ExerciseIllustration } from '@/components/exercise/ExerciseIllustration'
import { InstallButton } from '@/components/layout/InstallButton'
import { RoutineMeta } from '@/components/routine/RoutineMeta'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { VideoRow } from '@/components/video/VideoRow'
import {
  useDiagnostic,
  useExercises,
  useProfile,
  useRoutines,
  useSessions,
  useVideos,
} from '@/hooks/useData'
import { isProfileComplete } from '@/domain/profile'
import { currentStreak, pausesOnDay } from '@/domain/progress'
import { useAuth } from '@/providers/AuthProvider'

const STEPS = [
  {
    icon: ClipboardCheck,
    title: 'Responde 3 preguntas',
    text: 'Dónde estás, cuánto tiempo tienes y qué molestia sientes. Te toma 20 segundos.',
  },
  {
    icon: PlayCircle,
    title: 'Sigue tu rutina guiada',
    text: 'De 3 a 5 ejercicios con ilustraciones, pasos y temporizador. Sin equipos y junto a tu escritorio.',
  },
  {
    icon: Bell,
    title: 'Recibe tus recordatorios',
    text: 'Elige tus horarios y te avisamos en el celular, la computadora o por WhatsApp.',
  },
]

const fade = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.45 },
}

export default function HomePage() {
  const { user, isConfigured } = useAuth()
  // Con Supabase conectado, el visitante primero inicia sesión; después ve rutinas y diagnóstico.
  const needsLogin = isConfigured && !user
  const profile = useProfile()
  // Recién registrado: se le invita a completar edad y nivel de actividad.
  const needsProfile =
    isConfigured && Boolean(user) && Boolean(profile.data) && !isProfileComplete(profile.data)
  const meta = (user?.user_metadata ?? {}) as Record<string, string | undefined>
  const firstName =
    profile.data?.firstName ||
    meta.given_name ||
    (profile.data?.fullName || meta.full_name || meta.name || '').split(' ')[0]
  const diagnostic = useDiagnostic()
  const routines = useRoutines()
  const exercises = useExercises()
  const sessions = useSessions()
  // En Inicio se muestran los primeros videos visibles; el resto está en /videos.
  const videos = (useVideos().data ?? []).slice(0, 6)

  const recommended =
    diagnostic.data && routines.data?.find((r) => r.id === diagnostic.data!.routineId)
  const coverOf = (exerciseId?: string) => exercises.data?.find((e) => e.id === exerciseId)
  const all = sessions.data ?? []
  const today = pausesOnDay(all, new Date())
  const streak = currentStreak(all)

  return (
    <div>
      {/* Propuesta de valor */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--color-secondary),transparent_60%)]" />
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-8 pb-12 sm:px-6 md:grid-cols-[1.15fr_1fr] md:pt-16 md:pb-20">
          {/* Sin animación de entrada: el título es lo primero que se pinta (mejor LCP). */}
          <div className="space-y-6">
            <span className="bg-accent text-accent-foreground inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold">
              <Timer className="size-4" /> Pausas activas de 10 a 15 minutos
            </span>
            <h1 className="text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Muévete mejor, <span className="text-primary">sin salir de tu rutina.</span>
            </h1>
            <p className="text-muted-foreground max-w-xl text-lg text-pretty">
              Si pasas entre 4 y 10 horas sentado, Vivir Mejor te guía por pausas activas adaptadas
              a tu lugar, tu tiempo y tu molestia principal. Sin equipos, sin suscripciones y desde
              tu celular o computadora.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              {needsLogin ? (
                <>
                  <Button asChild size="lg">
                    <Link to="/entrar">
                      <LogIn /> Entrar o crear mi cuenta
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline">
                    <a href="#como-funciona">Cómo funciona</a>
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild size="lg">
                    <Link to="/diagnostico">
                      Empezar mi diagnóstico <ArrowRight />
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline">
                    <Link to="/rutinas">Ver rutinas</Link>
                  </Button>
                </>
              )}
            </div>
            <ul className="text-muted-foreground flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="text-primary size-4" /> Gratis y sin contraseñas
              </li>
              <li className="flex items-center gap-1.5">
                <Smartphone className="text-primary size-4" /> Celular y computadora
              </li>
              <li className="flex items-center gap-1.5">
                <MessageCircle className="text-primary size-4" /> Avisos por WhatsApp
              </li>
            </ul>
          </div>

          <m.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative mx-auto w-full max-w-sm"
          >
            <Card className="overflow-hidden p-4 shadow-xl">
              <ExerciseIllustration
                illustration="reach_up"
                label="Persona estirándose hacia arriba"
              />
              <div className="mt-4 flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Ahora</p>
                  <p className="font-bold">Alcance hacia el techo</p>
                </div>
                <span className="bg-primary text-primary-foreground rounded-full px-3 py-1 text-sm font-bold tabular-nums">
                  2:30
                </span>
              </div>
            </Card>
            <div className="bg-card absolute -top-4 -left-4 flex items-center gap-2 rounded-2xl border px-4 py-3 shadow-lg">
              <Flame className="text-energy size-6" />
              <div className="text-sm leading-tight">
                <p className="font-bold">5 días seguidos</p>
                <p className="text-muted-foreground">¡Sigue así!</p>
              </div>
            </div>
          </m.div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-4 pb-16 sm:px-6">
        {/* Bienvenida a quien acaba de crear su cuenta */}
        {needsProfile && (
          <m.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="border-primary/30 from-secondary to-card bg-gradient-to-br">
              <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <span className="bg-primary text-primary-foreground flex size-12 shrink-0 items-center justify-center rounded-2xl">
                  <UserRound className="size-6" />
                </span>
                <div className="flex-1 space-y-1">
                  <h2 className="text-lg font-bold">
                    ¡Bienvenido{firstName ? `, ${firstName}` : ''}! Ya tienes tu cuenta.
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    Completa tu perfil (nombres, apellidos, celular, edad y nivel de actividad) para
                    recomendarte rutinas y enviarte tus recordatorios.
                  </p>
                </div>
                <Button asChild>
                  <Link to="/perfil">
                    Completar mi perfil <ArrowRight />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </m.section>
        )}

        {/* Rutina recomendada (si ya hizo el diagnóstico) */}
        {recommended && !needsLogin && (
          <m.section {...fade}>
            <Card className="border-primary/30 from-secondary to-card overflow-hidden bg-gradient-to-br">
              <CardContent className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="w-28 shrink-0">
                  <ExerciseIllustration
                    illustration={
                      coverOf(recommended.exercises[0]?.exerciseId)?.illustration ?? 'reach_up'
                    }
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <p className="text-primary text-sm font-semibold">Tu rutina recomendada</p>
                  <h2 className="text-xl font-bold">{recommended.name}</h2>
                  <RoutineMeta routine={recommended} />
                  <p className="text-muted-foreground text-sm">
                    Hoy: {today} {today === 1 ? 'pausa' : 'pausas'} · Racha: {streak}{' '}
                    {streak === 1 ? 'día' : 'días'}
                  </p>
                </div>
                <div className="flex flex-col gap-2 sm:items-end">
                  <Button asChild size="lg">
                    <Link to={`/rutinas/${recommended.id}/guiada`}>
                      <PlayCircle /> Empezar pausa
                    </Link>
                  </Button>
                  <Button asChild variant="link" size="sm">
                    <Link to="/diagnostico">Repetir diagnóstico</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </m.section>
        )}

        {/* Pausas activas en video */}
        {videos.length > 0 && (
          <m.section {...fade} aria-labelledby="videos" className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-primary flex items-center gap-1.5 text-sm font-bold">
                  <MonitorPlay className="size-4" /> Sigue el video
                </p>
                <h2 id="videos" className="text-3xl font-extrabold tracking-tight">
                  Pausas activas en video
                </h2>
                <p className="text-muted-foreground max-w-xl">
                  Ejercicios cortos para estirarte y activarte sin salir de tu puesto. Dale play y
                  síguelos.
                </p>
              </div>
              <Button asChild variant="outline">
                <Link to="/videos">
                  Ver todos <ArrowRight />
                </Link>
              </Button>
            </div>
            <VideoRow videos={videos} />
          </m.section>
        )}

        {/* Cómo funciona */}
        <m.section {...fade} aria-labelledby="como-funciona" className="space-y-8">
          <div className="space-y-2 text-center">
            <h2 id="como-funciona" className="scroll-mt-24 text-3xl font-extrabold tracking-tight">
              Cómo funciona
            </h2>
            <p className="text-muted-foreground">
              Tres pasos para que moverte sea parte de tu día.
            </p>
          </div>
          <ol className="grid gap-4 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title}>
                <Card className="h-full">
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="bg-primary text-primary-foreground flex size-11 items-center justify-center rounded-xl">
                        <Icon className="size-5" />
                      </span>
                      <span className="text-muted-foreground text-sm font-bold">Paso {i + 1}</span>
                    </div>
                    <h3 className="text-lg font-bold">{title}</h3>
                    <p className="text-muted-foreground text-sm">{text}</p>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ol>
          <div className="flex justify-center">
            <Button asChild size="lg">
              {needsLogin ? (
                <Link to="/entrar">
                  Crear mi cuenta gratis <ArrowRight />
                </Link>
              ) : (
                <Link to="/diagnostico">
                  Empezar mi diagnóstico <ArrowRight />
                </Link>
              )}
            </Button>
          </div>
        </m.section>

        {/* Instalar: solo en la página para computadora, no en el celular */}
        <m.section {...fade} className="hidden md:block">
          <Card className="bg-primary text-primary-foreground overflow-hidden">
            <CardContent className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <span className="bg-primary-foreground/15 flex size-14 shrink-0 items-center justify-center rounded-2xl">
                <Smartphone className="size-7" />
              </span>
              <div className="flex-1 space-y-1">
                <h2 className="text-xl font-bold">Tenla como app en tu celular</h2>
                <p className="text-primary-foreground/85">
                  Instálala en tu pantalla de inicio: abre rápido, funciona con pocos datos y te
                  avisa cuando toca tu pausa.
                </p>
              </div>
              <InstallButton variant="secondary" />
            </CardContent>
          </Card>
        </m.section>
      </div>
    </div>
  )
}

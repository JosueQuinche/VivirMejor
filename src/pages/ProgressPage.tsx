import { m } from 'framer-motion'
import {
  Award,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Flame,
  Lock,
  PlayCircle,
  Timer,
  Trophy,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Container, EmptyState, ErrorState, PageHeader, PageLoader } from '@/components/States'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import {
  achievements,
  currentStreak,
  monthCalendar,
  pausesOnDay,
  weeklyChart,
  weeklyMinutes,
  type WeekDayStat,
} from '@/domain/progress'
import { StatTile } from '@/components/progress/StatTile'
import { useRoutines, useSessions } from '@/hooks/useData'
import { cn } from '@/lib/utils'

const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

function ChartTooltip({
  active,
  payload,
  metric,
}: {
  active?: boolean
  payload?: Array<{ payload: WeekDayStat }>
  metric: 'pausas' | 'minutos'
}) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="bg-popover rounded-xl border px-3 py-2 text-sm shadow-md">
      <p className="font-bold">{d.label}</p>
      <p className="text-muted-foreground">
        {metric === 'pausas'
          ? `${d.pausas} ${d.pausas === 1 ? 'pausa' : 'pausas'}`
          : `${d.minutos} minutos activos`}
      </p>
    </div>
  )
}

export default function ProgressPage() {
  const sessions = useSessions()
  const routines = useRoutines({ includeHidden: true })
  const [metric, setMetric] = useState<'pausas' | 'minutos'>('pausas')
  const now = new Date()
  const [month, setMonth] = useState({ y: now.getFullYear(), m: now.getMonth() })

  const all = useMemo(() => sessions.data ?? [], [sessions.data])
  const week = useMemo(() => weeklyChart(all), [all])
  const calendar = useMemo(() => monthCalendar(all, month.y, month.m), [all, month])
  const goals = useMemo(() => achievements(all), [all])
  const recent = useMemo(() => [...all].reverse().slice(0, 8), [all])
  const routineName = (id: string) => routines.data?.find((r) => r.id === id)?.name ?? 'Rutina'

  if (sessions.isLoading) return <PageLoader />
  if (sessions.error)
    return (
      <Container>
        <ErrorState error={sessions.error} onRetry={() => sessions.refetch()} />
      </Container>
    )

  const shiftMonth = (delta: number) =>
    setMonth(({ y, m }) => {
      const d = new Date(y, m + delta, 1)
      return { y: d.getFullYear(), m: d.getMonth() }
    })
  const isCurrentMonth = month.y === now.getFullYear() && month.m === now.getMonth()
  const maxDay = Math.max(1, ...calendar.map((d) => d.count))
  const unlockedCount = goals.filter((g) => g.unlocked).length
  const streak = currentStreak(all)

  return (
    <Container className="space-y-6">
      <PageHeader
        title="Mi progreso"
        description="Cada pausa cuenta. Mira cómo vas esta semana y este mes."
      />

      {all.length === 0 ? (
        <EmptyState icon={Trophy} title="Tu progreso empieza con tu primera pausa">
          <p>
            Completa una rutina guiada y aquí verás tus pausas, minutos activos, racha y logros.
          </p>
          <Button asChild className="mt-4">
            <Link to="/diagnostico">
              <PlayCircle /> Hacer mi diagnóstico
            </Link>
          </Button>
        </EmptyState>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <StatTile icon={PlayCircle} label="Pausas hoy" value={pausesOnDay(all, now)} />
            <StatTile
              icon={Timer}
              label="Minutos activos esta semana"
              value={weeklyMinutes(all)}
              unit="min"
            />
            <StatTile
              icon={Flame}
              label="Racha de días seguidos"
              value={streak}
              unit={streak === 1 ? 'día' : 'días'}
              tone="energy"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            {/* Gráfico semanal: una sola medida a la vez (sin doble eje). */}
            <Card>
              <CardHeader className="flex-row flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <CardTitle>
                    {metric === 'pausas' ? 'Pausas por día' : 'Minutos activos por día'}
                  </CardTitle>
                  <CardDescription>Semana actual, de lunes a domingo</CardDescription>
                </div>
                <div
                  role="group"
                  aria-label="Medida del gráfico"
                  className="bg-muted flex rounded-lg p-1"
                >
                  {(['pausas', 'minutos'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={metric === m}
                      onClick={() => setMetric(m)}
                      className={cn(
                        'text-muted-foreground rounded-md px-3 py-1.5 text-sm font-semibold capitalize',
                        metric === m && 'bg-card text-foreground shadow-sm',
                      )}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </CardHeader>
              <CardContent>
                <div
                  className="h-56"
                  role="img"
                  aria-label={`Gráfico de ${metric} por día de la semana`}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={week}
                      margin={{ top: 8, right: 4, left: -24, bottom: 0 }}
                      barCategoryGap="28%"
                    >
                      <CartesianGrid
                        vertical={false}
                        stroke="var(--color-border)"
                        strokeDasharray="3 3"
                      />
                      <XAxis
                        dataKey="label"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: 'var(--color-muted-foreground)', fontSize: 12 }}
                      />
                      <YAxis
                        allowDecimals={false}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: 'var(--color-muted-foreground)', fontSize: 12 }}
                      />
                      <Tooltip
                        cursor={{ fill: 'var(--color-muted)', radius: 6 }}
                        content={<ChartTooltip metric={metric} />}
                      />
                      <Bar
                        dataKey={metric}
                        fill="var(--color-chart-1)"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={36}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                {/* Vista de tabla para lectores de pantalla */}
                <table className="sr-only">
                  <caption>Pausas y minutos por día de esta semana</caption>
                  <thead>
                    <tr>
                      <th>Día</th>
                      <th>Pausas</th>
                      <th>Minutos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {week.map((d) => (
                      <tr key={d.key}>
                        <td>{d.label}</td>
                        <td>{d.pausas}</td>
                        <td>{d.minutos}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>

            {/* Calendario del mes: escala de un solo tono, más oscuro = más pausas. */}
            <Card>
              <CardHeader className="flex-row items-center justify-between gap-2">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-2">
                    <CalendarDays className="text-primary size-5" /> Pausas en el mes
                  </CardTitle>
                  <CardDescription className="capitalize">
                    {MONTHS[month.m]} {month.y}
                  </CardDescription>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Mes anterior"
                    onClick={() => shiftMonth(-1)}
                  >
                    <ChevronLeft />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Mes siguiente"
                    disabled={isCurrentMonth}
                    onClick={() => shiftMonth(1)}
                  >
                    <ChevronRight />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-muted-foreground grid grid-cols-7 gap-1.5 text-center text-xs font-semibold">
                  {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => (
                    <span key={d} aria-hidden>
                      {d}
                    </span>
                  ))}
                  {calendar.map((d) => {
                    const level = d.count === 0 ? 0 : Math.ceil((d.count / maxDay) * 3)
                    return (
                      <div
                        key={d.key}
                        title={`${d.day}: ${d.count} ${d.count === 1 ? 'pausa' : 'pausas'}`}
                        aria-label={`${d.day} de ${MONTHS[month.m]}: ${d.count} ${d.count === 1 ? 'pausa' : 'pausas'}`}
                        className={cn(
                          'flex aspect-square items-center justify-center rounded-lg text-sm tabular-nums',
                          !d.inMonth && 'opacity-30',
                          level === 0 && 'bg-muted text-muted-foreground',
                          level === 1 && 'bg-primary/30 text-foreground',
                          level === 2 && 'bg-primary/60 text-foreground',
                          level === 3 && 'bg-primary text-primary-foreground',
                          d.isToday && 'ring-energy ring-offset-card ring-2 ring-offset-2',
                        )}
                      >
                        {d.day}
                      </div>
                    )
                  })}
                </div>
                <div className="text-muted-foreground mt-4 flex items-center justify-end gap-1.5 text-xs">
                  <span>Menos</span>
                  {['bg-muted', 'bg-primary/30', 'bg-primary/60', 'bg-primary'].map((c) => (
                    <span key={c} className={cn('size-3.5 rounded', c)} />
                  ))}
                  <span>Más</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Logros */}
          <section aria-labelledby="logros" className="space-y-3">
            <div className="flex items-baseline justify-between">
              <h2 id="logros" className="text-xl font-bold">
                Logros
              </h2>
              <span className="text-muted-foreground text-sm">
                {unlockedCount} de {goals.length}
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {goals.map((g, i) => (
                <m.div
                  key={g.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card className={cn('h-full', !g.unlocked && 'bg-muted/40')}>
                    <CardContent className="flex items-center gap-4 p-4 sm:p-4">
                      <span
                        className={cn(
                          'flex size-12 shrink-0 items-center justify-center rounded-full',
                          g.unlocked ? 'bg-energy text-white' : 'bg-muted text-muted-foreground',
                        )}
                      >
                        {g.unlocked ? <Award className="size-6" /> : <Lock className="size-5" />}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <p className="font-bold">{g.title}</p>
                        <p className="text-muted-foreground text-sm">{g.description}</p>
                        {!g.unlocked && (
                          <div className="flex items-center gap-2">
                            <Progress
                              value={(g.progress / g.goal) * 100}
                              className="h-1.5"
                              aria-label={`Avance del logro ${g.title}: ${g.progress} de ${g.goal}`}
                            />
                            <span className="text-muted-foreground text-xs tabular-nums">
                              {g.progress}/{g.goal}
                            </span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </m.div>
              ))}
            </div>
          </section>

          {/* Historial */}
          <section aria-labelledby="historial" className="space-y-3">
            <h2 id="historial" className="text-xl font-bold">
              Últimas pausas
            </h2>
            <Card>
              <ul className="divide-y">
                {recent.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{routineName(s.routineId)}</p>
                      <p className="text-muted-foreground text-sm">
                        {new Date(s.completedAt).toLocaleString('es-EC', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold tabular-nums">
                      {s.minutes} min{s.rating ? ` · ${'★'.repeat(s.rating)}` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </section>
        </>
      )}
    </Container>
  )
}

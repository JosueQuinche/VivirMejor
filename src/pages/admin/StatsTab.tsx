import { useQuery } from '@tanstack/react-query'
import { PlayCircle, Star, Timer, Users } from 'lucide-react'
import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { StatTile } from '@/components/progress/StatTile'
import { ErrorState, PageLoader } from '@/components/States'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { computeAdminStats } from '@/domain/adminStats'
import { useRoutines } from '@/hooks/useData'
import { getAdminApi } from '@/services'

const axisTick = { fill: 'var(--color-muted-foreground)', fontSize: 12 }

function SimpleTooltip({
  active,
  payload,
  unit,
}: {
  active?: boolean
  payload?: Array<{ value: number; payload: { label?: string; name?: string } }>
  unit: string
}) {
  if (!active || !payload?.length) return null
  const p = payload[0]
  return (
    <div className="bg-popover max-w-60 rounded-xl border px-3 py-2 text-sm shadow-md">
      <p className="font-bold">{p.payload.name ?? p.payload.label}</p>
      <p className="text-muted-foreground">
        {p.value} {unit}
      </p>
    </div>
  )
}

export function StatsTab() {
  const api = getAdminApi()
  const routines = useRoutines({ includeHidden: true })
  const users = useQuery({ queryKey: ['admin', 'users'], queryFn: () => api.countUsers() })
  const sessions = useQuery({
    queryKey: ['admin', 'sessions'],
    queryFn: () => api.listAllSessions(),
  })

  const stats = useMemo(
    () => computeAdminStats(sessions.data ?? [], routines.data ?? []),
    [sessions.data, routines.data],
  )

  if (sessions.isLoading || routines.isLoading)
    return <PageLoader label="Calculando estadísticas…" />
  if (sessions.error || users.error)
    return (
      <ErrorState
        error={sessions.error ?? users.error}
        onRetry={() => void Promise.all([sessions.refetch(), users.refetch()])}
      />
    )

  const top = stats.usage.slice(0, 8)

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile icon={Users} label="Usuarios registrados" value={users.data ?? '—'} />
        <StatTile icon={PlayCircle} label="Pausas completadas" value={stats.totalSessions} />
        <StatTile icon={Timer} label="Minutos activos" value={stats.totalMinutes} unit="min" />
        <StatTile
          icon={Star}
          tone="energy"
          label={`Calificación promedio (${stats.ratingCount})`}
          value={stats.ratingAvg ? stats.ratingAvg.toFixed(1) : '—'}
          unit={stats.ratingAvg ? '/ 5' : undefined}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Pausas completadas por día</CardTitle>
            <CardDescription>Últimos 14 días</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.perDay}
                  margin={{ top: 8, right: 4, left: -24, bottom: 0 }}
                  barCategoryGap="20%"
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
                    tick={axisTick}
                    interval="preserveStartEnd"
                  />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={axisTick} />
                  <Tooltip
                    cursor={{ fill: 'var(--color-muted)' }}
                    content={<SimpleTooltip unit="pausas" />}
                  />
                  <Bar
                    dataKey="pausas"
                    fill="var(--color-chart-1)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Rutinas más usadas</CardTitle>
            <CardDescription>Pausas completadas por rutina</CardDescription>
          </CardHeader>
          <CardContent>
            {top.length === 0 ? (
              <p className="text-muted-foreground py-16 text-center text-sm">
                Todavía no hay pausas completadas.
              </p>
            ) : (
              <div style={{ height: Math.max(160, top.length * 40) }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={top}
                    layout="vertical"
                    margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
                    barCategoryGap="25%"
                  >
                    <CartesianGrid
                      horizontal={false}
                      stroke="var(--color-border)"
                      strokeDasharray="3 3"
                    />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      tick={axisTick}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={150}
                      tickLine={false}
                      axisLine={false}
                      tick={{ ...axisTick, fill: 'var(--color-foreground)' }}
                      tickFormatter={(v: string) => (v.length > 22 ? `${v.slice(0, 21)}…` : v)}
                    />
                    <Tooltip
                      cursor={{ fill: 'var(--color-muted)' }}
                      content={<SimpleTooltip unit="pausas" />}
                    />
                    <Bar
                      dataKey="pausas"
                      fill="var(--color-chart-1)"
                      radius={[0, 4, 4, 0]}
                      maxBarSize={22}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Calificaciones por rutina</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-muted-foreground text-left">
              <tr className="border-b">
                <th className="py-2 pr-4 font-semibold">Rutina</th>
                <th className="py-2 pr-4 text-right font-semibold">Pausas</th>
                <th className="py-2 pr-4 text-right font-semibold">Calificaciones</th>
                <th className="py-2 text-right font-semibold">Promedio</th>
              </tr>
            </thead>
            <tbody>
              {stats.usage.map((u) => (
                <tr key={u.routineId} className="border-b last:border-0">
                  <td className="py-2.5 pr-4 font-medium">{u.name}</td>
                  <td className="py-2.5 pr-4 text-right tabular-nums">{u.pausas}</td>
                  <td className="py-2.5 pr-4 text-right tabular-nums">{u.ratingCount}</td>
                  <td className="py-2.5 text-right tabular-nums">
                    {u.ratingAvg ? `${u.ratingAvg.toFixed(1)} ★` : '—'}
                  </td>
                </tr>
              ))}
              {stats.usage.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-muted-foreground py-6 text-center">
                    Sin datos todavía.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}

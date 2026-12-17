import { AnimatePresence } from 'framer-motion'
import { Heart, MonitorPlay, Search, SearchX, X } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'
import { RoutineCard } from '@/components/routine/RoutineCard'
import { Container, EmptyState, ErrorState, PageHeader } from '@/components/States'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { DISCOMFORT_LABEL, PLACE_LABEL } from '@/data/labels'
import { useExercises, useFavorites, useRoutines } from '@/hooks/useData'
import { cn } from '@/lib/utils'
import type { Discomfort, Place } from '@/types'

function normalize(s: string) {
  return s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: Array<{ value: T; label: string }>
  value: T | null
  onChange: (v: T | null) => void
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="text-muted-foreground w-full text-xs font-bold tracking-wide uppercase sm:w-auto sm:pr-1">
        {label}
      </span>
      {options.map((o) => {
        const active = value === o.value
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(active ? null : o.value)}
            className={cn(
              'focus-visible:ring-ring/50 h-9 rounded-full border px-3.5 text-sm font-semibold transition-colors outline-none focus-visible:ring-[3px]',
              active
                ? 'border-primary bg-primary text-primary-foreground'
                : 'bg-card hover:bg-secondary',
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export default function LibraryPage() {
  const routines = useRoutines()
  const exercises = useExercises()
  const favorites = useFavorites()
  const [params, setParams] = useSearchParams()

  const q = params.get('q') ?? ''
  const place = params.get('lugar') as Place | null
  const duration = params.get('duracion')
  const discomfort = params.get('molestia') as Discomfort | null
  const onlyFavs = params.get('favoritas') === '1'

  const set = (key: string, value: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )

  const filtered = useMemo(() => {
    const favs = new Set(favorites.data ?? [])
    const query = normalize(q.trim())
    return (routines.data ?? []).filter(
      (r) =>
        (!query || normalize(r.name).includes(query) || normalize(r.bodyZone).includes(query)) &&
        (!place || r.places.includes(place)) &&
        (!duration || r.durationMinutes === Number(duration)) &&
        (!discomfort || r.discomfort === discomfort) &&
        (!onlyFavs || favs.has(r.id)),
    )
  }, [routines.data, favorites.data, q, place, duration, discomfort, onlyFavs])

  const hasFilters = Boolean(q || place || duration || discomfort || onlyFavs)
  const coverOf = (id?: string) => exercises.data?.find((e) => e.id === id)

  return (
    <Container className="space-y-6">
      <PageHeader
        title="Biblioteca de rutinas"
        description="Pausas de 10 y 15 minutos para hacer en casa, en la oficina o donde estudias."
      >
        <Button asChild variant="outline">
          <Link to="/videos">
            <MonitorPlay /> Ver videos
          </Link>
        </Button>
      </PageHeader>

      <div className="bg-card space-y-4 rounded-2xl border p-4 sm:p-5">
        <div className="relative">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2" />
          <Input
            type="search"
            value={q}
            onChange={(e) => set('q', e.target.value || null)}
            placeholder="Buscar por nombre o zona del cuerpo"
            aria-label="Buscar rutina por nombre"
            className="pl-11"
          />
        </div>
        <div className="grid gap-3 lg:grid-cols-[auto_auto_1fr]">
          <ChipGroup
            label="Lugar"
            value={place}
            onChange={(v) => set('lugar', v)}
            options={(Object.keys(PLACE_LABEL) as Place[]).map((p) => ({
              value: p,
              label: PLACE_LABEL[p],
            }))}
          />
          <ChipGroup
            label="Duración"
            value={duration as '10' | '15' | null}
            onChange={(v) => set('duracion', v)}
            options={[
              { value: '10', label: '10 min' },
              { value: '15', label: '15 min' },
            ]}
          />
          <ChipGroup
            label="Molestia"
            value={discomfort}
            onChange={(v) => set('molestia', v)}
            options={(Object.keys(DISCOMFORT_LABEL) as Discomfort[]).map((d) => ({
              value: d,
              label: DISCOMFORT_LABEL[d],
            }))}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <Button
            variant={onlyFavs ? 'default' : 'outline'}
            size="sm"
            aria-pressed={onlyFavs}
            onClick={() => set('favoritas', onlyFavs ? null : '1')}
          >
            <Heart className={cn(onlyFavs && 'fill-current')} /> Solo favoritas
          </Button>
          <div className="text-muted-foreground flex items-center gap-2 text-sm">
            <span aria-live="polite">
              {filtered.length} {filtered.length === 1 ? 'rutina' : 'rutinas'}
            </span>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={() => setParams({}, { replace: true })}>
                <X /> Limpiar
              </Button>
            )}
          </div>
        </div>
      </div>

      {routines.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      ) : routines.error ? (
        <ErrorState error={routines.error} onRetry={() => routines.refetch()} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={onlyFavs ? Heart : SearchX}
          title={onlyFavs ? 'Aún no tienes favoritas' : 'No encontramos rutinas'}
        >
          {onlyFavs
            ? 'Toca el corazón de una rutina para guardarla aquí.'
            : 'Prueba con otros filtros o borra la búsqueda.'}
        </EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {filtered.map((r) => (
              <RoutineCard key={r.id} routine={r} cover={coverOf(r.exercises[0]?.exerciseId)} />
            ))}
          </AnimatePresence>
        </div>
      )}
    </Container>
  )
}

import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { ErrorState, PageLoader } from '@/components/States'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { DISCOMFORT_LABEL, PLACE_LABEL } from '@/data/labels'
import { useCatalogMutation, useExercises, useRoutines } from '@/hooks/useData'
import { cn } from '@/lib/utils'
import { catalogApi } from '@/services'
import type { Routine } from '@/types'
import { RoutineFormDialog } from './RoutineFormDialog'

export function RoutinesTab() {
  const routines = useRoutines({ includeHidden: true })
  const exercises = useExercises()
  const [editing, setEditing] = useState<Routine | 'new' | null>(null)
  const visibility = useCatalogMutation(({ id, visible }: { id: string; visible: boolean }) =>
    catalogApi.setRoutineVisibility(id, visible),
  )
  const reorder = useCatalogMutation((ids: string[]) => catalogApi.reorderRoutines(ids))

  if (routines.isLoading || exercises.isLoading) return <PageLoader />
  if (routines.error)
    return <ErrorState error={routines.error} onRetry={() => routines.refetch()} />
  const list = routines.data ?? []

  const move = (index: number, delta: number) => {
    const ids = list.map((r) => r.id)
    const [id] = ids.splice(index, 1)
    ids.splice(index + delta, 0, id)
    reorder.mutate(ids, { onError: () => toast.error('No pudimos cambiar el orden.') })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground">
          {list.length} rutinas · {list.filter((r) => !r.isVisible).length} ocultas. El orden es el
          de la biblioteca.
        </p>
        <Button onClick={() => setEditing('new')}>
          <Plus /> Nueva rutina
        </Button>
      </div>
      <Card>
        <ul className="divide-y">
          {list.map((r, i) => (
            <li
              key={r.id}
              className={cn(
                'flex flex-wrap items-center gap-3 p-3 sm:p-4',
                !r.isVisible && 'opacity-60',
              )}
            >
              <div className="flex flex-col">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Subir ${r.name}`}
                  disabled={i === 0 || reorder.isPending}
                  onClick={() => move(i, -1)}
                >
                  <ArrowUp />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Bajar ${r.name}`}
                  disabled={i === list.length - 1 || reorder.isPending}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown />
                </Button>
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <p className="font-bold">
                  {r.name} {!r.isVisible && <Badge variant="outline">Oculta</Badge>}
                </p>
                <p className="text-muted-foreground text-sm">
                  {r.durationMinutes} min · {DISCOMFORT_LABEL[r.discomfort]} ·{' '}
                  {r.places.map((p) => PLACE_LABEL[p]).join(', ')} · {r.exercises.length} ejercicios
                </p>
              </div>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={r.isVisible ? `Ocultar ${r.name}` : `Mostrar ${r.name}`}
                  title={r.isVisible ? 'Ocultar' : 'Mostrar'}
                  onClick={() =>
                    visibility.mutate(
                      { id: r.id, visible: !r.isVisible },
                      {
                        onSuccess: () =>
                          toast.success(r.isVisible ? 'Rutina oculta.' : 'Rutina visible.'),
                        onError: () => toast.error('No pudimos cambiar la visibilidad.'),
                      },
                    )
                  }
                >
                  {r.isVisible ? <Eye /> : <EyeOff />}
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={`Editar ${r.name}`}
                  title="Editar"
                  onClick={() => setEditing(r)}
                >
                  <Pencil />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </Card>
      {editing && (
        <RoutineFormDialog
          routine={editing === 'new' ? null : editing}
          exercises={exercises.data ?? []}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}

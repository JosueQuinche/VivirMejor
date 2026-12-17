import { Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { ExerciseAmount } from '@/components/exercise/ExerciseAmount'
import { ExerciseIllustration } from '@/components/exercise/ExerciseIllustration'
import { ErrorState, PageLoader } from '@/components/States'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useExercises, useRoutines } from '@/hooks/useData'
import type { Exercise } from '@/types'
import { ExerciseFormDialog } from './ExerciseFormDialog'

export function ExercisesTab() {
  const exercises = useExercises()
  const routines = useRoutines({ includeHidden: true })
  const [editing, setEditing] = useState<Exercise | 'new' | null>(null)

  if (exercises.isLoading) return <PageLoader />
  if (exercises.error)
    return <ErrorState error={exercises.error} onRetry={() => exercises.refetch()} />
  const usedIn = (id: string) =>
    (routines.data ?? []).filter((r) => r.exercises.some((x) => x.exerciseId === id)).length

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground">
          {exercises.data?.length} ejercicios disponibles para armar rutinas.
        </p>
        <Button onClick={() => setEditing('new')}>
          <Plus /> Nuevo ejercicio
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {exercises.data?.map((e) => (
          <Card key={e.id}>
            <CardContent className="flex gap-3 p-4 sm:p-4">
              <div className="w-16 shrink-0">
                <ExerciseIllustration illustration={e.illustration} animated={false} label="" />
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="leading-snug font-bold">{e.name}</p>
                <ExerciseAmount exercise={e} />
                <p className="text-muted-foreground text-xs">En {usedIn(e.id)} rutinas</p>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Editar ${e.name}`}
                onClick={() => setEditing(e)}
              >
                <Pencil />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      {editing && (
        <ExerciseFormDialog
          exercise={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}

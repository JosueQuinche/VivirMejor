import { Repeat, Timer } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { Exercise } from '@/types'

export function ExerciseAmount({ exercise }: { exercise: Exercise }) {
  if (exercise.reps)
    return (
      <Badge variant="accent">
        <Repeat /> {exercise.reps} repeticiones
      </Badge>
    )
  if (exercise.seconds)
    return (
      <Badge variant="accent">
        <Timer /> {exercise.seconds} segundos
      </Badge>
    )
  return null
}

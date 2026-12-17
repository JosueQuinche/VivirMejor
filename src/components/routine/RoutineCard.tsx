import { ChevronRight, PersonStanding } from 'lucide-react'
import { m } from 'framer-motion'
import { Link } from 'react-router'
import { ExerciseIllustration } from '@/components/exercise/ExerciseIllustration'
import { Card } from '@/components/ui/card'
import type { Exercise, Routine } from '@/types'
import { FavoriteButton } from './FavoriteButton'
import { RoutineMeta } from './RoutineMeta'

export function RoutineCard({ routine, cover }: { routine: Routine; cover?: Exercise }) {
  return (
    <m.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      <Card className="group relative h-full overflow-hidden transition-shadow hover:shadow-md">
        <Link
          to={`/rutinas/${routine.id}`}
          className="focus-visible:ring-ring/50 flex h-full flex-col rounded-2xl outline-none focus-visible:ring-[3px]"
        >
          <div className="flex items-start gap-4 p-4 sm:p-5">
            <div className="w-20 shrink-0 sm:w-24">
              {cover && (
                <ExerciseIllustration illustration={cover.illustration} animated={false} label="" />
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-2 pr-10">
              <h3 className="leading-snug font-bold">{routine.name}</h3>
              <p className="text-muted-foreground flex items-center gap-1.5 text-sm">
                <PersonStanding className="size-4 shrink-0" /> {routine.bodyZone}
              </p>
            </div>
          </div>
          <div className="mt-auto flex items-end justify-between gap-2 px-4 pb-4 sm:px-5 sm:pb-5">
            <RoutineMeta routine={routine} />
            <ChevronRight className="text-muted-foreground size-5 shrink-0 transition-transform group-hover:translate-x-0.5" />
          </div>
        </Link>
        <FavoriteButton
          routineId={routine.id}
          name={routine.name}
          className="absolute top-3 right-3"
        />
      </Card>
    </m.div>
  )
}

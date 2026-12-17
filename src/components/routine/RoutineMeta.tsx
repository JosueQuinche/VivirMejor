import { Clock, Gauge, MapPin, Target } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { DISCOMFORT_LABEL, LEVEL_LABEL, PLACE_LABEL } from '@/data/labels'
import type { Routine } from '@/types'

export function RoutineMeta({
  routine,
  showDiscomfort = false,
}: {
  routine: Routine
  showDiscomfort?: boolean
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <Badge variant="accent">
        <Clock /> {routine.durationMinutes} min
      </Badge>
      <Badge>
        <MapPin /> {routine.places.map((p) => PLACE_LABEL[p]).join(' · ')}
      </Badge>
      <Badge variant="outline">
        <Gauge /> {LEVEL_LABEL[routine.level]}
      </Badge>
      {showDiscomfort && (
        <Badge variant="outline">
          <Target /> {DISCOMFORT_LABEL[routine.discomfort]}
        </Badge>
      )}
    </div>
  )
}

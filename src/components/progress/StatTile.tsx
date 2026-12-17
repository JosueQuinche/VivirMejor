import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function StatTile({
  icon: Icon,
  label,
  value,
  unit,
  tone = 'primary',
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: number | string
  unit?: string
  tone?: 'primary' | 'energy'
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4 sm:p-5">
        <span
          className={cn(
            'flex size-12 shrink-0 items-center justify-center rounded-xl',
            tone === 'energy' ? 'bg-accent text-energy' : 'bg-secondary text-primary',
          )}
        >
          <Icon className="size-6" />
        </span>
        <div>
          <p className="text-muted-foreground text-sm font-medium">{label}</p>
          <p className="text-2xl font-extrabold tabular-nums">
            {value}{' '}
            {unit && <span className="text-muted-foreground text-base font-semibold">{unit}</span>}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

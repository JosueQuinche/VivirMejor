import { m } from 'framer-motion'
import { cn, formatSeconds } from '@/lib/utils'

/** Temporizador circular: el anillo se vacía a medida que pasa el tiempo del ejercicio. */
export function CircularTimer({
  remainingMs,
  totalMs,
  paused,
  className,
}: {
  remainingMs: number
  totalMs: number
  paused?: boolean
  className?: string
}) {
  const r = 54
  const c = 2 * Math.PI * r
  const fraction = totalMs > 0 ? Math.max(0, Math.min(1, remainingMs / totalMs)) : 0
  const seconds = Math.ceil(remainingMs / 1000)

  return (
    <div className={cn('relative aspect-square', className)}>
      <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden>
        <circle cx="60" cy="60" r={r} className="stroke-secondary fill-none" strokeWidth="9" />
        <m.circle
          cx="60"
          cy="60"
          r={r}
          className={cn('fill-none', seconds <= 5 ? 'stroke-energy' : 'stroke-primary')}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={c}
          animate={{ strokeDashoffset: c * (1 - fraction) }}
          transition={{ duration: 0.25, ease: 'linear' }}
        />
      </svg>
      <div
        className="absolute inset-0 flex flex-col items-center justify-center"
        role="timer"
        aria-live="off"
        aria-label={`Quedan ${formatSeconds(seconds)}`}
      >
        <span className="text-4xl font-extrabold tabular-nums sm:text-5xl">
          {formatSeconds(seconds)}
        </span>
        <span className="text-muted-foreground text-xs font-semibold uppercase">
          {paused ? 'En pausa' : 'restante'}
        </span>
      </div>
    </div>
  )
}

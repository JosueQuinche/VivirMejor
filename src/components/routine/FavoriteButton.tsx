import { Heart } from 'lucide-react'
import { m } from 'framer-motion'
import { toast } from 'sonner'
import { useFavorites, useToggleFavorite } from '@/hooks/useData'
import { cn } from '@/lib/utils'

export function FavoriteButton({
  routineId,
  name,
  className,
}: {
  routineId: string
  name: string
  className?: string
}) {
  const favorites = useFavorites()
  const toggle = useToggleFavorite()
  const active = favorites.data?.includes(routineId) ?? false

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? `Quitar ${name} de favoritas` : `Marcar ${name} como favorita`}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggle.mutate(
          { routineId, favorite: !active },
          { onError: () => toast.error('No pudimos guardar tu favorita. Inténtalo de nuevo.') },
        )
      }}
      className={cn(
        'bg-card/90 ring-border hover:bg-accent flex size-11 items-center justify-center rounded-full shadow-sm ring-1 backdrop-blur transition-colors',
        className,
      )}
    >
      <m.span
        key={String(active)}
        initial={{ scale: 0.6 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 15 }}
      >
        <Heart
          className={cn('size-5', active ? 'fill-energy text-energy' : 'text-muted-foreground')}
        />
      </m.span>
    </button>
  )
}

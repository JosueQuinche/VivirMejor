import { CircleAlert, LoaderCircle, RotateCcw } from 'lucide-react'
import { Button } from './ui/button'
import { setupHint } from '@/lib/setupHint'
import { cn } from '@/lib/utils'

export function PageLoader({ label = 'Cargando…' }: { label?: string }) {
  return (
    <div
      role="status"
      className="text-muted-foreground flex min-h-[50dvh] flex-col items-center justify-center gap-3"
    >
      <LoaderCircle className="text-primary size-8 animate-spin" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  )
}

export function ErrorState({
  title = 'Algo salió mal',
  message = 'No pudimos cargar la información. Revisa tu conexión e inténtalo de nuevo.',
  onRetry,
  error,
  className,
}: {
  title?: string
  message?: string
  onRetry?: () => void
  /** Si es un error de configuración de Supabase, se explica cómo corregirlo. */
  error?: unknown
  className?: string
}) {
  const hint = setupHint(error)
  return (
    <div
      role="alert"
      className={cn(
        'border-destructive/30 bg-destructive/5 mx-auto flex max-w-md flex-col items-center gap-3 rounded-2xl border p-8 text-center',
        className,
      )}
    >
      <CircleAlert className="text-destructive size-9" />
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="text-muted-foreground text-sm">{message}</p>
      {hint && (
        <p className="bg-background rounded-xl border p-3 text-left text-sm">
          <b>Para el equipo:</b> {hint}
        </p>
      )}
      {import.meta.env.DEV && error instanceof Error && (
        <p className="text-muted-foreground font-mono text-xs break-all">{error.message}</p>
      )}
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          <RotateCcw /> Reintentar
        </Button>
      )}
    </div>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  children,
  className,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  children?: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3 rounded-2xl border border-dashed p-10 text-center',
        className,
      )}
    >
      <span className="bg-secondary flex size-14 items-center justify-center rounded-full">
        <Icon className="text-primary size-7" />
      </span>
      <h2 className="text-lg font-bold">{title}</h2>
      <div className="text-muted-foreground max-w-sm text-sm">{children}</div>
    </div>
  )
}

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string
  description?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="text-muted-foreground max-w-2xl">{description}</p>}
      </div>
      {children}
    </div>
  )
}

export function Container({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn('mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10', className)}
      {...props}
    />
  )
}

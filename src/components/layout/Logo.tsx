import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={cn('size-9', className)}>
      <rect width="48" height="48" rx="14" className="fill-primary" />
      <circle cx="24" cy="13" r="4.5" className="fill-primary-foreground" />
      <path
        d="M14 22c4 2.5 7 3.5 10 3.5S30 24.5 34 22M24 25.5V33m0 0-6 7m6-7 6 7"
        className="stroke-primary-foreground"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="text-lg leading-none font-extrabold tracking-tight">
        Vivir <span className="text-primary">Mejor</span>
      </span>
    </span>
  )
}

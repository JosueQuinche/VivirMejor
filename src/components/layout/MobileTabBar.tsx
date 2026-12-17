import { m, useReducedMotion, type Transition } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { cn } from '@/lib/utils'

export interface TabItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

const isActivePath = (pathname: string, { to, end }: TabItem) =>
  end || to === '/' ? pathname === to : pathname === to || pathname.startsWith(`${to}/`)

/**
 * Barra de navegación del celular: una píldora flotante de vidrio con un indicador "líquido".
 * Al cambiar de pestaña, el borde que va adelante se mueve rápido y el de atrás lo sigue con
 * más calma, así el indicador se estira y vuelve a su forma, como una gota.
 */
export function MobileTabBar({ items }: { items: TabItem[] }) {
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  const active = items.findIndex((item) => isActivePath(pathname, item))

  // Recuerda la última pestaña para saber hacia dónde se mueve y dónde dejar la píldora oculta.
  const [track, setTrack] = useState(() => ({ index: Math.max(active, 0), direction: 0 }))
  if (active !== -1 && active !== track.index) {
    setTrack({ index: active, direction: Math.sign(active - track.index) })
  }
  const index = active === -1 ? track.index : active
  const direction =
    active !== -1 && active !== track.index ? Math.sign(active - track.index) : track.direction

  const n = items.length
  const fast: Transition = { type: 'spring', stiffness: 520, damping: 38, mass: 0.8 }
  const slow: Transition = { type: 'spring', stiffness: 210, damping: 24, mass: 1 }
  const edges: Transition = reduce
    ? { duration: 0 }
    : {
        // Hacia la derecha, el borde derecho va adelante; hacia la izquierda, el izquierdo.
        left: direction < 0 ? fast : slow,
        right: direction > 0 ? fast : slow,
        opacity: { duration: 0.2 },
      }

  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-3 z-40 md:hidden"
      style={{ bottom: 'max(env(safe-area-inset-bottom), 0.75rem)' }}
    >
      <div className="bg-background/80 relative mx-auto max-w-md rounded-full border border-white/60 p-1.5 shadow-[0_10px_30px_-8px_rgba(15,60,55,0.35),inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-xl backdrop-saturate-150 dark:border-white/10 dark:shadow-[0_10px_30px_-8px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.08)]">
        <div className="relative">
          {/* Indicador líquido */}
          <m.span
            aria-hidden
            className="absolute inset-y-0"
            initial={false}
            animate={{
              left: `${(index / n) * 100}%`,
              right: `${((n - 1 - index) / n) * 100}%`,
              opacity: active === -1 ? 0 : 1,
            }}
            transition={edges}
          >
            {/* Se monta de nuevo en cada cambio para "aplastarse" y rebotar al llegar. */}
            <m.span
              key={index}
              className="bg-primary/14 dark:bg-primary/20 absolute inset-0 rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,0.65),inset_0_-1px_2px_rgba(15,118,110,0.12)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
              initial={reduce || direction === 0 ? false : { scaleY: 0.78, scaleX: 1.06 }}
              animate={{ scaleY: 1, scaleX: 1 }}
              transition={{ type: 'spring', stiffness: 380, damping: 14, mass: 0.7 }}
            />
          </m.span>

          <ul
            className="relative grid"
            style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
          >
            {items.map((item, i) => {
              const Icon = item.icon
              const on = i === active
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={cn(
                      'flex flex-col items-center gap-0.5 rounded-full py-2 text-[10.5px] font-semibold transition-colors duration-300',
                      on ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <m.span
                      initial={false}
                      animate={on && !reduce ? { scale: 1.12, y: -1 } : { scale: 1, y: 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                      className="flex"
                    >
                      <Icon className="size-5" strokeWidth={on ? 2.4 : 2} />
                    </m.span>
                    {item.label === 'Recordatorios' ? 'Avisos' : item.label}
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </nav>
  )
}

import {
  Bell,
  ChartColumn,
  House,
  LayoutDashboard,
  MonitorPlay,
  LibraryBig,
  LogIn,
  UserRound,
} from 'lucide-react'
import { Suspense } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { useIsAdmin } from '@/hooks/useData'
import { useLocalReminders } from '@/hooks/useLocalReminders'
import { cn } from '@/lib/utils'
import { useAuth } from '@/providers/AuthProvider'
import { PreviewBanner } from '@/preview/PreviewBanner'
import { PageLoader } from '../States'
import { Button } from '../ui/button'
import { Logo } from './Logo'
import { MobileTabBar, type TabItem } from './MobileTabBar'
import { ThemeToggle } from './ThemeToggle'

const NAV = [
  { to: '/', label: 'Inicio', icon: House, end: true },
  { to: '/rutinas', label: 'Rutinas', icon: LibraryBig },
  // En el celular se llega desde Inicio y Rutinas (la barra de abajo mantiene 5 accesos).
  { to: '/videos', label: 'Videos', icon: MonitorPlay, mobile: false },
  { to: '/progreso', label: 'Progreso', icon: ChartColumn },
  { to: '/recordatorios', label: 'Recordatorios', icon: Bell },
  { to: '/perfil', label: 'Perfil', icon: UserRound },
]

// Sin sesión (con Supabase conectado) solo se ve Inicio y el acceso para entrar.
const GUEST_NAV: TabItem[] = [NAV[0], { to: '/entrar', label: 'Entrar', icon: LogIn }]

export function AppShell() {
  const { pathname } = useLocation()
  const { user, isConfigured } = useAuth()
  const locked = isConfigured && !user
  const nav = locked ? GUEST_NAV.slice(0, 1) : NAV.filter((n) => n.to !== '/perfil')
  const { isAdmin, isDemo } = useIsAdmin()
  useLocalReminders()
  // La rutina guiada ocupa toda la pantalla para concentrarse en el ejercicio.
  const immersive = /^\/rutinas\/[^/]+\/guiada/.test(pathname)

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#contenido"
        className="bg-primary text-primary-foreground sr-only z-50 rounded-lg px-4 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Saltar al contenido
      </a>
      {import.meta.env.MODE === 'preview-single' && !immersive && <PreviewBanner />}
      {!immersive && (
        <header className="bg-background/85 sticky top-0 z-40 border-b backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
            <Link to="/" aria-label="Vivir Mejor, inicio" className="rounded-xl">
              <Logo />
            </Link>
            <nav aria-label="Principal" className="ml-6 hidden items-center gap-1 md:flex">
              {nav.map(({ to, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    cn(
                      'text-muted-foreground hover:bg-secondary hover:text-foreground rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
                      isActive && 'bg-secondary text-foreground',
                    )
                  }
                >
                  {label}
                </NavLink>
              ))}
              {isAdmin && !isDemo && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    cn(
                      'text-muted-foreground hover:bg-secondary hover:text-foreground flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold',
                      isActive && 'bg-secondary text-foreground',
                    )
                  }
                >
                  <LayoutDashboard className="size-4" /> Panel
                </NavLink>
              )}
            </nav>
            <div className="ml-auto flex items-center gap-1">
              <ThemeToggle />
              {locked ? (
                <Button asChild size="sm" className="hidden md:inline-flex">
                  <Link to="/entrar">
                    <LogIn /> Entrar
                  </Link>
                </Button>
              ) : (
                <NavLink
                  to="/perfil"
                  className={({ isActive }) =>
                    cn(
                      'hover:bg-secondary hidden items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold md:flex',
                      isActive && 'bg-secondary',
                    )
                  }
                >
                  <UserRound className="size-4" />
                  {user ? 'Mi cuenta' : 'Entrar'}
                </NavLink>
              )}
            </div>
          </div>
        </header>
      )}

      <main id="contenido" className={cn('flex-1', !immersive && 'pb-28 md:pb-0')}>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>

      {!immersive && (
        <>
          <footer className="text-muted-foreground hidden border-t py-8 text-sm md:block">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6">
              <p>© {new Date().getFullYear()} Vivir Mejor · Emprendimiento UTPL</p>
              <nav className="flex gap-5" aria-label="Pie de página">
                <Link to="/privacidad" className="hover:text-foreground">
                  Privacidad
                </Link>
                <Link to="/encuesta" className="hover:text-foreground">
                  Encuesta del piloto
                </Link>
                <Link to="/admin" className="hover:text-foreground">
                  Equipo
                </Link>
              </nav>
            </div>
          </footer>
          <MobileTabBar items={locked ? GUEST_NAV : NAV.filter((n) => n.mobile !== false)} />
        </>
      )}
      <ScrollRestoration />
    </div>
  )
}

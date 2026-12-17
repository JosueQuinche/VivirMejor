import { Eye, RotateCcw } from 'lucide-react'
import { Link } from 'react-router'
import { AVANCE } from './phase'

/** Franja de la vista previa (solo en npm run build:preview). */
export function PreviewBanner() {
  const reset = () => {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith('vm:'))
        .forEach((k) => localStorage.removeItem(k))
    } catch {
      /* almacenamiento bloqueado */
    }
    window.location.reload()
  }
  return (
    <div className="bg-foreground text-background">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-1.5 text-center text-xs font-medium sm:text-sm">
        <span className="flex items-center gap-1.5">
          <Eye aria-hidden className="size-4" />
          {AVANCE === 100 ? 'Vista previa' : `Primer avance · ${AVANCE} % del proyecto`}. Datos de
          ejemplo guardados solo en este navegador.
        </span>
        {AVANCE < 100 && (
          <Link to="/avance" className="underline underline-offset-2">
            Ver avance
          </Link>
        )}
        <button
          type="button"
          onClick={reset}
          className="flex items-center gap-1 underline underline-offset-2"
        >
          <RotateCcw aria-hidden className="size-3.5" /> Reiniciar
        </button>
      </div>
    </div>
  )
}

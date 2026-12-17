import { Download, Share, SquarePlus } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { usePwaInstall } from '@/hooks/usePwaInstall'

export function InstallButton({
  variant = 'outline',
  className,
}: {
  variant?: 'outline' | 'secondary' | 'default'
  className?: string
}) {
  const { installed, canPrompt, needsIosSteps, install } = usePwaInstall()
  const [open, setOpen] = useState(false)

  if (installed) return null

  const onClick = async () => {
    if (canPrompt) {
      const ok = await install()
      if (ok) toast.success('¡Listo! Vivir Mejor ya está en tu pantalla de inicio.')
    } else {
      setOpen(true)
    }
  }

  return (
    <>
      <Button variant={variant} className={className} onClick={onClick}>
        <Download /> Instalar en mi celular
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Instala Vivir Mejor</DialogTitle>
            <DialogDescription>
              Tenla en tu pantalla de inicio como una app, sin descargar nada de la tienda.
            </DialogDescription>
          </DialogHeader>
          {needsIosSteps ? (
            <ol className="space-y-3 text-sm">
              <li className="flex items-center gap-3">
                <Share className="text-primary size-5" /> 1. Toca el botón <b>Compartir</b> de
                Safari.
              </li>
              <li className="flex items-center gap-3">
                <SquarePlus className="text-primary size-5" /> 2. Elige <b>Agregar a inicio</b>.
              </li>
              <li className="flex items-center gap-3">
                <Download className="text-primary size-5" /> 3. Confirma con <b>Agregar</b>.
              </li>
            </ol>
          ) : (
            <ol className="list-inside list-decimal space-y-2 text-sm">
              <li>Abre el menú del navegador (⋮ en Chrome o Edge).</li>
              <li>
                Elige <b>Instalar app</b> o <b>Agregar a la pantalla principal</b>.
              </li>
              <li>Confirma y busca el ícono de Vivir Mejor en tu inicio.</li>
            </ol>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

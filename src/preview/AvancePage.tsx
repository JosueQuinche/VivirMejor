import { CircleCheck, Clock3 } from 'lucide-react'
import { Link } from 'react-router'
import { Container, PageHeader } from '@/components/States'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { AVANCE, MODULOS, type Modulo } from './phase'

/** Resumen del avance: qué módulos ya se pueden probar y cuáles llegan después. */
export function AvanceResumen({ resaltar }: { resaltar?: Modulo }) {
  const listos = MODULOS.filter((m) => AVANCE === 100 || m.avance === 1).length
  return (
    <Card>
      <CardContent className="space-y-5 pt-6">
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-lg font-bold">Avance del proyecto</h2>
            <span className="text-primary text-2xl font-extrabold">{AVANCE} %</span>
          </div>
          <Progress value={AVANCE} aria-label={`Avance del proyecto: ${AVANCE} %`} />
          <p className="text-muted-foreground text-sm">
            {listos} de {MODULOS.length} módulos listos para probar.
          </p>
        </div>
        <ul className="divide-y">
          {MODULOS.map((m) => {
            const listo = AVANCE === 100 || m.avance === 1
            const Icon = listo ? CircleCheck : Clock3
            return (
              <li
                key={m.nombre}
                className={cn(
                  'flex items-start gap-3 py-3',
                  resaltar === m && 'bg-secondary -mx-3 rounded-xl px-3',
                )}
              >
                <Icon
                  aria-hidden
                  className={cn(
                    'mt-0.5 size-5 shrink-0',
                    listo ? 'text-success' : 'text-muted-foreground',
                  )}
                />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{m.nombre}</p>
                  <p className="text-muted-foreground text-sm">{m.descripcion}</p>
                </div>
                <Badge variant={listo ? 'success' : 'outline'} className="shrink-0">
                  {listo ? 'Listo' : '2.º avance'}
                </Badge>
              </li>
            )
          })}
        </ul>
      </CardContent>
    </Card>
  )
}

/** Página de la ruta /avance en la vista previa. */
export function AvancePage() {
  return (
    <Container className="max-w-2xl space-y-6">
      <PageHeader
        title="Primer avance"
        description="Esta entrega cubre la mitad del proyecto: el recorrido principal de la persona usuaria, de la portada a la pausa guiada."
      />
      <AvanceResumen />
      <Button asChild size="lg" className="w-full sm:w-auto">
        <Link to="/diagnostico">Probar el diagnóstico</Link>
      </Button>
    </Container>
  )
}

/** Lo que se ve al abrir un módulo que llega en el segundo avance. */
export function ProximamentePage({ modulo }: { modulo: Modulo }) {
  return (
    <Container className="max-w-2xl space-y-6">
      <div className="space-y-3">
        <Badge variant="accent">
          <Clock3 aria-hidden className="size-3.5" /> Segundo avance
        </Badge>
        <PageHeader title={modulo.nombre} description={modulo.descripcion} />
      </div>
      <Card>
        <CardContent className="pt-6">
          <h2 className="mb-3 font-bold">Qué incluirá</h2>
          <ul className="space-y-2">
            {modulo.incluye.map((item) => (
              <li key={item} className="flex gap-2">
                <span aria-hidden className="bg-primary mt-2 size-1.5 shrink-0 rounded-full" />
                {item}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
      <AvanceResumen resaltar={modulo} />
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg">
          <Link to="/rutinas">Ver las rutinas</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link to="/">Ir al inicio</Link>
        </Button>
      </div>
    </Container>
  )
}

import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { ErrorState } from '@/components/States'
import { Button } from '@/components/ui/button'

export function RouteError() {
  const error = useRouteError()
  const chunkFailed =
    error instanceof Error && /dynamically imported module|Failed to fetch/i.test(error.message)
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6">
      <ErrorState
        title={
          isRouteErrorResponse(error) && error.status === 404
            ? 'Página no encontrada'
            : 'Algo salió mal'
        }
        message={
          chunkFailed
            ? 'Hay una versión nueva de la app o no tienes conexión. Recarga la página para continuar.'
            : 'Ocurrió un error inesperado. Puedes recargar o volver al inicio.'
        }
        onRetry={() => window.location.reload()}
      />
      <Button asChild variant="link">
        <Link to="/">Volver al inicio</Link>
      </Button>
    </div>
  )
}

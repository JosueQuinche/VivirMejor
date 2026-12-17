import { MonitorPlay } from 'lucide-react'
import { Link } from 'react-router'
import { Container, EmptyState, ErrorState, PageHeader, PageLoader } from '@/components/States'
import { Button } from '@/components/ui/button'
import { VideoCard } from '@/components/video/VideoCard'
import { VIDEOS_INTRO } from '@/data/videos'
import { useVideos } from '@/hooks/useData'

export default function VideosPage() {
  const videos = useVideos()
  const all = videos.data ?? []
  const shorts = all.filter((v) => v.isShort)
  const largos = all.filter((v) => !v.isShort)

  return (
    <Container className="space-y-10">
      <div className="space-y-4">
        <span className="bg-secondary text-secondary-foreground inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold">
          <MonitorPlay className="size-4" /> Sigue el video
        </span>
        <PageHeader title="Pausas activas en video" description={VIDEOS_INTRO} />
      </div>

      {videos.isLoading ? (
        <PageLoader label="Cargando videos…" />
      ) : videos.error ? (
        <ErrorState error={videos.error} onRetry={() => videos.refetch()} />
      ) : all.length === 0 ? (
        <EmptyState icon={MonitorPlay} title="Todavía no hay videos">
          <p>El equipo los agregará pronto. Mientras tanto, prueba una rutina guiada.</p>
        </EmptyState>
      ) : (
        <>
          {shorts.length > 0 && (
            <section aria-labelledby="videos-cortos" className="space-y-4">
              <h2 id="videos-cortos" className="text-xl font-bold">
                Videos cortos
              </h2>
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {shorts.map((v) => (
                  <li key={v.id}>
                    <VideoCard video={v} className="h-full" />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {largos.length > 0 && (
            <section aria-labelledby="videos-guiados" className="space-y-4">
              <h2 id="videos-guiados" className="text-xl font-bold">
                Rutinas en video
              </h2>
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {largos.map((v) => (
                  <li key={v.id}>
                    <VideoCard video={v} className="h-full" />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      <div className="bg-secondary/60 flex flex-col items-start gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-semibold">
          ¿Prefieres una rutina con temporizador? Elige una en la biblioteca.
        </p>
        <Button asChild>
          <Link to="/rutinas">Ver rutinas</Link>
        </Button>
      </div>
    </Container>
  )
}

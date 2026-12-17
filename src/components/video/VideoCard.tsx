import { ExternalLink, Play } from 'lucide-react'
import { useState } from 'react'
import type { Video } from '@/types'
import { youtubeEmbed, youtubeThumb, youtubeWatch } from '@/lib/youtube'
import { cn } from '@/lib/utils'

/**
 * Video de YouTube que carga solo la miniatura; el reproductor se crea al tocar Play.
 * Así la página abre rápido y YouTube no recibe nada hasta que la persona decide verlo.
 */
export function VideoCard({ video, className }: { video: Video; className?: string }) {
  const [playing, setPlaying] = useState(false)
  // Si la red bloquea las miniaturas de YouTube, se ve un fondo suave en lugar de una imagen rota.
  const [thumbFailed, setThumbFailed] = useState(false)
  const label = `Reproducir: ${video.title}`

  return (
    <figure
      className={cn(
        'bg-card flex flex-col overflow-hidden rounded-2xl border shadow-sm',
        className,
      )}
    >
      <div
        className={cn(
          'relative w-full overflow-hidden bg-[#e8f3ef]',
          video.isShort ? 'aspect-[9/16]' : 'aspect-video',
        )}
      >
        {playing ? (
          <iframe
            src={youtubeEmbed(video.youtubeId)}
            title={video.title}
            className="absolute inset-0 size-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={label}
            className="group focus-visible:ring-ring/60 absolute inset-0 outline-none focus-visible:ring-4 focus-visible:ring-inset"
          >
            {thumbFailed ? (
              <span className="block size-full bg-gradient-to-br from-[#e3f4ee] to-[#c9e8dc]" />
            ) : (
              <img
                src={youtubeThumb(video.youtubeId)}
                alt=""
                loading="lazy"
                decoding="async"
                onError={() => setThumbFailed(true)}
                className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
              />
            )}
            <span className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
            <span className="text-primary absolute top-1/2 left-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 shadow-lg transition-transform group-hover:scale-110 motion-reduce:transition-none">
              <Play className="ml-0.5 size-6 fill-current" />
            </span>
            <span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-[#0d3b36]">
              {video.isShort ? 'Video corto' : 'Video'}
            </span>
          </button>
        )}
      </div>
      <figcaption className="flex items-start justify-between gap-3 p-3.5">
        <span className="min-w-0 space-y-1">
          <span className="line-clamp-3 text-sm leading-snug font-semibold" title={video.title}>
            {video.title}
          </span>
          <span className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            {video.channel}
            {video.language === 'en' && (
              <span className="bg-secondary text-secondary-foreground rounded-full px-2 py-0.5 font-semibold">
                En inglés
              </span>
            )}
          </span>
        </span>
        <a
          href={youtubeWatch(video.youtubeId, video.isShort)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted-foreground hover:text-foreground -m-1.5 shrink-0 rounded-lg p-1.5"
          aria-label={`Abrir «${video.title}» en YouTube`}
          title="Abrir en YouTube"
        >
          <ExternalLink className="size-4" />
        </a>
      </figcaption>
    </figure>
  )
}

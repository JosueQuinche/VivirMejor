import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { Video } from '@/types'
import { VideoCard } from './VideoCard'

/**
 * Fila de videos que se desliza de lado. En el celular se desliza con el dedo; en la computadora
 * tiene flechas. No muestra barra de desplazamiento.
 */
export function VideoRow({ videos }: { videos: Video[] }) {
  const ref = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ start: true, end: true })

  const update = useCallback(() => {
    const el = ref.current
    if (!el) return
    setEdges({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    })
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [update, videos.length])

  const move = (direction: 1 | -1) =>
    ref.current?.scrollBy({ left: direction * ref.current.clientWidth * 0.8, behavior: 'smooth' })

  return (
    <div className="space-y-3">
      {!(edges.start && edges.end) && (
        <div className="hidden justify-end gap-2 md:flex">
          <Button
            variant="outline"
            size="icon"
            aria-label="Videos anteriores"
            disabled={edges.start}
            onClick={() => move(-1)}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Más videos"
            disabled={edges.end}
            onClick={() => move(1)}
          >
            <ChevronRight />
          </Button>
        </div>
      )}
      <ul
        ref={ref}
        onScroll={update}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 items-start gap-4 overflow-x-auto scroll-smooth px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6"
      >
        {videos.map((v) => (
          <li
            key={v.id}
            className={
              v.isShort ? 'w-40 shrink-0 snap-start lg:w-44' : 'w-72 shrink-0 snap-start lg:w-80'
            }
          >
            <VideoCard video={v} />
          </li>
        ))}
      </ul>
    </div>
  )
}

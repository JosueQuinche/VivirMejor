import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { ErrorState, PageLoader } from '@/components/States'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useCatalogMutation, useVideos } from '@/hooks/useData'
import { cn } from '@/lib/utils'
import { youtubeThumb } from '@/lib/youtube'
import { catalogApi } from '@/services'
import type { Video } from '@/types'
import { VideoFormDialog } from './VideoFormDialog'

export function VideosTab() {
  const videos = useVideos({ includeHidden: true })
  const [editing, setEditing] = useState<Video | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Video | null>(null)
  const visibility = useCatalogMutation(({ id, visible }: { id: string; visible: boolean }) =>
    catalogApi.setVideoVisibility(id, visible),
  )
  const reorder = useCatalogMutation((ids: string[]) => catalogApi.reorderVideos(ids))
  const remove = useCatalogMutation((id: string) => catalogApi.deleteVideo(id))

  if (videos.isLoading) return <PageLoader />
  if (videos.error) return <ErrorState error={videos.error} onRetry={() => videos.refetch()} />
  const list = videos.data ?? []

  const move = (index: number, delta: number) => {
    const ids = list.map((v) => v.id)
    const [id] = ids.splice(index, 1)
    ids.splice(index + delta, 0, id)
    reorder.mutate(ids, { onError: () => toast.error('No pudimos cambiar el orden.') })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground">
          {list.length} videos · {list.filter((v) => !v.isVisible).length} ocultos. Este orden es el
          de la app; en Inicio se ven los primeros 6.
        </p>
        <Button onClick={() => setEditing('new')}>
          <Plus /> Nuevo video
        </Button>
      </div>
      <Card>
        {list.length === 0 ? (
          <p className="text-muted-foreground p-6 text-center">
            Todavía no hay videos. Agrega el primero con «Nuevo video».
          </p>
        ) : (
          <ul className="divide-y">
            {list.map((v, i) => (
              <li
                key={v.id}
                className={cn(
                  'flex flex-wrap items-center gap-3 p-3 sm:p-4',
                  !v.isVisible && 'opacity-60',
                )}
              >
                <div className="flex flex-col">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Subir ${v.title}`}
                    disabled={i === 0 || reorder.isPending}
                    onClick={() => move(i, -1)}
                  >
                    <ArrowUp />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Bajar ${v.title}`}
                    disabled={i === list.length - 1 || reorder.isPending}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDown />
                  </Button>
                </div>
                <img
                  src={youtubeThumb(v.youtubeId)}
                  alt=""
                  loading="lazy"
                  className="bg-secondary aspect-video w-24 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-bold">{v.title}</p>
                  <p className="text-muted-foreground flex flex-wrap items-center gap-1.5 text-sm">
                    {v.channel || 'Sin canal'}
                    <Badge variant="outline">{v.isShort ? 'Corto' : 'Video'}</Badge>
                    {v.language === 'en' && <Badge variant="outline">En inglés</Badge>}
                    {!v.isVisible && <Badge variant="outline">Oculto</Badge>}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={v.isVisible ? `Ocultar ${v.title}` : `Mostrar ${v.title}`}
                    title={v.isVisible ? 'Ocultar' : 'Mostrar'}
                    onClick={() =>
                      visibility.mutate(
                        { id: v.id, visible: !v.isVisible },
                        {
                          onSuccess: () =>
                            toast.success(v.isVisible ? 'Video oculto.' : 'Video visible.'),
                          onError: () => toast.error('No pudimos cambiar la visibilidad.'),
                        },
                      )
                    }
                  >
                    {v.isVisible ? <Eye /> : <EyeOff />}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label={`Editar ${v.title}`}
                    title="Editar"
                    onClick={() => setEditing(v)}
                  >
                    <Pencil />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Borrar ${v.title}`}
                    title="Borrar"
                    className="text-destructive hover:text-destructive"
                    onClick={() => setDeleting(v)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {editing && (
        <VideoFormDialog
          video={editing === 'new' ? null : editing}
          takenIds={list.map((v) => v.youtubeId)}
          onClose={() => setEditing(null)}
        />
      )}

      {deleting && (
        <Dialog open onOpenChange={(o) => !o && setDeleting(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>¿Borrar este video?</DialogTitle>
              <DialogDescription>
                «{deleting.title}» dejará de verse en la app. Si solo quieres quitarlo por un
                tiempo, mejor ocúltalo.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleting(null)}>
                Cancelar
              </Button>
              <Button
                variant="destructive"
                disabled={remove.isPending}
                onClick={() =>
                  remove.mutate(deleting.id, {
                    onSuccess: () => {
                      toast.success('Video borrado.')
                      setDeleting(null)
                    },
                    onError: () => toast.error('No pudimos borrar el video.'),
                  })
                }
              >
                <Trash2 /> Borrar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

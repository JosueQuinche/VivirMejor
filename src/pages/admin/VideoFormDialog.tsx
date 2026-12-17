import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle, Save } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input, NativeSelect } from '@/components/ui/input'
import { FieldError, Label } from '@/components/ui/label'
import { useCatalogMutation } from '@/hooks/useData'
import { uid } from '@/lib/utils'
import { youtubeId, youtubeThumb, youtubeWatch } from '@/lib/youtube'
import { catalogApi } from '@/services'
import type { Video } from '@/types'

const schema = z.object({
  url: z
    .string()
    .trim()
    .refine((v) => youtubeId(v) !== null, 'Pega un enlace de YouTube (video o short).'),
  title: z.string().trim().min(3, 'Escribe un título.').max(120, 'Máximo 120 caracteres.'),
  channel: z.string().trim().max(80, 'Máximo 80 caracteres.'),
  language: z.enum(['es', 'en']),
  format: z.enum(['short', 'video']),
})
type FormValues = z.infer<typeof schema>

/** Crear o editar un video. `takenIds` son los ids de YouTube que ya están en la lista. */
export function VideoFormDialog({
  video,
  takenIds,
  onClose,
}: {
  video: Video | null
  takenIds: string[]
  onClose: () => void
}) {
  const save = useCatalogMutation((v: Video) => catalogApi.saveVideo(v))
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      url: video ? youtubeWatch(video.youtubeId, video.isShort) : '',
      title: video?.title ?? '',
      channel: video?.channel ?? '',
      language: video?.language ?? 'es',
      format: video?.isShort ? 'short' : 'video',
    },
  })
  const errors = form.formState.errors
  const url = useWatch({ control: form.control, name: 'url' })
  const previewId = youtubeId(url ?? '')

  const urlField = form.register('url', {
    // Si pegan un enlace de "shorts", el formato se marca solo.
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.value.includes('/shorts/')) form.setValue('format', 'short')
    },
  })

  const onSubmit = form.handleSubmit(async (v) => {
    const id = youtubeId(v.url)!
    if (id !== video?.youtubeId && takenIds.includes(id)) {
      form.setError('url', { message: 'Este video ya está en la lista.' })
      return
    }
    const payload: Video = {
      id: video?.id ?? uid(),
      youtubeId: id,
      title: v.title,
      channel: v.channel,
      language: v.language,
      isShort: v.format === 'short',
      isVisible: video?.isVisible ?? true,
      position: video?.position ?? 0,
    }
    try {
      await save.mutateAsync(payload)
      toast.success(video ? 'Video actualizado.' : 'Video agregado.')
      onClose()
    } catch {
      toast.error('No pudimos guardar el video.')
    }
  })

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{video ? 'Editar video' : 'Nuevo video'}</DialogTitle>
          <DialogDescription>
            Pega el enlace de YouTube y escribe el título como quieres que se vea en la app.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
            <div className="space-y-2">
              <Label htmlFor="v-url">Enlace de YouTube</Label>
              <Input
                id="v-url"
                type="url"
                inputMode="url"
                placeholder="https://youtu.be/… o https://youtube.com/shorts/…"
                aria-invalid={Boolean(errors.url)}
                {...urlField}
              />
              <FieldError>{errors.url?.message}</FieldError>
            </div>
            <div
              className="bg-secondary hidden aspect-video overflow-hidden rounded-lg sm:block"
              aria-hidden
            >
              {previewId && (
                <img src={youtubeThumb(previewId)} alt="" className="size-full object-cover" />
              )}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="v-title">Título</Label>
            <Input id="v-title" aria-invalid={Boolean(errors.title)} {...form.register('title')} />
            <FieldError>{errors.title?.message}</FieldError>
          </div>
          <div className="space-y-2">
            <Label htmlFor="v-channel">Canal (crédito al autor)</Label>
            <Input
              id="v-channel"
              aria-invalid={Boolean(errors.channel)}
              {...form.register('channel')}
            />
            <FieldError>{errors.channel?.message}</FieldError>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="v-format">Formato</Label>
              <NativeSelect id="v-format" {...form.register('format')}>
                <option value="video">Video (horizontal)</option>
                <option value="short">Video corto (vertical)</option>
              </NativeSelect>
            </div>
            <div className="space-y-2">
              <Label htmlFor="v-lang">Idioma del video</Label>
              <NativeSelect id="v-lang" {...form.register('language')}>
                <option value="es">Español</option>
                <option value="en">Inglés</option>
              </NativeSelect>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? <LoaderCircle className="animate-spin" /> : <Save />} Guardar video
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

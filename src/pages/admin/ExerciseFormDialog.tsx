import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle, Save } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { ExerciseIllustration } from '@/components/exercise/ExerciseIllustration'
import { POSES } from '@/components/exercise/poses'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input, NativeSelect, Textarea } from '@/components/ui/input'
import { FieldError, Label } from '@/components/ui/label'
import { useCatalogMutation } from '@/hooks/useData'
import { uid } from '@/lib/utils'
import { catalogApi } from '@/services'
import type { Exercise } from '@/types'

const CUSTOM = '__custom__'

const schema = z
  .object({
    name: z.string().trim().min(3, 'Escribe un nombre.').max(80),
    illustration: z.string().min(1),
    imageUrl: z.string().trim().optional(),
    steps: z.string().trim().min(5, 'Escribe al menos un paso.'),
    mode: z.enum(['reps', 'seconds']),
    amount: z
      .number({ message: 'Indica un número.' })
      .int()
      .min(1, 'Mínimo 1.')
      .max(300, 'Máximo 300.'),
    caution: z.string().trim().min(5, 'Escribe una precaución.').max(200),
  })
  .superRefine((v, ctx) => {
    const lines = v.steps.split('\n').filter((s) => s.trim())
    if (lines.length > 6)
      ctx.addIssue({ code: 'custom', path: ['steps'], message: 'Máximo 6 pasos.' })
    if (v.illustration === CUSTOM && !/^https:\/\/\S+$/.test(v.imageUrl ?? ''))
      ctx.addIssue({
        code: 'custom',
        path: ['imageUrl'],
        message: 'Pega un enlace https:// a la imagen.',
      })
  })
type FormValues = z.infer<typeof schema>

export function ExerciseFormDialog({
  exercise,
  onClose,
}: {
  exercise: Exercise | null
  onClose: () => void
}) {
  const save = useCatalogMutation((e: Exercise) => catalogApi.saveExercise(e))
  const isCustom = exercise ? !(exercise.illustration in POSES) : false
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: exercise?.name ?? '',
      illustration: exercise ? (isCustom ? CUSTOM : exercise.illustration) : 'reach_up',
      imageUrl: isCustom ? exercise?.illustration : '',
      steps: exercise?.steps.join('\n') ?? '',
      mode: exercise?.seconds && !exercise.reps ? 'seconds' : 'reps',
      amount: exercise?.reps ?? exercise?.seconds ?? 10,
      caution: exercise?.caution ?? '',
    },
  })
  const errors = form.formState.errors
  const illustration = form.watch('illustration')
  const imageUrl = form.watch('imageUrl')

  const onSubmit = form.handleSubmit(async (v) => {
    const payload: Exercise = {
      id: exercise?.id ?? uid(),
      name: v.name,
      illustration: v.illustration === CUSTOM ? v.imageUrl!.trim() : v.illustration,
      steps: v.steps
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      reps: v.mode === 'reps' ? v.amount : null,
      seconds: v.mode === 'seconds' ? v.amount : null,
      caution: v.caution,
    }
    try {
      await save.mutateAsync(payload)
      toast.success(exercise ? 'Ejercicio actualizado.' : 'Ejercicio creado.')
      onClose()
    } catch {
      toast.error('No pudimos guardar el ejercicio.')
    }
  })

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{exercise ? 'Editar ejercicio' : 'Nuevo ejercicio'}</DialogTitle>
          <DialogDescription>
            Si cambias un ejercicio, se actualiza en todas las rutinas que lo usan.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-[1fr_9rem]" noValidate>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="e-name">Nombre</Label>
              <Input id="e-name" aria-invalid={Boolean(errors.name)} {...form.register('name')} />
              <FieldError>{errors.name?.message}</FieldError>
            </div>
            <div className="space-y-2">
              <Label htmlFor="e-ill">Ilustración</Label>
              <NativeSelect id="e-ill" {...form.register('illustration')}>
                {Object.entries(POSES).map(([key, p]) => (
                  <option key={key} value={key}>
                    {p.label}
                  </option>
                ))}
                <option value={CUSTOM}>Imagen propia (enlace)</option>
              </NativeSelect>
            </div>
            {illustration === CUSTOM && (
              <div className="space-y-2">
                <Label htmlFor="e-url">Enlace de la imagen</Label>
                <Input
                  id="e-url"
                  type="url"
                  placeholder="https://…"
                  aria-invalid={Boolean(errors.imageUrl)}
                  {...form.register('imageUrl')}
                />
                <FieldError>{errors.imageUrl?.message}</FieldError>
              </div>
            )}
          </div>
          <div className="hidden sm:block">
            <ExerciseIllustration
              illustration={illustration === CUSTOM ? imageUrl || 'reach_up' : illustration}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="e-steps">Pasos (uno por línea)</Label>
            <Textarea
              id="e-steps"
              rows={4}
              aria-invalid={Boolean(errors.steps)}
              {...form.register('steps')}
            />
            <FieldError>{errors.steps?.message}</FieldError>
          </div>
          <div className="grid gap-4 sm:col-span-2 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="e-mode">Se mide en</Label>
              <NativeSelect id="e-mode" {...form.register('mode')}>
                <option value="reps">Repeticiones</option>
                <option value="seconds">Segundos</option>
              </NativeSelect>
            </div>
            <div className="space-y-2">
              <Label htmlFor="e-amount">Cantidad</Label>
              <Input
                id="e-amount"
                type="number"
                inputMode="numeric"
                aria-invalid={Boolean(errors.amount)}
                {...form.register('amount', { valueAsNumber: true })}
              />
              <FieldError>{errors.amount?.message}</FieldError>
            </div>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="e-caution">Precaución</Label>
            <Input
              id="e-caution"
              aria-invalid={Boolean(errors.caution)}
              {...form.register('caution')}
            />
            <FieldError>{errors.caution?.message}</FieldError>
          </div>
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? <LoaderCircle className="animate-spin" /> : <Save />} Guardar
              ejercicio
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

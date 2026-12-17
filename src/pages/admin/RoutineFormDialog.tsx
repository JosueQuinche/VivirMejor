import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowDown, ArrowUp, LoaderCircle, Plus, Save, Trash2 } from 'lucide-react'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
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
import { Switch } from '@/components/ui/switch'
import { DISCOMFORT_LABEL, LEVEL_LABEL, PLACE_LABEL } from '@/data/labels'
import { useCatalogMutation } from '@/hooks/useData'
import { formatSeconds, uid } from '@/lib/utils'
import { catalogApi } from '@/services'
import type { Discomfort, Exercise, Level, Place, Routine } from '@/types'

const schema = z
  .object({
    name: z.string().trim().min(3, 'Escribe un nombre (mínimo 3 letras).').max(80),
    description: z.string().trim().min(10, 'Describe la rutina en una o dos frases.').max(400),
    durationMinutes: z.union([z.literal(10), z.literal(15)]),
    places: z.array(z.enum(['casa', 'oficina', 'estudio'])).min(1, 'Elige al menos un lugar.'),
    discomfort: z.enum(['espalda_cuello', 'cansancio', 'estres', 'movilidad']),
    bodyZone: z.string().trim().min(3, 'Indica la zona del cuerpo.').max(80),
    level: z.enum(['basico', 'intermedio']),
    isVisible: z.boolean(),
    exercises: z
      .array(
        z.object({
          exerciseId: z.string().min(1, 'Elige un ejercicio.'),
          durationSeconds: z
            .number({ message: 'Indica los segundos.' })
            .int()
            .min(20, 'Mínimo 20 s.')
            .max(600, 'Máximo 600 s.'),
        }),
      )
      .min(3, 'Una rutina tiene de 3 a 5 ejercicios.')
      .max(5, 'Una rutina tiene de 3 a 5 ejercicios.'),
  })
  .superRefine((v, ctx) => {
    const total = v.exercises.reduce((s, x) => s + (x.durationSeconds || 0), 0)
    if (v.exercises.length >= 3 && total !== v.durationMinutes * 60) {
      ctx.addIssue({
        code: 'custom',
        path: ['exercises'],
        message: `Los bloques suman ${formatSeconds(total)} y la rutina dura ${v.durationMinutes}:00. Usa «Repartir el tiempo».`,
      })
    }
  })
type FormValues = z.infer<typeof schema>

export function RoutineFormDialog({
  routine,
  exercises,
  onClose,
}: {
  routine: Routine | null
  exercises: Exercise[]
  onClose: () => void
}) {
  const save = useCatalogMutation((r: Routine) => catalogApi.saveRoutine(r))
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: routine
      ? {
          name: routine.name,
          description: routine.description,
          durationMinutes: routine.durationMinutes,
          places: routine.places,
          discomfort: routine.discomfort,
          bodyZone: routine.bodyZone,
          level: routine.level,
          isVisible: routine.isVisible,
          exercises: routine.exercises.map((x) => ({
            exerciseId: x.exerciseId,
            durationSeconds: x.durationSeconds,
          })),
        }
      : {
          name: '',
          description: '',
          durationMinutes: 10,
          places: ['oficina'],
          discomfort: 'espalda_cuello',
          bodyZone: '',
          level: 'basico',
          isVisible: true,
          exercises: [
            { exerciseId: '', durationSeconds: 200 },
            { exerciseId: '', durationSeconds: 200 },
            { exerciseId: '', durationSeconds: 200 },
          ],
        },
  })
  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: 'exercises',
  })
  const errors = form.formState.errors

  const distribute = () => {
    const total = form.getValues('durationMinutes') * 60
    const n = fields.length
    const base = Math.floor(total / n)
    fields.forEach((_, i) =>
      form.setValue(`exercises.${i}.durationSeconds`, i === n - 1 ? total - base * (n - 1) : base, {
        shouldValidate: true,
      }),
    )
  }

  const onSubmit = form.handleSubmit(async (v) => {
    const payload: Routine = {
      id: routine?.id ?? uid(),
      position: routine?.position ?? 0,
      name: v.name,
      description: v.description,
      durationMinutes: v.durationMinutes,
      places: v.places as Place[],
      discomfort: v.discomfort as Discomfort,
      bodyZone: v.bodyZone,
      level: v.level as Level,
      isVisible: v.isVisible,
      exercises: v.exercises.map((x, i) => ({ ...x, position: i + 1 })),
    }
    try {
      await save.mutateAsync(payload)
      toast.success(routine ? 'Rutina actualizada.' : 'Rutina creada.')
      onClose()
    } catch {
      toast.error('No pudimos guardar la rutina.')
    }
  })

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{routine ? 'Editar rutina' : 'Nueva rutina'}</DialogTitle>
          <DialogDescription>Los cambios se ven en la app apenas guardas.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="r-name">Nombre</Label>
            <Input id="r-name" aria-invalid={Boolean(errors.name)} {...form.register('name')} />
            <FieldError>{errors.name?.message}</FieldError>
          </div>
          <div className="space-y-2">
            <Label htmlFor="r-desc">Descripción</Label>
            <Textarea
              id="r-desc"
              rows={2}
              aria-invalid={Boolean(errors.description)}
              {...form.register('description')}
            />
            <FieldError>{errors.description?.message}</FieldError>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="r-dur">Duración</Label>
              <NativeSelect
                id="r-dur"
                {...form.register('durationMinutes', { valueAsNumber: true })}
              >
                <option value={10}>10 minutos</option>
                <option value={15}>15 minutos</option>
              </NativeSelect>
            </div>
            <div className="space-y-2">
              <Label htmlFor="r-disc">Molestia que atiende</Label>
              <NativeSelect id="r-disc" {...form.register('discomfort')}>
                {(Object.keys(DISCOMFORT_LABEL) as Discomfort[]).map((d) => (
                  <option key={d} value={d}>
                    {DISCOMFORT_LABEL[d]}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="space-y-2">
              <Label htmlFor="r-level">Nivel</Label>
              <NativeSelect id="r-level" {...form.register('level')}>
                {(Object.keys(LEVEL_LABEL) as Level[]).map((l) => (
                  <option key={l} value={l}>
                    {LEVEL_LABEL[l]}
                  </option>
                ))}
              </NativeSelect>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="r-zone">Zona del cuerpo</Label>
              <Input
                id="r-zone"
                placeholder="Ej.: Cuello y hombros"
                aria-invalid={Boolean(errors.bodyZone)}
                {...form.register('bodyZone')}
              />
              <FieldError>{errors.bodyZone?.message}</FieldError>
            </div>
            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold">Lugar</legend>
              <Controller
                control={form.control}
                name="places"
                render={({ field }) => (
                  <div className="flex flex-wrap gap-4 pt-2">
                    {(Object.keys(PLACE_LABEL) as Place[]).map((p) => (
                      <Label key={p} className="cursor-pointer font-medium">
                        <Checkbox
                          checked={field.value.includes(p)}
                          onCheckedChange={(c) =>
                            field.onChange(
                              c ? [...field.value, p] : field.value.filter((x) => x !== p),
                            )
                          }
                        />
                        {PLACE_LABEL[p]}
                      </Label>
                    ))}
                  </div>
                )}
              />
              <FieldError>{errors.places?.message}</FieldError>
            </fieldset>
          </div>

          <fieldset className="space-y-3 rounded-xl border p-3 sm:p-4">
            <legend className="px-1 text-sm font-semibold">Ejercicios (de 3 a 5, en orden)</legend>
            {fields.map((f, i) => (
              <div key={f.id} className="flex items-start gap-2">
                <span className="text-muted-foreground mt-3 w-5 text-sm font-bold">{i + 1}.</span>
                <div className="min-w-0 flex-1 space-y-1">
                  <NativeSelect
                    aria-label={`Ejercicio ${i + 1}`}
                    {...form.register(`exercises.${i}.exerciseId`)}
                  >
                    <option value="">Elige un ejercicio…</option>
                    {exercises.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name}
                      </option>
                    ))}
                  </NativeSelect>
                  <FieldError>{errors.exercises?.[i]?.exerciseId?.message}</FieldError>
                </div>
                <div className="w-24 space-y-1">
                  <Input
                    type="number"
                    inputMode="numeric"
                    aria-label={`Segundos del ejercicio ${i + 1}`}
                    {...form.register(`exercises.${i}.durationSeconds`, { valueAsNumber: true })}
                  />
                  <FieldError>{errors.exercises?.[i]?.durationSeconds?.message}</FieldError>
                </div>
                <div className="flex">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Subir"
                    disabled={i === 0}
                    onClick={() => move(i, i - 1)}
                  >
                    <ArrowUp />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Bajar"
                    disabled={i === fields.length - 1}
                    onClick={() => move(i, i + 1)}
                  >
                    <ArrowDown />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Quitar"
                    disabled={fields.length <= 3}
                    onClick={() => remove(i)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            ))}
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={fields.length >= 5}
                onClick={() => append({ exerciseId: '', durationSeconds: 120 })}
              >
                <Plus /> Agregar ejercicio
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={distribute}>
                Repartir el tiempo en partes iguales
              </Button>
            </div>
            <p className="text-muted-foreground text-xs">
              Los segundos son el tiempo del bloque de cada ejercicio en el temporizador.
            </p>
            <FieldError>{errors.exercises?.message ?? errors.exercises?.root?.message}</FieldError>
          </fieldset>

          <div className="bg-secondary/60 flex items-center justify-between rounded-xl p-3">
            <Label htmlFor="r-visible">Visible para los usuarios</Label>
            <Controller
              control={form.control}
              name="isVisible"
              render={({ field }) => (
                <Switch id="r-visible" checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? <LoaderCircle className="animate-spin" /> : <Save />} Guardar rutina
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

import { zodResolver } from '@hookform/resolvers/zod'
import { CircleCheck, LoaderCircle, Send } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { Container, PageHeader } from '@/components/States'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Textarea } from '@/components/ui/input'
import { FieldError } from '@/components/ui/label'
import { SURVEY_QUESTIONS } from '@/data/survey'
import { cn } from '@/lib/utils'
import { useAuth } from '@/providers/AuthProvider'
import { getSurveyApi } from '@/services'
import { isBackendConfigured } from '@/lib/env'

function buildSchema() {
  const shape: Record<string, z.ZodType> = {}
  for (const q of SURVEY_QUESTIONS) {
    if (q.type === 'scale')
      shape[q.id] = z.number({ message: 'Elige una opción.' }).int().min(q.min).max(q.max)
    else if (q.type === 'choice')
      shape[q.id] = z
        .string({ message: 'Elige una opción.' })
        .refine((v) => q.options.includes(v), 'Elige una opción.')
    else
      shape[q.id] = q.optional
        ? z.string().trim().max(1000).optional()
        : z.string().trim().min(1, 'Escribe tu respuesta.').max(1000)
  }
  return z.object(shape)
}

const SURVEY_SCHEMA = buildSchema()

export default function SurveyPage() {
  const { user } = useAuth()
  const [sent, setSent] = useState(false)
  const form = useForm<Record<string, string | number | undefined>>({
    resolver: zodResolver(SURVEY_SCHEMA) as never,
  })
  const errors = form.formState.errors

  const onSubmit = form.handleSubmit(async (values) => {
    const answers = Object.fromEntries(
      Object.entries(values).filter(([, v]) => v !== undefined && v !== ''),
    ) as Record<string, string | number>
    try {
      await getSurveyApi(isBackendConfigured ? (user?.id ?? null) : null).submit(answers)
      setSent(true)
      window.scrollTo({ top: 0 })
    } catch {
      toast.error('No pudimos enviar tu respuesta. Revisa tu conexión e inténtalo de nuevo.')
    }
  })

  if (sent)
    return (
      <Container className="max-w-xl">
        <Card>
          <CardContent className="space-y-3 py-10 text-center">
            <CircleCheck className="text-success mx-auto size-14" />
            <h1 className="text-2xl font-extrabold">¡Gracias por tu respuesta!</h1>
            <p className="text-muted-foreground">
              Tu opinión nos ayuda a mejorar Vivir Mejor para todos.
            </p>
            <Button asChild className="mt-2">
              <Link to="/">Volver al inicio</Link>
            </Button>
          </CardContent>
        </Card>
      </Container>
    )

  return (
    <Container className="max-w-2xl space-y-6">
      <PageHeader
        title="Encuesta de satisfacción"
        description="Prueba piloto de Vivir Mejor. Te toma 2 minutos y es anónima si no iniciaste sesión."
      />
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {SURVEY_QUESTIONS.map((q, i) => (
          <Card key={q.id}>
            <CardContent className="space-y-3">
              <p id={`${q.id}-label`} className="font-bold">
                {i + 1}. {q.label}
              </p>
              {q.type === 'text' ? (
                <Textarea
                  aria-labelledby={`${q.id}-label`}
                  placeholder={q.placeholder}
                  {...form.register(q.id)}
                />
              ) : (
                <Controller
                  control={form.control}
                  name={q.id}
                  render={({ field }) => {
                    const options =
                      q.type === 'scale'
                        ? Array.from({ length: q.max - q.min + 1 }, (_, k) => q.min + k)
                        : q.options
                    return (
                      <div>
                        <div
                          role="radiogroup"
                          aria-labelledby={`${q.id}-label`}
                          className={cn(
                            'flex flex-wrap gap-2',
                            q.type === 'scale' && 'grid grid-cols-5',
                          )}
                        >
                          {options.map((opt) => {
                            const checked = field.value === opt
                            return (
                              <button
                                key={String(opt)}
                                type="button"
                                role="radio"
                                aria-checked={checked}
                                onClick={() => field.onChange(opt)}
                                className={cn(
                                  'focus-visible:ring-ring/50 min-h-11 rounded-xl border px-4 text-sm font-semibold transition-colors outline-none focus-visible:ring-[3px]',
                                  checked
                                    ? 'border-primary bg-primary text-primary-foreground'
                                    : 'bg-card hover:bg-secondary',
                                )}
                              >
                                {opt}
                              </button>
                            )
                          })}
                        </div>
                        {q.type === 'scale' && (
                          <div className="text-muted-foreground mt-1.5 flex justify-between text-xs">
                            <span>{q.minLabel}</span>
                            <span>{q.maxLabel}</span>
                          </div>
                        )}
                      </div>
                    )
                  }}
                />
              )}
              <FieldError>{errors[q.id]?.message as string | undefined}</FieldError>
            </CardContent>
          </Card>
        ))}
        <Button type="submit" size="lg" className="w-full" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? <LoaderCircle className="animate-spin" /> : <Send />}{' '}
          Enviar encuesta
        </Button>
      </form>
    </Container>
  )
}

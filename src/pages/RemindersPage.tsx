import { zodResolver } from '@hookform/resolvers/zod'
import { BellRing, Clock, LoaderCircle, MessageCircle, Plus, Save, Send, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { Container, ErrorState, PageHeader, PageLoader } from '@/components/States'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { FieldError, Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { DAY_LABELS, WEEK_ORDER } from '@/data/labels'
import { useDiagnostic, useProfile, useReminder, useSaveReminder } from '@/hooks/useData'
import { env, isBackendConfigured } from '@/lib/env'
import {
  notificationsSupported,
  pushSupported,
  requestNotificationPermission,
  showLocalNotification,
  subscribeToPush,
  unsubscribeFromPush,
} from '@/lib/push'
import { cn } from '@/lib/utils'
import { formatPhone } from '@/lib/phone'
import { buildWhatsAppLink, describeDays, formatTime12 } from '@/lib/whatsapp'
import { useAuth } from '@/providers/AuthProvider'

const PRESETS = ['09:00', '10:30', '12:00', '15:00', '16:00', '18:00']

const schema = z.object({
  times: z
    .array(z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Hora no válida'))
    .min(1, 'Elige al menos un horario.')
    .max(6, 'Puedes elegir hasta 6 horarios.'),
  days: z.array(z.number().int().min(0).max(6)).min(1, 'Elige al menos un día.'),
})
type FormValues = z.infer<typeof schema>

const DEFAULTS: FormValues = { times: ['10:30', '16:00'], days: [1, 2, 3, 4, 5] }

export default function RemindersPage() {
  const reminder = useReminder()
  if (reminder.isLoading) return <PageLoader />
  if (reminder.error)
    return (
      <Container>
        <ErrorState error={reminder.error} onRetry={() => reminder.refetch()} />
      </Container>
    )
  return <RemindersForm />
}

function RemindersForm() {
  const { user } = useAuth()
  const reminder = useReminder()
  const profile = useProfile()
  const diagnostic = useDiagnostic()
  const save = useSaveReminder()
  const settings = reminder.data
  const [customTime, setCustomTime] = useState('')
  const [notifBusy, setNotifBusy] = useState(false)
  const [whatsappBusy, setWhatsappBusy] = useState(false)
  const [permission, setPermission] = useState<NotificationPermission>(() =>
    notificationsSupported() ? Notification.permission : 'denied',
  )

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: settings ? { times: settings.times, days: settings.days } : DEFAULTS,
  })
  const { watch, setValue, formState } = form
  const times = watch('times')
  const days = watch('days')

  useEffect(() => {
    if (settings) form.reset({ times: settings.times, days: settings.days })
  }, [settings, form])

  const canServerPush =
    isBackendConfigured && Boolean(user) && Boolean(env.vapidPublicKey) && pushSupported()
  const notificationsOn = Boolean(settings?.enabled) && permission === 'granted'
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Guayaquil'

  const persist = async (
    values: FormValues,
    extra?: {
      enabled?: boolean
      subscription?: PushSubscriptionJSON | null
      whatsappEnabled?: boolean
    },
  ) => {
    await save.mutateAsync({
      settings: {
        times: [...values.times].sort(),
        days: [...values.days].sort(),
        timezone,
        enabled: extra?.enabled ?? settings?.enabled ?? false,
        pushEnabled: extra?.subscription ? true : (settings?.pushEnabled ?? false),
        whatsappEnabled: extra?.whatsappEnabled ?? settings?.whatsappEnabled ?? false,
      },
      subscription: extra?.subscription,
    })
  }

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await persist(values)
      toast.success('Horarios guardados.')
    } catch {
      toast.error('No pudimos guardar tus horarios. Inténtalo de nuevo.')
    }
  })

  const phone = profile.data?.phone ?? null
  const whatsappOn = Boolean(settings?.whatsappEnabled)
  const canWhatsApp = isBackendConfigured && Boolean(user)
  // Como en la primera versión: el botón siempre se ve. Con VITE_WHATSAPP_NUMBER abre el chat de
  // Vivir Mejor; sin él, WhatsApp deja elegir a quién enviarlo.
  const whatsappUrl = buildWhatsAppLink(
    env.whatsappNumber,
    times,
    days,
    profile.data?.fullName || null,
    phone ? formatPhone(phone) : null,
  )

  const toggleWhatsApp = async (on: boolean) => {
    const valid = await form.trigger()
    if (!valid) return
    setWhatsappBusy(true)
    try {
      await persist(form.getValues(), { whatsappEnabled: on })
      toast.success(
        on
          ? `¡Listo! Te escribiremos por WhatsApp al ${formatPhone(phone)} en tus horarios.`
          : 'Ya no te enviaremos recordatorios por WhatsApp.',
      )
    } catch {
      toast.error('No pudimos guardar tu preferencia de WhatsApp. Inténtalo de nuevo.')
    } finally {
      setWhatsappBusy(false)
    }
  }

  const toggleNotifications = async (on: boolean) => {
    const values = form.getValues()
    const valid = await form.trigger()
    if (!valid) return
    setNotifBusy(true)
    try {
      if (!on) {
        if (canServerPush) await unsubscribeFromPush()
        await persist(values, { enabled: false, subscription: canServerPush ? null : undefined })
        toast('Recordatorios desactivados en este dispositivo.')
        return
      }
      const result = await requestNotificationPermission()
      setPermission(result)
      if (result !== 'granted') {
        toast.error('Debes permitir las notificaciones en tu navegador para recibir avisos.')
        return
      }
      const subscription = canServerPush ? await subscribeToPush(env.vapidPublicKey!) : undefined
      await persist(values, { enabled: true, subscription })
      toast.success(
        canServerPush
          ? '¡Listo! Te avisaremos en tus horarios, aunque la app esté cerrada.'
          : '¡Listo! Te avisaremos en tus horarios mientras la app esté abierta.',
      )
    } catch {
      toast.error('No pudimos activar las notificaciones en este dispositivo.')
    } finally {
      setNotifBusy(false)
    }
  }

  const addTime = (t: string) => {
    if (!t || times.includes(t)) return
    setValue('times', [...times, t].sort(), { shouldValidate: true, shouldDirty: true })
  }
  const removeTime = (t: string) =>
    setValue(
      'times',
      times.filter((x) => x !== t),
      { shouldValidate: true, shouldDirty: true },
    )

  return (
    <Container className="max-w-3xl space-y-6">
      <PageHeader
        title="Recordatorios"
        description="Elige cuándo quieres tu pausa y te avisamos para que no se te pase."
      />

      <form onSubmit={onSubmit} className="space-y-6" noValidate>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="text-primary size-5" /> Horarios
            </CardTitle>
            <CardDescription>
              Los momentos críticos de tu jornada, por ejemplo media mañana y tarde.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Horarios sugeridos">
              {PRESETS.map((t) => {
                const active = times.includes(t)
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={active}
                    onClick={() => (active ? removeTime(t) : addTime(t))}
                    className={cn(
                      'focus-visible:ring-ring/50 h-10 rounded-full border px-4 text-sm font-semibold transition-colors outline-none focus-visible:ring-[3px]',
                      active
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'bg-card hover:bg-secondary',
                    )}
                  >
                    {formatTime12(t)}
                  </button>
                )
              })}
            </div>
            <div className="flex items-end gap-2">
              <div className="flex-1 space-y-2 sm:max-w-48">
                <Label htmlFor="custom-time">Otro horario</Label>
                <Input
                  id="custom-time"
                  type="time"
                  value={customTime}
                  onChange={(e) => setCustomTime(e.target.value)}
                />
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  addTime(customTime)
                  setCustomTime('')
                }}
                disabled={!customTime}
              >
                <Plus /> Agregar
              </Button>
            </div>
            {times.filter((t) => !PRESETS.includes(t)).length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {times
                  .filter((t) => !PRESETS.includes(t))
                  .map((t) => (
                    <li
                      key={t}
                      className="bg-secondary flex items-center gap-1 rounded-full py-1 pr-1 pl-3 text-sm font-semibold"
                    >
                      {formatTime12(t)}
                      <button
                        type="button"
                        onClick={() => removeTime(t)}
                        aria-label={`Quitar ${formatTime12(t)}`}
                        className="hover:bg-card rounded-full p-1"
                      >
                        <X className="size-3.5" />
                      </button>
                    </li>
                  ))}
              </ul>
            )}
            <FieldError>
              {formState.errors.times?.message ?? formState.errors.times?.root?.message}
            </FieldError>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Días de la semana</CardTitle>
            <CardDescription>Recibirás avisos {describeDays(days)}.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Controller
              control={form.control}
              name="days"
              render={({ field }) => (
                <div className="grid grid-cols-7 gap-1.5" role="group" aria-label="Días">
                  {WEEK_ORDER.map((d) => {
                    const active = field.value.includes(d)
                    return (
                      <button
                        key={d}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          field.onChange(
                            active ? field.value.filter((x) => x !== d) : [...field.value, d],
                          )
                        }
                        className={cn(
                          'focus-visible:ring-ring/50 h-12 rounded-xl border text-sm font-bold transition-colors outline-none focus-visible:ring-[3px]',
                          active
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'bg-card hover:bg-secondary',
                        )}
                      >
                        {DAY_LABELS[d]}
                      </button>
                    )
                  })}
                </div>
              )}
            />
            <div className="flex gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setValue('days', [1, 2, 3, 4, 5], { shouldValidate: true })}
              >
                Lunes a viernes
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setValue('days', [0, 1, 2, 3, 4, 5, 6], { shouldValidate: true })}
              >
                Todos los días
              </Button>
            </div>
            <FieldError>{formState.errors.days?.message}</FieldError>
          </CardContent>
        </Card>

        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={save.isPending}>
          {save.isPending ? <LoaderCircle className="animate-spin" /> : <Save />} Guardar horarios
        </Button>
      </form>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BellRing className="text-primary size-5" /> Notificaciones en este dispositivo
          </CardTitle>
          <CardDescription>
            Un aviso en tu celular o computadora con acceso directo a tu rutina.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!notificationsSupported() ? (
            <p className="text-muted-foreground text-sm">
              Este navegador no admite notificaciones. En iPhone, primero instala la app en tu
              pantalla de inicio.
            </p>
          ) : (
            <>
              <div className="bg-secondary/60 flex items-center justify-between gap-4 rounded-xl p-4">
                <Label htmlFor="notif" className="flex-1 cursor-pointer leading-snug">
                  Recibir recordatorios automáticos
                </Label>
                <Switch
                  id="notif"
                  checked={notificationsOn}
                  disabled={notifBusy}
                  onCheckedChange={(v) => void toggleNotifications(v)}
                />
              </div>
              {permission === 'denied' && (
                <p className="text-destructive text-sm">
                  Las notificaciones están bloqueadas. Actívalas en la configuración del sitio de tu
                  navegador.
                </p>
              )}
              {!canServerPush && (
                <p className="text-muted-foreground text-sm">
                  {isBackendConfigured && !user ? (
                    <>
                      Ahora te avisamos mientras la app está abierta.{' '}
                      <Link
                        to="/entrar"
                        className="text-primary font-semibold underline-offset-4 hover:underline"
                      >
                        Inicia sesión
                      </Link>{' '}
                      para recibir avisos aunque esté cerrada.
                    </>
                  ) : (
                    'En esta versión de prueba te avisamos mientras la app está abierta.'
                  )}
                </p>
              )}
              {notificationsOn && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    void showLocalNotification(
                      'Hora de tu pausa activa 🌿',
                      'Así se verán tus recordatorios.',
                      diagnostic.data ? `/rutinas/${diagnostic.data.routineId}` : '/diagnostico',
                    )
                  }
                >
                  <Send /> Enviar aviso de prueba
                </Button>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Card className="border-[#1f9d55]/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="size-5 text-[#1f9d55]" /> Recordatorios por WhatsApp
          </CardTitle>
          <CardDescription>
            Te enviamos un mensaje a tu celular en cada horario que elegiste.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {!phone ? (
            <>
              <p className="text-muted-foreground text-sm">
                Primero agrega tu número de celular en tu perfil.
              </p>
              <Button asChild variant="whatsapp">
                <Link to="/perfil">
                  <MessageCircle /> Agregar mi celular
                </Link>
              </Button>
            </>
          ) : (
            <>
              <div className="bg-secondary/60 flex items-center justify-between gap-4 rounded-xl p-4">
                <Label htmlFor="whatsapp" className="flex-1 cursor-pointer leading-snug">
                  Recibir por WhatsApp al {formatPhone(phone)}
                </Label>
                <Switch
                  id="whatsapp"
                  checked={whatsappOn}
                  disabled={!canWhatsApp || whatsappBusy}
                  onCheckedChange={(v) => void toggleWhatsApp(v)}
                />
              </div>
              <p className="text-muted-foreground text-xs">
                Al activarlo aceptas recibir mensajes de Vivir Mejor en ese número. Puedes
                desactivarlo cuando quieras.{' '}
                <Link
                  to="/perfil"
                  className="text-primary font-semibold underline-offset-4 hover:underline"
                >
                  Cambiar mi número
                </Link>
              </p>
            </>
          )}
          {!canWhatsApp && (
            <p className="text-muted-foreground text-sm">
              En la versión de prueba no se envían mensajes de WhatsApp.
            </p>
          )}
          <div className="border-t pt-4">
            <p className="text-muted-foreground mb-3 text-sm">
              Te sumamos a la lista de difusión de tu horario. Se abrirá WhatsApp con un mensaje ya
              escrito con tus horarios; solo tienes que enviarlo.
            </p>
            <Button asChild variant="whatsapp" size="lg" className="w-full sm:w-auto">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle /> Activar recordatorios por WhatsApp
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </Container>
  )
}

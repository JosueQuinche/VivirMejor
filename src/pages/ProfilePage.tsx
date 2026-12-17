import { zodResolver } from '@hookform/resolvers/zod'
import { m } from 'framer-motion'
import {
  CircleCheck,
  ClipboardCheck,
  ClipboardList,
  LayoutDashboard,
  LibraryBig,
  LoaderCircle,
  LogIn,
  LogOut,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { InstallButton } from '@/components/layout/InstallButton'
import { Container, ErrorState, PageHeader, PageLoader } from '@/components/States'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input, NativeSelect } from '@/components/ui/input'
import { FieldError, Label } from '@/components/ui/label'
import { ACTIVITY_LABEL, AGE_RANGES } from '@/data/labels'
import { useIsAdmin, useProfile, useSaveProfile } from '@/hooks/useData'
import { useAuth } from '@/providers/AuthProvider'
import { isProfileComplete } from '@/domain/profile'
import { formatPhone, normalizePhone, phoneForInput } from '@/lib/phone'
import type { ActivityLevel, AgeRange } from '@/types'

const schema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, 'Escribe tus nombres (mínimo 2 letras).')
    .max(40, 'Máximo 40 caracteres.'),
  lastName: z
    .string()
    .trim()
    .min(2, 'Escribe tus apellidos (mínimo 2 letras).')
    .max(40, 'Máximo 40 caracteres.'),
  phone: z
    .string()
    .trim()
    .refine((v) => normalizePhone(v) !== null, 'Escribe tu celular, por ejemplo 0991234567.'),
  ageRange: z.enum(['18-25', '26-35', '36-45', '46-60'], { message: 'Elige tu rango de edad.' }),
  activityLevel: z.enum(['sedentario', 'poco_activo', 'activo'], {
    message: 'Elige tu nivel de actividad.',
  }),
})
type FormValues = z.infer<typeof schema>

/** Foto de la cuenta (Google) o la inicial del nombre. */
function Avatar({ src, name }: { src?: string; name: string }) {
  const [failed, setFailed] = useState(false)
  if (src && !failed)
    return (
      <img
        src={src}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="size-16 shrink-0 rounded-full border object-cover"
      />
    )
  return (
    <span
      aria-hidden
      className="bg-primary text-primary-foreground flex size-16 shrink-0 items-center justify-center rounded-full text-2xl font-extrabold"
    >
      {(name.trim()[0] ?? '?').toUpperCase()}
    </span>
  )
}

export default function ProfilePage() {
  const { user, isConfigured, signOut, deleteAccount, loading } = useAuth()
  const profile = useProfile()
  const saveProfile = useSaveProfile()
  const { isAdmin, isDemo } = useIsAdmin()
  const navigate = useNavigate()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
      ageRange: undefined,
      activityLevel: undefined,
    },
  })

  useEffect(() => {
    const p = profile.data
    // Si entró con Google, se proponen sus nombres y apellidos de la cuenta.
    const meta = (user?.user_metadata ?? {}) as Record<string, string | undefined>
    const [first = '', ...rest] = (p?.fullName || meta.full_name || meta.name || '').split(' ')
    form.reset({
      firstName: p?.firstName || meta.given_name || first,
      lastName: p?.lastName || meta.family_name || rest.join(' '),
      phone: phoneForInput(p?.phone),
      ageRange: (p?.ageRange ?? undefined) as AgeRange,
      activityLevel: (p?.activityLevel ?? undefined) as ActivityLevel,
    })
  }, [profile.data, user, form])

  if (loading || profile.isLoading) return <PageLoader />
  if (profile.error)
    return (
      <Container>
        <ErrorState error={profile.error} onRetry={() => profile.refetch()} />
      </Container>
    )

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await saveProfile.mutateAsync({
        firstName: values.firstName,
        lastName: values.lastName,
        fullName: `${values.firstName} ${values.lastName}`.slice(0, 60),
        phone: normalizePhone(values.phone),
        ageRange: values.ageRange,
        activityLevel: values.activityLevel,
      })
      toast.success(complete ? 'Perfil guardado.' : '¡Listo! Ya puedes empezar con las rutinas.')
      if (!complete) window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      toast.error('No pudimos guardar tu perfil.')
    }
  })

  const onDelete = async () => {
    setDeleting(true)
    try {
      await deleteAccount()
      toast.success(
        user
          ? 'Tu cuenta y tu historial fueron eliminados.'
          : 'Tus datos de este dispositivo fueron eliminados.',
      )
      navigate('/')
    } catch {
      toast.error('No pudimos borrar tu cuenta. Inténtalo de nuevo o escríbenos.')
    } finally {
      setDeleting(false)
      setConfirmDelete(false)
    }
  }

  const errors = form.formState.errors
  const meta = (user?.user_metadata ?? {}) as Record<string, string | undefined>
  const displayName =
    profile.data?.fullName || meta.full_name || meta.name || user?.email?.split('@')[0] || ''
  const avatarUrl = meta.avatar_url || meta.picture
  const provider = user?.app_metadata?.provider
  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('es-EC', { month: 'long', year: 'numeric' })
    : null
  const complete = isProfileComplete(profile.data)

  return (
    <Container className="max-w-2xl space-y-6">
      <PageHeader title="Mi perfil" description="Nos ayuda a adaptar las rutinas a ti." />

      {/* Cuenta: lo que se registró */}
      <m.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            {user ? (
              <div className="flex min-w-0 items-center gap-4">
                <Avatar src={avatarUrl} name={displayName} />
                <div className="min-w-0 space-y-1">
                  <p className="text-lg leading-tight font-bold">{displayName}</p>
                  <p className="text-muted-foreground text-sm break-all">{user.email}</p>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="outline">
                      {provider === 'google' ? 'Cuenta de Google' : 'Correo electrónico'}
                    </Badge>
                    {memberSince && <Badge variant="outline">Desde {memberSince}</Badge>}
                    {profile.data?.role === 'admin' && (
                      <Badge variant="accent">
                        <ShieldCheck /> Equipo Vivir Mejor
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-1">
                <Badge variant="outline">Modo invitado</Badge>
                <p className="text-muted-foreground text-sm">
                  Tu progreso se guarda en este dispositivo.
                  {isConfigured &&
                    ' Crea tu cuenta para no perderlo y usarlo en otros dispositivos.'}
                </p>
              </div>
            )}
            {user ? (
              <Button
                variant="outline"
                onClick={() => void signOut().then(() => toast('Sesión cerrada.'))}
              >
                <LogOut /> Cerrar sesión
              </Button>
            ) : (
              <Button asChild>
                <Link to="/entrar">
                  <LogIn /> Entrar o registrarme
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      </m.div>

      {/* Siguiente paso: completar datos o empezar las rutinas */}
      <m.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
      >
        {complete ? (
          <Card className="border-primary/30 from-secondary to-card bg-gradient-to-br">
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <p className="text-primary flex items-center gap-1.5 text-sm font-bold">
                  <CircleCheck className="size-4" /> Tu cuenta está lista
                </p>
                <h2 className="text-xl font-bold">Ya puedes usar las rutinas</h2>
                <p className="text-muted-foreground text-sm">
                  {profile.data?.ageRange} años · {ACTIVITY_LABEL[profile.data!.activityLevel!]} ·
                  WhatsApp {formatPhone(profile.data?.phone)}
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button asChild>
                  <Link to="/rutinas">
                    <LibraryBig /> Ver rutinas
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/diagnostico">
                    <ClipboardCheck /> Hacer mi diagnóstico
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          user && (
            <p
              role="status"
              className="border-primary/30 bg-secondary rounded-2xl border p-4 text-sm"
            >
              <b>¡Bienvenido a Vivir Mejor!</b> Completa tus nombres, apellidos y celular, y guarda
              tu perfil para empezar con las rutinas.
            </p>
          )
        )}
      </m.div>

      {/* Datos del perfil */}
      <Card>
        <CardHeader>
          <CardTitle>Tus datos</CardTitle>
          <CardDescription>Solo pedimos lo necesario.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="firstName">Nombres</Label>
                <Input
                  id="firstName"
                  autoComplete="given-name"
                  aria-invalid={Boolean(errors.firstName)}
                  {...form.register('firstName')}
                />
                <FieldError>{errors.firstName?.message}</FieldError>
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Apellidos</Label>
                <Input
                  id="lastName"
                  autoComplete="family-name"
                  aria-invalid={Boolean(errors.lastName)}
                  {...form.register('lastName')}
                />
                <FieldError>{errors.lastName?.message}</FieldError>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Celular (WhatsApp)</Label>
              <Input
                id="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="0991234567"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby="phone-help"
                {...form.register('phone')}
              />
              <p id="phone-help" className="text-muted-foreground text-xs">
                Aquí te llegan tus recordatorios por WhatsApp, si los activas en Recordatorios. De
                otro país, escríbelo con + y su código.
              </p>
              <FieldError>{errors.phone?.message}</FieldError>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="ageRange">Edad aproximada</Label>
                <NativeSelect
                  id="ageRange"
                  aria-invalid={Boolean(errors.ageRange)}
                  {...form.register('ageRange')}
                >
                  <option value="">Elige…</option>
                  {AGE_RANGES.map((a) => (
                    <option key={a} value={a}>
                      {a} años
                    </option>
                  ))}
                </NativeSelect>
                <FieldError>{errors.ageRange?.message}</FieldError>
              </div>
              <div className="space-y-2">
                <Label htmlFor="activityLevel">Nivel de actividad</Label>
                <NativeSelect
                  id="activityLevel"
                  aria-invalid={Boolean(errors.activityLevel)}
                  {...form.register('activityLevel')}
                >
                  <option value="">Elige…</option>
                  {(Object.keys(ACTIVITY_LABEL) as ActivityLevel[]).map((a) => (
                    <option key={a} value={a}>
                      {ACTIVITY_LABEL[a]}
                    </option>
                  ))}
                </NativeSelect>
                <FieldError>{errors.activityLevel?.message}</FieldError>
              </div>
            </div>
            <Button type="submit" disabled={saveProfile.isPending}>
              {saveProfile.isPending ? <LoaderCircle className="animate-spin" /> : <Save />} Guardar
              perfil
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Accesos */}
      <Card>
        <CardContent className="flex flex-wrap gap-3">
          {/* Solo en la página para computadora, no en el celular */}
          <InstallButton className="hidden md:inline-flex" />
          <Button asChild variant="outline">
            <Link to="/encuesta">
              <ClipboardList /> Encuesta del piloto
            </Link>
          </Button>
          {/* El panel (editar rutinas, videos…) solo en la página para computadora */}
          {isAdmin && (
            <Button asChild variant="secondary" className="hidden md:inline-flex">
              <Link to="/admin">
                <LayoutDashboard /> Panel de administración{isDemo && ' (demo)'}
              </Link>
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Privacidad */}
      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle>Borrar mi cuenta y mi historial</CardTitle>
          <CardDescription>
            Eliminamos tu perfil, tus pausas, favoritas, diagnósticos y recordatorios. No se puede
            deshacer.{' '}
            <Link to="/privacidad" className="underline underline-offset-2">
              Ver política de privacidad
            </Link>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={() => setConfirmDelete(true)}>
            <Trash2 /> {user ? 'Borrar mi cuenta' : 'Borrar mis datos de este dispositivo'}
          </Button>
        </CardContent>
      </Card>

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Seguro que quieres borrar todo?</DialogTitle>
            <DialogDescription>
              Se eliminarán tu{' '}
              {user ? 'cuenta y todo tu historial' : 'progreso guardado en este dispositivo'}. Esta
              acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancelar</Button>
            </DialogClose>
            <Button variant="destructive" onClick={onDelete} disabled={deleting}>
              {deleting ? <LoaderCircle className="animate-spin" /> : <Trash2 />} Sí, borrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Container>
  )
}

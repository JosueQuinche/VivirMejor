import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlert, LoaderCircle, Mail, MailCheck, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useLocation } from 'react-router'
import { z } from 'zod'
import { LogoMark } from '@/components/layout/Logo'
import { Container } from '@/components/States'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { FieldError, Label } from '@/components/ui/label'
import { authErrorMessage } from '@/lib/authErrors'
import { useAuth } from '@/providers/AuthProvider'

const schema = z.object({
  email: z.email('Escribe un correo válido, por ejemplo nombre@gmail.com'),
})

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9h-4v3.1A12 12 0 0 0 12 24z"
      />
      <path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.7V6.6h-4a12 12 0 0 0 0 10.9l4-3.1z" />
      <path
        fill="#EA4335"
        d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"
      />
    </svg>
  )
}

export default function LoginPage() {
  const { user, isConfigured, signInWithGoogle, signInWithEmail, authError, clearAuthError } =
    useAuth()
  const [localError, setLocalError] = useState<string | null>(null)
  const error = localError ?? authError
  const showError = (e: unknown, fallback: string) => {
    clearAuthError()
    setLocalError(e instanceof Error ? authErrorMessage(e.message) : fallback)
  }
  // Viene de una pantalla que pide sesión (por ejemplo, Rutinas).
  const from = (useLocation().state as { from?: string } | null)?.from
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [googleBusy, setGoogleBusy] = useState(false)
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  })

  if (user) return <Navigate to="/" replace />

  const onEmail = form.handleSubmit(async ({ email }) => {
    setLocalError(null)
    try {
      await signInWithEmail(email)
      setSentTo(email)
    } catch (e) {
      showError(e, 'No pudimos enviar el enlace. Inténtalo de nuevo.')
    }
  })

  const onGoogle = async () => {
    setGoogleBusy(true)
    setLocalError(null)
    try {
      await signInWithGoogle()
    } catch (e) {
      showError(e, 'No pudimos conectar con Google.')
      setGoogleBusy(false)
    }
  }

  return (
    <Container className="max-w-md">
      <div className="space-y-6">
        <div className="space-y-3 text-center">
          <LogoMark className="mx-auto size-14" />
          <h1 className="text-2xl font-extrabold tracking-tight">Entra a Vivir Mejor</h1>
          <p className="text-muted-foreground">
            {isConfigured
              ? 'Crea tu cuenta gratis o inicia sesión para usar las rutinas, ver tu progreso y recibir recordatorios. Sin contraseñas.'
              : 'Guarda tu progreso, tus favoritas y tus recordatorios en todos tus dispositivos. Sin contraseñas.'}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="border-destructive/40 bg-destructive/5 flex gap-3 rounded-xl border p-3 text-sm"
          >
            <CircleAlert className="text-destructive mt-0.5 size-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {isConfigured && from && !error && (
          <p role="status" className="bg-secondary rounded-xl p-3 text-center text-sm font-medium">
            Inicia sesión para continuar. Es gratis y toma unos segundos.
          </p>
        )}

        {!isConfigured && (
          <p
            role="status"
            className="border-warning/50 bg-warning/10 rounded-xl border p-3 text-sm"
          >
            Estás en la versión de prueba: las cuentas se activan al conectar la base de datos.
            Mientras tanto puedes usar todo en <b>modo invitado</b>.
          </p>
        )}

        {sentTo ? (
          <Card>
            <CardContent className="space-y-3 text-center">
              <MailCheck className="text-primary mx-auto size-12" />
              <h2 className="text-lg font-bold">Revisa tu correo</h2>
              <p className="text-muted-foreground text-sm">
                Te enviamos un enlace a <b className="text-foreground">{sentTo}</b>. Ábrelo desde
                este dispositivo para entrar. Si no lo ves, revisa la carpeta de spam.
              </p>
              <Button variant="ghost" onClick={() => setSentTo(null)}>
                Usar otro correo
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="space-y-5">
              <Button
                variant="outline"
                size="lg"
                className="w-full"
                onClick={onGoogle}
                disabled={!isConfigured || googleBusy}
              >
                {googleBusy ? <LoaderCircle className="animate-spin" /> : <GoogleIcon />} Continuar
                con Google
              </Button>
              <div className="text-muted-foreground flex items-center gap-3 text-xs font-semibold uppercase">
                <span className="bg-border h-px flex-1" /> o con tu correo{' '}
                <span className="bg-border h-px flex-1" />
              </div>
              <form onSubmit={onEmail} className="space-y-3" noValidate>
                <div className="space-y-2">
                  <Label htmlFor="email">Correo electrónico</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder="nombre@gmail.com"
                    aria-invalid={Boolean(form.formState.errors.email)}
                    {...form.register('email')}
                  />
                  <FieldError>{form.formState.errors.email?.message}</FieldError>
                </div>
                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={!isConfigured || form.formState.isSubmitting}
                >
                  {form.formState.isSubmitting ? (
                    <LoaderCircle className="animate-spin" />
                  ) : (
                    <Mail />
                  )}{' '}
                  Enviarme un enlace
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="space-y-2 text-center">
          {!isConfigured && (
            <Button asChild variant="ghost">
              <Link to="/diagnostico">
                <UserRound /> Probar sin registrarme
              </Link>
            </Button>
          )}
          <p className="text-muted-foreground text-xs">
            {!isConfigured &&
              'En modo invitado tu progreso se guarda en este dispositivo y pasa a tu cuenta cuando te registras. '}
            Al continuar aceptas nuestra{' '}
            <Link to="/privacidad" className="underline underline-offset-2">
              política de privacidad
            </Link>
            .
          </p>
        </div>
      </div>
    </Container>
  )
}

import { Link } from 'react-router'
import { Container, PageHeader } from '@/components/States'
import { Card, CardContent } from '@/components/ui/card'

const SECTIONS: Array<{ title: string; body: React.ReactNode }> = [
  {
    title: 'Quiénes somos',
    body: 'Vivir Mejor es un proyecto de la materia de Emprendimiento de la Universidad Técnica Particular de Loja (UTPL), desarrollado por Lisbeth Pauta, Sebastián Gonzaga, Walter Cueva y Damaris Patiño.',
  },
  {
    title: 'Qué datos pedimos',
    body: (
      <ul className="list-inside list-disc space-y-1">
        <li>
          Tu correo electrónico o tu cuenta de Google, solo para que inicies sesión (no usamos
          contraseñas).
        </li>
        <li>
          Tus nombres, apellidos, edad aproximada y nivel de actividad, para adaptar las rutinas.
        </li>
        <li>
          Tu número de celular, solo para enviarte por WhatsApp los recordatorios que tú actives.
        </li>
        <li>
          Tus respuestas del diagnóstico, las pausas que completas, tus favoritas y calificaciones.
        </li>
        <li>
          Los horarios de tus recordatorios y, si los activas, la suscripción de tu dispositivo para
          enviarte avisos.
        </li>
        <li>Las respuestas de la encuesta de satisfacción, si decides responderla.</li>
      </ul>
    ),
  },
  {
    title: 'Para qué los usamos',
    body: 'Para recomendarte rutinas, mostrarte tu progreso, enviarte los recordatorios que elegiste y medir, de forma agregada, cómo funciona el piloto (cuántas pausas se completan y qué rutinas se usan más). No vendemos ni compartimos tus datos con terceros para publicidad.',
  },
  {
    title: 'Dónde se guardan',
    body: 'En modo invitado, tus datos quedan solo en tu dispositivo. Con cuenta, se guardan en una base de datos de Supabase protegida con reglas que permiten que cada persona vea únicamente sus propios datos. La conexión siempre es cifrada (HTTPS). Usamos Vercel Web Analytics para contar visitas de forma anónima, sin cookies.',
  },
  {
    title: 'WhatsApp',
    body: 'Si activas «Recibir por WhatsApp» en Recordatorios, te enviamos el recordatorio a tu propio número desde el WhatsApp Business de Vivir Mejor, usando la plataforma de WhatsApp de Meta (Meta recibe tu número y el mensaje para entregarlo). Solo te escribimos en los días y la hora que elegiste. Puedes desactivarlo en cualquier momento desde Recordatorios, o cambiar o borrar tu número desde Mi perfil.',
  },
  {
    title: 'Tus derechos',
    body: (
      <>
        Puedes ver y corregir tus datos desde{' '}
        <Link
          to="/perfil"
          className="text-primary font-semibold underline-offset-4 hover:underline"
        >
          Mi perfil
        </Link>{' '}
        y borrar tu cuenta y todo tu historial cuando quieras con el botón «Borrar mi cuenta». Las
        notificaciones se desactivan desde Recordatorios o desde la configuración de tu navegador.
      </>
    ),
  },
  {
    title: 'Salud',
    body: 'Las rutinas son pausas activas de baja intensidad y no reemplazan la consulta con un profesional de la salud. Si sientes dolor, mareo u hormigueo, detente. Si tienes una lesión o condición médica, consulta antes con tu médico o fisioterapeuta.',
  },
]

export default function PrivacyPage() {
  return (
    <Container className="max-w-3xl space-y-6">
      <PageHeader
        title="Política de privacidad"
        description="Última actualización: diciembre de 2026."
      />
      <Card>
        <CardContent className="space-y-6">
          {SECTIONS.map((s) => (
            <section key={s.title} className="space-y-2">
              <h2 className="text-lg font-bold">{s.title}</h2>
              <div className="text-muted-foreground">{s.body}</div>
            </section>
          ))}
        </CardContent>
      </Card>
    </Container>
  )
}

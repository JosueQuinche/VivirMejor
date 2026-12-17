# Vivir Mejor · Pausas activas de 10 a 15 minutos

Aplicación web (PWA) que guía a estudiantes y trabajadores de 18 a 60 años por pausas activas adaptadas a su
**lugar**, su **tiempo** y su **molestia principal**. Proyecto de la materia de Emprendimiento, UTPL
(Lisbeth Pauta, Sebastián Gonzaga, Walter Cueva, Damaris Patiño).

- Funciona en celular y computadora desde el mismo enlace y se instala en la pantalla de inicio.
- 8 módulos: Inicio, Registro e inicio de sesión, Diagnóstico rápido, Biblioteca de rutinas, Rutina guiada,
  Mi progreso, Recordatorios y Panel de administración.

## Arquitectura

```
               plantilla (Meta)
        ┌──────────────────────────► WhatsApp Cloud API (Meta, al celular de cada usuario)
        │
Usuario ──► App React (Vercel) ◄──API──► Supabase
(celular,   React + TypeScript            ├─ Auth: Google o enlace al correo
 PC, PWA)   pantallas y lógica            ├─ PostgreSQL: 10 tablas con RLS
   ▲                                      └─ Edge Functions + pg_cron: recordatorios
   └──────────────── notificación push ◄──────────┘
```

El frontend funciona primero con datos de ejemplo (guardados en el navegador) y se conecta a Supabase sin
cambiar las pantallas: basta con definir las variables de entorno. Toda la lectura y escritura de datos pasa
por `src/services`, que tiene dos implementaciones con la misma interfaz:

| Modo         | Cuándo                             | Dónde se guardan los datos                   |
| ------------ | ---------------------------------- | -------------------------------------------- |
| Demostración | Sin variables de Supabase (fase 1) | Navegador (`localStorage`), todo abierto     |
| Visitante    | Con Supabase, sin iniciar sesión   | Solo ve Inicio; el resto pide iniciar sesión |
| Cuenta       | Con Supabase y sesión iniciada     | PostgreSQL en Supabase                       |

## Stack

| Capa            | Tecnología                                                                                                                                                           |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend        | React 19 + TypeScript, Vite, React Router, Tailwind CSS + shadcn/ui (Radix), Framer Motion, Lucide, React Hook Form + Zod, TanStack Query, Recharts, vite-plugin-pwa |
| Backend         | Supabase: PostgreSQL, Auth, Edge Functions (Deno) + pg_cron, Web Push (VAPID)                                                                                        |
| Integración     | WhatsApp Cloud API de Meta (plantilla `recordatorio_pausa`)                                                                                                          |
| Infraestructura | Vercel (hosting, HTTPS, publicación automática) + Vercel Web Analytics                                                                                               |
| Calidad         | ESLint + Prettier, Vitest                                                                                                                                            |

## Estructura

```
src/
  pages/            una pantalla por módulo (carga por partes) y admin/ para el panel
  components/       ui/ (shadcn), layout/, exercise/ (ilustraciones y temporizador), routine/, progress/
  domain/           lógica pura y probada: diagnóstico, progreso, rutina guiada, estadísticas
  services/         acceso a datos: local/ (demo e invitado) y supabase/
  hooks/            hooks de TanStack Query, instalación PWA, recordatorios locales
  data/             rutinas y ejercicios iniciales, textos, preguntas de la encuesta
  sw.ts             service worker: caché sin conexión y notificaciones push
supabase/
  migrations/       esquema (10 tablas + RLS, incluida videos) y tarea programada de recordatorios
  seed.sql          rutinas y ejercicios iniciales (generado desde src/data/seed.ts)
  functions/        send-reminders (push programado) y delete-account (borrar cuenta)
docs/               manual del panel y guía visual
```

## Desarrollo local

Requisitos: Node.js 20 o superior.

```bash
npm install
```

```bash
npm run dev
```

Abre http://localhost:5173. Sin archivo `.env.local` la app arranca en modo demostración con las rutinas de
ejemplo.

| Comando                           | Qué hace                                                                              |
| --------------------------------- | ------------------------------------------------------------------------------------- |
| `npm run dev`                     | Servidor de desarrollo                                                                |
| `npm run build`                   | Compila para producción en `dist/`                                                    |
| `npm run preview`                 | Sirve la versión compilada                                                            |
| `npm test`                        | Pruebas (diagnóstico, progreso, rutina guiada, recordatorios, WhatsApp, estadísticas) |
| `npm run lint` / `npm run format` | ESLint y Prettier                                                                     |
| `npm run seed:sql`                | Regenera `supabase/seed.sql` desde `src/data/seed.ts`                                 |
| `npm run icons`                   | Regenera los íconos de la PWA desde el logo                                           |

## Variables de entorno

Copia `.env.example` como `.env.local` (y en Vercel: Project Settings → Environment Variables).

| Variable                 | Descripción                                  |
| ------------------------ | -------------------------------------------- |
| `VITE_SUPABASE_URL`      | URL del proyecto de Supabase                 |
| `VITE_SUPABASE_ANON_KEY` | Clave pública (anon) de Supabase             |
| `VITE_VAPID_PUBLIC_KEY`  | Clave pública VAPID para notificaciones push |

Las claves privadas (clave de servicio de Supabase, clave privada VAPID, `CRON_SECRET`, token de WhatsApp) **nunca** van en el
frontend ni en el repositorio: se guardan como secretos de Supabase.

## Puesta en marcha del backend (Supabase)

> **Guía detallada para un proyecto ya creado (sin terminal para lo principal, con Google Cloud y `.env`):
> [`docs/supabase-paso-a-paso.md`](docs/supabase-paso-a-paso.md).** Lo de abajo es el resumen con la CLI.

1. Crea un proyecto en https://supabase.com (plan gratuito) e instala la CLI.
2. Vincula y aplica el esquema y los datos iniciales:

   ```bash
   npx supabase link --project-ref TU-PROYECTO
   ```

   ```bash
   npx supabase db push
   ```

   Luego, en el SQL Editor, ejecuta el contenido de `supabase/seed.sql` (o `npx supabase db reset` en local).
   Sin la CLI, todo se hace desde el SQL Editor: ver `docs/supabase-paso-a-paso.md`.

3. **Inicio de sesión** (Authentication → Providers):
   - Email: activado, con «Confirm email» y enlace mágico (sin contraseñas).
   - Google: crea credenciales OAuth en Google Cloud y pega el Client ID y Secret.
   - Authentication → URL Configuration: `Site URL` = la URL de Vercel, y agrega `https://TU-APP.vercel.app/**`
     en Redirect URLs.
4. **Recordatorios**: guarda los secretos de WhatsApp (Meta) y, si quieres push, las claves VAPID
   (`npx web-push generate-vapid-keys`). Detalle en `docs/supabase-paso-a-paso.md`, paso 8:

   ```bash
   npx supabase secrets set WHATSAPP_TOKEN=... WHATSAPP_PHONE_NUMBER_ID=... CRON_SECRET=una-clave-larga
   # opcional, para push: VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... VAPID_SUBJECT=mailto:correo@equipo.com
   ```

5. Publica las funciones:

   ```bash
   npx supabase functions deploy send-reminders --no-verify-jwt
   ```

   ```bash
   npx supabase functions deploy delete-account
   ```

6. En el SQL Editor guarda en Vault la URL del proyecto y el mismo `CRON_SECRET` (los usa pg_cron cada minuto):

   ```sql
   select vault.create_secret('https://TU-PROYECTO.supabase.co', 'project_url');
   select vault.create_secret('una-clave-larga', 'cron_secret');
   ```

7. Da acceso al panel a los integrantes (después de que cada uno inicie sesión una vez):

   ```sql
   update public.profiles set role = 'admin'
   where id in (select id from auth.users where email in ('correo1@…', 'correo2@…', 'correo3@…', 'correo4@…'));
   ```

## Vista previa (GitHub Pages)

`npm run build:preview` genera `dist-preview/vivir-mejor.html`: un solo archivo con la app y datos de ejemplo, sin Supabase. Tiene un botón para cambiar entre la vista **Web** y la vista **Celular**. Desde un celular, la app ocupa toda la pantalla, y con `#celular` al final del enlace se abre directo en la vista de teléfono. Muestra la app completa, con los 8 módulos y datos de ejemplo. Con `VITE_AVANCE=50 npm run build:preview` se genera la versión del primer avance (50 %): Inicio, Diagnóstico, Biblioteca y Rutina guiada, con los otros cuatro módulos como "Próximamente".

Para publicarla en GitHub Pages:

1. Sube el proyecto a un repositorio de GitHub (rama `main`).
2. En el repositorio: **Settings → Pages → Source: GitHub Actions**.
3. El flujo `.github/workflows/pages.yml` corre los tests, genera la vista previa y la publica en cada push a `main`. El enlace queda como `https://<usuario>.github.io/<repositorio>/`.

## Publicación en Vercel

1. Sube el repositorio a GitHub.
2. En https://vercel.com → Add New Project → importa el repositorio (Vercel detecta Vite).
3. Agrega las variables de entorno y despliega. Cada `git push` a `main` publica automáticamente en el mismo enlace.
4. Activa Analytics en la pestaña del proyecto para ver visitas durante el piloto.

`vercel.json` ya configura las rutas de la app, la caché de recursos y cabeceras de seguridad.

## Seguridad y privacidad

- HTTPS en Vercel y Supabase; inicio de sesión sin contraseñas.
- RLS en las 10 tablas: cada usuario solo ve sus datos; el catálogo solo lo edita el rol `admin`; nadie puede
  cambiarse el rol desde la app; la encuesta se puede responder de forma anónima y solo la lee el equipo.
- El usuario puede borrar su cuenta y todo su historial desde Mi perfil (función `delete-account`).
- Página de privacidad en `/privacidad`.

## Lo que falta que envíe el equipo

- [ ] Lista definitiva de ejercicios de cada rutina (hoy hay 19 ejercicios y 12 rutinas de ejemplo en `src/data/seed.ts`).
- [ ] Logo y colores preferidos (hoy: verde azulado + coral, ver `docs/guia-visual.md`).
- [ ] Cuenta de WhatsApp en Meta, plantilla `recordatorio_pausa` aprobada y secretos `WHATSAPP_TOKEN` y `WHATSAPP_PHONE_NUMBER_ID` en Supabase.
- [ ] Correos de los integrantes con acceso al panel.
- [ ] Preguntas definitivas de la encuesta (hoy hay 8 preguntas de ejemplo en `src/data/survey.ts`).
- [ ] Persona de contacto para aprobar el diseño y cada entrega.

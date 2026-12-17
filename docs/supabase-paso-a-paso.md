# Conectar Vivir Mejor a Supabase, paso a paso

Esta guía es para un proyecto de Supabase **ya creado**. Al final, la app publicada en Vercel guarda
todo en la base de datos, se puede entrar con Google o con un enlace al correo, y el equipo maneja
rutinas, ejercicios y videos desde el panel.

> **Regla de oro:** en la app y en GitHub solo van la **URL del proyecto** y la clave **anon**
> (también llamada **publishable**). La clave **service_role** (o **secret**) **nunca** va en la app,
> ni en GitHub, ni en un chat. `npm run build` se detiene si la encuentra en un `.env`.

Tiempo aproximado: 30 a 45 minutos.

---

## 1. Crear las tablas (SQL Editor)

En Supabase, abre **SQL Editor → New query**. Copia el contenido completo de cada archivo, pégalo,
pulsa **Run** y espera el mensaje "Success". Sigue **este orden**:

| #   | Archivo del proyecto                              | Qué hace                                                   |
| --- | ------------------------------------------------- | ---------------------------------------------------------- |
| 1   | `supabase/migrations/20261211000000_schema.sql`   | Crea 9 tablas, la seguridad por fila (RLS) y los perfiles  |
| 2   | `supabase/migrations/20261216000000_videos.sql`   | Crea la tabla `videos` con su seguridad                    |
| 3   | `supabase/migrations/20261216000100_permisos.sql` | Da a la app permiso de usar las tablas (ver nota)          |
| 4   | `supabase/migrations/20261217000000_whatsapp.sql` | Agrega nombres, apellidos y celular al perfil (WhatsApp)   |
| 5   | `supabase/seed.sql`                               | Carga las rutinas, los ejercicios y los 5 videos iniciales |

> **Nota sobre los permisos (paso 3).** Al crear un proyecto nuevo, Supabase puede dejar las tablas
> sin permisos para la app. Si te pasa, la app muestra "Algo salió mal" en Videos o Rutinas, con el
> detalle `permission denied for table ...`. El archivo de permisos lo corrige y se puede ejecutar
> varias veces sin problema. Lo que cada persona puede ver o cambiar lo sigue decidiendo RLS.

El archivo `20261211000100_reminders_cron.sql` (recordatorios automáticos) **todavía no**: va en el
paso 8.

**Comprobar:** en **Table Editor** deben aparecer 10 tablas. `routines` y `videos` tienen filas.

> Usa siempre el SQL Editor para estos archivos. Si más adelante alguien usa la CLI
> (`supabase db push`), intentará crearlas de nuevo porque no sabe que ya se ejecutaron.

## 2. Copiar la URL y la clave pública

En **Project Settings → API** (en proyectos nuevos, **Data API** y **API Keys**) copia:

- **Project URL**: algo como `https://abcdefghijkl.supabase.co`
- La clave **anon public** (o **publishable**, empieza con `sb_publishable_`)

## 3. Poner las claves en el proyecto (`.env`)

Hay dos archivos. Los dos parten de `.env.example`:

Los dos archivos ya vienen en la carpeta del proyecto, junto a `package.json`, con la URL puesta.
Solo completa lo que falta después del `=` (sin espacios ni comillas):

```
VITE_SUPABASE_URL=https://abcdefghijkl.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...la clave completa
```

Ya no hace falta el número de WhatsApp del equipo: cada persona escribe **su propio celular** en
**Mi perfil** y los recordatorios le llegan a ese número (sección 8).

**a) `.env.production`, para la app publicada (sí se sube a GitHub).**

`npm run build` revisa este archivo antes de publicar y se detiene si falta la clave, si la URL tiene
otro formato o si pegaste una clave secreta.

Vercel lo lee al publicar, así que no hace falta configurar nada más allá. Si prefieres no subirlo,
pon las mismas variables en **Vercel → tu proyecto → Settings → Environment Variables** y vuelve a
publicar.

**b) `.env.local`, para probar en tu computadora (no se sube).** Mismo contenido. Con él,
`npm run dev` usa Supabase y abre el navegador en `http://localhost:5173`. Si lo cambias, cierra
`npm run dev` (Ctrl + C) y vuelve a ejecutarlo.

La vista previa de GitHub Pages **siempre** queda en modo demostración, aunque existan estos archivos.

## 4. Configurar las direcciones de inicio de sesión en Supabase

**Authentication → URL Configuration:**

- **Site URL:** la dirección de tu app en Vercel, por ejemplo `https://vivir-mejor.vercel.app`
- **Redirect URLs:** agrega estas tres:
  - `https://vivir-mejor.vercel.app/**` (con tu dirección real)
  - `https://*.vercel.app/**` (para las versiones de prueba de Vercel)
  - `http://localhost:5173/**` (para probar en tu computadora)

Después de entrar, la app vuelve a **Inicio**. El `/**` permite volver a cualquier página de la app.

## 5. Entrar con Google (Google Cloud Console)

1. Entra a https://console.cloud.google.com con la cuenta del equipo y crea un proyecto: arriba, en
   el selector de proyectos → **Proyecto nuevo** → nombre `Vivir Mejor` → **Crear**.
2. Ve a **APIs y servicios → Pantalla de consentimiento de OAuth** (en la versión nueva se llama
   **Google Auth Platform**) y pulsa **Comenzar**:
   - **Nombre de la app:** Vivir Mejor. **Correo de asistencia:** el del equipo.
   - **Público (Audience):** **Externo**.
   - **Información de contacto:** el correo del equipo. Acepta y **Crear**.
3. En **Clientes (Clients) → Crear cliente**:
   - **Tipo de aplicación:** Aplicación web. **Nombre:** Vivir Mejor web.
   - **Orígenes autorizados de JavaScript:** `https://vivir-mejor.vercel.app` y
     `http://localhost:5173`
   - **URI de redirección autorizados:** `https://abcdefghijkl.supabase.co/auth/v1/callback`
     (tu Project URL + `/auth/v1/callback`). Esta es la más importante: es la de **Supabase**, no la
     de Vercel.
   - **Crear.** Copia el **ID de cliente** y el **Secreto del cliente**.
4. En Supabase: **Authentication → Sign In / Providers → Google** → actívalo, pega el **Client ID** y
   el **Client Secret** → **Save**.
5. **Publica la app en Google:** en **Público (Audience)** pulsa **Publicar app** (pasa de "Prueba" a
   "En producción"). Mientras esté en "Prueba", solo pueden entrar los correos que agregues en
   **Usuarios de prueba**. Como la app solo pide nombre, correo y foto, Google no exige una revisión.

El secreto del cliente de Google solo se pega en Supabase. No va en el `.env` ni en GitHub.

## 6. Entrar con enlace al correo

**Authentication → Sign In / Providers → Email:** déjalo activado.

Hasta donde sabemos, el correo que trae Supabase por defecto solo envía a los correos del equipo
del proyecto y pocos por hora; revísalo en el panel. Para el piloto con usuarios reales, configura un
servicio de correo propio en **Authentication → Emails → SMTP Settings**. Por ejemplo, Resend
(resend.com) tiene un plan gratis: crea una clave allí y pega los datos SMTP que te da. Mientras
tanto, entrar con Google funciona sin esto.

## 7. Dar acceso al panel al equipo

Cada integrante entra una vez a la app (con Google o con su correo). Después, en el **SQL Editor**,
con los correos reales:

```sql
update public.profiles set role = 'admin'
where id in (
  select id from auth.users
  where email in ('correo1@ejemplo.com', 'correo2@ejemplo.com', 'correo3@ejemplo.com')
);
```

Al recargar, verán el enlace **Panel** en el menú, con las pestañas Estadísticas, Rutinas,
Ejercicios, Videos y Encuesta.

## 8. Recordatorios automáticos por WhatsApp y notificación (necesita la terminal)

Al registrarse, cada persona completa en **Mi perfil** sus nombres, apellidos y celular. En
**Recordatorios** elige días y hora y activa **«Recibir por WhatsApp»**. A esa hora, la función
`send-reminders` (que corre sola cada minuto) le envía el mensaje **a su propio número**, desde
el número de WhatsApp Business de Vivir Mejor. Nadie tiene que enviar nada a mano.

WhatsApp solo permite que una empresa escriba primero con una **plantilla aprobada** por Meta. Por
eso hay que preparar la cuenta de Meta una sola vez.

### 8.1 Cuenta de WhatsApp en Meta (una sola vez)

1. Entra a <https://developers.facebook.com> con una cuenta de Facebook del equipo →
   **Mis apps → Crear app** → tipo **Empresa** (Business) → agrega el producto **WhatsApp**.
2. En **WhatsApp → Configuración de la API** (API Setup) Meta te da un **número de prueba**
   gratuito. Copia el **Identificador del número de teléfono** (Phone number ID), solo dígitos.
3. Mientras uses el número de prueba, solo puedes escribir a **5 números** que agregues en
   **Para (To) → Administrar lista de números** (cada uno recibe un código). Sirve para probar con
   el equipo. Para escribir a cualquier usuario, agrega un número propio de la empresa
   (**Agregar número de teléfono**) y verifica el negocio en Meta Business Suite.
4. **Token permanente:** en <https://business.facebook.com> → **Configuración del negocio →
   Usuarios del sistema → Agregar** (rol administrador) → **Asignar activos** (tu app, control total)
   → **Generar token** con los permisos `whatsapp_business_messaging` y
   `whatsapp_business_management`, sin vencimiento. El token temporal de la página de la API dura
   24 horas: sirve solo para una prueba rápida.
5. **Plantilla:** en **WhatsApp Manager → Plantillas de mensajes → Crear plantilla**:
   - Categoría: **Utilidad** (Utility). Nombre: `recordatorio_pausa`. Idioma: **Español** (`es`).
   - Cuerpo, con la variable `{{1}}` (el nombre de la persona), por ejemplo:
     > Hola {{1}}, es hora de tu pausa activa de Vivir Mejor. Tómate 5 minutos para estirarte y
     > moverte. Entra a la app para empezar tu rutina.
   - Envíala y espera la aprobación (suele tardar minutos). Si usas otro nombre o idioma, ponlos en
     los secretos `WHATSAPP_TEMPLATE` y `WHATSAPP_TEMPLATE_LANG`.

> **Costos:** Meta cobra cada mensaje de plantilla según el país (Ecuador, categoría Utilidad:
> unos pocos centavos de dólar). Revisa la tabla de precios de Meta y agrega un método de pago en
> la cuenta de WhatsApp antes de abrir la app a todos.

**Nunca** pegues el token en `.env`, en GitHub ni en un chat: va solo en los secretos de Supabase
(paso siguiente).

> **¿La plantilla sigue en revisión?** Puedes probar con `hello_world`, que Meta ya trae aprobada:
> guarda los secretos `WHATSAPP_TEMPLATE=hello_world`, `WHATSAPP_TEMPLATE_LANG=en_US` y
> `WHATSAPP_TEMPLATE_VARS=0`. Cuando `recordatorio_pausa` esté activa, bórralos
> (`npx supabase secrets unset WHATSAPP_TEMPLATE WHATSAPP_TEMPLATE_LANG WHATSAPP_TEMPLATE_VARS`).

### 8.2 Publicar la función y guardar los secretos

En la terminal de VS Code, dentro del proyecto:

```bash
npx supabase login
```

```bash
npx supabase link --project-ref abcdefghijkl
```

Guarda los secretos (reemplaza cada valor; `CRON_SECRET` es una clave larga que tú inventas):

```bash
npx supabase secrets set WHATSAPP_TOKEN=el-token-permanente WHATSAPP_PHONE_NUMBER_ID=123456789012345 CRON_SECRET=una-clave-larga-inventada
```

```bash
npx supabase functions deploy send-reminders --no-verify-jwt
```

```bash
npx supabase functions deploy delete-account
```

`delete-account` es la función que borra la cuenta desde **Perfil**. Sin ella, ese botón no funciona.

### 8.3 Que se ejecute sola cada minuto

En el **SQL Editor** (con tu URL y la misma `CRON_SECRET`):

```sql
select vault.create_secret('https://abcdefghijkl.supabase.co', 'project_url');
select vault.create_secret('una-clave-larga-inventada', 'cron_secret');
```

y ejecuta el archivo `supabase/migrations/20261211000100_reminders_cron.sql`.

**Probar:** con tu cuenta, completa tu celular en **Mi perfil**, crea un recordatorio para dentro
de 5 o 10 minutos y activa **Recibir por WhatsApp**. Si usas el número de prueba de Meta, tu
celular debe estar en su lista de 5 números. Si no llega, mira **Edge Functions → send-reminders →
Logs**: el error de Meta aparece ahí (por ejemplo, plantilla no aprobada o número no permitido).

### 8.4 Notificaciones push (opcional)

Además de WhatsApp, la app puede mostrar una notificación en el celular o la computadora:

```bash
npx web-push generate-vapid-keys
```

La clave **pública** va en `.env.production` como `VITE_VAPID_PUBLIC_KEY`. Las dos, en Supabase:

```bash
npx supabase secrets set VAPID_PUBLIC_KEY=la-publica VAPID_PRIVATE_KEY=la-privada VAPID_SUBJECT=mailto:correo@equipo.com
```

y vuelve a ejecutar `npx supabase functions deploy send-reminders --no-verify-jwt`.

## 9. Subir y comprobar

```bash
git add -A
```

```bash
git commit -m "Conectar con Supabase"
```

```bash
git push
```

Cuando Vercel termine de publicar, revisa:

- [ ] La franja de "modo demostración" ya **no** aparece en el panel.
- [ ] **Entrar con Google** te devuelve a **Inicio**, que te pide completar tu perfil con tu celular.
- [ ] Con un recordatorio y **Recibir por WhatsApp** activado, llega el mensaje a tu celular.
- [ ] Haces una pausa guiada y aparece en **Mi progreso** desde otro dispositivo con la misma cuenta.
- [ ] Un integrante con rol admin ve el **Panel**; una cuenta normal no.
- [ ] En **Panel → Videos** agregas un video y aparece en **Videos** para todos.

## Si algo falla

| Lo que ves                                          | Qué revisar                                                                                                     |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| "Algo salió mal" con `permission denied for table`  | Ejecuta `supabase/migrations/20261216000100_permisos.sql` en el SQL Editor (paso 1)                             |
| "Algo salió mal" con `Could not find the table`     | Falta ejecutar algún archivo del paso 1, en orden                                                               |
| "Algo salió mal" con `Invalid API key`              | La clave del `.env` está incompleta: copia otra vez la Publishable key con el botón de copiar                   |
| En **Entrar** sale un recuadro rojo                 | Dice qué falta (Google sin activar, Client Secret, enlace vencido, límite de correos…). Corrige eso y reintenta |
| Google dice `redirect_uri_mismatch`                 | En Google, la URI de redirección debe ser exactamente `https://TU-PROYECTO.supabase.co/auth/v1/callback`        |
| Después de entrar vuelve a la portada o a localhost | **Site URL** y **Redirect URLs** del paso 4                                                                     |
| La app sigue en modo demostración                   | Que `.env.production` esté en la carpeta correcta, con los nombres exactos, y que Vercel haya vuelto a publicar |
| `npm run build` dice "clave SECRETA"                | Pegaste la service_role. Bórrala del `.env` y genera una nueva en Supabase (API Keys)                           |
| No llega el correo del enlace                       | Paso 6: configura SMTP propio                                                                                   |
| No ves el Panel                                     | Paso 7, y que hayas entrado al menos una vez antes de correr el SQL                                             |
| No llega el WhatsApp                                | Paso 8: logs de `send-reminders`, plantilla aprobada, y con número de prueba tu celular en la lista de 5        |
| El proyecto no responde tras días sin uso           | El plan gratis pausa proyectos inactivos: reactívalo desde el panel de Supabase                                 |

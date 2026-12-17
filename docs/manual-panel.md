# Manual del panel de administración · Vivir Mejor

El panel está en **/admin** (también en Mi perfil → «Panel de administración» y en el pie de página → «Equipo»).
Solo pueden entrar los integrantes del equipo con rol de administrador.

## 1. Entrar

1. Abre la app y toca **Entrar**.
2. Ingresa con tu cuenta de Google o pide un enlace a tu correo.
3. La primera vez, avisa al responsable técnico para que active tu rol (`admin`). Desde ese momento verás el
   enlace **Panel** en el menú.

## 2. Estadísticas

- **Usuarios registrados**, **pausas completadas**, **minutos activos** y **calificación promedio**.
- **Pausas completadas por día** de los últimos 14 días.
- **Rutinas más usadas** y una tabla de **calificaciones por rutina** (cuántas veces se calificó y el promedio).

Úsalas para el informe de la prueba piloto: cuántas pausas se completan y qué rutinas gustan más.

## 3. Rutinas

- **Nueva rutina**: nombre, descripción, duración (10 o 15 min), molestia que atiende, nivel, zona del cuerpo,
  lugares (casa, oficina, estudio) y de 3 a 5 ejercicios en orden.
  - Cada ejercicio tiene un **bloque de segundos** (lo que marca el temporizador). La suma de los bloques debe
    ser igual a la duración; el botón **Repartir el tiempo en partes iguales** lo calcula por ti.
- **Editar** (ícono de lápiz): cambia cualquier dato. Los cambios se ven en la app al guardar.
- **Ordenar** (flechas ↑ ↓): define el orden en la biblioteca.
- **Ocultar / mostrar** (ícono de ojo): una rutina oculta no aparece en la biblioteca ni en el diagnóstico,
  pero se conserva su historial. Es la forma segura de «quitar» una rutina.

El diagnóstico asigna la rutina automáticamente: primero la que atiende la molestia, luego la del tiempo
elegido y por último la del lugar. Asegúrate de que cada molestia tenga al menos una rutina visible de 10 y una
de 15 minutos.

## 4. Ejercicios

- **Nuevo ejercicio**: nombre, ilustración, pasos (uno por línea, máximo 6), si se mide en repeticiones o
  segundos y la cantidad, y una precaución.
- **Ilustración**: elige una de las figuras animadas incluidas o «Imagen propia (enlace)» y pega la dirección
  `https://` de una imagen (por ejemplo, subida a Supabase Storage o Google Drive público).
- Al editar un ejercicio se actualiza en todas las rutinas que lo usan.

## 5. Videos

Los videos de YouTube con pausas activas que se ven en **Inicio** y en **Videos**.

- **Nuevo video:** pega el enlace de YouTube (sirven `youtu.be/…`, `youtube.com/watch?v=…` y
  `youtube.com/shorts/…`), escribe el título como quieres que se vea y el canal como crédito al
  autor. Si el enlace es de un short, el formato «Video corto» se marca solo. Si el video está en
  otro idioma, márcalo: la app muestra la etiqueta «En inglés».
- **Orden:** con las flechas. En Inicio se ven los primeros 6; en la página Videos, todos.
- **Ocultar** (ojo): deja de verse en la app, pero no se borra. **Borrar** (papelera): lo quita para
  siempre (pide confirmación).
- La app no descarga los videos: los reproduce desde YouTube. Si el autor lo borra o no permite
  insertarlo, la tarjeta sigue con el botón para abrirlo en YouTube; en ese caso, ocúltalo.

## 6. Encuesta

- Lista de respuestas de la encuesta de satisfacción del piloto (P1, P2… corresponden a las preguntas listadas
  debajo de la tabla).
- **Descargar en Excel (CSV)**: descarga todas las respuestas. El archivo usa «;» como separador para que se
  abra con doble clic en Excel en español.
- El enlace para compartir con los participantes es **/encuesta**.

## 7. Recordatorios por WhatsApp

Son automáticos. Cada persona escribe sus nombres, apellidos y celular en **Mi perfil**, elige días y hora
en **Recordatorios** y activa **«Recibir por WhatsApp»**. A esa hora le llega a **su propio celular** un
mensaje desde el WhatsApp Business de Vivir Mejor, con su nombre. El equipo no tiene que enviar nada.

Si alguien dice que no le llega: que revise que su número esté bien en Mi perfil (se guarda como
+593 99 123 4567) y que el interruptor esté activado. Los errores de envío se ven en Supabase →
**Edge Functions → send-reminders → Logs**. La configuración de Meta está en `docs/supabase-paso-a-paso.md`,
paso 8.

**Botón «Activar recordatorios por WhatsApp».** Siempre aparece en Recordatorios. Con `VITE_WHATSAPP_NUMBER`
en `.env.production` abre el WhatsApp de Vivir Mejor (sin él, WhatsApp deja elegir el contacto) con un mensaje ya escrito con el nombre,
celular y horarios de la persona. Sirve, por ejemplo, para agregar ese número a la lista «Para» de Meta
mientras se usa el número de prueba (máximo 5 destinatarios).

## Preguntas frecuentes

- **¿Puedo borrar una rutina?** Ocúltala; así no se pierden las estadísticas de quienes la hicieron.
- **Un usuario quiere borrar sus datos.** Lo puede hacer solo desde Mi perfil → «Borrar mi cuenta».
- **No veo el panel.** Cierra sesión y vuelve a entrar después de que te activen el rol.

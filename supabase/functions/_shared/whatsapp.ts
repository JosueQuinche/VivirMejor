/**
 * Envío de recordatorios por la API oficial de WhatsApp (WhatsApp Cloud API de Meta).
 *
 * Meta solo permite que una empresa escriba primero con una PLANTILLA aprobada. La plantilla
 * (por defecto `recordatorio_pausa`, en español) debe tener exactamente una variable {{1}},
 * que se reemplaza por el nombre de la persona.
 *
 * Para probar con una plantilla sin variables (por ejemplo `hello_world` de Meta, en `en_US`),
 * guarda el secreto WHATSAPP_TEMPLATE_VARS=0: así el mensaje se envía sin el nombre.
 */

export interface WhatsAppConfig {
  token: string
  phoneNumberId: string
  template: string
  language: string
  apiVersion: string
  apiBase: string
  /** false si la plantilla no tiene la variable {{1}} (WHATSAPP_TEMPLATE_VARS=0). */
  withName: boolean
}

/** Lee la configuración de los secretos de la función. Sin token o número, WhatsApp queda apagado. */
export function whatsappConfig(get: (key: string) => string | undefined): WhatsAppConfig | null {
  // trim: un salto de línea pegado por error con el token hace que Meta lo rechace.
  const token = get('WHATSAPP_TOKEN')?.trim()
  const phoneNumberId = get('WHATSAPP_PHONE_NUMBER_ID')?.trim()
  if (!token || !phoneNumberId) return null
  return {
    token,
    phoneNumberId,
    template: get('WHATSAPP_TEMPLATE')?.trim() || 'recordatorio_pausa',
    language: get('WHATSAPP_TEMPLATE_LANG')?.trim() || 'es',
    apiVersion: get('WHATSAPP_API_VERSION') || 'v23.0',
    apiBase: get('WHATSAPP_API_BASE') || 'https://graph.facebook.com',
    withName: get('WHATSAPP_TEMPLATE_VARS')?.trim() !== '0',
  }
}

export function templateMessage(cfg: WhatsAppConfig, phone: string, name: string) {
  return {
    messaging_product: 'whatsapp',
    to: phone.replace(/^\+/, ''),
    type: 'template',
    template: {
      name: cfg.template,
      language: { code: cfg.language },
      ...(cfg.withName && {
        components: [{ type: 'body', parameters: [{ type: 'text', text: name.trim() || 'hola' }] }],
      }),
    },
  }
}

export interface SendResult {
  ok: boolean
  status: number
  error?: string
}

export async function sendWhatsApp(
  cfg: WhatsAppConfig,
  phone: string,
  name: string,
  fetchImpl: typeof fetch = fetch,
): Promise<SendResult> {
  try {
    const res = await fetchImpl(`${cfg.apiBase}/${cfg.apiVersion}/${cfg.phoneNumberId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(templateMessage(cfg, phone, name)),
    })
    if (res.ok) return { ok: true, status: res.status }
    const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null
    return { ok: false, status: res.status, error: body?.error?.message ?? res.statusText }
  } catch (err) {
    return { ok: false, status: 0, error: err instanceof Error ? err.message : String(err) }
  }
}

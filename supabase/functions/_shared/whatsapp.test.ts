import { describe, expect, it, vi } from 'vitest'
import { sendWhatsApp, templateMessage, whatsappConfig } from './whatsapp'

const env = (values: Record<string, string>) => (k: string) => values[k]

describe('whatsappConfig', () => {
  it('queda apagado sin token o sin número', () => {
    expect(whatsappConfig(env({}))).toBeNull()
    expect(whatsappConfig(env({ WHATSAPP_TOKEN: 't' }))).toBeNull()
  })
  it('usa la plantilla y el idioma por defecto', () => {
    const cfg = whatsappConfig(env({ WHATSAPP_TOKEN: 't', WHATSAPP_PHONE_NUMBER_ID: '123' }))!
    expect(cfg.template).toBe('recordatorio_pausa')
    expect(cfg.language).toBe('es')
    expect(cfg.withName).toBe(true)
  })
  it('quita espacios o saltos de línea pegados con el token', () => {
    const cfg = whatsappConfig(
      env({ WHATSAPP_TOKEN: '\nEAA123 ', WHATSAPP_PHONE_NUMBER_ID: ' 9 ' }),
    )!
    expect(cfg.token).toBe('EAA123')
    expect(cfg.phoneNumberId).toBe('9')
  })
  it('con WHATSAPP_TEMPLATE_VARS=0 envía una plantilla sin variables (hello_world)', () => {
    const cfg = whatsappConfig(
      env({
        WHATSAPP_TOKEN: 't',
        WHATSAPP_PHONE_NUMBER_ID: '1',
        WHATSAPP_TEMPLATE: 'hello_world',
        WHATSAPP_TEMPLATE_LANG: 'en_US',
        WHATSAPP_TEMPLATE_VARS: '0',
      }),
    )!
    expect(templateMessage(cfg, '+593961791009', 'Ana').template).toEqual({
      name: 'hello_world',
      language: { code: 'en_US' },
    })
  })
})

describe('sendWhatsApp', () => {
  const cfg = whatsappConfig(env({ WHATSAPP_TOKEN: 'tok', WHATSAPP_PHONE_NUMBER_ID: '123' }))!

  it('envía la plantilla al celular de la persona, con su nombre', async () => {
    const fetchMock = vi.fn(async () => new Response('{"messages":[{"id":"x"}]}', { status: 200 }))
    const result = await sendWhatsApp(cfg, '+593991234567', 'Ana', fetchMock)
    expect(result.ok).toBe(true)
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://graph.facebook.com/v23.0/123/messages')
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer tok')
    expect(JSON.parse(init.body as string)).toEqual(templateMessage(cfg, '+593991234567', 'Ana'))
    expect(JSON.parse(init.body as string).to).toBe('593991234567')
  })

  it('devuelve el error de Meta sin romperse', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response('{"error":{"message":"Template name does not exist"}}', { status: 404 }),
    )
    expect(await sendWhatsApp(cfg, '+593991234567', 'Ana', fetchMock)).toEqual({
      ok: false,
      status: 404,
      error: 'Template name does not exist',
    })
    const offline = vi.fn(async () => {
      throw new Error('network down')
    })
    expect((await sendWhatsApp(cfg, '+593991234567', '', offline)).error).toBe('network down')
  })
})

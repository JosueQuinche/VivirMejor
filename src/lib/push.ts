/** Notificaciones del navegador y suscripción Web Push (VAPID). */

export const notificationsSupported = () =>
  typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator

export const pushSupported = () => notificationsSupported() && 'PushManager' in window

function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4)
  const raw = atob((base64 + padding).replace(/-/g, '+').replace(/_/g, '/'))
  const out = new Uint8Array(new ArrayBuffer(raw.length))
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i)
  return out
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!notificationsSupported()) return 'denied'
  if (Notification.permission !== 'default') return Notification.permission
  return Notification.requestPermission()
}

/** Suscribe este dispositivo para recibir avisos aunque la app esté cerrada. */
export async function subscribeToPush(vapidPublicKey: string): Promise<PushSubscriptionJSON> {
  const registration = await navigator.serviceWorker.ready
  const existing = await registration.pushManager.getSubscription()
  const subscription =
    existing ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
    }))
  return subscription.toJSON()
}

export async function unsubscribeFromPush() {
  if (!pushSupported()) return
  const registration = await navigator.serviceWorker.ready
  const sub = await registration.pushManager.getSubscription()
  await sub?.unsubscribe()
}

/** Muestra un aviso desde la app (modo invitado o prueba). */
export async function showLocalNotification(title: string, body: string, url: string) {
  if (!notificationsSupported() || Notification.permission !== 'granted') return
  const registration = await navigator.serviceWorker.getRegistration()
  const options = {
    body,
    icon: '/icons/pwa-192.png',
    badge: '/icons/badge-96.png',
    tag: 'vivir-mejor',
    data: { url },
  }
  if (registration) await registration.showNotification(title, options)
  else new Notification(title, options)
}

/**
 * Saca el id de un enlace de YouTube: youtu.be/ID, youtube.com/watch?v=ID,
 * youtube.com/shorts/ID o youtube.com/embed/ID (con o sin ?si=…). Devuelve null si no es válido.
 */
export function youtubeId(url: string): string | null {
  let u: URL
  try {
    u = new URL(url.trim())
  } catch {
    return null
  }
  const host = u.hostname.replace(/^(www|m)\./, '')
  let id: string | null = null
  if (host === 'youtu.be') id = u.pathname.split('/')[1] ?? null
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const [, first, second] = u.pathname.split('/')
    if (first === 'watch') id = u.searchParams.get('v')
    else if (first === 'shorts' || first === 'embed' || first === 'live') id = second ?? null
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null
}

/** Miniatura pública del video (la sirve YouTube). */
export const youtubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`

/** Reproductor sin cookies de seguimiento hasta que la persona le da play. */
export const youtubeEmbed = (id: string) =>
  `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`

export const youtubeWatch = (id: string, short: boolean) =>
  short ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`

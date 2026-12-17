/**
 * Genera los íconos PNG de la PWA a partir del logo (usa el Chromium de Playwright).
 * Uso: npm run icons
 */
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'

// Playwright se usa solo para este script (no es dependencia de la app).
const { chromium } = createRequire(import.meta.url)('playwright')

const figure = (color) =>
  `<circle cx="24" cy="13" r="4.5" fill="${color}"/><path d="M14 22c4 2.5 7 3.5 10 3.5S30 24.5 34 22M24 25.5V33m0 0-6 7m6-7 6 7" stroke="${color}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`

const icons = [
  // ícono normal: esquinas redondeadas
  {
    file: 'public/icons/pwa-192.png',
    size: 192,
    svg: `<rect width="48" height="48" rx="11" fill="#0f766e"/>${figure('#f2fbf8')}`,
  },
  {
    file: 'public/icons/pwa-512.png',
    size: 512,
    svg: `<rect width="48" height="48" rx="11" fill="#0f766e"/>${figure('#f2fbf8')}`,
  },
  // maskable: fondo completo y figura dentro de la zona segura (80 %)
  {
    file: 'public/icons/pwa-maskable-512.png',
    size: 512,
    svg: `<rect width="48" height="48" fill="#0f766e"/><g transform="translate(7.2 7.2) scale(0.7)">${figure('#f2fbf8')}</g>`,
  },
  {
    file: 'public/apple-touch-icon.png',
    size: 180,
    svg: `<rect width="48" height="48" fill="#0f766e"/><g transform="translate(4.8 4.8) scale(0.8)">${figure('#f2fbf8')}</g>`,
  },
  // insignia monocroma de Android para la barra de notificaciones
  { file: 'public/icons/badge-96.png', size: 96, svg: figure('#ffffff'), transparent: true },
]

mkdirSync('public/icons', { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage()
for (const icon of icons) {
  await page.setViewportSize({ width: icon.size, height: icon.size })
  await page.setContent(
    `<html><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="${icon.size}" height="${icon.size}">${icon.svg}</svg></body></html>`,
  )
  await page.screenshot({ path: icon.file, omitBackground: true })
  console.log('✓', icon.file)
}
await browser.close()

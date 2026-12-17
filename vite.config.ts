/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { viteSingleFile } from 'vite-plugin-singlefile'

/**
 * Vista previa en un solo HTML (npm run build:preview): todo queda dentro de un archivo que se abre
 * con doble clic. Quita del HTML lo que solo sirve en la app publicada (íconos externos y manifiesto).
 */
function previewHtml(): Plugin {
  const favicon = `data:image/svg+xml,${encodeURIComponent(
    readFileSync(path.resolve(import.meta.dirname, 'public/favicon.svg'), 'utf8'),
  )}`
  return {
    name: 'vivir-mejor-preview-html',
    transformIndexHtml(html) {
      return html
        .replace('href="/favicon.svg"', `href="${favicon}"`)
        .replace(/\s*<link rel="apple-touch-icon"[^>]*>/, '')
        .replace(
          '</title>',
          '</title>\n    <meta name="claude:search" content="Vista previa navegable de Vivir Mejor, una app web de pausas activas de 10 a 15 minutos. Incluye diagnóstico rápido, biblioteca de rutinas, rutina guiada con temporizador, progreso con racha y logros, recordatorios y panel de administración, con datos de ejemplo. Diseño verde azulado, modo claro y oscuro." />',
        )
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const preview = mode === 'preview-single'
  return {
    plugins: [
      react(),
      tailwindcss(),
      preview
        ? [viteSingleFile({ removeViteModuleLoader: true }), previewHtml()]
        : VitePWA({
            // Service worker propio (src/sw.ts): caché de la app + notificaciones push.
            strategies: 'injectManifest',
            srcDir: 'src',
            filename: 'sw.ts',
            registerType: 'autoUpdate',
            injectRegister: false,
            includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
            manifest: {
              name: 'Vivir Mejor · Pausas activas',
              short_name: 'Vivir Mejor',
              description:
                'Pausas activas de 10 a 15 minutos adaptadas a tu lugar, tu tiempo y tu molestia principal.',
              lang: 'es',
              start_url: '/',
              scope: '/',
              display: 'standalone',
              orientation: 'portrait',
              theme_color: '#0f766e',
              background_color: '#f7faf9',
              categories: ['health', 'fitness', 'lifestyle'],
              icons: [
                { src: '/icons/pwa-192.png', sizes: '192x192', type: 'image/png' },
                { src: '/icons/pwa-512.png', sizes: '512x512', type: 'image/png' },
                {
                  src: '/icons/pwa-maskable-512.png',
                  sizes: '512x512',
                  type: 'image/png',
                  purpose: 'maskable',
                },
              ],
              shortcuts: [
                { name: 'Mi rutina', url: '/diagnostico', description: 'Diagnóstico rápido' },
                { name: 'Mi progreso', url: '/progreso' },
              ],
            },
            injectManifest: {
              globPatterns: ['**/*.{js,css,html,svg,png,woff2,webmanifest}'],
            },
            devOptions: { enabled: false, type: 'module' },
          }),
    ],
    // npm run dev abre el navegador directo en Inicio.
    server: { open: '/' },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
        ...(preview && {
          'virtual:pwa-register': path.resolve(
            import.meta.dirname,
            './src/preview/pwaRegisterStub.ts',
          ),
          '@supabase/supabase-js': path.resolve(
            import.meta.dirname,
            './src/preview/supabaseStub.ts',
          ),
        }),
      },
    },
    build: preview
      ? { outDir: 'dist-preview', emptyOutDir: true, copyPublicDir: false }
      : undefined,
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}', 'supabase/functions/**/*.test.ts'],
    },
  }
})

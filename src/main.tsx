import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Analytics } from '@vercel/analytics/react'
import { LazyMotion } from 'framer-motion'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { registerSW } from 'virtual:pwa-register'
import { Toaster } from '@/components/ui/sonner'
import { AuthProvider } from '@/providers/AuthProvider'
import { ThemeProvider } from '@/providers/ThemeProvider'
import { seedPreviewData } from '@/preview/demoData'
import { router } from './router'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false },
  },
})

const isPreview = import.meta.env.MODE === 'preview-single'
if (isPreview) seedPreviewData()
else registerSW({ immediate: true })

const loadMotion = () => import('@/lib/motionFeatures').then((mod) => mod.default)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <LazyMotion features={loadMotion} strict>
            <RouterProvider router={router} />
          </LazyMotion>
          <Toaster />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
    {!isPreview && <Analytics />}
  </StrictMode>,
)

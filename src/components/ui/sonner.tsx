import { Toaster as Sonner } from 'sonner'
import { useTheme } from '@/providers/ThemeProvider'

function Toaster() {
  const { resolved } = useTheme()
  return (
    <Sonner
      theme={resolved}
      position="top-center"
      richColors
      closeButton
      toastOptions={{ className: 'font-sans rounded-xl' }}
    />
  )
}

export { Toaster }

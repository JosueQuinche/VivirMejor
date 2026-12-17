import { Compass } from 'lucide-react'
import { Link } from 'react-router'
import { Container, EmptyState } from '@/components/States'
import { Button } from '@/components/ui/button'

export default function NotFoundPage() {
  return (
    <Container>
      <EmptyState icon={Compass} title="No encontramos esta página">
        <p>Puede que el enlace esté incompleto o que la página ya no exista.</p>
        <Button asChild className="mt-4">
          <Link to="/">Ir al inicio</Link>
        </Button>
      </EmptyState>
    </Container>
  )
}

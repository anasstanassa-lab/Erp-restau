import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui'

function ForbiddenPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 px-6">
      <ShieldAlert className="mb-4 h-16 w-16 text-primary" />
      <h1 className="text-2xl font-bold text-foreground">Accès refusé</h1>
      <p className="mt-2 max-w-md text-center text-muted-foreground">
        Vous n&apos;avez pas les droits nécessaires pour accéder à cette application client.
      </p>
      <Link to="/" className="mt-8">
        <Button variant="outline">Retour à l&apos;accueil</Button>
      </Link>
    </div>
  )
}

export default ForbiddenPage

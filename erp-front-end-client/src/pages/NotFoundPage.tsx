import { Link } from 'react-router-dom'
import { FileQuestion } from 'lucide-react'
import { Button } from '@/components/ui'

function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 px-6">
      <FileQuestion className="mb-4 h-16 w-16 text-muted-foreground/60" />
      <h1 className="text-2xl font-bold text-foreground">Page introuvable</h1>
      <p className="mt-2 max-w-md text-center text-muted-foreground">
        La ressource demandée n&apos;existe pas ou a été déplacée.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/">
          <Button variant="outline">Accueil</Button>
        </Link>
        <Link to="/menu">
          <Button>Voir le menu</Button>
        </Link>
      </div>
    </div>
  )
}

export default NotFoundPage

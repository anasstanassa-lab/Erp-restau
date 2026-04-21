import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import AppLayout from '@/components/layout/AppLayout'
import { Button, Card, CardBody, Skeleton } from '@/components/ui'
import { useFavoritesQuery, useRemoveFavoriteMutation } from '@/hooks/useProfile'
import { formatPrice } from '@/utils/formatCurrency'
import { handleApiError } from '@/utils/handleApiError'
import { ErrorState } from '@/components/shared/ErrorState'
import { EmptyState } from '@/components/shared/EmptyState'
import { toast } from 'sonner'

function FavoritesPage() {
  const favoritesQuery = useFavoritesQuery()
  const removeMutation = useRemoveFavoriteMutation()

  const items = favoritesQuery.data ?? []

  return (
    <AppLayout>
      <section className="space-y-6">
        <header>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Favoris</h1>
          <p className="text-sm text-gray-500">Vos plats enregistrés.</p>
        </header>

        {favoritesQuery.isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-2xl" />
            ))}
          </div>
        ) : favoritesQuery.isError ? (
          <ErrorState
            message={handleApiError(favoritesQuery.error, 'Impossible de charger les favoris.')}
            onRetry={() => void favoritesQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Aucun favori"
            description="Ajoutez des plats depuis le menu."
            actionLabel="Voir le menu"
            actionTo="/menu"
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <Card key={item.id} className="overflow-hidden rounded-2xl shadow-sm transition-shadow hover:shadow-md">
                <CardBody className="space-y-3">
                  <h3 className="font-semibold text-gray-900">{item.name}</h3>
                  <p className="text-lg font-semibold text-primary">{formatPrice(item.price)}</p>
                  <div className="flex gap-2">
                    <Link to={`/menu/${item.id}`} className="flex-1">
                      <Button variant="outline" className="w-full" size="sm">
                        Voir
                      </Button>
                    </Link>
                    <Button
                      variant="danger"
                      size="sm"
                      isLoading={removeMutation.isPending}
                      onClick={() =>
                        removeMutation.mutate(item.id, {
                          onSuccess: () => toast.success('Retiré des favoris'),
                          onError: (e) => toast.error(handleApiError(e)),
                        })
                      }
                    >
                      Retirer
                    </Button>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        )}
      </section>
    </AppLayout>
  )
}

export default FavoritesPage

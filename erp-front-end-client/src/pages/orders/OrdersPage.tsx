import { Link } from 'react-router-dom'
import { Clock3, PackageSearch } from 'lucide-react'
import AppLayout from '@/components/layout/AppLayout'
import { Badge, Card, CardBody, Skeleton } from '@/components/ui'
import { useOrderHistoryQuery } from '@/hooks/useOrders'
import { OrderStatus } from '@/types/api.types'
import { formatPrice, formatDate, handleApiError } from '@/utils'
import { ErrorState } from '@/components/shared/ErrorState'
import { EmptyState } from '@/components/shared/EmptyState'

const statusLabel: Partial<Record<OrderStatus, string>> = {
  PENDING: 'En attente',
  PREPARING: 'En préparation',
  READY: 'Prête',
  DELIVERED: 'Livrée',
  CANCELLED: 'Annulée',
}

function statusVariant(
  status: OrderStatus
): 'warning' | 'primary' | 'success' | 'danger' | 'gray' | 'info' {
  switch (status) {
    case 'PENDING':
      return 'warning'
    case 'PREPARING':
      return 'info'
    case 'READY':
      return 'primary'
    case 'DELIVERED':
      return 'success'
    case 'CANCELLED':
      return 'danger'
    default:
      return 'gray'
  }
}

function OrdersPage() {
  const ordersQuery = useOrderHistoryQuery()

  const orders = ordersQuery.data ?? []

  return (
    <AppLayout>
      <section className="space-y-6">
        <header>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Mes commandes</h1>
          <p className="text-sm text-gray-500">Historique et statut de vos commandes.</p>
        </header>

        {ordersQuery.isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
        ) : ordersQuery.isError ? (
          <ErrorState
            message={handleApiError(ordersQuery.error, 'Impossible de charger vos commandes.')}
            onRetry={() => void ordersQuery.refetch()}
          />
        ) : orders.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title="Aucune commande"
            description={"Vous n'avez pas encore passé de commande."}
            actionLabel="Voir le menu"
            actionTo="/menu"
          />
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const label = statusLabel[order.status] ?? order.status
              return (
                <Card key={order.id} className="rounded-2xl shadow-sm transition-shadow hover:shadow-md">
                  <CardBody className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm text-gray-500">
                          Commande #{order.orderNumber ?? order.id.slice(-8).toUpperCase()}
                        </p>
                        <h3 className="text-lg font-semibold text-gray-900">{formatPrice(order.total)}</h3>
                      </div>
                      <Badge variant={statusVariant(order.status)}>{label}</Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock3 className="h-4 w-4" /> {formatDate(order.createdAt)}
                      </span>
                      <span>{order.items.length} article(s)</span>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <Link
                        to={`/orders/${order.id}`}
                        className="text-sm font-medium text-primary hover:text-primary/90"
                      >
                        Voir le détail
                      </Link>
                      <Link
                        to={`/orders/track/${order.id}`}
                        className="text-sm font-medium text-gray-600 hover:text-gray-800"
                      >
                        Suivre
                      </Link>
                    </div>
                  </CardBody>
                </Card>
              )
            })}
          </div>
        )}
      </section>
    </AppLayout>
  )
}

export default OrdersPage

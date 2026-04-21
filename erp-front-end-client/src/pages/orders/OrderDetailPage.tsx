import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import AppLayout from '@/components/layout/AppLayout'
import { Badge, Card, CardBody, Skeleton } from '@/components/ui'
import { useOrderQuery } from '@/hooks/useOrders'
import { useOrderPaymentsQuery } from '@/hooks/usePayments'
import { OrderStatus, PaymentStatus } from '@/types/api.types'
import { formatPrice, formatDate, handleApiError, toNumber } from '@/utils'
import { ErrorState } from '@/components/shared/ErrorState'

const FLOW: OrderStatus[] = ['PENDING', 'PREPARING', 'READY', 'DELIVERED']

const statusLabel: Partial<Record<OrderStatus, string>> = {
  PENDING: 'En attente',
  PREPARING: 'En préparation',
  READY: 'Prête',
  DELIVERED: 'Livrée',
  CANCELLED: 'Annulée',
}

function orderStepIndex(status: OrderStatus): number {
  const i = FLOW.indexOf(status)
  return i >= 0 ? i : 0
}

const payLabel: Partial<Record<PaymentStatus, string>> = {
  PENDING: 'En attente',
  PAID: 'Payé',
  FAILED: 'Échoué',
  REFUNDED: 'Remboursé',
}

function payVariant(status: PaymentStatus): 'warning' | 'success' | 'danger' | 'gray' {
  if (status === 'PAID') {
    return 'success'
  }
  if (status === 'PENDING') {
    return 'warning'
  }
  if (status === 'FAILED') {
    return 'danger'
  }
  return 'gray'
}

function OrderDetailPage() {
  const { orderId = '' } = useParams<{ orderId: string }>()
  const orderQuery = useOrderQuery(orderId)
  const paymentsQuery = useOrderPaymentsQuery(orderId)

  const order = orderQuery.data
  const payments = paymentsQuery.data ?? []

  if (orderQuery.isLoading) {
    return (
      <AppLayout>
        <div className="space-y-4">
          <Skeleton className="h-8 w-48 rounded-lg" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </AppLayout>
    )
  }

  if (orderQuery.isError || !order) {
    return (
      <AppLayout>
        <div className="space-y-4">
          <Link
            to="/orders"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/90"
          >
            <ArrowLeft className="h-4 w-4" /> Retour aux commandes
          </Link>
          <ErrorState
            message={handleApiError(orderQuery.error, 'Impossible de charger la commande.')}
            onRetry={() => void orderQuery.refetch()}
          />
        </div>
      </AppLayout>
    )
  }

  const step = orderStepIndex(order.status)
  const cancelled = order.status === 'CANCELLED'

  return (
    <AppLayout>
      <section className="space-y-6">
        <Link
          to="/orders"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/90"
        >
          <ArrowLeft className="h-4 w-4" /> Retour aux commandes
        </Link>

        <Card className="rounded-2xl shadow-sm">
          <CardBody className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-gray-500">
                  Commande #{order.orderNumber ?? order.id.slice(-8).toUpperCase()}
                </p>
                <h1 className="text-2xl font-bold text-gray-900">{formatPrice(order.total)}</h1>
                <p className="text-sm text-gray-500">Créée le {formatDate(order.createdAt)}</p>
              </div>
              <Badge variant={cancelled ? 'danger' : 'primary'}>
                {statusLabel[order.status] ?? order.status}
              </Badge>
            </div>

            {!cancelled ? (
              <div>
                <h2 className="mb-3 text-sm font-semibold text-gray-700">Statut</h2>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {FLOW.map((s, index) => {
                    const completed = step >= index
                    return (
                      <div
                        key={s}
                        className={`rounded-xl border px-3 py-2 text-center text-xs font-medium ${
                          completed
                            ? 'border-primary/20 bg-primary/10 text-primary'
                            : 'border-gray-200 bg-white text-gray-400'
                        }`}
                      >
                        {statusLabel[s]}
                      </div>
                    )
                  })}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                Cette commande a été annulée.
              </div>
            )}

            <div>
              <h2 className="mb-3 text-lg font-semibold text-gray-900">Articles</h2>
              <div className="space-y-2">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{item.menuItem.name}</p>
                      <p className="text-gray-500">Quantité : {item.quantity}</p>
                    </div>
                    <p className="font-semibold text-gray-900">
                      {formatPrice(toNumber(item.unitPrice ?? item.price ?? 0) * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="rounded-2xl shadow-sm">
          <CardBody className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Paiements</h2>
            {paymentsQuery.isLoading ? (
              <Skeleton className="h-20 w-full rounded-xl" />
            ) : paymentsQuery.isError ? (
              <p className="text-sm text-gray-500">
                {handleApiError(paymentsQuery.error, 'Paiements indisponibles.')}
              </p>
            ) : payments.length === 0 ? (
              <p className="text-sm text-gray-500">Aucun paiement enregistré pour cette commande.</p>
            ) : (
              <ul className="space-y-3">
                {payments.map((p) => (
                  <li
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{formatPrice(p.amount)}</p>
                      <p className="text-xs text-gray-500">{formatDate(p.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-600">{p.paymentMethod ?? p.method ?? '—'}</span>
                      <Badge variant={payVariant(p.status)}>{payLabel[p.status] ?? p.status}</Badge>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      </section>
    </AppLayout>
  )
}

export default OrderDetailPage

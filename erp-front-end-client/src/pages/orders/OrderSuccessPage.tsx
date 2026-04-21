import { Link, useParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, Package } from 'lucide-react'
import AppLayout from '@/components/layout/AppLayout'
import { Button, Card, CardBody, Skeleton } from '@/components/ui'
import { useOrderQuery } from '@/hooks/useOrders'
import { formatPrice, formatDate, handleApiError, toNumber } from '@/utils'
import { ErrorState } from '@/components/shared/ErrorState'

function OrderSuccessPage() {
  const { orderId = '' } = useParams<{ orderId: string }>()
  const reduce = useReducedMotion()
  const orderQuery = useOrderQuery(orderId)
  const order = orderQuery.data

  return (
    <AppLayout>
      <section className="mx-auto max-w-lg space-y-8 text-center">
        <motion.div
          initial={reduce ? false : { scale: 0, opacity: 0 }}
          animate={reduce ? undefined : { scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green-100"
        >
          <CheckCircle2 className="h-14 w-14 text-green-600" strokeWidth={2} />
        </motion.div>

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Commande confirmée</h1>
          <p className="mt-2 text-sm text-gray-600">Merci ! Votre commande a bien été enregistrée.</p>
        </div>

        {orderQuery.isLoading ? (
          <Skeleton className="h-40 w-full rounded-2xl" />
        ) : orderQuery.isError || !order ? (
          <ErrorState
            message={handleApiError(orderQuery.error, 'Impossible de charger le récapitulatif.')}
            onRetry={() => void orderQuery.refetch()}
          />
        ) : (
          <Card className="rounded-2xl text-left shadow-sm">
            <CardBody className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-gray-500">Commande</span>
                <span className="font-mono text-sm font-semibold text-gray-900">
                  #{order.orderNumber ?? order.id.slice(-8).toUpperCase()}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-sm text-gray-600">
                <span>{formatDate(order.createdAt)}</span>
                <span className="font-semibold text-primary">{formatPrice(order.total)}</span>
              </div>
              <ul className="space-y-2 border-t border-gray-100 pt-3 text-sm">
                {order.items.map((line) => (
                  <li key={line.id} className="flex justify-between gap-2 text-gray-700">
                    <span>
                      {line.menuItem.name} × {line.quantity}
                    </span>
                    <span className="shrink-0 text-gray-900">
                      {formatPrice(toNumber(line.unitPrice ?? line.price ?? 0) * line.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link to={`/orders/track/${orderId}`} className="sm:flex-1 sm:max-w-xs">
            <Button className="w-full gap-2 rounded-xl" variant="primary">
              <Package className="h-4 w-4" />
              Suivre ma commande
            </Button>
          </Link>
          <Link to="/orders" className="sm:flex-1 sm:max-w-xs">
            <Button variant="outline" className="w-full rounded-xl">
              Voir mes commandes
            </Button>
          </Link>
        </div>
      </section>
    </AppLayout>
  )
}

export default OrderSuccessPage

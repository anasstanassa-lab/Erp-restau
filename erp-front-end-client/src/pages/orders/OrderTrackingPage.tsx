import { Link, useParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import AppLayout from '@/components/layout/AppLayout'
import { Card, CardBody, Skeleton } from '@/components/ui'
import { useOrderQuery, useOrderTrackingQuery } from '@/hooks/useOrders'
import { OrderStatus } from '@/types/api.types'
import { formatPrice, formatDate, handleApiError, toNumber } from '@/utils'
import { ErrorState } from '@/components/shared/ErrorState'

const FLOW: { status: OrderStatus; label: string }[] = [
  { status: 'PENDING', label: 'En attente' },
  { status: 'PREPARING', label: 'En préparation' },
  { status: 'READY', label: 'Prête' },
  { status: 'DELIVERED', label: 'Livrée' },
]

function stepIndex(status: OrderStatus): number {
  const i = FLOW.findIndex((s) => s.status === status)
  if (i >= 0) {
    return i
  }
  if (status === 'CANCELLED') {
    return -1
  }
  return 0
}

function OrderTrackingPage() {
  const { orderId = '' } = useParams<{ orderId: string }>()
  const prefersReducedMotion = useReducedMotion()
  const orderQuery = useOrderQuery(orderId)
  const trackingQuery = useOrderTrackingQuery(orderId)

  const order = orderQuery.data
  const tracking = trackingQuery.data
  const status = (tracking?.status ?? order?.status ?? 'PENDING') as OrderStatus
  const current = stepIndex(status)
  const estimated = typeof tracking?.estimatedMinutes === 'number' ? tracking.estimatedMinutes : undefined

  const backendSteps =
    Array.isArray(tracking?.steps) && tracking.steps.length > 0
      ? tracking.steps.map((s) => ({
          label: typeof s.label === 'string' ? s.label : 'Étape',
          completed: Boolean(s.completed),
        }))
      : null

  return (
    <AppLayout>
      <section className="space-y-6">
        <Link
          to="/orders"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/90"
        >
          <ArrowLeft className="h-4 w-4" />
          Mes commandes
        </Link>

        <header>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Suivi de commande</h1>
          <p className="text-sm text-gray-500">Statut en temps réel de votre commande.</p>
        </header>

        {orderQuery.isLoading || trackingQuery.isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-48 w-full rounded-2xl" />
          </div>
        ) : orderQuery.isError && trackingQuery.isError ? (
          <ErrorState
            message={handleApiError(trackingQuery.error ?? orderQuery.error, 'Impossible de charger le suivi.')}
            onRetry={() => {
              void orderQuery.refetch()
              void trackingQuery.refetch()
            }}
          />
        ) : (
          <>
            {status === 'CANCELLED' ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                Cette commande a été annulée.
              </div>
            ) : backendSteps ? (
              <Card className="rounded-2xl shadow-sm">
                <CardBody className="space-y-4">
                  <h2 className="text-lg font-semibold text-gray-900">Progression</h2>
                  <ol className="space-y-3">
                    {backendSteps.map((s, i) => (
                      <li key={i} className="flex items-center gap-3">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            s.completed ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {i + 1}
                        </span>
                        <span className={s.completed ? 'font-medium text-gray-900' : 'text-gray-500'}>
                          {s.label}
                        </span>
                      </li>
                    ))}
                  </ol>
                  {estimated != null ? (
                    <p className="text-sm text-gray-600">
                      Temps estimé : environ <strong>{estimated}</strong> min
                    </p>
                  ) : null}
                </CardBody>
              </Card>
            ) : (
              <Card className="rounded-2xl shadow-sm">
                <CardBody className="space-y-6">
                  <h2 className="text-lg font-semibold text-gray-900">Progression</h2>
                  <div className="relative">
                    <div className="absolute left-0 right-0 top-4 h-0.5 bg-gray-200" />
                    <motion.div
                      className="absolute left-0 top-4 h-0.5 bg-primary"
                      initial={false}
                      animate={{
                        width: `${current < 0 ? 0 : (current / Math.max(1, FLOW.length - 1)) * 100}%`,
                      }}
                      transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.4 }}
                    />
                    <div className="relative flex justify-between">
                      {FLOW.map((step, i) => {
                        const done = current >= i
                        return (
                          <div key={step.status} className="flex max-w-[25%] flex-col items-center text-center">
                            <motion.span
                              className={`z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                                done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                              }`}
                              animate={
                                prefersReducedMotion ? undefined : done ? { scale: [1, 1.08, 1] } : undefined
                              }
                              transition={{ duration: 0.35 }}
                            >
                              {i + 1}
                            </motion.span>
                            <span className="mt-2 text-[10px] font-medium text-gray-600 sm:text-xs">
                              {step.label}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                  {estimated != null ? (
                    <p className="text-center text-sm text-gray-600">
                      Temps estimé : environ <strong>{estimated}</strong> min
                    </p>
                  ) : null}
                </CardBody>
              </Card>
            )}

            {order ? (
              <Card className="rounded-2xl shadow-sm">
                <CardBody className="space-y-3">
                  <div className="flex flex-wrap justify-between gap-2">
                    <div>
                      <p className="text-sm text-gray-500">Commande</p>
                      <p className="font-semibold text-gray-900">
                        #{order.orderNumber ?? order.id.slice(-8).toUpperCase()}
                      </p>
                      <p className="text-xs text-gray-500">{formatDate(order.createdAt)}</p>
                    </div>
                    <p className="text-lg font-bold text-primary">{formatPrice(order.total)}</p>
                  </div>
                  <ul className="space-y-2 border-t border-gray-100 pt-3 text-sm">
                    {order.items.map((line) => (
                      <li key={line.id} className="flex justify-between gap-2">
                        <span className="text-gray-700">
                          {line.menuItem.name} × {line.quantity}
                        </span>
                        <span className="text-gray-900">
                          {formatPrice(toNumber(line.unitPrice ?? line.price ?? 0) * line.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardBody>
              </Card>
            ) : null}
          </>
        )}
      </section>
    </AppLayout>
  )
}

export default OrderTrackingPage

import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { Badge, Card, CardBody, Skeleton } from '@/components/ui'
import { useMyPaymentsQuery } from '@/hooks/usePayments'
import { useInvoicesQuery } from '@/hooks/useProfile'
import { Invoice, PaymentStatus } from '@/types/api.types'
import { formatPrice, formatDate, handleApiError } from '@/utils'
import { ErrorState } from '@/components/shared/ErrorState'
import { EmptyState } from '@/components/shared/EmptyState'
import { CreditCard, FileText } from 'lucide-react'

const statusLabel: Partial<Record<PaymentStatus, string>> = {
  PENDING: 'En attente',
  PAID: 'Payé',
  FAILED: 'Échoué',
  REFUNDED: 'Remboursé',
  COMPLETED: 'Payé',
}

function payVariant(status: PaymentStatus): 'warning' | 'success' | 'danger' | 'gray' {
  if (status === 'PAID' || status === 'COMPLETED') {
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

type TabKey = 'payments' | 'invoices'

function PaymentsPage() {
  const [tab, setTab] = useState<TabKey>('payments')
  const paymentsQuery = useMyPaymentsQuery()
  const invoicesQuery = useInvoicesQuery()

  const payments = paymentsQuery.data ?? []
  const invoices = invoicesQuery.data ?? []

  return (
    <AppLayout>
      <section className="space-y-6">
        <header>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Paiements</h1>
          <p className="text-sm text-gray-500">Historique des paiements et factures.</p>
        </header>

        <div className="flex gap-2 rounded-xl bg-gray-100 p-1">
          <button
            type="button"
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium ${
              tab === 'payments' ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground'
            }`}
            onClick={() => setTab('payments')}
          >
            <CreditCard className="h-4 w-4" />
            Paiements
          </button>
          <button
            type="button"
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium ${
              tab === 'invoices' ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground'
            }`}
            onClick={() => setTab('invoices')}
          >
            <FileText className="h-4 w-4" />
            Factures
          </button>
        </div>

        {tab === 'payments' ? (
          paymentsQuery.isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full rounded-xl" />
              ))}
            </div>
          ) : paymentsQuery.isError ? (
            <ErrorState
              message={handleApiError(paymentsQuery.error, 'Impossible de charger les paiements.')}
              onRetry={() => void paymentsQuery.refetch()}
            />
          ) : payments.length === 0 ? (
            <EmptyState
              icon={CreditCard}
              title="Aucun paiement"
              description={"Vous n'avez pas encore de paiement enregistré."}
              actionLabel="Voir le menu"
              actionTo="/menu"
            />
          ) : (
            <Card className="rounded-2xl shadow-sm">
              <CardBody className="overflow-x-auto p-0 sm:p-6">
                <table className="min-w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Référence</th>
                      <th className="px-4 py-3">Montant</th>
                      <th className="px-4 py-3">Statut</th>
                      <th className="px-4 py-3">Méthode</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((payment) => (
                      <tr key={payment.id} className="border-b border-gray-100">
                        <td className="px-4 py-3 text-gray-700">{formatDate(payment.createdAt)}</td>
                        <td className="px-4 py-3 font-mono text-xs text-gray-600">
                          #{payment.id.slice(-10).toUpperCase()}
                        </td>
                        <td className="px-4 py-3 font-semibold text-gray-900">{formatPrice(payment.amount)}</td>
                        <td className="px-4 py-3">
                          <Badge variant={payVariant(payment.status)}>
                            {statusLabel[payment.status] ?? payment.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-gray-700">
                          {payment.paymentMethod ?? payment.method ?? '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardBody>
            </Card>
          )
        ) : invoicesQuery.isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        ) : invoicesQuery.isError ? (
          <ErrorState
            message={handleApiError(invoicesQuery.error, 'Impossible de charger les factures.')}
            onRetry={() => void invoicesQuery.refetch()}
          />
        ) : invoices.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="Aucune facture"
            description="Aucune facture disponible pour le moment."
            actionLabel="Mes commandes"
            actionTo="/orders"
          />
        ) : (
          <Card className="rounded-2xl shadow-sm">
            <CardBody className="overflow-x-auto p-0 sm:p-6">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Référence</th>
                    <th className="px-4 py-3">Montant</th>
                    <th className="px-4 py-3">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv: Invoice) => (
                    <tr key={inv.id} className="border-b border-gray-100">
                      <td className="px-4 py-3 text-gray-700">{formatDate(inv.createdAt)}</td>
                      <td className="px-4 py-3 font-mono text-xs text-gray-600">
                        {inv.reference ?? `#${inv.id.slice(-8).toUpperCase()}`}
                      </td>
                      <td className="px-4 py-3 font-semibold text-gray-900">{formatPrice(inv.amount)}</td>
                      <td className="px-4 py-3 text-gray-700">{inv.status ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardBody>
          </Card>
        )}
      </section>
    </AppLayout>
  )
}

export default PaymentsPage

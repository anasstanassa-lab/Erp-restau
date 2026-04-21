import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, useReducedMotion } from 'framer-motion'
import { Gift, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import AppLayout from '@/components/layout/AppLayout'
import { Badge, Button, Card, CardBody, Input, Skeleton } from '@/components/ui'
import { useLoyaltyQuery, useRedeemPointsMutation } from '@/hooks/useLoyalty'
import { formatDate, handleApiError } from '@/utils'
import { ErrorState } from '@/components/shared/ErrorState'

/** API `RedeemRewardDto` : champ `quantity` (nombre d’échanges), pas `points`. */
const redeemSchema = z.object({
  quantity: z.coerce.number().int().min(1, 'Minimum 1'),
})

type RedeemForm = z.infer<typeof redeemSchema>

function LoyaltyPage() {
  const accountQuery = useLoyaltyQuery()
  const redeemMutation = useRedeemPointsMutation()
  const prefersReducedMotion = useReducedMotion()

  const account = accountQuery.data
  const transactions = account?.transactions ?? []
  const nextThreshold = account?.nextLevelAt ?? account?.nextLevelThreshold
  const progress =
    nextThreshold && account
      ? Math.min(100, Math.round((account.points / nextThreshold) * 100))
      : 0

  const form = useForm<RedeemForm>({
    resolver: zodResolver(redeemSchema),
    defaultValues: { quantity: 1 },
  })

  const onRedeem = (values: RedeemForm) => {
    const pts = account?.points ?? 0
    if (pts <= 0) {
      toast.error('Solde insuffisant : vous n’avez pas de points à échanger.')
      return
    }
    redeemMutation.mutate(
      { quantity: values.quantity },
      {
        onSuccess: (res) => {
          const discount =
            res && typeof res === 'object' && 'discount' in res && typeof res.discount === 'number'
              ? res.discount
              : undefined
          toast.success(
            discount != null
              ? `Échange effectué. Réduction : ${discount.toFixed(2)} €`
              : 'Points échangés avec succès.'
          )
          form.reset({ quantity: 1 })
        },
        onError: (err) => toast.error(handleApiError(err)),
      }
    )
  }

  return (
    <AppLayout>
      <section className="space-y-6">
        <header>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Fidélité</h1>
          <p className="text-sm text-gray-500">Vos points, votre niveau et vos mouvements.</p>
        </header>

        {accountQuery.isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-40 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
          </div>
        ) : accountQuery.isError ? (
          <ErrorState
            message={handleApiError(accountQuery.error, 'Impossible de charger le programme fidélité.')}
            onRetry={() => void accountQuery.refetch()}
          />
        ) : account ? (
          <>
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="overflow-hidden rounded-2xl border-primary/15 bg-gradient-to-br from-accent via-background to-amber-50/80 shadow-sm">
                <CardBody className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                        <Gift className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Votre niveau</p>
                        <p className="text-xl font-bold text-gray-900">{account.level}</p>
                      </div>
                    </div>
                    <Badge variant="primary" className="rounded-full">
                      {account.points} pts
                    </Badge>
                  </div>
                  {nextThreshold != null ? (
                    <div>
                      <div className="mb-1 flex justify-between text-xs text-gray-600">
                        <span>Progression vers le prochain niveau</span>
                        <span>
                          {account.points} / {nextThreshold}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-primary/15">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  ) : null}
                </CardBody>
              </Card>
            </motion.div>

            <Card className="rounded-2xl shadow-sm">
              <CardBody className="space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <h2 className="text-lg font-semibold text-gray-900">Échanger des points</h2>
                </div>
                <form className="flex flex-col gap-4 sm:flex-row sm:items-end" onSubmit={form.handleSubmit(onRedeem)}>
                  <div className="flex-1">
                    <Input
                      label="Quantité à échanger"
                      type="number"
                      min={1}
                      {...form.register('quantity')}
                      error={form.formState.errors.quantity?.message}
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      Nombre d’échanges de récompense demandés (contrat serveur : quantité, pas un montant de points
                      libre).
                    </p>
                  </div>
                  <Button
                    type="submit"
                    className="rounded-xl sm:w-48"
                    isLoading={redeemMutation.isPending}
                    disabled={(account.points ?? 0) <= 0}
                  >
                    Échanger
                  </Button>
                </form>
              </CardBody>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardBody className="space-y-3">
                <h2 className="text-lg font-semibold text-gray-900">Mouvements récents</h2>
                {transactions.length === 0 ? (
                  <p className="text-sm text-gray-500">Aucun mouvement pour le moment.</p>
                ) : (
                  <ul className="divide-y divide-gray-100">
                    {transactions.map((t) => (
                      <li key={t.id} className="flex items-center justify-between py-3 text-sm">
                        <div>
                          <p className="font-medium text-gray-900">{t.type}</p>
                          <p className="text-xs text-gray-500">{formatDate(t.createdAt)}</p>
                        </div>
                        <span className={t.points >= 0 ? 'font-semibold text-green-600' : 'font-semibold text-red-600'}>
                          {t.points > 0 ? '+' : ''}
                          {t.points}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardBody>
            </Card>
          </>
        ) : (
          <p className="text-sm text-gray-600">Aucune donnée fidélité.</p>
        )}
      </section>
    </AppLayout>
  )
}

export default LoyaltyPage

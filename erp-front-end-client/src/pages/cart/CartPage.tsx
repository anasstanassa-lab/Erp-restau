import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Info, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import AppLayout from '@/components/layout/AppLayout'
import { Button, Card, CardBody, Input, Skeleton, Select } from '@/components/ui'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import {
  useAddToCartMutation,
  useCartQuery,
  useClearCartMutation,
  usePlaceOrderMutation,
  useRemoveCartItemMutation,
} from '@/hooks/useCart'
import { useTablesQuery } from '@/hooks/useTables'
import { CartItem, OrderType, PlaceOrderPayload } from '@/types/api.types'
import { safeReactText } from '@/lib/safeDisplay'
import { formatPrice, handleApiError, toNumber } from '@/utils'
import { ErrorState } from '@/components/shared/ErrorState'
import { EmptyState } from '@/components/shared/EmptyState'

function lineMenuItemId(line: CartItem): string {
  return line.menuItemId ?? line.menuItem.id
}

/** Le panier API omet parfois `unitPrice` : on retombe sur le prix du `menuItem`. */
function lineUnitPrice(line: CartItem): number {
  return toNumber(line.unitPrice ?? line.price ?? line.menuItem?.price ?? 0)
}

/** `PlaceOrderDto` : `orderType` requis ; sur place : `tableId` et/ou `tableNumber` (OpenAPI). */
const checkoutSchema = z
  .object({
    orderType: z.enum(['DINE_IN', 'TAKEAWAY', 'DELIVERY']),
    tableNumber: z.coerce.number().optional(),
    tableId: z.string().optional(),
    notes: z.string().optional(),
  })
  .superRefine((v, ctx) => {
    if (v.orderType !== 'DINE_IN') {
      return
    }
    const hasNum = v.tableNumber != null && !Number.isNaN(v.tableNumber) && v.tableNumber >= 1
    const hasId = Boolean(v.tableId?.trim())
    if (!hasNum && !hasId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['tableNumber'],
        message: 'Choisissez une table dans la liste ou indiquez un numéro / ID de table.',
      })
    }
  })

type CheckoutValues = z.infer<typeof checkoutSchema>

function CartPage() {
  const navigate = useNavigate()
  const [clearOpen, setClearOpen] = useState(false)

  const cartQuery = useCartQuery()
  const addToCart = useAddToCartMutation()
  const removeLine = useRemoveCartItemMutation()
  const clearCart = useClearCartMutation()
  const placeOrder = usePlaceOrderMutation()

  const checkoutForm = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      orderType: 'TAKEAWAY',
      tableNumber: undefined,
      tableId: '',
      notes: '',
    },
  })

  const orderType = checkoutForm.watch('orderType')
  const tablesQuery = useTablesQuery({ enabled: orderType === 'DINE_IN' })
  const dineInTableOptions = (tablesQuery.data ?? []).map((t) => {
    const num = typeof t.number === 'number' ? t.number : undefined
    const label =
      typeof t.label === 'string'
        ? t.label
        : typeof t.name === 'string'
          ? t.name
          : num != null
            ? `Table ${num}`
            : `Table ${t.id.slice(-8)}`
    return { value: t.id, label }
  })
  const hasDineInTableList = !tablesQuery.isError && dineInTableOptions.length > 0

  const cart = cartQuery.data
  const lines = cart?.items ?? []
  const cartTotalDisplay = (() => {
    const t = toNumber(cart?.total ?? 0)
    if (t > 0) {
      return t
    }
    return lines.reduce((sum, line) => sum + lineUnitPrice(line) * line.quantity, 0)
  })()

  const setQty = (line: CartItem, next: number) => {
    const menuItemId = lineMenuItemId(line)
    if (next < 1) {
      if (!cart) {
        return
      }
      removeLine.mutate(
        { orderId: cart.id, itemId: line.id },
        {
          onError: (err) => toast.error(handleApiError(err)),
        }
      )
      return
    }
    addToCart.mutate(
      { menuItemId, quantity: next },
      {
        onError: (err) => toast.error(handleApiError(err)),
      }
    )
  }

  const handlePlaceOrder = checkoutForm.handleSubmit((values) => {
    const payload: PlaceOrderPayload = {
      orderType: values.orderType as OrderType,
      ...(values.notes?.trim() ? { notes: values.notes.trim() } : {}),
    }
    if (values.orderType === 'DINE_IN') {
      if (values.tableId?.trim()) {
        payload.tableId = values.tableId.trim()
      }
      if (values.tableNumber != null && !Number.isNaN(values.tableNumber) && values.tableNumber >= 1) {
        payload.tableNumber = Math.floor(values.tableNumber)
      }
    }
    placeOrder.mutate(payload, {
      onSuccess: (order) => {
        toast.success('Commande passée avec succès.')
        navigate(`/orders/success/${order.id}`)
      },
      onError: (err) => toast.error(handleApiError(err, 'Impossible de passer la commande.')),
    })
  })

  const handleClear = () => {
    clearCart.mutate(undefined, {
      onSuccess: () => {
        toast.success('Panier vidé.')
        setClearOpen(false)
      },
      onError: (err) => toast.error(handleApiError(err)),
    })
  }

  return (
    <AppLayout>
      <section className="space-y-6">
        <header>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Panier</h1>
          <p className="text-sm text-gray-500">Synchronisé avec votre compte.</p>
        </header>

        {cartQuery.isLoading ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
            <Skeleton className="h-64 rounded-2xl lg:col-span-3" />
            <Skeleton className="h-48 rounded-2xl lg:col-span-2" />
          </div>
        ) : cartQuery.isError ? (
          <ErrorState
            message={handleApiError(cartQuery.error, 'Impossible de charger le panier.')}
            onRetry={() => void cartQuery.refetch()}
          />
        ) : lines.length === 0 ? (
          <EmptyState
            icon={ShoppingCart}
            title="Votre panier est vide"
            description="Parcourez le menu et ajoutez vos plats préférés."
            actionLabel="Voir le menu"
            actionTo="/menu"
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            <div className="space-y-4 lg:col-span-3">
              <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50/95 px-4 py-3 text-sm text-amber-950 shadow-sm">
                <Info className="h-5 w-5 shrink-0 text-amber-600" aria-hidden />
                <p>
                  Si <strong>Passer la commande</strong> renvoie une erreur (ex.{' '}
                  <strong>Missing Recipe</strong>), le plat n’a pas encore de fiche recette côté cuisine / ERP.
                  Retirez l’article du panier ou choisissez un autre plat.
                </p>
              </div>
              {lines.map((line) => {
                const unit = lineUnitPrice(line)
                const mid = lineMenuItemId(line)
                return (
                  <Card key={line.id} className="rounded-2xl shadow-sm">
                    <CardBody className="space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            <Link
                              to={`/menu/${mid}`}
                              className="hover:text-primary hover:underline"
                            >
                              {safeReactText(line.menuItem?.name) || 'Article'}
                            </Link>
                          </h3>
                          <p className="text-sm text-gray-500">
                            {formatPrice(unit)} / unité
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => cart && setQty(line, 0)}
                          className="rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50"
                          aria-label="Supprimer"
                          disabled={removeLine.isPending || !cart}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setQty(line, line.quantity - 1)}
                            className="rounded-lg border border-gray-200 p-1.5 text-gray-600 hover:bg-gray-100"
                            aria-label="Diminuer"
                            disabled={addToCart.isPending || removeLine.isPending}
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="min-w-8 text-center text-sm font-medium text-gray-900">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQty(line, line.quantity + 1)}
                            className="rounded-lg border border-gray-200 p-1.5 text-gray-600 hover:bg-gray-100"
                            aria-label="Augmenter"
                            disabled={addToCart.isPending}
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="font-semibold text-gray-900">{formatPrice(unit * line.quantity)}</p>
                      </div>
                    </CardBody>
                  </Card>
                )
              })}
            </div>

            <Card className="h-fit rounded-2xl shadow-sm lg:col-span-2">
              <CardBody className="space-y-4">
                <h2 className="text-lg font-semibold text-gray-900">Récapitulatif</h2>
                <div className="rounded-xl bg-gray-50 p-4">
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>Articles</span>
                    <span>{lines.reduce((sum, line) => sum + line.quantity, 0)}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-base font-semibold text-gray-900">
                    <span>Total</span>
                    <span>{formatPrice(cartTotalDisplay)}</span>
                  </div>
                </div>

                <form className="space-y-3" onSubmit={handlePlaceOrder}>
                  <Select
                    label="Type de commande"
                    value={orderType}
                    onChange={(e) =>
                      checkoutForm.setValue('orderType', e.target.value as CheckoutValues['orderType'])
                    }
                    options={[
                      { value: 'TAKEAWAY', label: 'À emporter' },
                      { value: 'DELIVERY', label: 'Livraison' },
                      { value: 'DINE_IN', label: 'Sur place' },
                    ]}
                  />
                  {orderType === 'DINE_IN' ? (
                    <div className="space-y-3">
                      {tablesQuery.isLoading ? (
                        <Skeleton className="h-10 w-full rounded-lg" />
                      ) : hasDineInTableList ? (
                        <Controller
                          name="tableId"
                          control={checkoutForm.control}
                          render={({ field }) => (
                            <Select
                              label="Table"
                              value={field.value}
                              onChange={(e) => field.onChange(e.target.value)}
                              options={[{ value: '', label: 'Choisir une table' }, ...dineInTableOptions]}
                              error={
                                checkoutForm.formState.errors.tableId?.message ??
                                checkoutForm.formState.errors.tableNumber?.message
                              }
                            />
                          )}
                        />
                      ) : null}
                      {tablesQuery.isError ? (
                        <p className="text-xs text-amber-800">
                          {handleApiError(tablesQuery.error, 'Tables indisponibles — utilisez le numéro ou l’ID.')}
                        </p>
                      ) : null}
                      <Input
                        label="Numéro de table (si affiché sur la table)"
                        type="number"
                        min={1}
                        placeholder="Ex. 5"
                        {...checkoutForm.register('tableNumber')}
                        error={checkoutForm.formState.errors.tableNumber?.message}
                        helperText={
                          hasDineInTableList
                            ? 'Optionnel si vous avez choisi une table ci-dessus.'
                            : 'Renseignez ce numéro et/ou l’ID de table ci-dessous.'
                        }
                      />
                      {!hasDineInTableList && !tablesQuery.isLoading ? (
                        <Input
                          label="ID de table (optionnel)"
                          placeholder="cm…"
                          {...checkoutForm.register('tableId')}
                          helperText="Identifiant technique si le restaurant vous l’a communiqué."
                        />
                      ) : null}
                    </div>
                  ) : null}
                  <Input
                    label="Notes (optionnel)"
                    placeholder="Allergies, consignes…"
                    {...checkoutForm.register('notes')}
                  />
                  <Button type="submit" className="w-full rounded-xl" isLoading={placeOrder.isPending}>
                    Passer la commande
                  </Button>
                </form>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full rounded-xl"
                  onClick={() => setClearOpen(true)}
                >
                  Vider le panier
                </Button>
              </CardBody>
            </Card>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={clearOpen}
        title="Vider le panier ?"
        description="Tous les articles seront retirés de votre panier."
        confirmLabel="Vider"
        onCancel={() => setClearOpen(false)}
        onConfirm={handleClear}
        isLoading={clearCart.isPending}
      />
    </AppLayout>
  )
}

export default CartPage

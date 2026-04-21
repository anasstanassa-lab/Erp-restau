import { Link } from 'react-router-dom'
import { safeReactText } from '@/lib/safeDisplay'
import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { useCartQuery, useAddToCartMutation, useRemoveCartItemMutation } from '@/hooks/useCart'
import { useCartUiStore } from '@/store/cartUiStore'
import { formatPrice, handleApiError, toNumber } from '@/utils'
import { Button } from '@/components/ui'
import { CartItem } from '@/types/api.types'

function lineMenuItemId(line: CartItem): string {
  return line.menuItemId ?? line.menuItem.id
}

function CartDrawer() {
  const { drawerOpen, setDrawerOpen } = useCartUiStore()
  const { data: cart, isLoading } = useCartQuery()
  const addToCart = useAddToCartMutation()
  const removeLine = useRemoveCartItemMutation()

  const lines = cart?.items ?? []
  const total = cart?.total ?? 0

  const setQty = (line: CartItem, next: number) => {
    const menuItemId = lineMenuItemId(line)
    if (!cart) {
      return
    }
    if (next < 1) {
      removeLine.mutate(
        { orderId: cart.id, itemId: line.id },
        { onError: (err) => toast.error(handleApiError(err)) }
      )
      return
    }
    addToCart.mutate(
      { menuItemId, quantity: next },
      { onError: (err) => toast.error(handleApiError(err)) }
    )
  }

  return (
    <AnimatePresence>
      {drawerOpen ? (
        <>
          <motion.button
            type="button"
            aria-label="Fermer"
            className="fixed inset-0 z-50 bg-black/40 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
          />
          <motion.aside
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border bg-card text-card-foreground shadow-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-4">
              <h2 className="text-lg font-semibold text-foreground">Panier</h2>
              <button
                type="button"
                className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
                onClick={() => setDrawerOpen(false)}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {isLoading ? (
                <p className="text-sm text-muted-foreground">Chargement...</p>
              ) : lines.length === 0 ? (
                <p className="text-sm text-muted-foreground">Votre panier est vide.</p>
              ) : (
                <ul className="space-y-3">
                  {lines.map((line) => {
                    const unit = toNumber(
                      line.unitPrice ?? line.price ?? line.menuItem?.price ?? 0
                    )
                    return (
                      <li
                        key={line.id}
                        className="rounded-xl border border-border bg-muted/50 p-3 text-sm"
                      >
                        <div className="flex justify-between gap-2">
                          <Link
                            to={`/menu/${lineMenuItemId(line)}`}
                            className="font-medium text-foreground hover:text-primary"
                          >
                            {safeReactText(line.menuItem?.name) || 'Article'}
                          </Link>
                          <button
                            type="button"
                            className="text-red-500 hover:text-red-600"
                            aria-label="Supprimer"
                            disabled={removeLine.isPending || !cart}
                            onClick={() => setQty(line, 0)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              className="rounded-md border border-border bg-background p-1"
                              onClick={() => setQty(line, line.quantity - 1)}
                              disabled={addToCart.isPending || removeLine.isPending}
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-6 text-center text-xs font-semibold">{line.quantity}</span>
                            <button
                              type="button"
                              className="rounded-md border border-border bg-background p-1"
                              onClick={() => setQty(line, line.quantity + 1)}
                              disabled={addToCart.isPending}
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="text-foreground">{formatPrice(unit * line.quantity)}</span>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
            <div className="border-t border-border p-4">
              <p className="mb-3 flex justify-between text-base font-semibold">
                <span>Total</span>
                <span>{formatPrice(toNumber(total as number | string))}</span>
              </p>
              <Link to="/cart" onClick={() => setDrawerOpen(false)}>
                <Button className="w-full rounded-xl" variant="primary">
                  Voir le panier
                </Button>
              </Link>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  )
}

export default CartDrawer

import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, Heart, Minus, Plus, ShoppingCart, UtensilsCrossed } from 'lucide-react'
import { toast } from 'sonner'
import AppLayout from '@/components/layout/AppLayout'
import { Badge, Button, Card, CardBody, Skeleton } from '@/components/ui'
import { useMenuItemQuery, useRecipeQuery } from '@/hooks/useMenu'
import {
  useAddFavoriteMutation,
  useFavoritesQuery,
  useRemoveFavoriteMutation,
} from '@/hooks/useProfile'
import { useAddToCartMutation } from '@/hooks/useCart'
import { useCartUiStore } from '@/store/cartUiStore'
import { itemIsAvailable } from '@/lib/menuUtils'
import { formatRecipeIngredientLine, recipeIngredientReactKey } from '@/lib/recipeUtils'
import { formatAllergensDisplay, safeReactText } from '@/lib/safeDisplay'
import { formatPrice, handleApiError } from '@/utils'
import { ErrorState } from '@/components/shared/ErrorState'

function MenuDetailPage() {
  const { id = '' } = useParams<{ id: string }>()
  const [quantity, setQuantity] = useState(1)
  const prefersReducedMotion = useReducedMotion()
  const { setDrawerOpen } = useCartUiStore()

  const itemQuery = useMenuItemQuery(id)
  const recipeQuery = useRecipeQuery(id)
  const favoritesQuery = useFavoritesQuery()
  const addFavorite = useAddFavoriteMutation()
  const removeFavorite = useRemoveFavoriteMutation()
  const addToCart = useAddToCartMutation()

  const dish = itemQuery.data
  const favoriteIds = new Set((favoritesQuery.data ?? []).map((f) => f.id))
  const isFav = dish ? favoriteIds.has(dish.id) : false
  const available = dish ? itemIsAvailable(dish) : false
  const img = dish?.imageUrl ?? dish?.image

  const toggleFavorite = () => {
    if (!dish) {
      return
    }
    if (isFav) {
      removeFavorite.mutate(dish.id, {
        onSuccess: () => toast.success('Retiré des favoris'),
        onError: (err) => toast.error(handleApiError(err)),
      })
    } else {
      addFavorite.mutate(dish.id, {
        onSuccess: () => toast.success('Ajouté aux favoris'),
        onError: (err) => toast.error(handleApiError(err)),
      })
    }
  }

  const handleAddToCart = () => {
    if (!dish || !available) {
      return
    }
    addToCart.mutate(
      { menuItemId: dish.id, quantity },
      {
        onSuccess: () => {
          toast.success(`${safeReactText(dish.name)} ajouté au panier (${quantity}).`)
          setDrawerOpen(true)
        },
        onError: (err) => toast.error(handleApiError(err)),
      }
    )
  }

  if (itemQuery.isLoading) {
    return (
      <AppLayout>
        <div className="space-y-4">
          <Skeleton className="h-8 w-40 rounded-lg" />
          <Skeleton className="h-64 w-full rounded-2xl sm:h-80" />
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
      </AppLayout>
    )
  }

  if (itemQuery.isError || !dish) {
    return (
      <AppLayout>
        <div className="space-y-4">
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/90"
          >
            <ArrowLeft className="h-4 w-4" /> Retour au menu
          </Link>
          <ErrorState
            message={handleApiError(itemQuery.error, 'Impossible de charger ce plat.')}
            onRetry={() => void itemQuery.refetch()}
          />
        </div>
      </AppLayout>
    )
  }

  const ingredients = recipeQuery.data?.ingredients ?? []
  const dishName = dish ? safeReactText(dish.name) : ''
  const dishDescription = dish ? safeReactText(dish.description) : ''
  const allergensText = dish ? formatAllergensDisplay(dish.allergens) : ''
  const recipeLoaded = !recipeQuery.isLoading && !recipeQuery.isError
  const recipeEmpty = recipeLoaded && ingredients.length === 0

  return (
    <AppLayout>
      <section className="space-y-6">
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/90"
        >
          <ArrowLeft className="h-4 w-4" /> Retour au menu
        </Link>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <Card className="overflow-hidden rounded-2xl shadow-sm lg:col-span-3">
            {img ? (
              <img src={img} alt={dishName || 'Plat'} className="h-64 w-full object-cover sm:h-80" />
            ) : (
              <div className="flex h-64 items-center justify-center bg-gray-100 text-gray-400 sm:h-80">
                <UtensilsCrossed className="h-12 w-12" />
              </div>
            )}
            <CardBody className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-gray-900">{dishName || 'Plat'}</h1>
                  <p className="mt-1 text-sm text-gray-500">
                    {safeReactText(dish.category?.name) || 'Plat du menu'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleFavorite}
                    className="rounded-full border border-border p-2.5 text-muted-foreground hover:bg-muted hover:text-primary"
                    aria-label="Favori"
                  >
                    <Heart className={`h-5 w-5 ${isFav ? 'fill-primary text-primary' : ''}`} />
                  </button>
                  <Badge variant={available ? 'success' : 'danger'}>
                    {available ? 'Disponible' : 'Indisponible'}
                  </Badge>
                </div>
              </div>

              <p className="leading-relaxed text-gray-600">
                {dishDescription || 'Aucune description.'}
              </p>

              {allergensText ? (
                <div className="rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                  <span className="font-semibold">Allergènes : </span>
                  {allergensText}
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-4">
                <p className="text-2xl font-bold text-primary">{formatPrice(dish.price)}</p>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-2 py-1">
                    <button
                      type="button"
                      className="rounded-lg p-1.5 text-gray-600 hover:bg-gray-100"
                      aria-label="Diminuer"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-semibold">{quantity}</span>
                    <button
                      type="button"
                      className="rounded-lg p-1.5 text-gray-600 hover:bg-gray-100"
                      aria-label="Augmenter"
                      onClick={() => setQuantity((q) => q + 1)}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <motion.div
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                  >
                    <Button
                      type="button"
                      className="gap-2 rounded-xl"
                      disabled={!available || addToCart.isPending}
                      onClick={handleAddToCart}
                    >
                      <ShoppingCart className="h-4 w-4" />
                      Ajouter au panier
                    </Button>
                  </motion.div>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card className="rounded-2xl shadow-sm lg:col-span-2">
            <CardBody className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">Recette</h2>
              {recipeQuery.isLoading ? (
                <Skeleton className="h-24 w-full rounded-xl" />
              ) : recipeQuery.isError ? (
                <p className="text-sm text-gray-500">Ingrédients non disponibles.</p>
              ) : ingredients.length > 0 ? (
                <ul className="list-inside list-disc space-y-1 text-sm text-gray-700">
                  {ingredients.map((ing, idx) => {
                    const text = formatRecipeIngredientLine(ing)
                    if (!text) {
                      return null
                    }
                    return (
                      <li key={recipeIngredientReactKey(ing, idx)}>{text}</li>
                    )
                  })}
                </ul>
              ) : recipeEmpty ? (
                <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
                  <p className="font-semibold">Recette absente côté serveur</p>
                  <p>
                    L’API a renvoyé une recette vide (<code className="rounded bg-black/5 px-1 text-xs">GET /menu/items/:id/recipe</code>
                    ). Tant qu’aucune recette n’est liée à ce plat dans l’ERP, la commande peut être refusée avec l’erreur « Missing
                    Recipe ».
                  </p>
                </div>
              ) : (
                <p className="text-sm text-gray-500">Aucun ingrédient listé pour ce plat.</p>
              )}
            </CardBody>
          </Card>
        </div>
      </section>
    </AppLayout>
  )
}

export default MenuDetailPage

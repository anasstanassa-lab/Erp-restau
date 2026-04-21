import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Heart, Search, UtensilsCrossed } from 'lucide-react'
import { toast } from 'sonner'
import AppLayout from '@/components/layout/AppLayout'
import { Badge, Button, Card, CardBody, Input, Skeleton } from '@/components/ui'
import { useCategoriesQuery, useMenuQuery } from '@/hooks/useMenu'
import useDebounce from '@/hooks/useDebounce'
import {
  useAddFavoriteMutation,
  useFavoritesQuery,
  useRemoveFavoriteMutation,
} from '@/hooks/useProfile'
import { useAddToCartMutation } from '@/hooks/useCart'
import { itemIsAvailable } from '@/lib/menuUtils'
import { safeReactText } from '@/lib/safeDisplay'
import { MenuItem } from '@/types/api.types'
import { formatPrice, handleApiError, toNumber } from '@/utils'
import { ErrorState } from '@/components/shared/ErrorState'
import { EmptyState } from '@/components/shared/EmptyState'

function MenuPage() {
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const prefersReducedMotion = useReducedMotion()

  const categoriesQuery = useCategoriesQuery()
  const menuQuery = useMenuQuery({
    categoryId: categoryId || undefined,
    search: debouncedSearch || undefined,
  })
  const favoritesQuery = useFavoritesQuery()
  const addFavorite = useAddFavoriteMutation()
  const removeFavorite = useRemoveFavoriteMutation()
  const addToCart = useAddToCartMutation()

  const categories = categoriesQuery.data ?? []
  const dishes: MenuItem[] = menuQuery.data ?? []

  const favoriteIds = useMemo(
    () => new Set((favoritesQuery.data ?? []).map((f) => f.id)),
    [favoritesQuery.data]
  )

  const dishImage = (d: MenuItem) => d.imageUrl ?? d.image

  const toggleFavorite = (item: MenuItem, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const isFav = favoriteIds.has(item.id)
    if (isFav) {
      removeFavorite.mutate(item.id, {
        onSuccess: () => toast.success('Retiré des favoris'),
        onError: (err) => toast.error(handleApiError(err)),
      })
    } else {
      addFavorite.mutate(item.id, {
        onSuccess: () => toast.success('Ajouté aux favoris'),
        onError: (err) => toast.error(handleApiError(err)),
      })
    }
  }

  const handleAddToCart = (item: MenuItem, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!itemIsAvailable(item)) {
      toast.message("Ce plat n'est pas disponible.")
      return
    }
    addToCart.mutate(
      { menuItemId: item.id, quantity: 1 },
      {
        onSuccess: () => toast.success(`${safeReactText(item.name)} ajouté au panier.`),
        onError: (err) => toast.error(handleApiError(err)),
      }
    )
  }

  return (
    <AppLayout>
      <section className="space-y-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Menu</h1>
          <p className="text-sm text-muted-foreground">Choisissez vos plats et ajoutez-les au panier.</p>
        </header>

        <div className="sticky top-14 z-20 -mx-4 border-b border-border bg-muted/80 px-4 py-3 backdrop-blur md:top-0 md:mx-0 md:rounded-2xl md:border md:bg-card">
          <div className="relative mb-3 md:mb-0">
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher un plat..."
              className="rounded-lg pl-10"
            />
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 md:mt-4">
            <button
              type="button"
              onClick={() => setCategoryId('')}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                categoryId === ''
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-card text-foreground ring-1 ring-border hover:bg-muted'
              }`}
            >
              Tous
            </button>
            {categoriesQuery.isLoading
              ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-9 w-24 shrink-0 rounded-full" />)
              : categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategoryId(c.id)}
                    className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      categoryId === c.id
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'bg-card text-foreground ring-1 ring-border hover:bg-muted'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
          </div>
        </div>

        {menuQuery.isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-72 rounded-2xl" />
            ))}
          </div>
        ) : menuQuery.isError ? (
          <ErrorState
            message={handleApiError(menuQuery.error, 'Impossible de charger le menu.')}
            onRetry={() => void menuQuery.refetch()}
          />
        ) : dishes.length === 0 ? (
          <EmptyState
            icon={UtensilsCrossed}
            title="Aucun plat"
            description="Aucun plat ne correspond à votre recherche ou à cette catégorie."
            actionLabel="Réinitialiser la recherche"
            onAction={() => {
              setSearch('')
              setCategoryId('')
            }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {dishes.map((dish) => {
              const price = toNumber(dish.price)
              if (Number.isNaN(price)) {
                return null
              }
              const available = itemIsAvailable(dish)
              const isFav = favoriteIds.has(dish.id)
              return (
                <motion.div
                  key={dish.id}
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                >
                  <Link to={`/menu/${dish.id}`} className="block h-full">
                    <Card className="h-full overflow-hidden rounded-2xl shadow-sm transition-shadow hover:shadow-md">
                      {dishImage(dish) ? (
                        <img
                          src={dishImage(dish)}
                          alt={safeReactText(dish.name) || 'Plat'}
                          className="h-44 w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-44 items-center justify-center bg-muted text-muted-foreground/60">
                          <UtensilsCrossed className="h-10 w-10" />
                        </div>
                      )}
                      <CardBody className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-base font-semibold text-foreground">
                              {safeReactText(dish.name) || 'Plat'}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {safeReactText(dish.category?.name) || 'Plat'}
                            </p>
                          </div>
                          <button
                            type="button"
                            className="rounded-full p-2 text-muted-foreground/50 hover:bg-muted hover:text-primary"
                            aria-label={isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                            onClick={(e) => toggleFavorite(dish, e)}
                          >
                            <Heart
                              className={`h-5 w-5 ${isFav ? 'fill-primary text-primary' : ''}`}
                            />
                          </button>
                        </div>

                        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                          {safeReactText(dish.description) || 'Sans description.'}
                        </p>

                        <div className="flex items-center justify-between gap-2">
                          <p className="text-lg font-semibold text-primary">{formatPrice(dish.price)}</p>
                          <Badge variant={available ? 'success' : 'danger'}>
                            {available ? 'Disponible' : 'Indisponible'}
                          </Badge>
                        </div>

                        <div className="flex gap-2 pt-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="flex-1 rounded-xl"
                            disabled={!available || addToCart.isPending}
                            onClick={(e) => handleAddToCart(dish, e)}
                          >
                            Panier
                          </Button>
                        </div>
                      </CardBody>
                    </Card>
                  </Link>
                </motion.div>
              )
            })}
          </div>
        )}
      </section>
    </AppLayout>
  )
}

export default MenuPage

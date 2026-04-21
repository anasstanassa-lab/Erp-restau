import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Heart, MapPin, SlidersHorizontal, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import AppLayout from '@/components/layout/AppLayout'
import { Button, Card, CardBody, Input, Skeleton } from '@/components/ui'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useAuthStore } from '@/store/authStore'
import {
  useProfileSummaryQuery,
  usePreferencesQuery,
  useUpdatePreferencesMutation,
  useAddressesQuery,
  useAddAddressMutation,
  useSetDefaultAddressMutation,
  useDeleteAddressMutation,
  useFavoritesQuery,
  useRemoveFavoriteMutation,
} from '@/hooks/useProfile'
import { formatPrice, handleApiError } from '@/utils'
import { ErrorState } from '@/components/shared/ErrorState'
import { EmptyState } from '@/components/shared/EmptyState'
import type { User } from '@/types/api.types'

const addressSchema = z.object({
  label: z.string().min(1, 'Libellé requis'),
  street: z.string().min(1, 'Rue requise'),
  city: z.string().min(1, 'Ville requise'),
})

/** Aligné sur `UpdateClientPreferencesDto` (OpenAPI). */
const preferencesSchema = z.object({
  dietaryRestrictions: z.string().optional(),
  allergens: z.string().optional(),
  preferredDeliveryNotes: z.string().optional(),
  marketingOptIn: z.boolean(),
})

type Tab = 'summary' | 'addresses' | 'preferences' | 'favorites'

function initials(name: string): string {
  const p = name.trim().split(/\s+/)
  if (p.length === 0) {
    return '?'
  }
  if (p.length === 1) {
    return p[0].slice(0, 2).toUpperCase()
  }
  return `${p[0][0] ?? ''}${p[p.length - 1][0] ?? ''}`.toUpperCase()
}

function ProfilePage() {
  const [tab, setTab] = useState<Tab>('summary')
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const summaryQuery = useProfileSummaryQuery()
  const preferencesQuery = usePreferencesQuery()
  const updatePreferences = useUpdatePreferencesMutation()
  const addressesQuery = useAddressesQuery()
  const addAddress = useAddAddressMutation()
  const setDefault = useSetDefaultAddressMutation()
  const deleteAddress = useDeleteAddressMutation()
  const favoritesQuery = useFavoritesQuery()
  const removeFavorite = useRemoveFavoriteMutation()
  const authUser = useAuthStore((s) => s.user)

  const summary = summaryQuery.data
  const prefs = preferencesQuery.data
  /** Fusionne résumé API (parfois sans email) avec l’utilisateur issu du JWT / login. */
  const summaryUser = useMemo((): User | null => {
    const su = summary?.user
    const au = authUser
    if (!su && !au) {
      return null
    }
    if (!au) {
      return su!
    }
    if (!su) {
      return au
    }
    return {
      ...su,
      email: su.email?.trim() || au.email,
      name: su.name && su.name !== 'Client' ? su.name : au.name,
      id: su.id?.trim() || au.id,
      phone: su.phone || au.phone,
      role: su.role || au.role,
    }
  }, [summary?.user, authUser])

  const addressForm = useForm<z.infer<typeof addressSchema>>({
    resolver: zodResolver(addressSchema),
    defaultValues: { label: '', street: '', city: '' },
  })

  const preferencesForm = useForm<z.infer<typeof preferencesSchema>>({
    resolver: zodResolver(preferencesSchema),
    values: useMemo(
      () => ({
        dietaryRestrictions: typeof prefs?.dietaryRestrictions === 'string' ? prefs.dietaryRestrictions : '',
        allergens: typeof prefs?.allergens === 'string' ? prefs.allergens : '',
        preferredDeliveryNotes:
          typeof prefs?.preferredDeliveryNotes === 'string' ? prefs.preferredDeliveryNotes : '',
        marketingOptIn: Boolean(prefs?.marketingOptIn),
      }),
      [prefs]
    ),
  })

  const tabs: { id: Tab; label: string; icon: typeof UserRound }[] = [
    { id: 'summary', label: 'Résumé', icon: UserRound },
    { id: 'addresses', label: 'Adresses', icon: MapPin },
    { id: 'preferences', label: 'Préférences', icon: SlidersHorizontal },
    { id: 'favorites', label: 'Favoris', icon: Heart },
  ]

  const onSavePrefs = preferencesForm.handleSubmit((values) => {
    updatePreferences.mutate(
      {
        dietaryRestrictions: values.dietaryRestrictions?.trim() || undefined,
        allergens: values.allergens?.trim() || undefined,
        preferredDeliveryNotes: values.preferredDeliveryNotes?.trim() || undefined,
        marketingOptIn: values.marketingOptIn,
      },
      {
        onSuccess: () => toast.success('Préférences enregistrées.'),
        onError: (e) => toast.error(handleApiError(e)),
      }
    )
  })

  const onAddAddress = addressForm.handleSubmit((values) => {
    addAddress.mutate(values, {
      onSuccess: () => {
        toast.success('Adresse ajoutée.')
        addressForm.reset({ label: '', street: '', city: '' })
      },
      onError: (e) => toast.error(handleApiError(e)),
    })
  })

  const favItems = favoritesQuery.data ?? []

  return (
    <AppLayout>
      <section className="space-y-6">
        <header>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Profil</h1>
          <p className="text-sm text-gray-500">Résumé, adresses, préférences et favoris.</p>
        </header>

        <div className="flex gap-2 overflow-x-auto rounded-xl border border-gray-200 bg-white p-1 shadow-sm">
          {tabs.map((t) => {
            const Icon = t.icon
            const active = tab === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
                  active ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:bg-muted'
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            )
          })}
        </div>

        {tab === 'summary' ? (
          summaryQuery.isLoading ? (
            <Skeleton className="h-48 rounded-2xl" />
          ) : summaryQuery.isError ? (
            <ErrorState
              message={handleApiError(summaryQuery.error, 'Impossible de charger le profil.')}
              onRetry={() => void summaryQuery.refetch()}
            />
          ) : summaryQuery.isSuccess ? (
            summary && summaryUser ? (
              <div className="space-y-6">
                <Card className="rounded-2xl shadow-sm">
                  <CardBody className="flex flex-col gap-6 sm:flex-row sm:items-center">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-primary text-2xl font-bold text-primary-foreground">
                      {initials(summaryUser.name)}
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">{summaryUser.name}</h2>
                      <p className="text-sm text-gray-500">{summaryUser.email}</p>
                      <div className="mt-4 grid grid-cols-3 gap-4 text-center sm:text-left">
                        <div>
                          <p className="text-xs uppercase text-gray-500">Commandes</p>
                          <p className="text-lg font-semibold text-gray-900">{summary.totalOrders}</p>
                        </div>
                        <div>
                          <p className="text-xs uppercase text-gray-500">Points</p>
                          <p className="text-lg font-semibold text-primary">{summary.loyaltyPoints}</p>
                        </div>
                        <div>
                          <p className="text-xs uppercase text-gray-500">Favoris</p>
                          <p className="text-lg font-semibold text-gray-900">{summary.favoriteCount}</p>
                        </div>
                      </div>
                    </div>
                  </CardBody>
                </Card>

                <Card className="rounded-2xl border border-amber-100 bg-amber-50/60 shadow-sm">
                  <CardBody className="text-sm text-amber-950">
                    <p className="font-medium text-amber-900">Mot de passe</p>
                    <p className="mt-1 text-amber-900/90">
                      L’API client ne propose pas encore de changement de mot de passe depuis l’app. Utilisez la
                      procédure définie par votre administrateur (ex. réinitialisation par e-mail).
                    </p>
                  </CardBody>
                </Card>
              </div>
            ) : (
              <ErrorState
                message="Résumé client incomplet. Réessayez ou reconnectez-vous."
                onRetry={() => void summaryQuery.refetch()}
              />
            )
          ) : null
        ) : null}

        {tab === 'addresses' ? (
          addressesQuery.isLoading ? (
            <Skeleton className="h-64 rounded-2xl" />
          ) : addressesQuery.isError ? (
            <ErrorState
              message={handleApiError(addressesQuery.error, 'Impossible de charger les adresses.')}
              onRetry={() => void addressesQuery.refetch()}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card className="rounded-2xl shadow-sm">
                <CardBody className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Nouvelle adresse</h3>
                  <form className="space-y-3" onSubmit={onAddAddress}>
                    <Input label="Libellé" placeholder="Domicile" {...addressForm.register('label')} error={addressForm.formState.errors.label?.message} />
                    <Input label="Rue" {...addressForm.register('street')} error={addressForm.formState.errors.street?.message} />
                    <Input label="Ville" {...addressForm.register('city')} error={addressForm.formState.errors.city?.message} />
                    <Button type="submit" className="w-full rounded-xl" isLoading={addAddress.isPending}>
                      Ajouter
                    </Button>
                  </form>
                </CardBody>
              </Card>
              <div className="space-y-3">
                {(addressesQuery.data ?? []).length === 0 ? (
                  <EmptyState
                    icon={MapPin}
                    title="Aucune adresse"
                    description="Ajoutez une adresse de livraison ou de facturation."
                  />
                ) : (
                  (addressesQuery.data ?? []).map((a) => (
                    <Card key={a.id} className="rounded-2xl shadow-sm">
                      <CardBody className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="font-semibold text-gray-900">
                            {a.label}
                            {a.isDefault ? (
                              <span className="ml-2 rounded-full bg-primary/15 px-2 py-0.5 text-xs text-primary">
                                Par défaut
                              </span>
                            ) : null}
                          </p>
                          <p className="text-sm text-gray-600">
                            {a.street}, {a.city}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {!a.isDefault ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="rounded-xl"
                              isLoading={setDefault.isPending}
                              onClick={() =>
                                setDefault.mutate(a.id, {
                                  onSuccess: () => toast.success('Adresse par défaut mise à jour.'),
                                  onError: (e) => toast.error(handleApiError(e)),
                                })
                              }
                            >
                              Définir par défaut
                            </Button>
                          ) : null}
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            className="rounded-xl"
                            onClick={() => setDeleteId(a.id)}
                          >
                            Supprimer
                          </Button>
                        </div>
                      </CardBody>
                    </Card>
                  ))
                )}
              </div>
            </div>
          )
        ) : null}

        {tab === 'preferences' ? (
          preferencesQuery.isLoading ? (
            <Skeleton className="h-56 rounded-2xl" />
          ) : preferencesQuery.isError ? (
            <ErrorState
              message={handleApiError(preferencesQuery.error, 'Impossible de charger les préférences.')}
              onRetry={() => void preferencesQuery.refetch()}
            />
          ) : (
            <Card className="rounded-2xl shadow-sm">
              <CardBody>
                <form className="space-y-4" onSubmit={onSavePrefs}>
                  <Input
                    label="Restrictions alimentaires"
                    placeholder="Ex : sans gluten, végétarien…"
                    {...preferencesForm.register('dietaryRestrictions')}
                  />
                  <Input
                    label="Allergènes"
                    placeholder="Ex : arachides, lactose…"
                    {...preferencesForm.register('allergens')}
                  />
                  <Input
                    label="Notes pour la livraison"
                    placeholder="Code d’accès, étage…"
                    {...preferencesForm.register('preferredDeliveryNotes')}
                  />
                  <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                    <Controller
                      name="marketingOptIn"
                      control={preferencesForm.control}
                      render={({ field }) => (
                        <label className="flex items-center gap-2 text-sm text-gray-800">
                          <input
                            type="checkbox"
                            className="rounded border-gray-300"
                            checked={field.value}
                            onChange={(e) => field.onChange(e.target.checked)}
                          />
                          J’accepte de recevoir des offres et actualités par e-mail
                        </label>
                      )}
                    />
                  </div>
                  <Button type="submit" className="rounded-xl" isLoading={updatePreferences.isPending}>
                    Enregistrer
                  </Button>
                </form>
              </CardBody>
            </Card>
          )
        ) : null}

        {tab === 'favorites' ? (
          favoritesQuery.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-40 rounded-2xl" />
              ))}
            </div>
          ) : favoritesQuery.isError ? (
            <ErrorState
              message={handleApiError(favoritesQuery.error, 'Impossible de charger les favoris.')}
              onRetry={() => void favoritesQuery.refetch()}
            />
          ) : favItems.length === 0 ? (
            <EmptyState
              icon={Heart}
              title="Aucun favori"
              description="Ajoutez des plats depuis le menu."
              actionLabel="Voir le menu"
              actionTo="/menu"
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {favItems.map((item) => (
                <Card key={item.id} className="rounded-2xl shadow-sm">
                  <CardBody className="space-y-3">
                    <h3 className="font-semibold text-gray-900">{item.name}</h3>
                    <p className="text-lg font-semibold text-primary">{formatPrice(item.price)}</p>
                    <div className="flex gap-2">
                      <Link to={`/menu/${item.id}`} className="flex-1">
                        <Button variant="outline" className="w-full rounded-xl" size="sm">
                          Voir
                        </Button>
                      </Link>
                      <Button
                        variant="danger"
                        size="sm"
                        className="rounded-xl"
                        isLoading={removeFavorite.isPending}
                        onClick={() =>
                          removeFavorite.mutate(item.id, {
                            onSuccess: () => toast.success('Retiré des favoris'),
                            onError: (e) => toast.error(handleApiError(e)),
                          })
                        }
                      >
                        Retirer
                      </Button>
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
          )
        ) : null}
      </section>

      <ConfirmDialog
        open={deleteId != null}
        title="Supprimer cette adresse ?"
        description="Cette action est définitive."
        confirmLabel="Supprimer"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (!deleteId) {
            return
          }
          deleteAddress.mutate(deleteId, {
            onSuccess: () => {
              toast.success('Adresse supprimée.')
              setDeleteId(null)
            },
            onError: (e) => toast.error(handleApiError(e)),
          })
        }}
        isLoading={deleteAddress.isPending}
      />
    </AppLayout>
  )
}

export default ProfilePage

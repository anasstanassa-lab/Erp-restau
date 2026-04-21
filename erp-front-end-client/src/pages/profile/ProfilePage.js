import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Heart, MapPin, SlidersHorizontal, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import AppLayout from '@/components/layout/AppLayout';
import { Button, Card, CardBody, Input, Skeleton } from '@/components/ui';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useAuthStore } from '@/store/authStore';
import { useProfileSummaryQuery, usePreferencesQuery, useUpdatePreferencesMutation, useAddressesQuery, useAddAddressMutation, useSetDefaultAddressMutation, useDeleteAddressMutation, useFavoritesQuery, useRemoveFavoriteMutation, } from '@/hooks/useProfile';
import { formatPrice, handleApiError } from '@/utils';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
const addressSchema = z.object({
    label: z.string().min(1, 'Libellé requis'),
    street: z.string().min(1, 'Rue requise'),
    city: z.string().min(1, 'Ville requise'),
});
/** Aligné sur `UpdateClientPreferencesDto` (OpenAPI). */
const preferencesSchema = z.object({
    dietaryRestrictions: z.string().optional(),
    allergens: z.string().optional(),
    preferredDeliveryNotes: z.string().optional(),
    marketingOptIn: z.boolean(),
});
function initials(name) {
    const p = name.trim().split(/\s+/);
    if (p.length === 0) {
        return '?';
    }
    if (p.length === 1) {
        return p[0].slice(0, 2).toUpperCase();
    }
    return `${p[0][0] ?? ''}${p[p.length - 1][0] ?? ''}`.toUpperCase();
}
function ProfilePage() {
    const [tab, setTab] = useState('summary');
    const [deleteId, setDeleteId] = useState(null);
    const summaryQuery = useProfileSummaryQuery();
    const preferencesQuery = usePreferencesQuery();
    const updatePreferences = useUpdatePreferencesMutation();
    const addressesQuery = useAddressesQuery();
    const addAddress = useAddAddressMutation();
    const setDefault = useSetDefaultAddressMutation();
    const deleteAddress = useDeleteAddressMutation();
    const favoritesQuery = useFavoritesQuery();
    const removeFavorite = useRemoveFavoriteMutation();
    const authUser = useAuthStore((s) => s.user);
    const summary = summaryQuery.data;
    const prefs = preferencesQuery.data;
    /** Fusionne résumé API (parfois sans email) avec l’utilisateur issu du JWT / login. */
    const summaryUser = useMemo(() => {
        const su = summary?.user;
        const au = authUser;
        if (!su && !au) {
            return null;
        }
        if (!au) {
            return su;
        }
        if (!su) {
            return au;
        }
        return {
            ...su,
            email: su.email?.trim() || au.email,
            name: su.name && su.name !== 'Client' ? su.name : au.name,
            id: su.id?.trim() || au.id,
            phone: su.phone || au.phone,
            role: su.role || au.role,
        };
    }, [summary?.user, authUser]);
    const addressForm = useForm({
        resolver: zodResolver(addressSchema),
        defaultValues: { label: '', street: '', city: '' },
    });
    const preferencesForm = useForm({
        resolver: zodResolver(preferencesSchema),
        values: useMemo(() => ({
            dietaryRestrictions: typeof prefs?.dietaryRestrictions === 'string' ? prefs.dietaryRestrictions : '',
            allergens: typeof prefs?.allergens === 'string' ? prefs.allergens : '',
            preferredDeliveryNotes: typeof prefs?.preferredDeliveryNotes === 'string' ? prefs.preferredDeliveryNotes : '',
            marketingOptIn: Boolean(prefs?.marketingOptIn),
        }), [prefs]),
    });
    const tabs = [
        { id: 'summary', label: 'Résumé', icon: UserRound },
        { id: 'addresses', label: 'Adresses', icon: MapPin },
        { id: 'preferences', label: 'Préférences', icon: SlidersHorizontal },
        { id: 'favorites', label: 'Favoris', icon: Heart },
    ];
    const onSavePrefs = preferencesForm.handleSubmit((values) => {
        updatePreferences.mutate({
            dietaryRestrictions: values.dietaryRestrictions?.trim() || undefined,
            allergens: values.allergens?.trim() || undefined,
            preferredDeliveryNotes: values.preferredDeliveryNotes?.trim() || undefined,
            marketingOptIn: values.marketingOptIn,
        }, {
            onSuccess: () => toast.success('Préférences enregistrées.'),
            onError: (e) => toast.error(handleApiError(e)),
        });
    });
    const onAddAddress = addressForm.handleSubmit((values) => {
        addAddress.mutate(values, {
            onSuccess: () => {
                toast.success('Adresse ajoutée.');
                addressForm.reset({ label: '', street: '', city: '' });
            },
            onError: (e) => toast.error(handleApiError(e)),
        });
    });
    const favItems = favoritesQuery.data ?? [];
    return (_jsxs(AppLayout, { children: [_jsxs("section", { className: "space-y-6", children: [_jsxs("header", { children: [_jsx("h1", { className: "text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl", children: "Profil" }), _jsx("p", { className: "text-sm text-gray-500", children: "R\u00E9sum\u00E9, adresses, pr\u00E9f\u00E9rences et favoris." })] }), _jsx("div", { className: "flex gap-2 overflow-x-auto rounded-xl border border-gray-200 bg-white p-1 shadow-sm", children: tabs.map((t) => {
                            const Icon = t.icon;
                            const active = tab === t.id;
                            return (_jsxs("button", { type: "button", onClick: () => setTab(t.id), className: `flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${active ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:bg-muted'}`, children: [_jsx(Icon, { className: "h-4 w-4" }), t.label] }, t.id));
                        }) }), tab === 'summary' ? (summaryQuery.isLoading ? (_jsx(Skeleton, { className: "h-48 rounded-2xl" })) : summaryQuery.isError ? (_jsx(ErrorState, { message: handleApiError(summaryQuery.error, 'Impossible de charger le profil.'), onRetry: () => void summaryQuery.refetch() })) : summaryQuery.isSuccess ? (summary && summaryUser ? (_jsxs("div", { className: "space-y-6", children: [_jsx(Card, { className: "rounded-2xl shadow-sm", children: _jsxs(CardBody, { className: "flex flex-col gap-6 sm:flex-row sm:items-center", children: [_jsx("div", { className: "flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-primary text-2xl font-bold text-primary-foreground", children: initials(summaryUser.name) }), _jsxs("div", { children: [_jsx("h2", { className: "text-xl font-bold text-gray-900", children: summaryUser.name }), _jsx("p", { className: "text-sm text-gray-500", children: summaryUser.email }), _jsxs("div", { className: "mt-4 grid grid-cols-3 gap-4 text-center sm:text-left", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs uppercase text-gray-500", children: "Commandes" }), _jsx("p", { className: "text-lg font-semibold text-gray-900", children: summary.totalOrders })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs uppercase text-gray-500", children: "Points" }), _jsx("p", { className: "text-lg font-semibold text-primary", children: summary.loyaltyPoints })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs uppercase text-gray-500", children: "Favoris" }), _jsx("p", { className: "text-lg font-semibold text-gray-900", children: summary.favoriteCount })] })] })] })] }) }), _jsx(Card, { className: "rounded-2xl border border-amber-100 bg-amber-50/60 shadow-sm", children: _jsxs(CardBody, { className: "text-sm text-amber-950", children: [_jsx("p", { className: "font-medium text-amber-900", children: "Mot de passe" }), _jsx("p", { className: "mt-1 text-amber-900/90", children: "L\u2019API client ne propose pas encore de changement de mot de passe depuis l\u2019app. Utilisez la proc\u00E9dure d\u00E9finie par votre administrateur (ex. r\u00E9initialisation par e-mail)." })] }) })] })) : (_jsx(ErrorState, { message: "R\u00E9sum\u00E9 client incomplet. R\u00E9essayez ou reconnectez-vous.", onRetry: () => void summaryQuery.refetch() }))) : null) : null, tab === 'addresses' ? (addressesQuery.isLoading ? (_jsx(Skeleton, { className: "h-64 rounded-2xl" })) : addressesQuery.isError ? (_jsx(ErrorState, { message: handleApiError(addressesQuery.error, 'Impossible de charger les adresses.'), onRetry: () => void addressesQuery.refetch() })) : (_jsxs("div", { className: "grid grid-cols-1 gap-6 lg:grid-cols-2", children: [_jsx(Card, { className: "rounded-2xl shadow-sm", children: _jsxs(CardBody, { className: "space-y-4", children: [_jsx("h3", { className: "text-lg font-semibold text-gray-900", children: "Nouvelle adresse" }), _jsxs("form", { className: "space-y-3", onSubmit: onAddAddress, children: [_jsx(Input, { label: "Libell\u00E9", placeholder: "Domicile", ...addressForm.register('label'), error: addressForm.formState.errors.label?.message }), _jsx(Input, { label: "Rue", ...addressForm.register('street'), error: addressForm.formState.errors.street?.message }), _jsx(Input, { label: "Ville", ...addressForm.register('city'), error: addressForm.formState.errors.city?.message }), _jsx(Button, { type: "submit", className: "w-full rounded-xl", isLoading: addAddress.isPending, children: "Ajouter" })] })] }) }), _jsx("div", { className: "space-y-3", children: (addressesQuery.data ?? []).length === 0 ? (_jsx(EmptyState, { icon: MapPin, title: "Aucune adresse", description: "Ajoutez une adresse de livraison ou de facturation." })) : ((addressesQuery.data ?? []).map((a) => (_jsx(Card, { className: "rounded-2xl shadow-sm", children: _jsxs(CardBody, { className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", children: [_jsxs("div", { children: [_jsxs("p", { className: "font-semibold text-gray-900", children: [a.label, a.isDefault ? (_jsx("span", { className: "ml-2 rounded-full bg-primary/15 px-2 py-0.5 text-xs text-primary", children: "Par d\u00E9faut" })) : null] }), _jsxs("p", { className: "text-sm text-gray-600", children: [a.street, ", ", a.city] })] }), _jsxs("div", { className: "flex flex-wrap gap-2", children: [!a.isDefault ? (_jsx(Button, { type: "button", variant: "outline", size: "sm", className: "rounded-xl", isLoading: setDefault.isPending, onClick: () => setDefault.mutate(a.id, {
                                                            onSuccess: () => toast.success('Adresse par défaut mise à jour.'),
                                                            onError: (e) => toast.error(handleApiError(e)),
                                                        }), children: "D\u00E9finir par d\u00E9faut" })) : null, _jsx(Button, { type: "button", variant: "danger", size: "sm", className: "rounded-xl", onClick: () => setDeleteId(a.id), children: "Supprimer" })] })] }) }, a.id)))) })] }))) : null, tab === 'preferences' ? (preferencesQuery.isLoading ? (_jsx(Skeleton, { className: "h-56 rounded-2xl" })) : preferencesQuery.isError ? (_jsx(ErrorState, { message: handleApiError(preferencesQuery.error, 'Impossible de charger les préférences.'), onRetry: () => void preferencesQuery.refetch() })) : (_jsx(Card, { className: "rounded-2xl shadow-sm", children: _jsx(CardBody, { children: _jsxs("form", { className: "space-y-4", onSubmit: onSavePrefs, children: [_jsx(Input, { label: "Restrictions alimentaires", placeholder: "Ex : sans gluten, v\u00E9g\u00E9tarien\u2026", ...preferencesForm.register('dietaryRestrictions') }), _jsx(Input, { label: "Allerg\u00E8nes", placeholder: "Ex : arachides, lactose\u2026", ...preferencesForm.register('allergens') }), _jsx(Input, { label: "Notes pour la livraison", placeholder: "Code d\u2019acc\u00E8s, \u00E9tage\u2026", ...preferencesForm.register('preferredDeliveryNotes') }), _jsx("div", { className: "rounded-xl border border-gray-100 bg-gray-50 p-4", children: _jsx(Controller, { name: "marketingOptIn", control: preferencesForm.control, render: ({ field }) => (_jsxs("label", { className: "flex items-center gap-2 text-sm text-gray-800", children: [_jsx("input", { type: "checkbox", className: "rounded border-gray-300", checked: field.value, onChange: (e) => field.onChange(e.target.checked) }), "J\u2019accepte de recevoir des offres et actualit\u00E9s par e-mail"] })) }) }), _jsx(Button, { type: "submit", className: "rounded-xl", isLoading: updatePreferences.isPending, children: "Enregistrer" })] }) }) }))) : null, tab === 'favorites' ? (favoritesQuery.isLoading ? (_jsx("div", { className: "grid gap-4 sm:grid-cols-2", children: Array.from({ length: 4 }).map((_, i) => (_jsx(Skeleton, { className: "h-40 rounded-2xl" }, i))) })) : favoritesQuery.isError ? (_jsx(ErrorState, { message: handleApiError(favoritesQuery.error, 'Impossible de charger les favoris.'), onRetry: () => void favoritesQuery.refetch() })) : favItems.length === 0 ? (_jsx(EmptyState, { icon: Heart, title: "Aucun favori", description: "Ajoutez des plats depuis le menu.", actionLabel: "Voir le menu", actionTo: "/menu" })) : (_jsx("div", { className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3", children: favItems.map((item) => (_jsx(Card, { className: "rounded-2xl shadow-sm", children: _jsxs(CardBody, { className: "space-y-3", children: [_jsx("h3", { className: "font-semibold text-gray-900", children: item.name }), _jsx("p", { className: "text-lg font-semibold text-primary", children: formatPrice(item.price) }), _jsxs("div", { className: "flex gap-2", children: [_jsx(Link, { to: `/menu/${item.id}`, className: "flex-1", children: _jsx(Button, { variant: "outline", className: "w-full rounded-xl", size: "sm", children: "Voir" }) }), _jsx(Button, { variant: "danger", size: "sm", className: "rounded-xl", isLoading: removeFavorite.isPending, onClick: () => removeFavorite.mutate(item.id, {
                                                    onSuccess: () => toast.success('Retiré des favoris'),
                                                    onError: (e) => toast.error(handleApiError(e)),
                                                }), children: "Retirer" })] })] }) }, item.id))) }))) : null] }), _jsx(ConfirmDialog, { open: deleteId != null, title: "Supprimer cette adresse ?", description: "Cette action est d\u00E9finitive.", confirmLabel: "Supprimer", onCancel: () => setDeleteId(null), onConfirm: () => {
                    if (!deleteId) {
                        return;
                    }
                    deleteAddress.mutate(deleteId, {
                        onSuccess: () => {
                            toast.success('Adresse supprimée.');
                            setDeleteId(null);
                        },
                        onError: (e) => toast.error(handleApiError(e)),
                    });
                }, isLoading: deleteAddress.isPending })] }));
}
export default ProfilePage;

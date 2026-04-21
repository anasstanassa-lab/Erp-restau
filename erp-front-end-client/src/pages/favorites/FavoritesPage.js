import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { Button, Card, CardBody, Skeleton } from '@/components/ui';
import { useFavoritesQuery, useRemoveFavoriteMutation } from '@/hooks/useProfile';
import { formatPrice } from '@/utils/formatCurrency';
import { handleApiError } from '@/utils/handleApiError';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
import { toast } from 'sonner';
function FavoritesPage() {
    const favoritesQuery = useFavoritesQuery();
    const removeMutation = useRemoveFavoriteMutation();
    const items = favoritesQuery.data ?? [];
    return (_jsx(AppLayout, { children: _jsxs("section", { className: "space-y-6", children: [_jsxs("header", { children: [_jsx("h1", { className: "text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl", children: "Favoris" }), _jsx("p", { className: "text-sm text-gray-500", children: "Vos plats enregistr\u00E9s." })] }), favoritesQuery.isLoading ? (_jsx("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3", children: Array.from({ length: 6 }).map((_, i) => (_jsx(Skeleton, { className: "h-48 rounded-2xl" }, i))) })) : favoritesQuery.isError ? (_jsx(ErrorState, { message: handleApiError(favoritesQuery.error, 'Impossible de charger les favoris.'), onRetry: () => void favoritesQuery.refetch() })) : items.length === 0 ? (_jsx(EmptyState, { icon: Heart, title: "Aucun favori", description: "Ajoutez des plats depuis le menu.", actionLabel: "Voir le menu", actionTo: "/menu" })) : (_jsx("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3", children: items.map((item) => (_jsx(Card, { className: "overflow-hidden rounded-2xl shadow-sm transition-shadow hover:shadow-md", children: _jsxs(CardBody, { className: "space-y-3", children: [_jsx("h3", { className: "font-semibold text-gray-900", children: item.name }), _jsx("p", { className: "text-lg font-semibold text-primary", children: formatPrice(item.price) }), _jsxs("div", { className: "flex gap-2", children: [_jsx(Link, { to: `/menu/${item.id}`, className: "flex-1", children: _jsx(Button, { variant: "outline", className: "w-full", size: "sm", children: "Voir" }) }), _jsx(Button, { variant: "danger", size: "sm", isLoading: removeMutation.isPending, onClick: () => removeMutation.mutate(item.id, {
                                                onSuccess: () => toast.success('Retiré des favoris'),
                                                onError: (e) => toast.error(handleApiError(e)),
                                            }), children: "Retirer" })] })] }) }, item.id))) }))] }) }));
}
export default FavoritesPage;

import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MessageSquare, Star } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import { Button, Card, CardBody, Input, LoadingSpinner, Select } from '@/components/ui';
import { useOrdersQuery } from '@/hooks/useOrders';
import { useCreateReviewMutation, useReviewsQuery } from '@/hooks/useReviews';
import { useToastStore } from '@/store/toastStore';
import { formatDate, handleApiError } from '@/utils';
const reviewSchema = z.object({
    menuItemId: z.string().min(1, 'Sélectionnez un plat'),
    rating: z.coerce.number().min(1, 'Note minimum 1').max(5, 'Note maximum 5'),
    comment: z.string().max(500, 'Maximum 500 caractères').optional(),
});
function ReviewsPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const page = Number(searchParams.get('page') ?? '1');
    const { addToast } = useToastStore();
    const reviewsQuery = useReviewsQuery({ page, limit: 10 });
    const ordersQuery = useOrdersQuery(1, 100);
    const createReviewMutation = useCreateReviewMutation();
    const form = useForm({
        resolver: zodResolver(reviewSchema),
        defaultValues: {
            menuItemId: '',
            rating: 5,
            comment: '',
        },
    });
    const reviews = reviewsQuery.data?.data ?? [];
    const meta = reviewsQuery.data?.meta;
    const orderedMenuItems = useMemo(() => {
        const map = new Map();
        for (const order of ordersQuery.data?.data ?? []) {
            for (const item of order.items) {
                map.set(item.menuItemId, item.menuItem?.name ?? `Plat #${item.menuItemId}`);
            }
        }
        return Array.from(map.entries()).map(([value, label]) => ({ value, label }));
    }, [ordersQuery.data]);
    const setPage = (nextPage) => {
        setSearchParams({ page: String(nextPage) });
    };
    const handleCreateReview = async (values) => {
        if (orderedMenuItems.length === 0) {
            addToast({
                message: 'Vous devez passer une commande avant de laisser un avis.',
                type: 'warning',
            });
            return;
        }
        try {
            await createReviewMutation.mutateAsync(values);
            addToast({
                message: 'Avis publié avec succès.',
                type: 'success',
            });
            form.reset({ menuItemId: '', rating: 5, comment: '' });
        }
        catch (error) {
            addToast({
                message: handleApiError(error, "Impossible d'envoyer l'avis."),
                type: 'error',
            });
        }
    };
    return (_jsx(MainLayout, { children: _jsxs("section", { className: "space-y-6", children: [_jsxs("header", { children: [_jsx("h1", { className: "text-2xl font-semibold text-gray-900 sm:text-3xl", children: "Avis" }), _jsx("p", { className: "text-sm text-gray-500", children: "Partagez votre exp\u00E9rience apr\u00E8s vos commandes." })] }), _jsxs("div", { className: "grid grid-cols-1 gap-6 xl:grid-cols-5", children: [_jsx(Card, { className: "xl:col-span-2", children: _jsxs(CardBody, { children: [_jsx("h2", { className: "mb-4 text-lg font-semibold text-gray-900", children: "R\u00E9diger un avis" }), ordersQuery.isLoading ? (_jsx(LoadingSpinner, { text: "R\u00E9cup\u00E9ration de vos commandes..." })) : (_jsxs("form", { className: "space-y-4", onSubmit: form.handleSubmit(handleCreateReview), children: [_jsx(Select, { label: "Plat command\u00E9", options: [
                                                    { value: '', label: 'Sélectionnez un plat' },
                                                    ...orderedMenuItems,
                                                ], value: form.watch('menuItemId'), onChange: (event) => form.setValue('menuItemId', event.target.value), error: form.formState.errors.menuItemId?.message }), _jsx(Select, { label: "Note", options: [
                                                    { value: '5', label: '5 / 5' },
                                                    { value: '4', label: '4 / 5' },
                                                    { value: '3', label: '3 / 5' },
                                                    { value: '2', label: '2 / 5' },
                                                    { value: '1', label: '1 / 5' },
                                                ], value: String(form.watch('rating')), onChange: (event) => form.setValue('rating', Number(event.target.value)), error: form.formState.errors.rating?.message }), _jsx(Input, { label: "Commentaire", placeholder: "Votre commentaire...", ...form.register('comment'), error: form.formState.errors.comment?.message }), _jsx(Button, { type: "submit", className: "w-full", isLoading: createReviewMutation.isPending, children: "Publier" })] }))] }) }), _jsx("div", { className: "space-y-4 xl:col-span-3", children: reviewsQuery.isLoading ? (_jsx("div", { className: "rounded-2xl border border-gray-200 bg-white p-8", children: _jsx(LoadingSpinner, { size: "lg", text: "Chargement des avis..." }) })) : reviewsQuery.isError ? (_jsx("div", { className: "rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700", children: handleApiError(reviewsQuery.error, 'Impossible de charger vos avis.') })) : reviews.length === 0 ? (_jsxs("div", { className: "rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center", children: [_jsx(MessageSquare, { className: "mx-auto mb-4 h-10 w-10 text-gray-400" }), _jsx("p", { className: "text-sm text-gray-600", children: "Vous n'avez publié aucun avis." })] })) : (_jsxs(_Fragment, { children: [reviews.map((review) => (_jsx(Card, { children: _jsxs(CardBody, { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("p", { className: "text-sm font-medium text-gray-900", children: review.menuItem?.name ?? `Plat #${review.menuItemId}` }), _jsx("div", { className: "flex items-center gap-1 text-yellow-500", children: Array.from({ length: 5 }).map((_, index) => (_jsx(Star, { className: `h-4 w-4 ${index < review.rating ? 'fill-current' : ''}` }, `${review.id}-${index}`))) })] }), _jsx("p", { className: "text-sm text-gray-600", children: review.comment ?? 'Sans commentaire.' }), _jsx("p", { className: "text-xs text-gray-500", children: formatDate(review.createdAt) })] }) }, review.id))), meta ? (_jsxs("div", { className: "flex items-center justify-center gap-2", children: [_jsx(Button, { variant: "outline", onClick: () => setPage(Math.max(1, page - 1)), disabled: page <= 1, children: "Pr\u00E9c\u00E9dent" }), _jsxs("span", { className: "text-sm text-gray-600", children: ["Page ", meta.page, " / ", Math.max(1, Math.ceil(meta.total / meta.limit))] }), _jsx(Button, { variant: "outline", onClick: () => setPage(Math.min(Math.ceil(meta.total / meta.limit), page + 1)), disabled: page >= Math.ceil(meta.total / meta.limit), children: "Suivant" })] })) : null] })) })] })] }) }));
}
export default ReviewsPage;

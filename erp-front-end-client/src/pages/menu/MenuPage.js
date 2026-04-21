import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart, Search, UtensilsCrossed } from 'lucide-react';
import { toast } from 'sonner';
import AppLayout from '@/components/layout/AppLayout';
import { Badge, Button, Card, CardBody, Input, Skeleton } from '@/components/ui';
import { useCategoriesQuery, useMenuQuery } from '@/hooks/useMenu';
import useDebounce from '@/hooks/useDebounce';
import { useAddFavoriteMutation, useFavoritesQuery, useRemoveFavoriteMutation, } from '@/hooks/useProfile';
import { useAddToCartMutation } from '@/hooks/useCart';
import { itemIsAvailable } from '@/lib/menuUtils';
import { safeReactText } from '@/lib/safeDisplay';
import { formatPrice, handleApiError, toNumber } from '@/utils';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
function MenuPage() {
    const [search, setSearch] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const debouncedSearch = useDebounce(search, 300);
    const prefersReducedMotion = useReducedMotion();
    const categoriesQuery = useCategoriesQuery();
    const menuQuery = useMenuQuery({
        categoryId: categoryId || undefined,
        search: debouncedSearch || undefined,
    });
    const favoritesQuery = useFavoritesQuery();
    const addFavorite = useAddFavoriteMutation();
    const removeFavorite = useRemoveFavoriteMutation();
    const addToCart = useAddToCartMutation();
    const categories = categoriesQuery.data ?? [];
    const dishes = menuQuery.data ?? [];
    const favoriteIds = useMemo(() => new Set((favoritesQuery.data ?? []).map((f) => f.id)), [favoritesQuery.data]);
    const dishImage = (d) => d.imageUrl ?? d.image;
    const toggleFavorite = (item, e) => {
        e.preventDefault();
        e.stopPropagation();
        const isFav = favoriteIds.has(item.id);
        if (isFav) {
            removeFavorite.mutate(item.id, {
                onSuccess: () => toast.success('Retiré des favoris'),
                onError: (err) => toast.error(handleApiError(err)),
            });
        }
        else {
            addFavorite.mutate(item.id, {
                onSuccess: () => toast.success('Ajouté aux favoris'),
                onError: (err) => toast.error(handleApiError(err)),
            });
        }
    };
    const handleAddToCart = (item, e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!itemIsAvailable(item)) {
            toast.message("Ce plat n'est pas disponible.");
            return;
        }
        addToCart.mutate({ menuItemId: item.id, quantity: 1 }, {
            onSuccess: () => toast.success(`${safeReactText(item.name)} ajouté au panier.`),
            onError: (err) => toast.error(handleApiError(err)),
        });
    };
    return (_jsx(AppLayout, { children: _jsxs("section", { className: "space-y-6", children: [_jsxs("header", { className: "space-y-1", children: [_jsx("h1", { className: "text-2xl font-bold tracking-tight text-foreground sm:text-3xl", children: "Menu" }), _jsx("p", { className: "text-sm text-muted-foreground", children: "Choisissez vos plats et ajoutez-les au panier." })] }), _jsxs("div", { className: "sticky top-14 z-20 -mx-4 border-b border-border bg-muted/80 px-4 py-3 backdrop-blur md:top-0 md:mx-0 md:rounded-2xl md:border md:bg-card", children: [_jsxs("div", { className: "relative mb-3 md:mb-0", children: [_jsx(Input, { value: search, onChange: (event) => setSearch(event.target.value), placeholder: "Rechercher un plat...", className: "rounded-lg pl-10" }), _jsx(Search, { className: "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" })] }), _jsxs("div", { className: "mt-3 flex gap-2 overflow-x-auto pb-1 md:mt-4", children: [_jsx("button", { type: "button", onClick: () => setCategoryId(''), className: `shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${categoryId === ''
                                        ? 'bg-primary text-primary-foreground shadow-sm'
                                        : 'bg-card text-foreground ring-1 ring-border hover:bg-muted'}`, children: "Tous" }), categoriesQuery.isLoading
                                    ? Array.from({ length: 5 }).map((_, i) => _jsx(Skeleton, { className: "h-9 w-24 shrink-0 rounded-full" }, i))
                                    : categories.map((c) => (_jsx("button", { type: "button", onClick: () => setCategoryId(c.id), className: `shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${categoryId === c.id
                                            ? 'bg-primary text-primary-foreground shadow-sm'
                                            : 'bg-card text-foreground ring-1 ring-border hover:bg-muted'}`, children: c.name }, c.id)))] })] }), menuQuery.isLoading ? (_jsx("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3", children: Array.from({ length: 6 }).map((_, index) => (_jsx(Skeleton, { className: "h-72 rounded-2xl" }, index))) })) : menuQuery.isError ? (_jsx(ErrorState, { message: handleApiError(menuQuery.error, 'Impossible de charger le menu.'), onRetry: () => void menuQuery.refetch() })) : dishes.length === 0 ? (_jsx(EmptyState, { icon: UtensilsCrossed, title: "Aucun plat", description: "Aucun plat ne correspond \u00E0 votre recherche ou \u00E0 cette cat\u00E9gorie.", actionLabel: "R\u00E9initialiser la recherche", onAction: () => {
                        setSearch('');
                        setCategoryId('');
                    } })) : (_jsx("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3", children: dishes.map((dish) => {
                        const price = toNumber(dish.price);
                        if (Number.isNaN(price)) {
                            return null;
                        }
                        const available = itemIsAvailable(dish);
                        const isFav = favoriteIds.has(dish.id);
                        return (_jsx(motion.div, { whileHover: prefersReducedMotion ? undefined : { scale: 1.02 }, transition: { type: 'spring', stiffness: 400, damping: 25 }, children: _jsx(Link, { to: `/menu/${dish.id}`, className: "block h-full", children: _jsxs(Card, { className: "h-full overflow-hidden rounded-2xl shadow-sm transition-shadow hover:shadow-md", children: [dishImage(dish) ? (_jsx("img", { src: dishImage(dish), alt: safeReactText(dish.name) || 'Plat', className: "h-44 w-full object-cover" })) : (_jsx("div", { className: "flex h-44 items-center justify-center bg-muted text-muted-foreground/60", children: _jsx(UtensilsCrossed, { className: "h-10 w-10" }) })), _jsxs(CardBody, { className: "space-y-3", children: [_jsxs("div", { className: "flex items-start justify-between gap-2", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-base font-semibold text-foreground", children: safeReactText(dish.name) || 'Plat' }), _jsx("p", { className: "text-sm text-muted-foreground", children: safeReactText(dish.category?.name) || 'Plat' })] }), _jsx("button", { type: "button", className: "rounded-full p-2 text-muted-foreground/50 hover:bg-muted hover:text-primary", "aria-label": isFav ? 'Retirer des favoris' : 'Ajouter aux favoris', onClick: (e) => toggleFavorite(dish, e), children: _jsx(Heart, { className: `h-5 w-5 ${isFav ? 'fill-primary text-primary' : ''}` }) })] }), _jsx("p", { className: "line-clamp-2 text-sm leading-relaxed text-muted-foreground", children: safeReactText(dish.description) || 'Sans description.' }), _jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsx("p", { className: "text-lg font-semibold text-primary", children: formatPrice(dish.price) }), _jsx(Badge, { variant: available ? 'success' : 'danger', children: available ? 'Disponible' : 'Indisponible' })] }), _jsx("div", { className: "flex gap-2 pt-1", children: _jsx(Button, { type: "button", size: "sm", variant: "outline", className: "flex-1 rounded-xl", disabled: !available || addToCart.isPending, onClick: (e) => handleAddToCart(dish, e), children: "Panier" }) })] })] }) }) }, dish.id));
                    }) }))] }) }));
}
export default MenuPage;

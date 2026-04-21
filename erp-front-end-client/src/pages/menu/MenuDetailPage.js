import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Heart, Minus, Plus, ShoppingCart, UtensilsCrossed } from 'lucide-react';
import { toast } from 'sonner';
import AppLayout from '@/components/layout/AppLayout';
import { Badge, Button, Card, CardBody, Skeleton } from '@/components/ui';
import { useMenuItemQuery, useRecipeQuery } from '@/hooks/useMenu';
import { useAddFavoriteMutation, useFavoritesQuery, useRemoveFavoriteMutation, } from '@/hooks/useProfile';
import { useAddToCartMutation } from '@/hooks/useCart';
import { useCartUiStore } from '@/store/cartUiStore';
import { itemIsAvailable } from '@/lib/menuUtils';
import { formatRecipeIngredientLine, recipeIngredientReactKey } from '@/lib/recipeUtils';
import { formatAllergensDisplay, safeReactText } from '@/lib/safeDisplay';
import { formatPrice, handleApiError } from '@/utils';
import { ErrorState } from '@/components/shared/ErrorState';
function MenuDetailPage() {
    const { id = '' } = useParams();
    const [quantity, setQuantity] = useState(1);
    const prefersReducedMotion = useReducedMotion();
    const { setDrawerOpen } = useCartUiStore();
    const itemQuery = useMenuItemQuery(id);
    const recipeQuery = useRecipeQuery(id);
    const favoritesQuery = useFavoritesQuery();
    const addFavorite = useAddFavoriteMutation();
    const removeFavorite = useRemoveFavoriteMutation();
    const addToCart = useAddToCartMutation();
    const dish = itemQuery.data;
    const favoriteIds = new Set((favoritesQuery.data ?? []).map((f) => f.id));
    const isFav = dish ? favoriteIds.has(dish.id) : false;
    const available = dish ? itemIsAvailable(dish) : false;
    const img = dish?.imageUrl ?? dish?.image;
    const toggleFavorite = () => {
        if (!dish) {
            return;
        }
        if (isFav) {
            removeFavorite.mutate(dish.id, {
                onSuccess: () => toast.success('Retiré des favoris'),
                onError: (err) => toast.error(handleApiError(err)),
            });
        }
        else {
            addFavorite.mutate(dish.id, {
                onSuccess: () => toast.success('Ajouté aux favoris'),
                onError: (err) => toast.error(handleApiError(err)),
            });
        }
    };
    const handleAddToCart = () => {
        if (!dish || !available) {
            return;
        }
        addToCart.mutate({ menuItemId: dish.id, quantity }, {
            onSuccess: () => {
                toast.success(`${safeReactText(dish.name)} ajouté au panier (${quantity}).`);
                setDrawerOpen(true);
            },
            onError: (err) => toast.error(handleApiError(err)),
        });
    };
    if (itemQuery.isLoading) {
        return (_jsx(AppLayout, { children: _jsxs("div", { className: "space-y-4", children: [_jsx(Skeleton, { className: "h-8 w-40 rounded-lg" }), _jsx(Skeleton, { className: "h-64 w-full rounded-2xl sm:h-80" }), _jsx(Skeleton, { className: "h-32 w-full rounded-2xl" })] }) }));
    }
    if (itemQuery.isError || !dish) {
        return (_jsx(AppLayout, { children: _jsxs("div", { className: "space-y-4", children: [_jsxs(Link, { to: "/menu", className: "inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/90", children: [_jsx(ArrowLeft, { className: "h-4 w-4" }), " Retour au menu"] }), _jsx(ErrorState, { message: handleApiError(itemQuery.error, 'Impossible de charger ce plat.'), onRetry: () => void itemQuery.refetch() })] }) }));
    }
    const ingredients = recipeQuery.data?.ingredients ?? [];
    const dishName = dish ? safeReactText(dish.name) : '';
    const dishDescription = dish ? safeReactText(dish.description) : '';
    const allergensText = dish ? formatAllergensDisplay(dish.allergens) : '';
    const recipeLoaded = !recipeQuery.isLoading && !recipeQuery.isError;
    const recipeEmpty = recipeLoaded && ingredients.length === 0;
    return (_jsx(AppLayout, { children: _jsxs("section", { className: "space-y-6", children: [_jsxs(Link, { to: "/menu", className: "inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/90", children: [_jsx(ArrowLeft, { className: "h-4 w-4" }), " Retour au menu"] }), _jsxs("div", { className: "grid grid-cols-1 gap-6 lg:grid-cols-5", children: [_jsxs(Card, { className: "overflow-hidden rounded-2xl shadow-sm lg:col-span-3", children: [img ? (_jsx("img", { src: img, alt: dishName || 'Plat', className: "h-64 w-full object-cover sm:h-80" })) : (_jsx("div", { className: "flex h-64 items-center justify-center bg-gray-100 text-gray-400 sm:h-80", children: _jsx(UtensilsCrossed, { className: "h-12 w-12" }) })), _jsxs(CardBody, { className: "space-y-4", children: [_jsxs("div", { className: "flex flex-wrap items-start justify-between gap-3", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold tracking-tight text-gray-900", children: dishName || 'Plat' }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: safeReactText(dish.category?.name) || 'Plat du menu' })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("button", { type: "button", onClick: toggleFavorite, className: "rounded-full border border-border p-2.5 text-muted-foreground hover:bg-muted hover:text-primary", "aria-label": "Favori", children: _jsx(Heart, { className: `h-5 w-5 ${isFav ? 'fill-primary text-primary' : ''}` }) }), _jsx(Badge, { variant: available ? 'success' : 'danger', children: available ? 'Disponible' : 'Indisponible' })] })] }), _jsx("p", { className: "leading-relaxed text-gray-600", children: dishDescription || 'Aucune description.' }), allergensText ? (_jsxs("div", { className: "rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-900", children: [_jsx("span", { className: "font-semibold", children: "Allerg\u00E8nes : " }), allergensText] })) : null, _jsxs("div", { className: "flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-4", children: [_jsx("p", { className: "text-2xl font-bold text-primary", children: formatPrice(dish.price) }), _jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [_jsxs("div", { className: "flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-2 py-1", children: [_jsx("button", { type: "button", className: "rounded-lg p-1.5 text-gray-600 hover:bg-gray-100", "aria-label": "Diminuer", onClick: () => setQuantity((q) => Math.max(1, q - 1)), children: _jsx(Minus, { className: "h-4 w-4" }) }), _jsx("span", { className: "min-w-8 text-center text-sm font-semibold", children: quantity }), _jsx("button", { type: "button", className: "rounded-lg p-1.5 text-gray-600 hover:bg-gray-100", "aria-label": "Augmenter", onClick: () => setQuantity((q) => q + 1), children: _jsx(Plus, { className: "h-4 w-4" }) })] }), _jsx(motion.div, { whileTap: prefersReducedMotion ? undefined : { scale: 0.96 }, transition: { type: 'spring', stiffness: 400, damping: 22 }, children: _jsxs(Button, { type: "button", className: "gap-2 rounded-xl", disabled: !available || addToCart.isPending, onClick: handleAddToCart, children: [_jsx(ShoppingCart, { className: "h-4 w-4" }), "Ajouter au panier"] }) })] })] })] })] }), _jsx(Card, { className: "rounded-2xl shadow-sm lg:col-span-2", children: _jsxs(CardBody, { className: "space-y-4", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900", children: "Recette" }), recipeQuery.isLoading ? (_jsx(Skeleton, { className: "h-24 w-full rounded-xl" })) : recipeQuery.isError ? (_jsx("p", { className: "text-sm text-gray-500", children: "Ingr\u00E9dients non disponibles." })) : ingredients.length > 0 ? (_jsx("ul", { className: "list-inside list-disc space-y-1 text-sm text-gray-700", children: ingredients.map((ing, idx) => {
                                            const text = formatRecipeIngredientLine(ing);
                                            if (!text) {
                                                return null;
                                            }
                                            return (_jsx("li", { children: text }, recipeIngredientReactKey(ing, idx)));
                                        }) })) : recipeEmpty ? (_jsxs("div", { className: "space-y-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950", children: [_jsx("p", { className: "font-semibold", children: "Recette absente c\u00F4t\u00E9 serveur" }), _jsxs("p", { children: ["L\u2019API a renvoy\u00E9 une recette vide (", _jsx("code", { className: "rounded bg-black/5 px-1 text-xs", children: "GET /menu/items/:id/recipe" }), "). Tant qu\u2019aucune recette n\u2019est li\u00E9e \u00E0 ce plat dans l\u2019ERP, la commande peut \u00EAtre refus\u00E9e avec l\u2019erreur \u00AB Missing Recipe \u00BB."] })] })) : (_jsx("p", { className: "text-sm text-gray-500", children: "Aucun ingr\u00E9dient list\u00E9 pour ce plat." }))] }) })] })] }) }));
}
export default MenuDetailPage;

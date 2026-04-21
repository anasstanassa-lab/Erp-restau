import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { safeReactText } from '@/lib/safeDisplay';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { useCartQuery, useAddToCartMutation, useRemoveCartItemMutation } from '@/hooks/useCart';
import { useCartUiStore } from '@/store/cartUiStore';
import { formatPrice, handleApiError, toNumber } from '@/utils';
import { Button } from '@/components/ui';
function lineMenuItemId(line) {
    return line.menuItemId ?? line.menuItem.id;
}
function CartDrawer() {
    const { drawerOpen, setDrawerOpen } = useCartUiStore();
    const { data: cart, isLoading } = useCartQuery();
    const addToCart = useAddToCartMutation();
    const removeLine = useRemoveCartItemMutation();
    const lines = cart?.items ?? [];
    const total = cart?.total ?? 0;
    const setQty = (line, next) => {
        const menuItemId = lineMenuItemId(line);
        if (!cart) {
            return;
        }
        if (next < 1) {
            removeLine.mutate({ orderId: cart.id, itemId: line.id }, { onError: (err) => toast.error(handleApiError(err)) });
            return;
        }
        addToCart.mutate({ menuItemId, quantity: next }, { onError: (err) => toast.error(handleApiError(err)) });
    };
    return (_jsx(AnimatePresence, { children: drawerOpen ? (_jsxs(_Fragment, { children: [_jsx(motion.button, { type: "button", "aria-label": "Fermer", className: "fixed inset-0 z-50 bg-black/40 md:hidden", initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, onClick: () => setDrawerOpen(false) }), _jsxs(motion.aside, { className: "fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border bg-card text-card-foreground shadow-2xl", initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' }, transition: { type: 'spring', stiffness: 300, damping: 32 }, children: [_jsxs("div", { className: "flex items-center justify-between border-b border-border px-4 py-4", children: [_jsx("h2", { className: "text-lg font-semibold text-foreground", children: "Panier" }), _jsx("button", { type: "button", className: "rounded-lg p-2 text-muted-foreground hover:bg-muted", onClick: () => setDrawerOpen(false), children: _jsx(X, { className: "h-5 w-5" }) })] }), _jsx("div", { className: "flex-1 overflow-y-auto p-4", children: isLoading ? (_jsx("p", { className: "text-sm text-muted-foreground", children: "Chargement..." })) : lines.length === 0 ? (_jsx("p", { className: "text-sm text-muted-foreground", children: "Votre panier est vide." })) : (_jsx("ul", { className: "space-y-3", children: lines.map((line) => {
                                    const unit = toNumber(line.unitPrice ?? line.price ?? line.menuItem?.price ?? 0);
                                    return (_jsxs("li", { className: "rounded-xl border border-border bg-muted/50 p-3 text-sm", children: [_jsxs("div", { className: "flex justify-between gap-2", children: [_jsx(Link, { to: `/menu/${lineMenuItemId(line)}`, className: "font-medium text-foreground hover:text-primary", children: safeReactText(line.menuItem?.name) || 'Article' }), _jsx("button", { type: "button", className: "text-red-500 hover:text-red-600", "aria-label": "Supprimer", disabled: removeLine.isPending || !cart, onClick: () => setQty(line, 0), children: _jsx(Trash2, { className: "h-4 w-4" }) })] }), _jsxs("div", { className: "mt-2 flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-1", children: [_jsx("button", { type: "button", className: "rounded-md border border-border bg-background p-1", onClick: () => setQty(line, line.quantity - 1), disabled: addToCart.isPending || removeLine.isPending, children: _jsx(Minus, { className: "h-3.5 w-3.5" }) }), _jsx("span", { className: "min-w-6 text-center text-xs font-semibold", children: line.quantity }), _jsx("button", { type: "button", className: "rounded-md border border-border bg-background p-1", onClick: () => setQty(line, line.quantity + 1), disabled: addToCart.isPending, children: _jsx(Plus, { className: "h-3.5 w-3.5" }) })] }), _jsx("span", { className: "text-foreground", children: formatPrice(unit * line.quantity) })] })] }, line.id));
                                }) })) }), _jsxs("div", { className: "border-t border-border p-4", children: [_jsxs("p", { className: "mb-3 flex justify-between text-base font-semibold", children: [_jsx("span", { children: "Total" }), _jsx("span", { children: formatPrice(toNumber(total)) })] }), _jsx(Link, { to: "/cart", onClick: () => setDrawerOpen(false), children: _jsx(Button, { className: "w-full rounded-xl", variant: "primary", children: "Voir le panier" }) })] })] })] })) : null }));
}
export default CartDrawer;

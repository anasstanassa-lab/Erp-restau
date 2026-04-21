import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Info, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import AppLayout from '@/components/layout/AppLayout';
import { Button, Card, CardBody, Input, Skeleton, Select } from '@/components/ui';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useAddToCartMutation, useCartQuery, useClearCartMutation, usePlaceOrderMutation, useRemoveCartItemMutation, } from '@/hooks/useCart';
import { useTablesQuery } from '@/hooks/useTables';
import { safeReactText } from '@/lib/safeDisplay';
import { formatPrice, handleApiError, toNumber } from '@/utils';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
function lineMenuItemId(line) {
    return line.menuItemId ?? line.menuItem.id;
}
/** Le panier API omet parfois `unitPrice` : on retombe sur le prix du `menuItem`. */
function lineUnitPrice(line) {
    return toNumber(line.unitPrice ?? line.price ?? line.menuItem?.price ?? 0);
}
/** `PlaceOrderDto` : `orderType` requis ; sur place : `tableId` et/ou `tableNumber` (OpenAPI). */
const checkoutSchema = z
    .object({
    orderType: z.enum(['DINE_IN', 'TAKEAWAY', 'DELIVERY']),
    tableNumber: z.coerce.number().optional(),
    tableId: z.string().optional(),
    notes: z.string().optional(),
})
    .superRefine((v, ctx) => {
    if (v.orderType !== 'DINE_IN') {
        return;
    }
    const hasNum = v.tableNumber != null && !Number.isNaN(v.tableNumber) && v.tableNumber >= 1;
    const hasId = Boolean(v.tableId?.trim());
    if (!hasNum && !hasId) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['tableNumber'],
            message: 'Choisissez une table dans la liste ou indiquez un numéro / ID de table.',
        });
    }
});
function CartPage() {
    const navigate = useNavigate();
    const [clearOpen, setClearOpen] = useState(false);
    const cartQuery = useCartQuery();
    const addToCart = useAddToCartMutation();
    const removeLine = useRemoveCartItemMutation();
    const clearCart = useClearCartMutation();
    const placeOrder = usePlaceOrderMutation();
    const checkoutForm = useForm({
        resolver: zodResolver(checkoutSchema),
        defaultValues: {
            orderType: 'TAKEAWAY',
            tableNumber: undefined,
            tableId: '',
            notes: '',
        },
    });
    const orderType = checkoutForm.watch('orderType');
    const tablesQuery = useTablesQuery({ enabled: orderType === 'DINE_IN' });
    const dineInTableOptions = (tablesQuery.data ?? []).map((t) => {
        const num = typeof t.number === 'number' ? t.number : undefined;
        const label = typeof t.label === 'string'
            ? t.label
            : typeof t.name === 'string'
                ? t.name
                : num != null
                    ? `Table ${num}`
                    : `Table ${t.id.slice(-8)}`;
        return { value: t.id, label };
    });
    const hasDineInTableList = !tablesQuery.isError && dineInTableOptions.length > 0;
    const cart = cartQuery.data;
    const lines = cart?.items ?? [];
    const cartTotalDisplay = (() => {
        const t = toNumber(cart?.total ?? 0);
        if (t > 0) {
            return t;
        }
        return lines.reduce((sum, line) => sum + lineUnitPrice(line) * line.quantity, 0);
    })();
    const setQty = (line, next) => {
        const menuItemId = lineMenuItemId(line);
        if (next < 1) {
            if (!cart) {
                return;
            }
            removeLine.mutate({ orderId: cart.id, itemId: line.id }, {
                onError: (err) => toast.error(handleApiError(err)),
            });
            return;
        }
        addToCart.mutate({ menuItemId, quantity: next }, {
            onError: (err) => toast.error(handleApiError(err)),
        });
    };
    const handlePlaceOrder = checkoutForm.handleSubmit((values) => {
        const payload = {
            orderType: values.orderType,
            ...(values.notes?.trim() ? { notes: values.notes.trim() } : {}),
        };
        if (values.orderType === 'DINE_IN') {
            if (values.tableId?.trim()) {
                payload.tableId = values.tableId.trim();
            }
            if (values.tableNumber != null && !Number.isNaN(values.tableNumber) && values.tableNumber >= 1) {
                payload.tableNumber = Math.floor(values.tableNumber);
            }
        }
        placeOrder.mutate(payload, {
            onSuccess: (order) => {
                toast.success('Commande passée avec succès.');
                navigate(`/orders/success/${order.id}`);
            },
            onError: (err) => toast.error(handleApiError(err, 'Impossible de passer la commande.')),
        });
    });
    const handleClear = () => {
        clearCart.mutate(undefined, {
            onSuccess: () => {
                toast.success('Panier vidé.');
                setClearOpen(false);
            },
            onError: (err) => toast.error(handleApiError(err)),
        });
    };
    return (_jsxs(AppLayout, { children: [_jsxs("section", { className: "space-y-6", children: [_jsxs("header", { children: [_jsx("h1", { className: "text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl", children: "Panier" }), _jsx("p", { className: "text-sm text-gray-500", children: "Synchronis\u00E9 avec votre compte." })] }), cartQuery.isLoading ? (_jsxs("div", { className: "grid grid-cols-1 gap-4 lg:grid-cols-5", children: [_jsx(Skeleton, { className: "h-64 rounded-2xl lg:col-span-3" }), _jsx(Skeleton, { className: "h-48 rounded-2xl lg:col-span-2" })] })) : cartQuery.isError ? (_jsx(ErrorState, { message: handleApiError(cartQuery.error, 'Impossible de charger le panier.'), onRetry: () => void cartQuery.refetch() })) : lines.length === 0 ? (_jsx(EmptyState, { icon: ShoppingCart, title: "Votre panier est vide", description: "Parcourez le menu et ajoutez vos plats pr\u00E9f\u00E9r\u00E9s.", actionLabel: "Voir le menu", actionTo: "/menu" })) : (_jsxs("div", { className: "grid grid-cols-1 gap-6 lg:grid-cols-5", children: [_jsxs("div", { className: "space-y-4 lg:col-span-3", children: [_jsxs("div", { className: "flex gap-3 rounded-2xl border border-amber-200 bg-amber-50/95 px-4 py-3 text-sm text-amber-950 shadow-sm", children: [_jsx(Info, { className: "h-5 w-5 shrink-0 text-amber-600", "aria-hidden": true }), _jsxs("p", { children: ["Si ", _jsx("strong", { children: "Passer la commande" }), " renvoie une erreur (ex.", ' ', _jsx("strong", { children: "Missing Recipe" }), "), le plat n\u2019a pas encore de fiche recette c\u00F4t\u00E9 cuisine / ERP. Retirez l\u2019article du panier ou choisissez un autre plat."] })] }), lines.map((line) => {
                                        const unit = lineUnitPrice(line);
                                        const mid = lineMenuItemId(line);
                                        return (_jsx(Card, { className: "rounded-2xl shadow-sm", children: _jsxs(CardBody, { className: "space-y-4", children: [_jsxs("div", { className: "flex items-start justify-between gap-4", children: [_jsxs("div", { children: [_jsx("h3", { className: "font-semibold text-gray-900", children: _jsx(Link, { to: `/menu/${mid}`, className: "hover:text-primary hover:underline", children: safeReactText(line.menuItem?.name) || 'Article' }) }), _jsxs("p", { className: "text-sm text-gray-500", children: [formatPrice(unit), " / unit\u00E9"] })] }), _jsx("button", { type: "button", onClick: () => cart && setQty(line, 0), className: "rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50", "aria-label": "Supprimer", disabled: removeLine.isPending || !cart, children: _jsx(Trash2, { className: "h-4 w-4" }) })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("button", { type: "button", onClick: () => setQty(line, line.quantity - 1), className: "rounded-lg border border-gray-200 p-1.5 text-gray-600 hover:bg-gray-100", "aria-label": "Diminuer", disabled: addToCart.isPending || removeLine.isPending, children: _jsx(Minus, { className: "h-4 w-4" }) }), _jsx("span", { className: "min-w-8 text-center text-sm font-medium text-gray-900", children: line.quantity }), _jsx("button", { type: "button", onClick: () => setQty(line, line.quantity + 1), className: "rounded-lg border border-gray-200 p-1.5 text-gray-600 hover:bg-gray-100", "aria-label": "Augmenter", disabled: addToCart.isPending, children: _jsx(Plus, { className: "h-4 w-4" }) })] }), _jsx("p", { className: "font-semibold text-gray-900", children: formatPrice(unit * line.quantity) })] })] }) }, line.id));
                                    })] }), _jsx(Card, { className: "h-fit rounded-2xl shadow-sm lg:col-span-2", children: _jsxs(CardBody, { className: "space-y-4", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900", children: "R\u00E9capitulatif" }), _jsxs("div", { className: "rounded-xl bg-gray-50 p-4", children: [_jsxs("div", { className: "flex items-center justify-between text-sm text-gray-600", children: [_jsx("span", { children: "Articles" }), _jsx("span", { children: lines.reduce((sum, line) => sum + line.quantity, 0) })] }), _jsxs("div", { className: "mt-2 flex items-center justify-between text-base font-semibold text-gray-900", children: [_jsx("span", { children: "Total" }), _jsx("span", { children: formatPrice(cartTotalDisplay) })] })] }), _jsxs("form", { className: "space-y-3", onSubmit: handlePlaceOrder, children: [_jsx(Select, { label: "Type de commande", value: orderType, onChange: (e) => checkoutForm.setValue('orderType', e.target.value), options: [
                                                        { value: 'TAKEAWAY', label: 'À emporter' },
                                                        { value: 'DELIVERY', label: 'Livraison' },
                                                        { value: 'DINE_IN', label: 'Sur place' },
                                                    ] }), orderType === 'DINE_IN' ? (_jsxs("div", { className: "space-y-3", children: [tablesQuery.isLoading ? (_jsx(Skeleton, { className: "h-10 w-full rounded-lg" })) : hasDineInTableList ? (_jsx(Controller, { name: "tableId", control: checkoutForm.control, render: ({ field }) => (_jsx(Select, { label: "Table", value: field.value, onChange: (e) => field.onChange(e.target.value), options: [{ value: '', label: 'Choisir une table' }, ...dineInTableOptions], error: checkoutForm.formState.errors.tableId?.message ??
                                                                    checkoutForm.formState.errors.tableNumber?.message })) })) : null, tablesQuery.isError ? (_jsx("p", { className: "text-xs text-amber-800", children: handleApiError(tablesQuery.error, 'Tables indisponibles — utilisez le numéro ou l’ID.') })) : null, _jsx(Input, { label: "Num\u00E9ro de table (si affich\u00E9 sur la table)", type: "number", min: 1, placeholder: "Ex. 5", ...checkoutForm.register('tableNumber'), error: checkoutForm.formState.errors.tableNumber?.message, helperText: hasDineInTableList
                                                                ? 'Optionnel si vous avez choisi une table ci-dessus.'
                                                                : 'Renseignez ce numéro et/ou l’ID de table ci-dessous.' }), !hasDineInTableList && !tablesQuery.isLoading ? (_jsx(Input, { label: "ID de table (optionnel)", placeholder: "cm\u2026", ...checkoutForm.register('tableId'), helperText: "Identifiant technique si le restaurant vous l\u2019a communiqu\u00E9." })) : null] })) : null, _jsx(Input, { label: "Notes (optionnel)", placeholder: "Allergies, consignes\u2026", ...checkoutForm.register('notes') }), _jsx(Button, { type: "submit", className: "w-full rounded-xl", isLoading: placeOrder.isPending, children: "Passer la commande" })] }), _jsx(Button, { type: "button", variant: "outline", className: "w-full rounded-xl", onClick: () => setClearOpen(true), children: "Vider le panier" })] }) })] }))] }), _jsx(ConfirmDialog, { open: clearOpen, title: "Vider le panier ?", description: "Tous les articles seront retir\u00E9s de votre panier.", confirmLabel: "Vider", onCancel: () => setClearOpen(false), onConfirm: handleClear, isLoading: clearCart.isPending })] }));
}
export default CartPage;

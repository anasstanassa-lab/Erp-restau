import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { Badge, Card, CardBody, Skeleton } from '@/components/ui';
import { useOrderQuery } from '@/hooks/useOrders';
import { useOrderPaymentsQuery } from '@/hooks/usePayments';
import { formatPrice, formatDate, handleApiError, toNumber } from '@/utils';
import { ErrorState } from '@/components/shared/ErrorState';
const FLOW = ['PENDING', 'PREPARING', 'READY', 'DELIVERED'];
const statusLabel = {
    PENDING: 'En attente',
    PREPARING: 'En préparation',
    READY: 'Prête',
    DELIVERED: 'Livrée',
    CANCELLED: 'Annulée',
};
function orderStepIndex(status) {
    const i = FLOW.indexOf(status);
    return i >= 0 ? i : 0;
}
const payLabel = {
    PENDING: 'En attente',
    PAID: 'Payé',
    FAILED: 'Échoué',
    REFUNDED: 'Remboursé',
};
function payVariant(status) {
    if (status === 'PAID') {
        return 'success';
    }
    if (status === 'PENDING') {
        return 'warning';
    }
    if (status === 'FAILED') {
        return 'danger';
    }
    return 'gray';
}
function OrderDetailPage() {
    const { orderId = '' } = useParams();
    const orderQuery = useOrderQuery(orderId);
    const paymentsQuery = useOrderPaymentsQuery(orderId);
    const order = orderQuery.data;
    const payments = paymentsQuery.data ?? [];
    if (orderQuery.isLoading) {
        return (_jsx(AppLayout, { children: _jsxs("div", { className: "space-y-4", children: [_jsx(Skeleton, { className: "h-8 w-48 rounded-lg" }), _jsx(Skeleton, { className: "h-64 w-full rounded-2xl" })] }) }));
    }
    if (orderQuery.isError || !order) {
        return (_jsx(AppLayout, { children: _jsxs("div", { className: "space-y-4", children: [_jsxs(Link, { to: "/orders", className: "inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/90", children: [_jsx(ArrowLeft, { className: "h-4 w-4" }), " Retour aux commandes"] }), _jsx(ErrorState, { message: handleApiError(orderQuery.error, 'Impossible de charger la commande.'), onRetry: () => void orderQuery.refetch() })] }) }));
    }
    const step = orderStepIndex(order.status);
    const cancelled = order.status === 'CANCELLED';
    return (_jsx(AppLayout, { children: _jsxs("section", { className: "space-y-6", children: [_jsxs(Link, { to: "/orders", className: "inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/90", children: [_jsx(ArrowLeft, { className: "h-4 w-4" }), " Retour aux commandes"] }), _jsx(Card, { className: "rounded-2xl shadow-sm", children: _jsxs(CardBody, { className: "space-y-6", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [_jsxs("div", { children: [_jsxs("p", { className: "text-sm text-gray-500", children: ["Commande #", order.orderNumber ?? order.id.slice(-8).toUpperCase()] }), _jsx("h1", { className: "text-2xl font-bold text-gray-900", children: formatPrice(order.total) }), _jsxs("p", { className: "text-sm text-gray-500", children: ["Cr\u00E9\u00E9e le ", formatDate(order.createdAt)] })] }), _jsx(Badge, { variant: cancelled ? 'danger' : 'primary', children: statusLabel[order.status] ?? order.status })] }), !cancelled ? (_jsxs("div", { children: [_jsx("h2", { className: "mb-3 text-sm font-semibold text-gray-700", children: "Statut" }), _jsx("div", { className: "grid grid-cols-2 gap-2 sm:grid-cols-4", children: FLOW.map((s, index) => {
                                            const completed = step >= index;
                                            return (_jsx("div", { className: `rounded-xl border px-3 py-2 text-center text-xs font-medium ${completed
                                                    ? 'border-primary/20 bg-primary/10 text-primary'
                                                    : 'border-gray-200 bg-white text-gray-400'}`, children: statusLabel[s] }, s));
                                        }) })] })) : (_jsx("div", { className: "rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700", children: "Cette commande a \u00E9t\u00E9 annul\u00E9e." })), _jsxs("div", { children: [_jsx("h2", { className: "mb-3 text-lg font-semibold text-gray-900", children: "Articles" }), _jsx("div", { className: "space-y-2", children: order.items.map((item) => (_jsxs("div", { className: "flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3 text-sm", children: [_jsxs("div", { children: [_jsx("p", { className: "font-medium text-gray-900", children: item.menuItem.name }), _jsxs("p", { className: "text-gray-500", children: ["Quantit\u00E9 : ", item.quantity] })] }), _jsx("p", { className: "font-semibold text-gray-900", children: formatPrice(toNumber(item.unitPrice ?? item.price ?? 0) * item.quantity) })] }, item.id))) })] })] }) }), _jsx(Card, { className: "rounded-2xl shadow-sm", children: _jsxs(CardBody, { className: "space-y-4", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900", children: "Paiements" }), paymentsQuery.isLoading ? (_jsx(Skeleton, { className: "h-20 w-full rounded-xl" })) : paymentsQuery.isError ? (_jsx("p", { className: "text-sm text-gray-500", children: handleApiError(paymentsQuery.error, 'Paiements indisponibles.') })) : payments.length === 0 ? (_jsx("p", { className: "text-sm text-gray-500", children: "Aucun paiement enregistr\u00E9 pour cette commande." })) : (_jsx("ul", { className: "space-y-3", children: payments.map((p) => (_jsxs("li", { className: "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 text-sm", children: [_jsxs("div", { children: [_jsx("p", { className: "font-medium text-gray-900", children: formatPrice(p.amount) }), _jsx("p", { className: "text-xs text-gray-500", children: formatDate(p.createdAt) })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-gray-600", children: p.paymentMethod ?? p.method ?? '—' }), _jsx(Badge, { variant: payVariant(p.status), children: payLabel[p.status] ?? p.status })] })] }, p.id))) }))] }) })] }) }));
}
export default OrderDetailPage;

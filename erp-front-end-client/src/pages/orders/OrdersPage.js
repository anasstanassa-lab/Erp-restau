import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { Clock3, PackageSearch } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { Badge, Card, CardBody, Skeleton } from '@/components/ui';
import { useOrderHistoryQuery } from '@/hooks/useOrders';
import { formatPrice, formatDate, handleApiError } from '@/utils';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
const statusLabel = {
    PENDING: 'En attente',
    PREPARING: 'En préparation',
    READY: 'Prête',
    DELIVERED: 'Livrée',
    CANCELLED: 'Annulée',
};
function statusVariant(status) {
    switch (status) {
        case 'PENDING':
            return 'warning';
        case 'PREPARING':
            return 'info';
        case 'READY':
            return 'primary';
        case 'DELIVERED':
            return 'success';
        case 'CANCELLED':
            return 'danger';
        default:
            return 'gray';
    }
}
function OrdersPage() {
    const ordersQuery = useOrderHistoryQuery();
    const orders = ordersQuery.data ?? [];
    return (_jsx(AppLayout, { children: _jsxs("section", { className: "space-y-6", children: [_jsxs("header", { children: [_jsx("h1", { className: "text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl", children: "Mes commandes" }), _jsx("p", { className: "text-sm text-gray-500", children: "Historique et statut de vos commandes." })] }), ordersQuery.isLoading ? (_jsx("div", { className: "space-y-4", children: Array.from({ length: 4 }).map((_, i) => (_jsx(Skeleton, { className: "h-28 rounded-2xl" }, i))) })) : ordersQuery.isError ? (_jsx(ErrorState, { message: handleApiError(ordersQuery.error, 'Impossible de charger vos commandes.'), onRetry: () => void ordersQuery.refetch() })) : orders.length === 0 ? (_jsx(EmptyState, { icon: PackageSearch, title: "Aucune commande", description: "Vous n'avez pas encore passé de commande.", actionLabel: "Voir le menu", actionTo: "/menu" })) : (_jsx("div", { className: "space-y-4", children: orders.map((order) => {
                        const label = statusLabel[order.status] ?? order.status;
                        return (_jsx(Card, { className: "rounded-2xl shadow-sm transition-shadow hover:shadow-md", children: _jsxs(CardBody, { className: "space-y-3", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [_jsxs("div", { children: [_jsxs("p", { className: "text-sm text-gray-500", children: ["Commande #", order.orderNumber ?? order.id.slice(-8).toUpperCase()] }), _jsx("h3", { className: "text-lg font-semibold text-gray-900", children: formatPrice(order.total) })] }), _jsx(Badge, { variant: statusVariant(order.status), children: label })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-4 text-sm text-gray-500", children: [_jsxs("span", { className: "inline-flex items-center gap-1", children: [_jsx(Clock3, { className: "h-4 w-4" }), " ", formatDate(order.createdAt)] }), _jsxs("span", { children: [order.items.length, " article(s)"] })] }), _jsxs("div", { className: "flex flex-wrap gap-3", children: [_jsx(Link, { to: `/orders/${order.id}`, className: "text-sm font-medium text-primary hover:text-primary/90", children: "Voir le d\u00E9tail" }), _jsx(Link, { to: `/orders/track/${order.id}`, className: "text-sm font-medium text-gray-600 hover:text-gray-800", children: "Suivre" })] })] }) }, order.id));
                    }) }))] }) }));
}
export default OrdersPage;

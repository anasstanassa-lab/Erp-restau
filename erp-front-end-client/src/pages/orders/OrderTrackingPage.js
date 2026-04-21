import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { Card, CardBody, Skeleton } from '@/components/ui';
import { useOrderQuery, useOrderTrackingQuery } from '@/hooks/useOrders';
import { formatPrice, formatDate, handleApiError, toNumber } from '@/utils';
import { ErrorState } from '@/components/shared/ErrorState';
const FLOW = [
    { status: 'PENDING', label: 'En attente' },
    { status: 'PREPARING', label: 'En préparation' },
    { status: 'READY', label: 'Prête' },
    { status: 'DELIVERED', label: 'Livrée' },
];
function stepIndex(status) {
    const i = FLOW.findIndex((s) => s.status === status);
    if (i >= 0) {
        return i;
    }
    if (status === 'CANCELLED') {
        return -1;
    }
    return 0;
}
function OrderTrackingPage() {
    const { orderId = '' } = useParams();
    const prefersReducedMotion = useReducedMotion();
    const orderQuery = useOrderQuery(orderId);
    const trackingQuery = useOrderTrackingQuery(orderId);
    const order = orderQuery.data;
    const tracking = trackingQuery.data;
    const status = (tracking?.status ?? order?.status ?? 'PENDING');
    const current = stepIndex(status);
    const estimated = typeof tracking?.estimatedMinutes === 'number' ? tracking.estimatedMinutes : undefined;
    const backendSteps = Array.isArray(tracking?.steps) && tracking.steps.length > 0
        ? tracking.steps.map((s) => ({
            label: typeof s.label === 'string' ? s.label : 'Étape',
            completed: Boolean(s.completed),
        }))
        : null;
    return (_jsx(AppLayout, { children: _jsxs("section", { className: "space-y-6", children: [_jsxs(Link, { to: "/orders", className: "inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/90", children: [_jsx(ArrowLeft, { className: "h-4 w-4" }), "Mes commandes"] }), _jsxs("header", { children: [_jsx("h1", { className: "text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl", children: "Suivi de commande" }), _jsx("p", { className: "text-sm text-gray-500", children: "Statut en temps r\u00E9el de votre commande." })] }), orderQuery.isLoading || trackingQuery.isLoading ? (_jsxs("div", { className: "space-y-4", children: [_jsx(Skeleton, { className: "h-32 w-full rounded-2xl" }), _jsx(Skeleton, { className: "h-48 w-full rounded-2xl" })] })) : orderQuery.isError && trackingQuery.isError ? (_jsx(ErrorState, { message: handleApiError(trackingQuery.error ?? orderQuery.error, 'Impossible de charger le suivi.'), onRetry: () => {
                        void orderQuery.refetch();
                        void trackingQuery.refetch();
                    } })) : (_jsxs(_Fragment, { children: [status === 'CANCELLED' ? (_jsx("div", { className: "rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800", children: "Cette commande a \u00E9t\u00E9 annul\u00E9e." })) : backendSteps ? (_jsx(Card, { className: "rounded-2xl shadow-sm", children: _jsxs(CardBody, { className: "space-y-4", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900", children: "Progression" }), _jsx("ol", { className: "space-y-3", children: backendSteps.map((s, i) => (_jsxs("li", { className: "flex items-center gap-3", children: [_jsx("span", { className: `flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${s.completed ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`, children: i + 1 }), _jsx("span", { className: s.completed ? 'font-medium text-gray-900' : 'text-gray-500', children: s.label })] }, i))) }), estimated != null ? (_jsxs("p", { className: "text-sm text-gray-600", children: ["Temps estim\u00E9 : environ ", _jsx("strong", { children: estimated }), " min"] })) : null] }) })) : (_jsx(Card, { className: "rounded-2xl shadow-sm", children: _jsxs(CardBody, { className: "space-y-6", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900", children: "Progression" }), _jsxs("div", { className: "relative", children: [_jsx("div", { className: "absolute left-0 right-0 top-4 h-0.5 bg-gray-200" }), _jsx(motion.div, { className: "absolute left-0 top-4 h-0.5 bg-primary", initial: false, animate: {
                                                    width: `${current < 0 ? 0 : (current / Math.max(1, FLOW.length - 1)) * 100}%`,
                                                }, transition: prefersReducedMotion ? { duration: 0 } : { duration: 0.4 } }), _jsx("div", { className: "relative flex justify-between", children: FLOW.map((step, i) => {
                                                    const done = current >= i;
                                                    return (_jsxs("div", { className: "flex max-w-[25%] flex-col items-center text-center", children: [_jsx(motion.span, { className: `z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`, animate: prefersReducedMotion ? undefined : done ? { scale: [1, 1.08, 1] } : undefined, transition: { duration: 0.35 }, children: i + 1 }), _jsx("span", { className: "mt-2 text-[10px] font-medium text-gray-600 sm:text-xs", children: step.label })] }, step.status));
                                                }) })] }), estimated != null ? (_jsxs("p", { className: "text-center text-sm text-gray-600", children: ["Temps estim\u00E9 : environ ", _jsx("strong", { children: estimated }), " min"] })) : null] }) })), order ? (_jsx(Card, { className: "rounded-2xl shadow-sm", children: _jsxs(CardBody, { className: "space-y-3", children: [_jsxs("div", { className: "flex flex-wrap justify-between gap-2", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm text-gray-500", children: "Commande" }), _jsxs("p", { className: "font-semibold text-gray-900", children: ["#", order.orderNumber ?? order.id.slice(-8).toUpperCase()] }), _jsx("p", { className: "text-xs text-gray-500", children: formatDate(order.createdAt) })] }), _jsx("p", { className: "text-lg font-bold text-primary", children: formatPrice(order.total) })] }), _jsx("ul", { className: "space-y-2 border-t border-gray-100 pt-3 text-sm", children: order.items.map((line) => (_jsxs("li", { className: "flex justify-between gap-2", children: [_jsxs("span", { className: "text-gray-700", children: [line.menuItem.name, " \u00D7 ", line.quantity] }), _jsx("span", { className: "text-gray-900", children: formatPrice(toNumber(line.unitPrice ?? line.price ?? 0) * line.quantity) })] }, line.id))) })] }) })) : null] }))] }) }));
}
export default OrderTrackingPage;

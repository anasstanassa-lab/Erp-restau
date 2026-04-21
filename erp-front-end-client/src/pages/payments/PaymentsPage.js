import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { Badge, Card, CardBody, Skeleton } from '@/components/ui';
import { useMyPaymentsQuery } from '@/hooks/usePayments';
import { useInvoicesQuery } from '@/hooks/useProfile';
import { formatPrice, formatDate, handleApiError } from '@/utils';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
import { CreditCard, FileText } from 'lucide-react';
const statusLabel = {
    PENDING: 'En attente',
    PAID: 'Payé',
    FAILED: 'Échoué',
    REFUNDED: 'Remboursé',
    COMPLETED: 'Payé',
};
function payVariant(status) {
    if (status === 'PAID' || status === 'COMPLETED') {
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
function PaymentsPage() {
    const [tab, setTab] = useState('payments');
    const paymentsQuery = useMyPaymentsQuery();
    const invoicesQuery = useInvoicesQuery();
    const payments = paymentsQuery.data ?? [];
    const invoices = invoicesQuery.data ?? [];
    return (_jsx(AppLayout, { children: _jsxs("section", { className: "space-y-6", children: [_jsxs("header", { children: [_jsx("h1", { className: "text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl", children: "Paiements" }), _jsx("p", { className: "text-sm text-gray-500", children: "Historique des paiements et factures." })] }), _jsxs("div", { className: "flex gap-2 rounded-xl bg-gray-100 p-1", children: [_jsxs("button", { type: "button", className: `flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium ${tab === 'payments' ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground'}`, onClick: () => setTab('payments'), children: [_jsx(CreditCard, { className: "h-4 w-4" }), "Paiements"] }), _jsxs("button", { type: "button", className: `flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium ${tab === 'invoices' ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground'}`, onClick: () => setTab('invoices'), children: [_jsx(FileText, { className: "h-4 w-4" }), "Factures"] })] }), tab === 'payments' ? (paymentsQuery.isLoading ? (_jsx("div", { className: "space-y-2", children: Array.from({ length: 5 }).map((_, i) => (_jsx(Skeleton, { className: "h-12 w-full rounded-xl" }, i))) })) : paymentsQuery.isError ? (_jsx(ErrorState, { message: handleApiError(paymentsQuery.error, 'Impossible de charger les paiements.'), onRetry: () => void paymentsQuery.refetch() })) : payments.length === 0 ? (_jsx(EmptyState, { icon: CreditCard, title: "Aucun paiement", description: "Vous n'avez pas encore de paiement enregistré.", actionLabel: "Voir le menu", actionTo: "/menu" })) : (_jsx(Card, { className: "rounded-2xl shadow-sm", children: _jsx(CardBody, { className: "overflow-x-auto p-0 sm:p-6", children: _jsxs("table", { className: "min-w-full text-left text-sm", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500", children: [_jsx("th", { className: "px-4 py-3", children: "Date" }), _jsx("th", { className: "px-4 py-3", children: "R\u00E9f\u00E9rence" }), _jsx("th", { className: "px-4 py-3", children: "Montant" }), _jsx("th", { className: "px-4 py-3", children: "Statut" }), _jsx("th", { className: "px-4 py-3", children: "M\u00E9thode" })] }) }), _jsx("tbody", { children: payments.map((payment) => (_jsxs("tr", { className: "border-b border-gray-100", children: [_jsx("td", { className: "px-4 py-3 text-gray-700", children: formatDate(payment.createdAt) }), _jsxs("td", { className: "px-4 py-3 font-mono text-xs text-gray-600", children: ["#", payment.id.slice(-10).toUpperCase()] }), _jsx("td", { className: "px-4 py-3 font-semibold text-gray-900", children: formatPrice(payment.amount) }), _jsx("td", { className: "px-4 py-3", children: _jsx(Badge, { variant: payVariant(payment.status), children: statusLabel[payment.status] ?? payment.status }) }), _jsx("td", { className: "px-4 py-3 text-gray-700", children: payment.paymentMethod ?? payment.method ?? '—' })] }, payment.id))) })] }) }) }))) : invoicesQuery.isLoading ? (_jsx("div", { className: "space-y-2", children: Array.from({ length: 5 }).map((_, i) => (_jsx(Skeleton, { className: "h-12 w-full rounded-xl" }, i))) })) : invoicesQuery.isError ? (_jsx(ErrorState, { message: handleApiError(invoicesQuery.error, 'Impossible de charger les factures.'), onRetry: () => void invoicesQuery.refetch() })) : invoices.length === 0 ? (_jsx(EmptyState, { icon: FileText, title: "Aucune facture", description: "Aucune facture disponible pour le moment.", actionLabel: "Mes commandes", actionTo: "/orders" })) : (_jsx(Card, { className: "rounded-2xl shadow-sm", children: _jsx(CardBody, { className: "overflow-x-auto p-0 sm:p-6", children: _jsxs("table", { className: "min-w-full text-left text-sm", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500", children: [_jsx("th", { className: "px-4 py-3", children: "Date" }), _jsx("th", { className: "px-4 py-3", children: "R\u00E9f\u00E9rence" }), _jsx("th", { className: "px-4 py-3", children: "Montant" }), _jsx("th", { className: "px-4 py-3", children: "Statut" })] }) }), _jsx("tbody", { children: invoices.map((inv) => (_jsxs("tr", { className: "border-b border-gray-100", children: [_jsx("td", { className: "px-4 py-3 text-gray-700", children: formatDate(inv.createdAt) }), _jsx("td", { className: "px-4 py-3 font-mono text-xs text-gray-600", children: inv.reference ?? `#${inv.id.slice(-8).toUpperCase()}` }), _jsx("td", { className: "px-4 py-3 font-semibold text-gray-900", children: formatPrice(inv.amount) }), _jsx("td", { className: "px-4 py-3 text-gray-700", children: inv.status ?? '—' })] }, inv.id))) })] }) }) }))] }) }));
}
export default PaymentsPage;

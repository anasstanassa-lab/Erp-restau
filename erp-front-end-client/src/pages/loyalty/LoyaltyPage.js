import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, useReducedMotion } from 'framer-motion';
import { Gift, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import AppLayout from '@/components/layout/AppLayout';
import { Badge, Button, Card, CardBody, Input, Skeleton } from '@/components/ui';
import { useLoyaltyQuery, useRedeemPointsMutation } from '@/hooks/useLoyalty';
import { formatDate, handleApiError } from '@/utils';
import { ErrorState } from '@/components/shared/ErrorState';
/** API `RedeemRewardDto` : champ `quantity` (nombre d’échanges), pas `points`. */
const redeemSchema = z.object({
    quantity: z.coerce.number().int().min(1, 'Minimum 1'),
});
function LoyaltyPage() {
    const accountQuery = useLoyaltyQuery();
    const redeemMutation = useRedeemPointsMutation();
    const prefersReducedMotion = useReducedMotion();
    const account = accountQuery.data;
    const transactions = account?.transactions ?? [];
    const nextThreshold = account?.nextLevelAt ?? account?.nextLevelThreshold;
    const progress = nextThreshold && account
        ? Math.min(100, Math.round((account.points / nextThreshold) * 100))
        : 0;
    const form = useForm({
        resolver: zodResolver(redeemSchema),
        defaultValues: { quantity: 1 },
    });
    const onRedeem = (values) => {
        const pts = account?.points ?? 0;
        if (pts <= 0) {
            toast.error('Solde insuffisant : vous n’avez pas de points à échanger.');
            return;
        }
        redeemMutation.mutate({ quantity: values.quantity }, {
            onSuccess: (res) => {
                const discount = res && typeof res === 'object' && 'discount' in res && typeof res.discount === 'number'
                    ? res.discount
                    : undefined;
                toast.success(discount != null
                    ? `Échange effectué. Réduction : ${discount.toFixed(2)} €`
                    : 'Points échangés avec succès.');
                form.reset({ quantity: 1 });
            },
            onError: (err) => toast.error(handleApiError(err)),
        });
    };
    return (_jsx(AppLayout, { children: _jsxs("section", { className: "space-y-6", children: [_jsxs("header", { children: [_jsx("h1", { className: "text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl", children: "Fid\u00E9lit\u00E9" }), _jsx("p", { className: "text-sm text-gray-500", children: "Vos points, votre niveau et vos mouvements." })] }), accountQuery.isLoading ? (_jsxs("div", { className: "space-y-4", children: [_jsx(Skeleton, { className: "h-40 rounded-2xl" }), _jsx(Skeleton, { className: "h-32 rounded-2xl" })] })) : accountQuery.isError ? (_jsx(ErrorState, { message: handleApiError(accountQuery.error, 'Impossible de charger le programme fidélité.'), onRetry: () => void accountQuery.refetch() })) : account ? (_jsxs(_Fragment, { children: [_jsx(motion.div, { initial: prefersReducedMotion ? false : { opacity: 0, y: 12 }, animate: prefersReducedMotion ? undefined : { opacity: 1, y: 0 }, transition: { duration: 0.3 }, children: _jsx(Card, { className: "overflow-hidden rounded-2xl border-primary/15 bg-gradient-to-br from-accent via-background to-amber-50/80 shadow-sm", children: _jsxs(CardBody, { className: "space-y-4", children: [_jsxs("div", { className: "flex items-start justify-between gap-3", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground", children: _jsx(Gift, { className: "h-6 w-6" }) }), _jsxs("div", { children: [_jsx("p", { className: "text-xs uppercase tracking-wide text-gray-500", children: "Votre niveau" }), _jsx("p", { className: "text-xl font-bold text-gray-900", children: account.level })] })] }), _jsxs(Badge, { variant: "primary", className: "rounded-full", children: [account.points, " pts"] })] }), nextThreshold != null ? (_jsxs("div", { children: [_jsxs("div", { className: "mb-1 flex justify-between text-xs text-gray-600", children: [_jsx("span", { children: "Progression vers le prochain niveau" }), _jsxs("span", { children: [account.points, " / ", nextThreshold] })] }), _jsx("div", { className: "h-2 overflow-hidden rounded-full bg-primary/15", children: _jsx("div", { className: "h-full rounded-full bg-primary transition-all", style: { width: `${progress}%` } }) })] })) : null] }) }) }), _jsx(Card, { className: "rounded-2xl shadow-sm", children: _jsxs(CardBody, { className: "space-y-4", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Sparkles, { className: "h-5 w-5 text-primary" }), _jsx("h2", { className: "text-lg font-semibold text-gray-900", children: "\u00C9changer des points" })] }), _jsxs("form", { className: "flex flex-col gap-4 sm:flex-row sm:items-end", onSubmit: form.handleSubmit(onRedeem), children: [_jsxs("div", { className: "flex-1", children: [_jsx(Input, { label: "Quantit\u00E9 \u00E0 \u00E9changer", type: "number", min: 1, ...form.register('quantity'), error: form.formState.errors.quantity?.message }), _jsx("p", { className: "mt-1 text-xs text-gray-500", children: "Nombre d\u2019\u00E9changes de r\u00E9compense demand\u00E9s (contrat serveur : quantit\u00E9, pas un montant de points libre)." })] }), _jsx(Button, { type: "submit", className: "rounded-xl sm:w-48", isLoading: redeemMutation.isPending, disabled: (account.points ?? 0) <= 0, children: "\u00C9changer" })] })] }) }), _jsx(Card, { className: "rounded-2xl shadow-sm", children: _jsxs(CardBody, { className: "space-y-3", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900", children: "Mouvements r\u00E9cents" }), transactions.length === 0 ? (_jsx("p", { className: "text-sm text-gray-500", children: "Aucun mouvement pour le moment." })) : (_jsx("ul", { className: "divide-y divide-gray-100", children: transactions.map((t) => (_jsxs("li", { className: "flex items-center justify-between py-3 text-sm", children: [_jsxs("div", { children: [_jsx("p", { className: "font-medium text-gray-900", children: t.type }), _jsx("p", { className: "text-xs text-gray-500", children: formatDate(t.createdAt) })] }), _jsxs("span", { className: t.points >= 0 ? 'font-semibold text-green-600' : 'font-semibold text-red-600', children: [t.points > 0 ? '+' : '', t.points] })] }, t.id))) }))] }) })] })) : (_jsx("p", { className: "text-sm text-gray-600", children: "Aucune donn\u00E9e fid\u00E9lit\u00E9." }))] }) }));
}
export default LoyaltyPage;

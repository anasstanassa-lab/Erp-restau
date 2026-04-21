import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import { Badge, Button, Card, CardBody, ConfirmDialog, Input, LoadingSpinner } from '@/components/ui';
import { useDeleteReservationMutation, useReservationQuery, useUpdateReservationMutation, } from '@/hooks/useReservations';
import { useToastStore } from '@/store/toastStore';
import { formatDate, handleApiError } from '@/utils';
const reservationEditSchema = z
    .object({
    tableId: z.string().min(1, 'Le numéro de table est requis'),
    guestCount: z.coerce.number().min(1, 'Minimum 1 couvert').max(20, 'Maximum 20 couverts'),
    startAt: z.string().min(1, 'Date de début requise'),
    endAt: z.string().min(1, 'Date de fin requise'),
    notes: z.string().optional(),
})
    .refine((values) => new Date(values.endAt) > new Date(values.startAt), {
    message: 'La fin doit être après le début.',
    path: ['endAt'],
});
const statusLabel = {
    PENDING: 'En attente',
    CONFIRMED: 'Confirmée',
    CANCELLED: 'Annulée',
    COMPLETED: 'Terminée',
};
const statusVariant = {
    PENDING: 'warning',
    CONFIRMED: 'success',
    CANCELLED: 'danger',
    COMPLETED: 'gray',
};
function ReservationDetailPage() {
    const { id = '' } = useParams();
    const navigate = useNavigate();
    const { addToast } = useToastStore();
    const [dialogOpen, setDialogOpen] = useState(false);
    const reservationQuery = useReservationQuery(id);
    const updateMutation = useUpdateReservationMutation(id);
    const deleteMutation = useDeleteReservationMutation();
    const reservation = reservationQuery.data?.data;
    const form = useForm({
        resolver: zodResolver(reservationEditSchema),
        values: {
            tableId: reservation?.tableId ?? '',
            guestCount: reservation?.guestCount ?? 1,
            startAt: reservation?.startAt ? reservation.startAt.slice(0, 16) : '',
            endAt: reservation?.endAt ? reservation.endAt.slice(0, 16) : '',
            notes: reservation?.notes ?? '',
        },
    });
    const handleUpdate = async (values) => {
        try {
            await updateMutation.mutateAsync(values);
            addToast({
                message: 'Réservation mise à jour.',
                type: 'success',
            });
        }
        catch (error) {
            addToast({
                message: handleApiError(error, 'Impossible de modifier la réservation.'),
                type: 'error',
            });
        }
    };
    const handleCancelReservation = async () => {
        try {
            await deleteMutation.mutateAsync(id);
            addToast({
                message: 'Réservation annulée.',
                type: 'success',
            });
            navigate('/reservations', { replace: true });
        }
        catch (error) {
            addToast({
                message: handleApiError(error, "Impossible d'annuler la réservation."),
                type: 'error',
            });
        }
        finally {
            setDialogOpen(false);
        }
    };
    if (reservationQuery.isLoading) {
        return (_jsx(MainLayout, { children: _jsx("div", { className: "rounded-2xl border border-gray-200 bg-white p-8", children: _jsx(LoadingSpinner, { size: "lg", text: "Chargement de la r\u00E9servation..." }) }) }));
    }
    if (reservationQuery.isError || !reservation) {
        return (_jsx(MainLayout, { children: _jsxs("div", { className: "space-y-4", children: [_jsxs(Link, { to: "/reservations", className: "inline-flex items-center gap-2 text-sm text-orange-600 hover:text-orange-700", children: [_jsx(ArrowLeft, { className: "h-4 w-4" }), " Retour aux r\u00E9servations"] }), _jsx("div", { className: "rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700", children: handleApiError(reservationQuery.error, 'Impossible de charger la réservation.') })] }) }));
    }
    const disabled = reservation.status === 'CANCELLED' || reservation.status === 'COMPLETED';
    return (_jsx(MainLayout, { children: _jsxs("section", { className: "space-y-6", children: [_jsxs(Link, { to: "/reservations", className: "inline-flex items-center gap-2 text-sm text-orange-600 hover:text-orange-700", children: [_jsx(ArrowLeft, { className: "h-4 w-4" }), " Retour aux r\u00E9servations"] }), _jsx(Card, { children: _jsxs(CardBody, { className: "space-y-4", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [_jsxs("div", { children: [_jsxs("h1", { className: "text-2xl font-semibold text-gray-900", children: ["R\u00E9servation #", reservation.id.slice(-6).toUpperCase()] }), _jsxs("p", { className: "text-sm text-gray-500", children: ["Cr\u00E9\u00E9e le", ' ', reservation.createdAt
                                                        ? formatDate(reservation.createdAt, { day: '2-digit', month: 'long', year: 'numeric' })
                                                        : '—'] })] }), _jsx(Badge, { variant: statusVariant[reservation.status], children: statusLabel[reservation.status] })] }), _jsxs("p", { className: "text-sm text-gray-600", children: ["Cr\u00E9neau:", ' ', reservation.startAt
                                        ? formatDate(reservation.startAt, {
                                            day: '2-digit',
                                            month: 'long',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                        })
                                        : '—'] })] }) }), _jsx(Card, { children: _jsxs(CardBody, { children: [_jsx("h2", { className: "mb-4 text-lg font-semibold text-gray-900", children: "Modifier la r\u00E9servation" }), _jsxs("form", { className: "space-y-4", onSubmit: form.handleSubmit(handleUpdate), children: [_jsx(Input, { label: "Num\u00E9ro de table", ...form.register('tableId'), error: form.formState.errors.tableId?.message, disabled: disabled }), _jsx(Input, { label: "Nombre de couverts", type: "number", ...form.register('guestCount'), error: form.formState.errors.guestCount?.message, disabled: disabled }), _jsx(Input, { label: "D\u00E9but", type: "datetime-local", ...form.register('startAt'), error: form.formState.errors.startAt?.message, disabled: disabled }), _jsx(Input, { label: "Fin", type: "datetime-local", ...form.register('endAt'), error: form.formState.errors.endAt?.message, disabled: disabled }), _jsx(Input, { label: "Notes", ...form.register('notes'), error: form.formState.errors.notes?.message, disabled: disabled }), _jsxs("div", { className: "flex flex-wrap gap-3", children: [_jsx(Button, { type: "submit", isLoading: updateMutation.isPending, disabled: disabled, children: "Enregistrer" }), _jsx(Button, { type: "button", variant: "danger", onClick: () => setDialogOpen(true), disabled: reservation.status === 'CANCELLED', children: "Annuler la r\u00E9servation" })] })] })] }) }), _jsx(ConfirmDialog, { open: dialogOpen, title: "Annuler la r\u00E9servation ?", description: "Cette action est d\u00E9finitive et supprimera la r\u00E9servation en cours.", confirmLabel: "Oui, annuler", cancelLabel: "Non", isLoading: deleteMutation.isPending, onCancel: () => setDialogOpen(false), onConfirm: handleCancelReservation })] }) }));
}
export default ReservationDetailPage;

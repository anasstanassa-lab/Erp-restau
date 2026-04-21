import axios from 'axios';
import { ApiBusinessError } from '@/api/apiEnvelope';
import { toast } from 'sonner';
function humanizeRecipeConflict(message) {
    if (/missing recipe/i.test(message) || (/recipe/i.test(message) && /missing|absent|aucune/i.test(message))) {
        return "Ce plat n'a pas encore de fiche recette côté cuisine : le serveur refuse la commande jusqu'à ce qu'une recette soit associée au produit dans l'ERP. Essayez un autre plat ou contactez le restaurant.";
    }
    return null;
}
export const handleApiError = (error, fallback) => {
    if (error instanceof ApiBusinessError) {
        const hint = humanizeRecipeConflict(error.message);
        return hint ?? error.message;
    }
    if (axios.isAxiosError(error)) {
        const data = error.response?.data;
        if (data && data.success === false && typeof data.message === 'string') {
            const hint = humanizeRecipeConflict(data.message);
            return hint ?? data.message;
        }
        if (typeof data?.message === 'string') {
            const hint = humanizeRecipeConflict(data.message);
            return hint ?? data.message;
        }
        return fallback ?? 'Une erreur est survenue';
    }
    if (error instanceof Error) {
        return error.message;
    }
    return fallback ?? 'Erreur inattendue';
};
export function toastApiBusinessError(error) {
    if (error instanceof ApiBusinessError) {
        switch (error.code) {
            case 'CONFLICT':
                toast.warning(error.message);
                return;
            case 'PAYMENT_EXCEEDS_ORDER_TOTAL':
                toast.error(error.message);
                return;
            case 'ORDER_ALREADY_PAID':
                toast.info('Cette commande est déjà payée.');
                return;
            default:
                toast.error(error.message);
                return;
        }
    }
    toast.error(handleApiError(error));
}

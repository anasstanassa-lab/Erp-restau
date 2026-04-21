import { AxiosError } from 'axios';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
export function cn(...inputs) {
    return twMerge(clsx(inputs));
}
export const formatCurrency = (amount, currency = 'EUR') => {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency,
    }).format(amount);
};
export const formatDate = (date, format = 'short') => {
    const parsedDate = typeof date === 'string' ? new Date(date) : date;
    const options = format === 'short'
        ? { year: 'numeric', month: '2-digit', day: '2-digit' }
        : { year: 'numeric', month: 'long', day: 'numeric' };
    return parsedDate.toLocaleDateString('fr-FR', options);
};
export const handleApiError = (error) => {
    if (error instanceof AxiosError) {
        const message = error.response?.data?.message;
        return message ?? error.message;
    }
    if (error instanceof Error) {
        return error.message;
    }
    return 'Une erreur est survenue';
};

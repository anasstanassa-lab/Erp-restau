import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getPersistedAuthToken } from '@/api/axiosInstance';
import { profileService } from '@/api/profileService';
export const useProfileSummaryQuery = () => {
    return useQuery({
        queryKey: ['clientSummary'],
        queryFn: () => profileService.getSummary(),
        enabled: Boolean(getPersistedAuthToken()),
    });
};
export const usePreferencesQuery = () => {
    return useQuery({
        queryKey: ['preferences'],
        queryFn: () => profileService.getPreferences(),
        enabled: Boolean(getPersistedAuthToken()),
    });
};
export const useUpdatePreferencesMutation = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (data) => profileService.updatePreferences(data),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: ['preferences'] });
            void qc.invalidateQueries({ queryKey: ['clientSummary'] });
        },
    });
};
export const useAddressesQuery = () => {
    return useQuery({
        queryKey: ['addresses'],
        queryFn: () => profileService.getAddresses(),
        enabled: Boolean(getPersistedAuthToken()),
    });
};
export const useAddAddressMutation = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: profileService.addAddress,
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: ['addresses'] });
        },
    });
};
export const useSetDefaultAddressMutation = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id) => profileService.setDefaultAddress(id),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: ['addresses'] });
        },
    });
};
export const useDeleteAddressMutation = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id) => profileService.deleteAddress(id),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: ['addresses'] });
        },
    });
};
export const useFavoritesQuery = () => {
    return useQuery({
        queryKey: ['favorites'],
        queryFn: () => profileService.getFavorites(),
        enabled: Boolean(getPersistedAuthToken()),
    });
};
export const useAddFavoriteMutation = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (menuItemId) => profileService.addFavorite(menuItemId),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: ['favorites'] });
            void qc.invalidateQueries({ queryKey: ['clientSummary'] });
        },
    });
};
export const useRemoveFavoriteMutation = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (menuItemId) => profileService.removeFavorite(menuItemId),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: ['favorites'] });
            void qc.invalidateQueries({ queryKey: ['clientSummary'] });
        },
    });
};
export const useInvoicesQuery = () => {
    return useQuery({
        queryKey: ['invoices'],
        queryFn: () => profileService.getInvoices(),
        enabled: Boolean(getPersistedAuthToken()),
    });
};
export const useProfileQuery = useProfileSummaryQuery;
export const useUpdateProfileMutation = useUpdatePreferencesMutation;

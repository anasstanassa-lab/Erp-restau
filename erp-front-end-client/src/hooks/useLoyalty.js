import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getPersistedAuthToken } from '@/api/axiosInstance';
import { loyaltyService } from '@/api/loyaltyService';
export const useLoyaltyQuery = () => {
    return useQuery({
        queryKey: ['loyalty', 'me'],
        queryFn: () => loyaltyService.getMyLoyalty(),
        enabled: Boolean(getPersistedAuthToken()),
    });
};
export const useRedeemPointsMutation = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (body) => loyaltyService.redeemReward(body),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: ['loyalty'] });
            void qc.invalidateQueries({ queryKey: ['clientSummary'] });
        },
    });
};

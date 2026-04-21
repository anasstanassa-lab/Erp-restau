import api, { unwrapResponse } from './axiosInstance';
export const loyaltyService = {
    getMyLoyalty: async () => {
        const res = await api.get('/loyalty/me');
        return unwrapResponse(res);
    },
    /** Contrat API : `RedeemRewardDto` → champ `quantity` (pas `points`). */
    redeemReward: async (body) => {
        const res = await api.post('/loyalty/me/redeem', body);
        return unwrapResponse(res);
    },
};

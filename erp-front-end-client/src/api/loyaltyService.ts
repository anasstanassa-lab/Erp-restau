import api, { unwrapResponse } from './axiosInstance'
import { LoyaltyAccount } from '@/types/api.types'

export const loyaltyService = {
  getMyLoyalty: async () => {
    const res = await api.get<unknown>('/loyalty/me')
    return unwrapResponse<LoyaltyAccount>(res)
  },
  /** Contrat API : `RedeemRewardDto` → champ `quantity` (pas `points`). */
  redeemReward: async (body: { quantity: number }) => {
    const res = await api.post<unknown>('/loyalty/me/redeem', body)
    return unwrapResponse<LoyaltyAccount | { discount?: number }>(res)
  },
}

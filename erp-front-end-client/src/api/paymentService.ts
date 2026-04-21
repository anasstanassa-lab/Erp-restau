import api, { unwrapResponse } from './axiosInstance'
import { Payment } from '@/types/api.types'
import { isRecord } from './apiEnvelope'

function listPayments(raw: unknown): Payment[] {
  if (Array.isArray(raw)) {
    return raw as Payment[]
  }
  if (isRecord(raw) && Array.isArray(raw.data)) {
    return raw.data as Payment[]
  }
  return []
}

export const paymentService = {
  getMyPayments: async (params?: { page?: number; limit?: number }) => {
    const res = await api.get<unknown>('/payments/me', { params })
    const raw = unwrapResponse<unknown>(res)
    return listPayments(raw)
  },
  getOrderPayments: async (orderId: string) => {
    const res = await api.get<unknown>(`/payments/order/${orderId}`)
    const raw = unwrapResponse<unknown>(res)
    return listPayments(raw)
  },
}

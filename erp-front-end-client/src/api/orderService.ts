import api, { unwrapResponse } from './axiosInstance'
import { Cart, Order, OrderTracking, PlaceOrderPayload } from '@/types/api.types'

export const orderService = {
  getCart: async () => {
    const res = await api.get<unknown>('/orders/cart')
    return unwrapResponse<Cart>(res)
  },
  addToCart: async (body: { menuItemId: string; quantity: number }) => {
    const res = await api.post<unknown>('/orders/cart/items', body)
    return unwrapResponse<Cart>(res)
  },
  clearCart: async () => {
    const res = await api.post<unknown>('/orders/cart/clear', {})
    return unwrapResponse<Cart | { ok?: boolean }>(res)
  },
  placeOrder: async (payload: PlaceOrderPayload) => {
    const res = await api.post<unknown>('/orders', payload)
    return unwrapResponse<Order>(res)
  },
  getHistory: async (params?: { page?: number; limit?: number }) => {
    const res = await api.get<unknown>('/orders/history', { params })
    const raw = unwrapResponse<unknown>(res)
    if (Array.isArray(raw)) {
      return raw as Order[]
    }
    if (raw && typeof raw === 'object' && 'data' in raw && Array.isArray((raw as { data: Order[] }).data)) {
      return (raw as { data: Order[] }).data
    }
    return [] as Order[]
  },
  getOrder: async (orderId: string) => {
    const res = await api.get<unknown>(`/orders/${orderId}`)
    return unwrapResponse<Order>(res)
  },
  trackOrder: async (orderId: string) => {
    const res = await api.get<unknown>(`/orders/${orderId}/tracking`)
    return unwrapResponse<OrderTracking>(res)
  },
  removeCartItem: async (orderId: string, orderItemId: string) => {
    await api.delete(`/orders/${orderId}/items/${orderItemId}`)
  },
}

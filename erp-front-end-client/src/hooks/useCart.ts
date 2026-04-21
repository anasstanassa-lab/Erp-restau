import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getPersistedAuthToken } from '@/api/axiosInstance'
import { orderService } from '@/api/orderService'
import { PlaceOrderPayload } from '@/types/api.types'

export const cartQueryKey = ['cart'] as const

export const useCartQuery = () => {
  return useQuery({
    queryKey: cartQueryKey,
    queryFn: () => orderService.getCart(),
    enabled: Boolean(getPersistedAuthToken()),
  })
}

export const useAddToCartMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: { menuItemId: string; quantity: number }) =>
      orderService.addToCart(body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cartQueryKey })
    },
  })
}

export const useClearCartMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => orderService.clearCart(),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cartQueryKey })
    },
  })
}

export const usePlaceOrderMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: PlaceOrderPayload) => orderService.placeOrder(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cartQueryKey })
      void qc.invalidateQueries({ queryKey: ['orders'] })
    },
  })
}

export const useRemoveCartItemMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ orderId, itemId }: { orderId: string; itemId: string }) =>
      orderService.removeCartItem(orderId, itemId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cartQueryKey })
    },
  })
}

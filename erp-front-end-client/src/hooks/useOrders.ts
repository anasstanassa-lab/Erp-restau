import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getPersistedAuthToken } from '@/api/axiosInstance'
import { orderService } from '@/api/orderService'
import { PlaceOrderPayload } from '@/types/api.types'

export const useOrderHistoryQuery = (params?: { page?: number; limit?: number }) => {
  return useQuery({
    queryKey: ['orders', 'history', params],
    queryFn: () => orderService.getHistory(params),
    enabled: Boolean(getPersistedAuthToken()),
  })
}

export const useOrderQuery = (orderId: string) => {
  return useQuery({
    queryKey: ['orders', orderId],
    queryFn: () => orderService.getOrder(orderId),
    enabled: Boolean(orderId) && Boolean(getPersistedAuthToken()),
  })
}

export const useOrderTrackingQuery = (orderId: string) => {
  return useQuery({
    queryKey: ['orders', orderId, 'tracking'],
    queryFn: () => orderService.trackOrder(orderId),
    enabled: Boolean(orderId) && Boolean(getPersistedAuthToken()),
  })
}

export const useCreateOrderMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: PlaceOrderPayload) => orderService.placeOrder(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['cart'] })
      void qc.invalidateQueries({ queryKey: ['orders'] })
    },
  })
}

export const useOrdersQuery = useOrderHistoryQuery
export const useCreateOrderMutationLegacy = useCreateOrderMutation

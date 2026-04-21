import { useQuery } from '@tanstack/react-query'
import { getPersistedAuthToken } from '@/api/axiosInstance'
import { paymentService } from '@/api/paymentService'

export const useMyPaymentsQuery = (params?: { page?: number; limit?: number }) => {
  return useQuery({
    queryKey: ['payments', 'me', params],
    queryFn: () => paymentService.getMyPayments(params),
    enabled: Boolean(getPersistedAuthToken()),
  })
}

export const useOrderPaymentsQuery = (orderId: string) => {
  return useQuery({
    queryKey: ['payments', 'order', orderId],
    queryFn: () => paymentService.getOrderPayments(orderId),
    enabled: Boolean(orderId) && Boolean(getPersistedAuthToken()),
  })
}

export const usePaymentsQuery = useMyPaymentsQuery

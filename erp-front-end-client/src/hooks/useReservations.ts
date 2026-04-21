import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getPersistedAuthToken } from '@/api/axiosInstance'
import { reservationService } from '@/api/reservationService'

export const useMyReservationsQuery = (params?: { page?: number; limit?: number }) => {
  return useQuery({
    queryKey: ['reservations', 'me', params],
    queryFn: () => reservationService.getMyReservations(params),
    enabled: Boolean(getPersistedAuthToken()),
  })
}

export const useAvailabilityQuery = (params: {
  startAt: string
  endAt: string
  guestCount: number
}) => {
  const gc = Number(params.guestCount)
  return useQuery({
    queryKey: ['reservations', 'availability', params],
    queryFn: () =>
      reservationService.getAvailability({
        startAt: params.startAt,
        endAt: params.endAt,
        guestCount: gc,
      }),
    enabled: Boolean(params.startAt) && Boolean(params.endAt) && !Number.isNaN(gc) && gc >= 1,
  })
}

export const useCreateReservationMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: {
      tableId: string
      guestCount: number
      startAt: string
      endAt: string
      notes?: string
    }) => reservationService.create(data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['reservations'] })
    },
  })
}

export const useModifyReservationMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: Partial<{
        tableId: string
        guestCount: number
        startAt: string
        endAt: string
        notes: string
      }>
    }) => reservationService.modify(id, data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['reservations'] })
    },
  })
}

export const useCancelReservationMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => reservationService.cancel(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['reservations'] })
    },
  })
}

export const useReservationsQuery = useMyReservationsQuery

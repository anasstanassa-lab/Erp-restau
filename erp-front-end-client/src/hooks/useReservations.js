import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getPersistedAuthToken } from '@/api/axiosInstance';
import { reservationService } from '@/api/reservationService';
export const useMyReservationsQuery = (params) => {
    return useQuery({
        queryKey: ['reservations', 'me', params],
        queryFn: () => reservationService.getMyReservations(params),
        enabled: Boolean(getPersistedAuthToken()),
    });
};
export const useAvailabilityQuery = (params) => {
    const gc = Number(params.guestCount);
    return useQuery({
        queryKey: ['reservations', 'availability', params],
        queryFn: () => reservationService.getAvailability({
            startAt: params.startAt,
            endAt: params.endAt,
            guestCount: gc,
        }),
        enabled: Boolean(params.startAt) && Boolean(params.endAt) && !Number.isNaN(gc) && gc >= 1,
    });
};
export const useCreateReservationMutation = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (data) => reservationService.create(data),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: ['reservations'] });
        },
    });
};
export const useModifyReservationMutation = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data, }) => reservationService.modify(id, data),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: ['reservations'] });
        },
    });
};
export const useCancelReservationMutation = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id) => reservationService.cancel(id),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: ['reservations'] });
        },
    });
};
export const useReservationsQuery = useMyReservationsQuery;

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { reviewService } from '@/api/reviewService';
export const useReviewsQuery = (params) => {
    return useQuery({
        queryKey: ['reviews', params],
        queryFn: () => reviewService.getReviews(params),
    });
};
export const useCreateReview = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: reviewService.createReview,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['reviews'] });
        },
    });
};
export const useCreateReviewMutation = useCreateReview;
export const useReviewQuery = (id) => {
    return useQuery({
        queryKey: ['reviews', 'detail', id],
        queryFn: () => reviewService.getReview(id),
        enabled: Boolean(id),
    });
};

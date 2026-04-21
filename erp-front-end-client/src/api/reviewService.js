import axiosInstance from './axiosInstance';
export const reviewService = {
    getReviews: async (params) => {
        const response = await axiosInstance.get('/reviews', { params });
        return response.data;
    },
    getReview: async (id) => {
        const response = await axiosInstance.get(`/reviews/${id}`);
        return response.data;
    },
    createReview: async (data) => {
        const response = await axiosInstance.post('/reviews', data);
        return response.data;
    },
};

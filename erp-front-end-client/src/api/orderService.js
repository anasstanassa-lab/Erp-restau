import api, { unwrapResponse } from './axiosInstance';
export const orderService = {
    getCart: async () => {
        const res = await api.get('/orders/cart');
        return unwrapResponse(res);
    },
    addToCart: async (body) => {
        const res = await api.post('/orders/cart/items', body);
        return unwrapResponse(res);
    },
    clearCart: async () => {
        const res = await api.post('/orders/cart/clear', {});
        return unwrapResponse(res);
    },
    placeOrder: async (payload) => {
        const res = await api.post('/orders', payload);
        return unwrapResponse(res);
    },
    getHistory: async (params) => {
        const res = await api.get('/orders/history', { params });
        const raw = unwrapResponse(res);
        if (Array.isArray(raw)) {
            return raw;
        }
        if (raw && typeof raw === 'object' && 'data' in raw && Array.isArray(raw.data)) {
            return raw.data;
        }
        return [];
    },
    getOrder: async (orderId) => {
        const res = await api.get(`/orders/${orderId}`);
        return unwrapResponse(res);
    },
    trackOrder: async (orderId) => {
        const res = await api.get(`/orders/${orderId}/tracking`);
        return unwrapResponse(res);
    },
    removeCartItem: async (orderId, orderItemId) => {
        await api.delete(`/orders/${orderId}/items/${orderItemId}`);
    },
};

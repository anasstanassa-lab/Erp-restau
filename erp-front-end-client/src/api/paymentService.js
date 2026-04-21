import api, { unwrapResponse } from './axiosInstance';
import { isRecord } from './apiEnvelope';
function listPayments(raw) {
    if (Array.isArray(raw)) {
        return raw;
    }
    if (isRecord(raw) && Array.isArray(raw.data)) {
        return raw.data;
    }
    return [];
}
export const paymentService = {
    getMyPayments: async (params) => {
        const res = await api.get('/payments/me', { params });
        const raw = unwrapResponse(res);
        return listPayments(raw);
    },
    getOrderPayments: async (orderId) => {
        const res = await api.get(`/payments/order/${orderId}`);
        const raw = unwrapResponse(res);
        return listPayments(raw);
    },
};

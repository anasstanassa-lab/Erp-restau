import api, { unwrapResponse } from './axiosInstance';
import { isRecord } from './apiEnvelope';
function normalizeReservation(row) {
    if (!isRecord(row)) {
        return null;
    }
    const id = row.id != null ? String(row.id) : '';
    if (!id) {
        return null;
    }
    const tableId = row.tableId != null ? String(row.tableId) : undefined;
    const status = typeof row.status === 'string' ? row.status : 'UNKNOWN';
    return {
        ...row,
        id,
        tableId,
        status,
    };
}
function arrayFromPaginated(raw) {
    if (Array.isArray(raw)) {
        return raw;
    }
    if (!isRecord(raw)) {
        return [];
    }
    const keys = ['data', 'items', 'records', 'results', 'reservations', 'rows', 'content'];
    for (const k of keys) {
        const v = raw[k];
        if (Array.isArray(v)) {
            return v;
        }
    }
    return [];
}
function listReservations(raw) {
    const rows = arrayFromPaginated(raw);
    const out = [];
    for (const row of rows) {
        const r = normalizeReservation(row);
        if (r) {
            out.push(r);
        }
    }
    return out;
}
export const reservationService = {
    getMyReservations: async (params) => {
        const res = await api.get('/reservations/me', { params });
        const raw = unwrapResponse(res);
        return listReservations(raw);
    },
    getAvailability: async (params) => {
        const res = await api.get('/reservations/availability', {
            params: {
                startAt: params.startAt,
                endAt: params.endAt,
                guestCount: Number(params.guestCount),
            },
        });
        return unwrapResponse(res);
    },
    create: async (data) => {
        const res = await api.post('/reservations', {
            ...data,
            guestCount: Math.floor(Number(data.guestCount)),
        });
        const raw = unwrapResponse(res);
        return normalizeReservation(raw) ?? raw;
    },
    modify: async (reservationId, data) => {
        const body = { ...data };
        if (body.guestCount != null) {
            body.guestCount = Math.floor(Number(body.guestCount));
        }
        const res = await api.patch(`/reservations/${reservationId}`, body);
        const raw = unwrapResponse(res);
        return normalizeReservation(raw) ?? raw;
    },
    cancel: async (reservationId) => {
        const res = await api.patch(`/reservations/${reservationId}/cancel`, {});
        const raw = unwrapResponse(res);
        const r = normalizeReservation(raw);
        return (r ?? raw);
    },
};

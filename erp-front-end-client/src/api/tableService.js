import api, { unwrapResponse } from './axiosInstance';
import { isRecord } from './apiEnvelope';
function normalizeTable(row) {
    if (!isRecord(row)) {
        return null;
    }
    const id = row.id != null ? String(row.id) : '';
    if (!id) {
        return null;
    }
    return { ...row, id };
}
function listTables(raw) {
    const rows = Array.isArray(raw) ? raw : isRecord(raw) && Array.isArray(raw.data) ? raw.data : [];
    const out = [];
    for (const row of rows) {
        const t = normalizeTable(row);
        if (t) {
            out.push(t);
        }
    }
    return out;
}
export const tableService = {
    getTables: async () => {
        const res = await api.get('/tables');
        const raw = unwrapResponse(res);
        return listTables(raw);
    },
};

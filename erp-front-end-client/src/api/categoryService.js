import axiosInstance from './axiosInstance';
function isRecord(v) {
    return typeof v === 'object' && v !== null;
}
/** Accepte { data: Category[] } ou un tableau seul. */
function normalizeCategories(body) {
    if (Array.isArray(body)) {
        return { data: body };
    }
    if (isRecord(body) && Array.isArray(body.data)) {
        return { data: body.data };
    }
    return { data: [] };
}
export const categoryService = {
    getCategories: async () => {
        const response = await axiosInstance.get('/categories');
        return normalizeCategories(response.data);
    },
};

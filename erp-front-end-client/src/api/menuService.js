import api, { unwrapResponse } from './axiosInstance';
import { isRecord } from './apiEnvelope';
function normalizeMenuList(data) {
    if (Array.isArray(data)) {
        return data;
    }
    if (isRecord(data) && Array.isArray(data.data)) {
        return data.data;
    }
    if (isRecord(data) && Array.isArray(data.items)) {
        return data.items;
    }
    return [];
}
export const menuService = {
    getMenu: async (params) => {
        const res = await api.get('/menu', { params });
        const raw = unwrapResponse(res);
        return normalizeMenuList(raw);
    },
    getMenuItem: async (id) => {
        const res = await api.get(`/menu/${id}`);
        const raw = unwrapResponse(res);
        if (isRecord(raw) && 'data' in raw && isRecord(raw.data)) {
            return raw.data;
        }
        return raw;
    },
    getCategories: async () => {
        const res = await api.get('/menu/categories');
        const raw = unwrapResponse(res);
        if (Array.isArray(raw)) {
            return raw;
        }
        if (isRecord(raw) && Array.isArray(raw.data)) {
            return raw.data;
        }
        return [];
    },
    getCategoriesAlias: async () => {
        const res = await api.get('/categories');
        const raw = unwrapResponse(res);
        if (Array.isArray(raw)) {
            return raw;
        }
        if (isRecord(raw) && Array.isArray(raw.data)) {
            return raw.data;
        }
        return [];
    },
    getFormulas: async () => {
        const res = await api.get('/menu/formulas');
        const raw = unwrapResponse(res);
        if (Array.isArray(raw)) {
            return raw;
        }
        if (isRecord(raw) && Array.isArray(raw.data)) {
            return raw.data;
        }
        return [];
    },
    getRecipe: async (menuItemId) => {
        const res = await api.get(`/menu/items/${menuItemId}/recipe`);
        const raw = unwrapResponse(res);
        return normalizeRecipeDetail(raw);
    },
};
function pickIngredientsList(body) {
    const keys = ['ingredients', 'lines', 'recipeLines', 'items'];
    for (const k of keys) {
        const v = body[k];
        if (Array.isArray(v)) {
            return v;
        }
    }
    const recipe = body.recipe;
    if (isRecord(recipe)) {
        for (const k of keys) {
            const v = recipe[k];
            if (Array.isArray(v)) {
                return v;
            }
        }
    }
    return [];
}
/** Unifie les formes possibles du corps recette après `unwrapResponse` (y compris `data: null`). */
function normalizeRecipeDetail(raw) {
    if (raw == null) {
        return { ingredients: [] };
    }
    if (!isRecord(raw)) {
        return { ingredients: [] };
    }
    let root = raw;
    if (raw.data === null || raw.data === undefined) {
        if (!Array.isArray(raw.ingredients) && !isRecord(raw.recipe)) {
            return { ingredients: [] };
        }
    }
    if (isRecord(raw.data)) {
        root = raw.data;
    }
    const ingredients = pickIngredientsList(root);
    const steps = Array.isArray(root.steps)
        ? root.steps.map((s) => (typeof s === 'string' ? s : String(s)))
        : undefined;
    return { ...root, ingredients, steps };
}

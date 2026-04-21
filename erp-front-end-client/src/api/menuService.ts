import api, { unwrapResponse } from './axiosInstance'
import { Category, Formula, MenuItem, RecipeDetail } from '@/types/api.types'
import { isRecord } from './apiEnvelope'

function normalizeMenuList(data: unknown): MenuItem[] {
  if (Array.isArray(data)) {
    return data as MenuItem[]
  }
  if (isRecord(data) && Array.isArray(data.data)) {
    return data.data as MenuItem[]
  }
  if (isRecord(data) && Array.isArray(data.items)) {
    return data.items as MenuItem[]
  }
  return []
}

export const menuService = {
  getMenu: async (params?: {
    categoryId?: string
    category?: string
    search?: string
    page?: number
    limit?: number
    availableOnly?: boolean
  }) => {
    const res = await api.get<unknown>('/menu', { params })
    const raw = unwrapResponse<unknown>(res)
    return normalizeMenuList(raw)
  },
  getMenuItem: async (id: string) => {
    const res = await api.get<unknown>(`/menu/${id}`)
    const raw = unwrapResponse<unknown>(res)
    if (isRecord(raw) && 'data' in raw && isRecord(raw.data)) {
      return raw.data as unknown as MenuItem
    }
    return raw as unknown as MenuItem
  },
  getCategories: async () => {
    const res = await api.get<unknown>('/menu/categories')
    const raw = unwrapResponse<unknown>(res)
    if (Array.isArray(raw)) {
      return raw as Category[]
    }
    if (isRecord(raw) && Array.isArray(raw.data)) {
      return raw.data as Category[]
    }
    return [] as Category[]
  },
  getCategoriesAlias: async () => {
    const res = await api.get<unknown>('/categories')
    const raw = unwrapResponse<unknown>(res)
    if (Array.isArray(raw)) {
      return raw as Category[]
    }
    if (isRecord(raw) && Array.isArray(raw.data)) {
      return raw.data as Category[]
    }
    return [] as Category[]
  },
  getFormulas: async () => {
    const res = await api.get<unknown>('/menu/formulas')
    const raw = unwrapResponse<unknown>(res)
    if (Array.isArray(raw)) {
      return raw as Formula[]
    }
    if (isRecord(raw) && Array.isArray(raw.data)) {
      return raw.data as Formula[]
    }
    return [] as Formula[]
  },
  getRecipe: async (menuItemId: string) => {
    const res = await api.get<unknown>(`/menu/items/${menuItemId}/recipe`)
    const raw = unwrapResponse<unknown>(res)
    return normalizeRecipeDetail(raw)
  },
}

function pickIngredientsList(body: Record<string, unknown>): unknown[] {
  const keys = ['ingredients', 'lines', 'recipeLines', 'items'] as const
  for (const k of keys) {
    const v = body[k]
    if (Array.isArray(v)) {
      return v
    }
  }
  const recipe = body.recipe
  if (isRecord(recipe)) {
    for (const k of keys) {
      const v = recipe[k]
      if (Array.isArray(v)) {
        return v
      }
    }
  }
  return []
}

/** Unifie les formes possibles du corps recette après `unwrapResponse` (y compris `data: null`). */
function normalizeRecipeDetail(raw: unknown): RecipeDetail {
  if (raw == null) {
    return { ingredients: [] }
  }
  if (!isRecord(raw)) {
    return { ingredients: [] }
  }
  let root: Record<string, unknown> = raw
  if (raw.data === null || raw.data === undefined) {
    if (!Array.isArray(raw.ingredients) && !isRecord(raw.recipe)) {
      return { ingredients: [] }
    }
  }
  if (isRecord(raw.data)) {
    root = raw.data
  }
  const ingredients = pickIngredientsList(root) as RecipeDetail['ingredients']
  const steps = Array.isArray(root.steps)
    ? (root.steps.map((s) => (typeof s === 'string' ? s : String(s))) as string[])
    : undefined
  return { ...root, ingredients, steps }
}

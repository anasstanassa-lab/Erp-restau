import axiosInstance from './axiosInstance'
import { Category } from '@/types/api.types'

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null
}

/** Accepte { data: Category[] } ou un tableau seul. */
function normalizeCategories(body: unknown): { data: Category[] } {
  if (Array.isArray(body)) {
    return { data: body as Category[] }
  }
  if (isRecord(body) && Array.isArray(body.data)) {
    return { data: body.data as Category[] }
  }
  return { data: [] }
}

export const categoryService = {
  getCategories: async (): Promise<{ data: Category[] }> => {
    const response = await axiosInstance.get<unknown>('/categories')
    return normalizeCategories(response.data)
  },
}

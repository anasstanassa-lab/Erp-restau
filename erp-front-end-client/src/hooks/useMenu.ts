import { useQuery } from '@tanstack/react-query'
import { menuService } from '@/api/menuService'

export const useMenuQuery = (params?: {
  categoryId?: string
  search?: string
  page?: number
  limit?: number
}) => {
  return useQuery({
    queryKey: ['menu', params],
    queryFn: () => menuService.getMenu(params),
  })
}

export const useMenuItemQuery = (id: string) => {
  return useQuery({
    queryKey: ['menuItem', id],
    queryFn: () => menuService.getMenuItem(id),
    enabled: Boolean(id),
  })
}

export const useMenuCategoriesQuery = () => {
  return useQuery({
    queryKey: ['menuCategories'],
    queryFn: () => menuService.getCategories(),
  })
}

export const useFormulasQuery = () => {
  return useQuery({
    queryKey: ['formulas'],
    queryFn: () => menuService.getFormulas(),
  })
}

export const useRecipeQuery = (menuItemId: string) => {
  return useQuery({
    queryKey: ['recipe', menuItemId],
    queryFn: () => menuService.getRecipe(menuItemId),
    enabled: Boolean(menuItemId),
  })
}

export const useCategoriesQuery = useMenuCategoriesQuery

/**
 * useCategories — React Query хуки для категорий.
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { categoriesApi } from '@/api/categories.api'

// ─── Query Keys ───────────────────────────────────────────────────
export const categoryKeys = {
  all: ['categories'],
  withProducts: (id) => ['categories', id, 'products'],
  detail: (id) => ['categories', id],
}

// ─── Queries ──────────────────────────────────────────────────────

/** Все категории */
export function useCategories() {
  return useQuery({
    queryKey: categoryKeys.all,
    queryFn: categoriesApi.getAll,
  })
}

/** Категория с продуктами */
export function useCategoryWithProducts(id) {
  return useQuery({
    queryKey: categoryKeys.withProducts(id),
    queryFn: () => categoriesApi.getWithProducts(id),
    enabled: !!id,
  })
}

// ─── Mutations ────────────────────────────────────────────────────

/** Создать категорию */
export function useCreateCategory() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: categoriesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.all })
    },
  })
}

/** Обновить категорию */
export function useUpdateCategory() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => categoriesApi.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.all })
      queryClient.invalidateQueries({ queryKey: categoryKeys.detail(id) })
    },
  })
}

/** Удалить категорию */
export function useDeleteCategory() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: categoriesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.all })
    },
  })
}

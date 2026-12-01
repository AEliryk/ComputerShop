/**
 * useProducts — React Query хуки для продуктов.
 *
 * Преимущества перед useState + useEffect:
 *  - автоматическое кэширование и дедупликация запросов
 *  - состояния isLoading / isError из коробки
 *  - автоматическая инвалидация кэша после мутаций
 *  - retry при ошибках
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { productsApi } from '@/api/products.api'

// ─── Query Keys ───────────────────────────────────────────────────
// Централизованные ключи — легко инвалидировать нужный кэш
export const productKeys = {
  all: ['products'],
  byCategory: (categoryId) => ['products', 'category', categoryId],
  detail: (id) => ['products', id],
}

// ─── Queries (чтение) ─────────────────────────────────────────────

/** Все продукты */
export function useProducts() {
  return useQuery({
    queryKey: productKeys.all,
    queryFn: productsApi.getAll,
  })
}

/** Продукты конкретной категории */
export function useProductsByCategory(categoryId) {
  return useQuery({
    queryKey: productKeys.byCategory(categoryId),
    queryFn: () => productsApi.getByCategory(categoryId),
    enabled: !!categoryId, // не запрашивать если categoryId не задан
  })
}

/** Один продукт по ID */
export function useProduct(id) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => productsApi.getById(id),
    enabled: !!id,
  })
}

// ─── Mutations (запись) ───────────────────────────────────────────

/** Создать продукт */
export function useCreateProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: productsApi.create,
    onSuccess: () => {
      // Инвалидируем кэш — UI автоматически перезапросит список
      queryClient.invalidateQueries({ queryKey: productKeys.all })
    },
  })
}

/** Обновить продукт */
export function useUpdateProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => productsApi.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.all })
      queryClient.invalidateQueries({ queryKey: productKeys.detail(id) })
    },
  })
}

/** Удалить продукт */
export function useDeleteProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: productsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.all })
    },
  })
}

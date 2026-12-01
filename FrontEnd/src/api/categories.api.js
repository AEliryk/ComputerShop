/**
 * Categories API — все HTTP-методы для работы с категориями.
 * Соответствует backend: /api/v1/categories
 */
import apiClient from './apiClient'

export const categoriesApi = {
  /** GET /categories/ — список всех категорий */
  getAll: () =>
    apiClient.get('/categories/').then((r) => r.data),

  /** GET /categories/:id — одна категория */
  getById: (id) =>
    apiClient.get(`/categories/${id}`).then((r) => r.data),

  /** GET /categories/:id/products — категория с продуктами */
  getWithProducts: (id) =>
    apiClient.get(`/categories/${id}/products`).then((r) => r.data),

  /** POST /categories/ — создать категорию */
  create: (data) =>
    apiClient.post('/categories/', data).then((r) => r.data),

  /** PATCH /categories/:id — обновить категорию */
  update: (id, data) =>
    apiClient.patch(`/categories/${id}`, data).then((r) => r.data),

  /** DELETE /categories/:id — удалить категорию */
  delete: (id) =>
    apiClient.delete(`/categories/${id}`),
}

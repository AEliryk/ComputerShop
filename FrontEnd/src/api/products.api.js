/**
 * Products API — все HTTP-методы для работы с продуктами.
 * Соответствует backend: /api/v1/products
 */
import apiClient from './apiClient'

export const productsApi = {
  /** GET /products/ — список всех продуктов */
  getAll: () =>
    apiClient.get('/products/').then((r) => r.data),

  /** GET /products/:id — один продукт */
  getById: (id) =>
    apiClient.get(`/products/${id}`).then((r) => r.data),

  /** GET /products/category/:categoryId — продукты категории */
  getByCategory: (categoryId) =>
    apiClient.get(`/products/category/${categoryId}`).then((r) => r.data),

  /** POST /products/ — создать продукт */
  create: (data) =>
    apiClient.post('/products/', data).then((r) => r.data),

  /** PATCH /products/:id — обновить продукт */
  update: (id, data) =>
    apiClient.patch(`/products/${id}`, data).then((r) => r.data),

  /** DELETE /products/:id — удалить продукт */
  delete: (id) =>
    apiClient.delete(`/products/${id}`),
}

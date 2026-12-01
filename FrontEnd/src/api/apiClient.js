/**
 * Axios instance — единая точка настройки HTTP-клиента.
 * Все запросы идут через этот инстанс, что позволяет:
 *  - централизованно менять baseURL (через .env)
 *  - добавить Authorization header в одном месте
 *  - глобально обрабатывать ошибки (interceptors)
 */
import axios from 'axios'

const apiClient = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
})

// ─── Request interceptor ──────────────────────────────────────────
// Здесь можно добавить токен авторизации когда понадобится:
// apiClient.interceptors.request.use((config) => {
//   const token = localStorage.getItem('token')
//   if (token) config.headers.Authorization = `Bearer ${token}`
//   return config
// })

// ─── Response interceptor ────────────────────────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Централизованная обработка ошибок
    const message =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      error.message ||
      'Произошла ошибка'
    return Promise.reject(new Error(message))
  }
)

export default apiClient

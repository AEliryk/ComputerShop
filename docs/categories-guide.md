# 📂 Вывод категорий на фронтенд — детальная инструкция

> Проект: **ComputerShop** · Stack: FastAPI + React + React Query + Axios

---

## Оглавление

1. [Общая схема работы](#1-общая-схема-работы)
2. [Backend: API эндпоинты](#2-backend-api-эндпоинты)
3. [Frontend: Слой API](#3-frontend-слой-api)
4. [Frontend: React Query хук useCategories](#4-react-query-хук-usecategories)
5. [Frontend: Компонент CategoryList](#5-компонент-categorylist)
6. [Как это всё связано в App.jsx](#6-связь-в-appjsx)
7. [Добавить новую категорию (Admin)](#7-добавить-категорию-через-admin)
8. [Состояния: загрузка, ошибка, пусто](#8-состояния-загрузка-ошибка-пусто)
9. [ENV и CORS](#9-env-и-cors)
10. [Частые ошибки](#10-частые-ошибки)

---

## 1. Общая схема работы

```
PostgreSQL  →  FastAPI  →  Axios (apiClient)  →  React Query  →  CategoryList  →  UI
```

Данные проходят путь:

```
БД → GET /api/v1/categories/ → categoriesApi.getAll() → useCategories() → <CategoryList />
```

При **добавлении** категории через Admin:

```
<AdminPanel /> → useCreateCategory() → POST /api/v1/categories/ → invalidate кэша → UI обновляется
```

---

## 2. Backend: API эндпоинты

Файл: `backend/app/api/v1/categories.py`

| Метод    | URL                               | Описание                      |
|----------|-----------------------------------|-------------------------------|
| `GET`    | `/api/v1/categories/`             | Список всех категорий         |
| `GET`    | `/api/v1/categories/{id}`         | Одна категория по ID          |
| `GET`    | `/api/v1/categories/{id}/products`| Категория + список товаров    |
| `POST`   | `/api/v1/categories/`             | Создать категорию             |
| `PATCH`  | `/api/v1/categories/{id}`         | Частично обновить категорию   |
| `DELETE` | `/api/v1/categories/{id}`         | Удалить категорию             |

### Схема JSON-ответа (CategoryRead)

```json
{
  "id": 1,
  "name": "Консоли",
  "description": "Игровые консоли PlayStation, Xbox, Nintendo",
  "image_url": "https://example.com/consoles.jpg"
}
```

Определено в `backend/app/schemas/categories.py`:

```python
class CategoryBase(BaseModel):
    name: str        # макс. 50 символов — обязательное
    description: str # макс. 100 символов — обязательное
    image_url: str   # макс. 255 символов — обязательное

class CategoryCreate(CategoryBase):
    pass  # те же три поля, нужны для POST

class CategoryRead(CategoryBase):
    id: int          # добавляется автоматически
    model_config = {"from_attributes": True}
```

---

## 3. Frontend: Слой API

### 3.1 Axios instance — `src/api/apiClient.js`

```js
import axios from 'axios'

const apiClient = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api/v1`,
  //        ↑ из файла .env.local: VITE_API_URL=http://localhost:8000
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

// Response interceptor: централизованная обработка ошибок
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.detail ||
      error.message ||
      'Произошла ошибка'
    return Promise.reject(new Error(message))
  }
)

export default apiClient
```

Все запросы проходят через один объект. Чтобы сменить адрес API —
достаточно изменить `VITE_API_URL` в `.env.local`.

### 3.2 Categories API — `src/api/categories.api.js`

```js
import apiClient from './apiClient'

export const categoriesApi = {
  // GET /categories/ → CategoryRead[]
  getAll: () =>
    apiClient.get('/categories/').then((r) => r.data),

  // GET /categories/:id → CategoryRead
  getById: (id) =>
    apiClient.get(`/categories/${id}`).then((r) => r.data),

  // GET /categories/:id/products → CategoryRead + products[]
  getWithProducts: (id) =>
    apiClient.get(`/categories/${id}/products`).then((r) => r.data),

  // POST /categories/ → CategoryRead (новая запись)
  create: (data) =>
    apiClient.post('/categories/', data).then((r) => r.data),

  // PATCH /categories/:id → CategoryRead (обновлённая запись)
  update: (id, data) =>
    apiClient.patch(`/categories/${id}`, data).then((r) => r.data),

  // DELETE /categories/:id → 204 No Content
  delete: (id) =>
    apiClient.delete(`/categories/${id}`),
}
```

---

## 4. React Query хук useCategories

Файл: `src/hooks/useCategories.js`

React Query управляет серверными данными:
- кэширует ответы (не делает лишних запросов)
- даёт состояния `isLoading / isError / data` из коробки
- автоматически обновляет UI после мутаций (create / delete)

### Query Keys (ключи кэша)

```js
export const categoryKeys = {
  all: ['categories'],
  detail: (id) => ['categories', id],
  withProducts: (id) => ['categories', id, 'products'],
}
```

Ключ — это идентификатор записи в кэше. Инвалидация по ключу
`['categories']` заставит React Query перезапросить список.

### Хук — получить список

```js
export function useCategories() {
  return useQuery({
    queryKey: categoryKeys.all,     // ключ кэша
    queryFn: categoriesApi.getAll,  // функция-запрос
  })
}
```

Возвращаемые поля:

| Поле        | Тип                    | Описание                                        |
|-------------|------------------------|-------------------------------------------------|
| `data`      | `Category[] \| undefined` | Массив категорий, `undefined` пока грузит    |
| `isLoading` | `boolean`              | `true` во время первой загрузки                 |
| `isFetching`| `boolean`              | `true` при любом фоновом обновлении             |
| `isError`   | `boolean`              | `true` если запрос упал                         |
| `error`     | `Error \| null`        | Объект ошибки с текстом                         |
| `refetch`   | `function`             | Принудительно перезапросить данные              |

### Хук — создать категорию

```js
export function useCreateCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: categoriesApi.create,
    onSuccess: () => {
      // Инвалидируем кэш → CategoryList автоматически перезагрузит данные
      queryClient.invalidateQueries({ queryKey: categoryKeys.all })
    },
  })
}
```

### Хук — удалить категорию

```js
export function useDeleteCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: categoriesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.all })
    },
  })
}
```

---

## 5. Компонент CategoryList

Файл: `src/components/CategoryList.jsx`

```jsx
import { useCategories } from '@/hooks/useCategories'
import { CategorySkeleton, ErrorMessage } from '@/components/UI/UI'
import styles from './CategoryList.module.css'

export default function CategoryList({ activeCategory, onSelect }) {

  // 1. Получаем данные через хук (не через пропсы!)
  const { data: categories, isLoading, isError, error } = useCategories()

  return (
    <section className={styles.section} id="categories">

      {/* 2. Ошибка: API не отвечает */}
      {isError && <ErrorMessage message={error?.message} />}

      <div className={styles.grid}>

        {/* 3. Кнопка "Все товары" — сброс фильтра, activeCategory = null */}
        <button
          className={`${styles.card} ${activeCategory === null ? styles.active : ''}`}
          onClick={() => onSelect(null)}
          style={{ '--cat-color': '#06FFB4' }}
        >
          <span className={styles.cardIcon}>🌐</span>
          <span className={styles.cardName}>Все товары</span>
        </button>

        {/* 4. Скелетоны пока грузятся данные */}
        {isLoading && Array.from({ length: 4 }).map((_, i) => (
          <CategorySkeleton key={i} />
        ))}

        {/* 5. Карточки категорий из бэкенда */}
        {categories?.map((cat) => (
          <button
            key={cat.id}
            className={`${styles.card} ${activeCategory === cat.id ? styles.active : ''}`}
            onClick={() => onSelect(cat.id)}
            style={{ '--cat-color': '#8338EC' }}
          >
            <div className={styles.cardImage}>
              {cat.image_url
                ? <img src={cat.image_url} alt={cat.name}
                    onError={(e) => { e.target.style.display = 'none' }}
                  />
                : <span className={styles.cardFallbackIcon}>📦</span>
              }
            </div>
            <span className={styles.cardName}>{cat.name}</span>
          </button>
        ))}

      </div>
    </section>
  )
}
```

### Пропсы

| Проп             | Тип                         | Описание                               |
|------------------|-----------------------------|----------------------------------------|
| `activeCategory` | `number \| null`            | ID выбранной категории (null = все)    |
| `onSelect`       | `(id: number \| null) => void` | Вызывается при клике на категорию   |

> **Важно:** компонент сам запрашивает категории через `useCategories()`.
> Передавать их через пропсы не нужно — данные берутся из React Query кэша.

---

## 6. Связь в App.jsx

Файл: `src/App.jsx`

```jsx
import { useState } from 'react'
import { useCategories } from '@/hooks/useCategories'

export default function App() {

  // Состояние выбранной категории
  const [activeCategory, setActiveCategory] = useState(null)

  // Нужен для имени категории в заголовке ProductList
  const { data: categories = [] } = useCategories()

  return (
    <>
      <CategoryList
        activeCategory={activeCategory}
        onSelect={setActiveCategory}  // ← при клике меняем activeCategory
      />

      <ProductList
        activeCategory={activeCategory}
        categories={categories}
      />
    </>
  )
}
```

**Поток данных при клике на категорию:**

```
Клик на кнопку категории
         ↓
onSelect(cat.id) в CategoryList
         ↓
setActiveCategory(cat.id) в App
         ↓
React ре-рендерит дочерние компоненты
         ↓
ProductList получает новый activeCategory
         ↓
useProductsByCategory(categoryId) делает GET запрос
         ↓
Показываются только товары выбранной категории
```

---

## 7. Добавить категорию через Admin

Файл: `src/components/AdminPanel.jsx`

```jsx
import toast from 'react-hot-toast'
import { useCreateCategory } from '@/hooks/useCategories'

// Подключаем мутацию
const createCategory = useCreateCategory()

// Данные формы
const [category, setCategory] = useState({
  name: '',
  description: '',
  image_url: '',
})

// Обработчик отправки формы
async function handleAddCategory(e) {
  e.preventDefault()

  toast.promise(
    createCategory.mutateAsync(category),   // POST /api/v1/categories/
    {
      loading: 'Добавляем категорию...',
      success: '✅ Категория добавлена!',
      error: (err) => `❌ ${err.message}`,
    }
  )

  setCategory({ name: '', description: '', image_url: '' })
}
```

**Что происходит после успешного POST:**

```
POST /api/v1/categories/  →  201 Created  →  onSuccess()
         ↓
invalidateQueries(['categories'])
         ↓
React Query делает GET /api/v1/categories/
         ↓
CategoryList автоматически показывает новую категорию
```

---

## 8. Состояния: загрузка, ошибка, пусто

Файл: `src/components/UI/UI.jsx`

```jsx
// Скелетон — анимированная заглушка во время загрузки
export function CategorySkeleton() {
  return <div className={styles.skeletonCat} />
}

// Блок ошибки — если API вернул ошибку или недоступен
export function ErrorMessage({ message }) {
  return (
    <div className={styles.error}>
      <span>⚠️</span>
      <p>{message || 'Что-то пошло не так'}</p>
      <span>Проверь соединение с сервером</span>
    </div>
  )
}
```

### Таблица состояний

| Ситуация              | `isLoading` | `isError` | `data`      | Что показывается          |
|-----------------------|-------------|-----------|-------------|---------------------------|
| Первая загрузка       | `true`      | `false`   | `undefined` | Скелетоны                 |
| Успешно загружено     | `false`     | `false`   | `[...]`     | Карточки категорий        |
| Ошибка сервера        | `false`     | `true`    | `undefined` | ErrorMessage              |
| Список пуст           | `false`     | `false`   | `[]`        | Только кнопка "Все"       |
| Фоновое обновление    | `false`     | `false`   | `[...]`     | Старые данные (тихо)      |

---

## 9. ENV и CORS

### Файл `.env.local` (фронтенд)

```env
VITE_API_URL=http://localhost:8000
```

Правила переменных Vite:
- Должны начинаться с `VITE_` — иначе не попадут в браузер
- `.env.local` не коммитится в git (добавь в `.gitignore`)
- Доступ в коде: `import.meta.env.VITE_API_URL`

Файлы окружения по среде:

| Файл               | Когда используется          |
|--------------------|-----------------------------|
| `.env.local`       | Локальная разработка        |
| `.env.production`  | Сборка `npm run build`      |
| `.env.example`     | Шаблон для новых разработчиков |

### CORS в FastAPI — `backend/app/main.py`

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",   # Vite dev server (основной порт)
        "http://localhost:5174",   # Vite (запасной порт)
        "http://localhost:3000",   # (на будущее)
    ],
    allow_credentials=True,
    allow_methods=["*"],           # GET, POST, PATCH, DELETE, OPTIONS
    allow_headers=["*"],           # Content-Type, Authorization, ...
)
```

> **Продакшен:** замени `allow_origins` на реальный домен —
> `["https://gamezone.ru"]`.
> Никогда не используй `["*"]` вместе с `allow_credentials=True`.

---

## 10. Частые ошибки

### ❌ CORS error в браузере

```
Access to XMLHttpRequest at 'http://localhost:8000/api/v1/categories/'
from origin 'http://localhost:5173' has been blocked by CORS policy
```

**Решение:**
1. Убедись что `CORSMiddleware` добавлен в `main.py`
2. Перезапусти бэкенд: `uvicorn app.main:app --reload`

---

### ❌ 404 Not Found

**Причина:** бэкенд не запущен или запущен на другом порту.

**Решение:**
```bash
cd ComputerShop
venv\Scripts\activate      # Windows
uvicorn app.main:app --reload --port 8000
```

---

### ❌ `data` всегда `undefined`

**Причина:** `QueryClientProvider` не оборачивает приложение.

**Решение** — проверь `src/main.jsx`:
```jsx
<QueryClientProvider client={queryClient}>
  <App />
</QueryClientProvider>
```

---

### ❌ Категория создана в БД, но не появилась на странице

**Причина:** кэш React Query не инвалидирован после мутации.

**Решение** — в `onSuccess` хука `useCreateCategory`:
```js
queryClient.invalidateQueries({ queryKey: ['categories'] })
```

---

### ❌ Импорт `@/hooks/useCategories` не работает

**Причина:** alias `@` не настроен в `vite.config.js`.

**Решение** — проверь `FrontEnd/vite.config.js`:
```js
resolve: {
  alias: {
    '@': new URL('./src', import.meta.url).pathname,
  },
},
```

---

## Итоговая структура файлов

```
FrontEnd/src/
├── api/
│   ├── apiClient.js          ← Axios instance + baseURL из .env
│   └── categories.api.js     ← getAll, getById, create, update, delete
│
├── hooks/
│   └── useCategories.js      ← useCategories, useCreateCategory, useDeleteCategory
│
└── components/
    ├── CategoryList.jsx       ← Отображение + выбор фильтра
    ├── CategoryList.module.css
    ├── AdminPanel.jsx         ← Создание и удаление через форму
    └── UI/
        ├── UI.jsx             ← CategorySkeleton, ErrorMessage
        └── UI.module.css
```

---

*Документация актуальна для проекта ComputerShop · November 2026*

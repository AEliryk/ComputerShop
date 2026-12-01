import { useState } from 'react'
import toast from 'react-hot-toast'
import { useCategories, useCreateCategory, useDeleteCategory } from '@/hooks/useCategories'
import { useProducts, useCreateProduct, useDeleteProduct } from '@/hooks/useProducts'
import { Spinner } from '@/components/UI/UI'
import styles from './AdminPanel.module.css'

const EMPTY_PRODUCT = {
  name: '', price: '', description: '', image_url: '',
  category_id: '', rating: '0', availability: true,
}
const EMPTY_CATEGORY = { name: '', description: '', image_url: '' }

export default function AdminPanel({ onClose }) {
  const [tab, setTab] = useState('product')

  // ─── Данные ─────────────────────────────────────────────────────
  const { data: categories = [] } = useCategories()
  const { data: products = [] } = useProducts()

  // ─── Мутации ────────────────────────────────────────────────────
  const createProduct  = useCreateProduct()
  const deleteProduct  = useDeleteProduct()
  const createCategory = useCreateCategory()
  const deleteCategory = useDeleteCategory()

  // ─── Product form ────────────────────────────────────────────────
  const [product, setProduct] = useState(EMPTY_PRODUCT)

  async function handleAddProduct(e) {
    e.preventDefault()
    const payload = {
      ...product,
      price: Number(product.price),
      rating: Number(product.rating),
      category_id: Number(product.category_id),
    }
    toast.promise(createProduct.mutateAsync(payload), {
      loading: 'Добавляем товар...',
      success: '✅ Товар добавлен!',
      error:   (err) => `❌ ${err.message}`,
    })
    setProduct(EMPTY_PRODUCT)
  }

  // ─── Category form ───────────────────────────────────────────────
  const [category, setCategory] = useState(EMPTY_CATEGORY)

  async function handleAddCategory(e) {
    e.preventDefault()
    toast.promise(createCategory.mutateAsync(category), {
      loading: 'Добавляем категорию...',
      success: '✅ Категория добавлена!',
      error:   (err) => `❌ ${err.message}`,
    })
    setCategory(EMPTY_CATEGORY)
  }

  // ─── Delete helpers ──────────────────────────────────────────────
  function handleDeleteProduct(id, name) {
    if (!confirm(`Удалить товар "${name}"?`)) return
    toast.promise(deleteProduct.mutateAsync(id), {
      loading: 'Удаляем...',
      success: '🗑️ Товар удалён',
      error:   (err) => `❌ ${err.message}`,
    })
  }

  function handleDeleteCategory(id, name) {
    if (!confirm(`Удалить категорию "${name}"? Все товары останутся.`)) return
    toast.promise(deleteCategory.mutateAsync(id), {
      loading: 'Удаляем...',
      success: '🗑️ Категория удалена',
      error:   (err) => `❌ ${err.message}`,
    })
  }

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.panel}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <span className={styles.headerIcon}>⚙️</span>
            <h2 className={styles.headerTitle}>ADMIN PANEL</h2>
          </div>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        {/* Tabs */}
        <div className={styles.tabs}>
          <button className={`${styles.tab} ${tab === 'product'  ? styles.tabActive : ''}`} onClick={() => setTab('product')}>
            🛒 Товары
          </button>
          <button className={`${styles.tab} ${tab === 'category' ? styles.tabActive : ''}`} onClick={() => setTab('category')}>
            📂 Категории
          </button>
        </div>

        {/* ── PRODUCT TAB ───────────────────────────────────── */}
        {tab === 'product' && (
          <div className={styles.tabContent}>
            {/* Add form */}
            <div className={styles.sectionLabel}>➕ Добавить товар</div>
            <form className={styles.form} onSubmit={handleAddProduct}>
              <div className={styles.formGrid}>
                <div className={styles.formRow}>
                  <label className={styles.label}>Название *</label>
                  <input className={styles.input} placeholder="PlayStation 5" value={product.name}
                    onChange={e => setProduct({ ...product, name: e.target.value })} required />
                </div>
                <div className={styles.formRow}>
                  <label className={styles.label}>Цена ($) *</label>
                  <input className={styles.input} type="number" placeholder="849" value={product.price}
                    onChange={e => setProduct({ ...product, price: e.target.value })} required />
                </div>
                <div className={styles.formRow}>
                  <label className={styles.label}>Категория *</label>
                  <select className={styles.input} value={product.category_id}
                    onChange={e => setProduct({ ...product, category_id: e.target.value })} required>
                    <option value="">— Выбери —</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className={styles.formRow}>
                  <label className={styles.label}>Рейтинг (0–5)</label>
                  <input className={styles.input} type="number" step="0.1" min="0" max="5" value={product.rating}
                    onChange={e => setProduct({ ...product, rating: e.target.value })} />
                </div>
                <div className={`${styles.formRow} ${styles.colSpan2}`}>
                  <label className={styles.label}>Описание *</label>
                  <textarea className={styles.input} rows={2} placeholder="Краткое описание"
                    value={product.description} onChange={e => setProduct({ ...product, description: e.target.value })} required />
                </div>
                <div className={`${styles.formRow} ${styles.colSpan2}`}>
                  <label className={styles.label}>URL изображения *</label>
                  <input className={styles.input} placeholder="https://..." value={product.image_url}
                    onChange={e => setProduct({ ...product, image_url: e.target.value })} required />
                </div>
                <div className={styles.formRow}>
                  <label className={styles.label}>В наличии</label>
                  <label className={styles.toggle}>
                    <input type="checkbox" checked={product.availability}
                      onChange={e => setProduct({ ...product, availability: e.target.checked })} />
                    <span className={styles.toggleSlider}></span>
                    <span className={styles.toggleLabel}>{product.availability ? 'Да' : 'Нет'}</span>
                  </label>
                </div>
              </div>
              <button type="submit" className={styles.submitBtn} disabled={createProduct.isPending}>
                {createProduct.isPending ? <Spinner size="sm" /> : '➕ ДОБАВИТЬ ТОВАР'}
              </button>
            </form>

            {/* Product list */}
            <div className={styles.sectionLabel} style={{ marginTop: '1.5rem' }}>
              📋 Список товаров ({products.length})
            </div>
            <div className={styles.itemList}>
              {products.length === 0 && <p className={styles.emptyList}>Товаров пока нет</p>}
              {products.map(p => {
                const displayPrice = p.price > 5000 ? Math.floor(p.price / 100) : p.price
                return (
                  <div key={p.id} className={styles.item}>
                    <div className={styles.itemInfo}>
                      <span className={styles.itemName}>{p.name}</span>
                      <span className={styles.itemMeta}>${displayPrice.toLocaleString('en-US')} · ⭐ {Number(p.rating).toFixed(1)} · #{p.id}</span>
                    </div>
                    <button className={styles.deleteBtn} onClick={() => handleDeleteProduct(p.id, p.name)} title="Удалить">🗑️</button>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* ── CATEGORY TAB ──────────────────────────────────── */}
        {tab === 'category' && (
          <div className={styles.tabContent}>
            <div className={styles.sectionLabel}>➕ Добавить категорию</div>
            <form className={styles.form} onSubmit={handleAddCategory}>
              <div className={styles.formGrid}>
                <div className={styles.formRow}>
                  <label className={styles.label}>Название *</label>
                  <input className={styles.input} placeholder="Мониторы" value={category.name}
                    onChange={e => setCategory({ ...category, name: e.target.value })} required />
                </div>
                <div className={styles.formRow}>
                  <label className={styles.label}>Описание *</label>
                  <input className={styles.input} placeholder="Игровые мониторы" value={category.description}
                    onChange={e => setCategory({ ...category, description: e.target.value })} required />
                </div>
                <div className={`${styles.formRow} ${styles.colSpan2}`}>
                  <label className={styles.label}>URL изображения *</label>
                  <input className={styles.input} placeholder="https://..." value={category.image_url}
                    onChange={e => setCategory({ ...category, image_url: e.target.value })} required />
                </div>
              </div>
              <button type="submit" className={styles.submitBtn} disabled={createCategory.isPending}>
                {createCategory.isPending ? <Spinner size="sm" /> : '➕ ДОБАВИТЬ КАТЕГОРИЮ'}
              </button>
            </form>

            {/* Category list */}
            <div className={styles.sectionLabel} style={{ marginTop: '1.5rem' }}>
              📋 Категории ({categories.length})
            </div>
            <div className={styles.itemList}>
              {categories.length === 0 && <p className={styles.emptyList}>Категорий пока нет</p>}
              {categories.map(c => (
                <div key={c.id} className={styles.item}>
                  <div className={styles.itemInfo}>
                    <span className={styles.itemName}>{c.name}</span>
                    <span className={styles.itemMeta}>{c.description} · #{c.id}</span>
                  </div>
                  <button className={styles.deleteBtn} onClick={() => handleDeleteCategory(c.id, c.name)} title="Удалить">🗑️</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

import { useState } from 'react'
import { useCategories } from '@/hooks/useCategories'
import { CategorySkeleton, ErrorMessage } from '@/components/UI/UI'
import styles from './CategoryList.module.css'

// Маппинг стилей и иконок для категорий в молодежном неоновом стиле
const CATEGORY_THEMES = [
  { match: /proc|cpu|проц/i, icon: '⚡', color: '#FF006E', tag: 'CPU' },
  { match: /mother|board|плат/i, icon: '🎛️', color: '#8338EC', tag: 'MOBO' },
  { match: /ram|памят/i, icon: '💾', color: '#FFBE0B', tag: 'RAM' },
  { match: /stor|ssd|hdd|диск|накоп/i, icon: '💽', color: '#3A86FF', tag: 'SSD' },
  { match: /graf|video|gpu|видео/i, icon: '🚀', color: '#FB5607', tag: 'GPU' },
  { match: /acces|game|гейм|аксесс/i, icon: '🎧', color: '#06FFB4', tag: 'GEAR' },
  { match: /power|блок/i, icon: '🔌', color: '#FF0055', tag: 'PSU' },
  { match: /case|корпус/i, icon: '📦', color: '#7928CA', tag: 'CASE' },
]

const PALETTE = ['#FF006E', '#8338EC', '#3A86FF', '#06FFB4', '#FFBE0B', '#FB5607']

function getCategoryTheme(cat, index) {
  const name = cat?.name || ''
  const found = CATEGORY_THEMES.find(t => t.match.test(name))
  if (found) return found
  return {
    icon: '🎮',
    color: PALETTE[index % PALETTE.length],
    tag: 'ZONE',
  }
}

function isValidImageUrl(url) {
  if (!url || typeof url !== 'string') return false
  const trimmed = url.trim()
  if (trimmed === '-' || trimmed === '' || trimmed === 'none') return false
  return trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')
}

export default function CategoryList({ activeCategory, onSelect }) {
  const { data: categories, isLoading, isError, error } = useCategories()
  const [failedImages, setFailedImages] = useState({})

  const handleImageError = (id) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }))
  }

  return (
    <section className={styles.section} id="categories">
      <div className={styles.sectionHeader}>
        <div className={styles.sectionTag}>// ИЗ БАЗЫ ДАННЫХ //</div>
        <div className={styles.titleRow}>
          <h2 className={styles.sectionTitle}>
            КАТЕГОРИИ <span className={styles.accent}>ТОВАРОВ</span>
          </h2>
          {categories && (
            <span className={styles.badgeCount}>
              {categories.length} КАТЕГОРИЙ В БД
            </span>
          )}
        </div>
        <div className={styles.titleDecor}></div>
      </div>

      {isError && (
        <ErrorMessage
          message={`Не удалось загрузить категории: ${error?.message || 'Сервер недоступен'}`}
        />
      )}

      <div className={styles.grid}>
        {/* Кнопка "Все товары" */}
        <button
          className={`${styles.card} ${activeCategory === null ? styles.active : ''}`}
          onClick={() => onSelect(null)}
          style={{ '--cat-color': '#06FFB4' }}
        >
          <div className={styles.cardGlow}></div>
          <div className={styles.cardHeader}>
            <span className={styles.cardTag}>ALL</span>
          </div>
          <div className={styles.iconWrapper}>
            <span className={styles.cardIcon}>🌐</span>
          </div>
          <span className={styles.cardName}>Все товары</span>
          <span className={styles.cardDesc}>Полный каталог</span>
        </button>

        {/* Скелетоны при загрузке */}
        {isLoading &&
          Array.from({ length: 6 }).map((_, i) => (
            <CategorySkeleton key={i} />
          ))}

        {/* Категории из базы данных */}
        {categories?.map((cat, index) => {
          const theme = getCategoryTheme(cat, index)
          const hasImage = isValidImageUrl(cat.image_url) && !failedImages[cat.id]

          return (
            <button
              key={cat.id}
              className={`${styles.card} ${activeCategory === cat.id ? styles.active : ''}`}
              onClick={() => onSelect(cat.id)}
              style={{ '--cat-color': theme.color }}
            >
              <div className={styles.cardGlow}></div>

              <div className={styles.cardHeader}>
                <span className={styles.cardTag}>{theme.tag}</span>
                <span className={styles.cardId}>#{cat.id}</span>
              </div>

              <div className={styles.iconWrapper}>
                {hasImage ? (
                  <img
                    src={cat.image_url}
                    alt={cat.name}
                    className={styles.image}
                    onError={() => handleImageError(cat.id)}
                  />
                ) : (
                  <span className={styles.cardIcon}>{theme.icon}</span>
                )}
              </div>

              <span className={styles.cardName}>{cat.name}</span>
              {cat.description && cat.description !== '-' && (
                <span className={styles.cardDesc}>{cat.description}</span>
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}

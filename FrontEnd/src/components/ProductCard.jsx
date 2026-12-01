import { useState } from 'react'
import styles from './ProductCard.module.css'

function isValidImageUrl(url) {
  if (!url || typeof url !== 'string') return false
  const trimmed = url.trim()
  if (trimmed === '-' || trimmed === '' || trimmed === 'none') return false
  return trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')
}

export default function ProductCard({ product }) {
  const [imageError, setImageError] = useState(false)

  const displayPrice = product.price > 5000
    ? Math.floor(product.price / 100)
    : product.price

  const hasImage = isValidImageUrl(product.image_url) && !imageError

  return (
    <div className={`${styles.card} ${!product.availability ? styles.unavailable : ''}`}>

      {/* Бейдж наличия */}
      {!product.availability ? (
        <div className={`${styles.badge} ${styles.badgeSoldOut}`}>Нет в наличии</div>
      ) : (
        <div className={styles.badge}>PRO GEAR</div>
      )}

      {/* Рейтинг */}
      {product.rating > 0 && (
        <div className={styles.rating}>
          ⭐ {Number(product.rating).toFixed(1)}
        </div>
      )}

      {/* Изображение */}
      <div className={styles.imageWrap}>
        {hasImage ? (
          <img
            src={product.image_url}
            alt={product.name}
            className={styles.image}
            onError={() => setImageError(true)}
          />
        ) : (
          <div className={styles.imagePlaceholder}>
            <span>🎮</span>
          </div>
        )}
        <div className={styles.imageOverlay} />
      </div>

      {/* Контент */}
      <div className={styles.content}>
        <h3 className={styles.name}>{product.name}</h3>
        <p  className={styles.desc}>{product.description}</p>

        <div className={styles.footer}>
          <div className={styles.price}>
            <span className={styles.currency}>$</span>
            <span className={styles.amount}>
              {displayPrice.toLocaleString('en-US')}
            </span>
          </div>
          <button
            type="button"
            className={styles.buyBtn}
            disabled={!product.availability}
          >
            В корзину
          </button>
        </div>
      </div>
    </div>
  )
}

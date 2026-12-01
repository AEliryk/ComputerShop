/**
 * Переиспользуемые UI компоненты (атомы).
 * Загрузчики, ошибки, скелетоны — одно место, один стиль.
 */
import styles from './UI.module.css'

/** Спиннер загрузки */
export function Spinner({ size = 'md' }) {
  return <div className={`${styles.spinner} ${styles[`spinner_${size}`]}`} />
}

/** Блок ошибки */
export function ErrorMessage({ message }) {
  return (
    <div className={styles.error}>
      <span className={styles.errorIcon}>⚠️</span>
      <p>{message || 'Что-то пошло не так'}</p>
      <span className={styles.errorHint}>Проверь соединение с сервером</span>
    </div>
  )
}

/** Скелетон карточки товара */
export function ProductSkeleton() {
  return (
    <div className={styles.skeleton}>
      <div className={`${styles.skeletonEl} ${styles.skeletonImg}`} />
      <div className={styles.skeletonBody}>
        <div className={`${styles.skeletonEl} ${styles.skeletonTitle}`} />
        <div className={`${styles.skeletonEl} ${styles.skeletonText}`} />
        <div className={`${styles.skeletonEl} ${styles.skeletonPrice}`} />
      </div>
    </div>
  )
}

/** Скелетон категории */
export function CategorySkeleton() {
  return <div className={`${styles.skeletonEl} ${styles.skeletonCat}`} />
}

import { useProducts, useProductsByCategory } from '@/hooks/useProducts'
import ProductCard from './ProductCard'
import { ProductSkeleton, ErrorMessage } from '@/components/UI/UI'
import styles from './ProductList.module.css'

export default function ProductList({ activeCategory, categories }) {
  // Если выбрана категория — грузим только её продукты, иначе все
  const allProducts = useProducts()
  const catProducts = useProductsByCategory(activeCategory)

  const { data, isLoading, isError, error } =
    activeCategory ? catProducts : allProducts

  const catName = activeCategory === null
    ? 'Все товары'
    : categories?.find((c) => c.id === activeCategory)?.name || ''

  return (
    <section className={styles.section} id="products">
      <div className={styles.sectionHeader}>
        <div className={styles.sectionTag}>// ТОВАРЫ //</div>
        <h2 className={styles.sectionTitle}>
          <span className={styles.accent}>{catName}</span>
        </h2>
        <div className={styles.titleDecor}></div>
        {data && <span className={styles.count}>{data.length} позиций</span>}
      </div>

      {isError && <ErrorMessage message={error?.message} />}

      {/* Скелетоны */}
      {isLoading && (
        <div className={styles.grid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <ProductSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Пусто */}
      {!isLoading && !isError && data?.length === 0 && (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>📦</span>
          <p>Товаров пока нет. Добавь через Admin!</p>
        </div>
      )}

      {/* Данные */}
      {!isLoading && data?.length > 0 && (
        <div className={styles.grid}>
          {data.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  )
}

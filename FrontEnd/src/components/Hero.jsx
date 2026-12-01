import styles from './Hero.module.css';

export default function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.content}>
        {/* Badge */}
        <div className={styles.badge}>
          <span className={styles.badgeDot}></span>
          Новинки 2026
        </div>

        {/* Title */}
        <h1 className={styles.title}>
          Играй на<br />
          <span className={styles.titleAccent}>максимум</span>
        </h1>

        {/* Subtitle */}
        <p className={styles.subtitle}>
          Топовая техника, честные цены и быстрая доставка.<br />
          Всё для вашего идеального сетапа.
        </p>

        {/* CTA buttons */}
        <div className={styles.actions}>
          <a href="#products"   className={styles.btnPrimary}>Смотреть всё</a>
          <a href="#categories" className={styles.btnSecondary}>Категории</a>
        </div>

        {/* Stats */}
        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statNum}>500+</span>
            <span className={styles.statLabel}>Товаров</span>
          </div>
          <div className={styles.statDivider}></div>
          <div className={styles.stat}>
            <span className={styles.statNum}>24/7</span>
            <span className={styles.statLabel}>Поддержка</span>
          </div>
          <div className={styles.statDivider}></div>
          <div className={styles.stat}>
            <span className={styles.statNum}>99%</span>
            <span className={styles.statLabel}>Довольных</span>
          </div>
        </div>
      </div>
    </section>
  );
}

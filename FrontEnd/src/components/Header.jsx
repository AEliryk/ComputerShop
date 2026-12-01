import styles from './Header.module.css';

export default function Header({ onAdminClick }) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>

        {/* Logo */}
        <div className={styles.logo}>
          <div className={styles.logoIconWrap}>⚡</div>
          <div className={styles.logoGroup}>
            <span className={styles.logoText}>
              GAME<span className={styles.logoAccent}>ZONE</span>
            </span>
            <span className={styles.logoSub}>Pro Shop</span>
          </div>
        </div>

        {/* Divider */}
        <div className={styles.divider} />

        {/* Tagline */}
        <span className={styles.tagline}>Топовая техника для геймеров</span>

        {/* Nav */}
        <nav className={styles.nav}>
          <a href="#categories" className={styles.navLink}>Категории</a>
          <a href="#products"   className={styles.navLink}>Товары</a>
          <a href="#"           className={styles.navLink}>Акции</a>
        </nav>

        {/* Right cluster */}
        <div className={styles.rightCluster}>
          <div className={styles.statusBadge}>
            <span className={styles.statusDot} />
            В наличии
          </div>
          <button className={styles.adminBtn} onClick={onAdminClick}>
            <span className={styles.adminIcon}>⚙️</span>
            Admin
          </button>
        </div>

      </div>
    </header>
  );
}

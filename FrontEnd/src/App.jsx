import { useState } from 'react'
import { Toaster } from 'react-hot-toast'
import { useCategories } from '@/hooks/useCategories'
import './index.css'
import Background3D from '@/components/Background3D'
import Header       from '@/components/Header'
import Hero         from '@/components/Hero'
import CategoryList from '@/components/CategoryList'
import ProductList  from '@/components/ProductList'
import AdminPanel   from '@/components/AdminPanel'

export default function App() {
  const [activeCategory, setActiveCategory] = useState(null)
  const [adminOpen, setAdminOpen]           = useState(false)

  const { data: categories = [] } = useCategories()

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#111111',
            color: '#f7f7f8',
            border: '1px solid #1e1e1e',
            fontFamily: "var(--font-body, 'Inter', sans-serif)",
            fontWeight: 500,
            fontSize: '0.875rem',
          },
          success: { iconTheme: { primary: '#d1fe17', secondary: '#000' } },
          error:   { iconTheme: { primary: '#ff6b6b', secondary: '#000' } },
        }}
      />

      {/* 3D animated background canvas */}
      <Background3D />

      <Header onAdminClick={() => setAdminOpen(true)} />

      <main style={{ position: 'relative', zIndex: 1 }}>
        <Hero />
        <CategoryList activeCategory={activeCategory} onSelect={setActiveCategory} />
        <ProductList  activeCategory={activeCategory} categories={categories} />
      </main>

      <footer style={{
        position: 'relative',
        zIndex: 1,
        textAlign: 'center',
        padding: '2rem',
        borderTop: '1px solid #1e1e1e',
        fontFamily: "var(--font-body, 'Inter', sans-serif)",
        fontSize: '0.78rem',
        color: 'rgba(255,255,255,0.2)',
        letterSpacing: '0.04em',
      }}>
        ⚡ GAMEZONE Pro Shop · 2026
      </footer>

      {adminOpen && <AdminPanel onClose={() => setAdminOpen(false)} />}
    </>
  )
}

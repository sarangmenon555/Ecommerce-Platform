import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { CartSidebar } from '@/components/cart/CartSidebar'
import api from '@/lib/api'
import { Product, Category } from '@/types'
import { ProductCard } from '@/components/products/ProductCard'

async function getFeaturedProducts(): Promise<Product[]> {
  try {
    const res = await api.get('/products/featured/')
    return res.data.results || res.data
  } catch {
    return []
  }
}

async function getCategories(): Promise<Category[]> {
  try {
    const res = await api.get('/products/categories/')
    return res.data.results || res.data
  } catch {
    return []
  }
}

export default async function HomePage() {
  const [products, categories] = await Promise.all([getFeaturedProducts(), getCategories()])

  return (
    <>
      <Header />
      <CartSidebar />
      <main>
        <section className="bg-primary-900 text-white">
          <div className="container-xl py-24 md:py-32">
            <div className="max-w-2xl">
              <p className="text-accent-400 text-xs uppercase tracking-widest font-medium mb-4">New Collection</p>
              <h1 className="font-display text-5xl md:text-7xl font-bold leading-tight tracking-tight">
                Designed for the Modern World
              </h1>
              <p className="mt-6 text-primary-300 text-lg leading-relaxed max-w-lg">
                Curated products crafted with precision and purpose. Discover quality that endures.
              </p>
              <div className="flex flex-wrap gap-4 mt-10">
                <Link href="/products" className="btn-accent">
                  Shop Now
                </Link>
                <Link href="/products?featured=true" className="btn-secondary bg-transparent border-primary-600 text-primary-200 hover:bg-primary-800 hover:border-primary-500">
                  View Featured
                </Link>
              </div>
            </div>
          </div>
        </section>

        {categories.length > 0 && (
          <section className="py-16 bg-white">
            <div className="container-xl">
              <h2 className="font-display text-2xl font-semibold text-primary-900 mb-8">Browse Categories</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {categories.slice(0, 8).map((category) => (
                  <Link
                    key={category.id}
                    href={`/products?category=${category.slug}`}
                    className="group block p-6 border border-primary-200 hover:border-primary-900 transition-colors"
                  >
                    <h3 className="text-sm font-medium text-primary-900 group-hover:text-primary-600 transition-colors">
                      {category.name}
                    </h3>
                    {category.product_count !== undefined && (
                      <p className="text-xs text-primary-400 mt-1">{category.product_count} products</p>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {products.length > 0 && (
          <section className="py-16">
            <div className="container-xl">
              <div className="flex items-end justify-between mb-8">
                <h2 className="font-display text-2xl font-semibold text-primary-900">Featured Products</h2>
                <Link href="/products" className="text-sm text-primary-500 hover:text-primary-900 transition-colors">
                  View All
                </Link>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="py-16 bg-primary-900 text-white">
          <div className="container-xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              {[
                { title: 'Free Shipping', desc: 'On orders over $100' },
                { title: 'Secure Payment', desc: 'Powered by Stripe' },
                { title: 'Easy Returns', desc: '30-day return policy' },
              ].map((item) => (
                <div key={item.title} className="py-8">
                  <h3 className="font-display text-lg font-semibold text-white mb-2">{item.title}</h3>
                  <p className="text-sm text-primary-400">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}

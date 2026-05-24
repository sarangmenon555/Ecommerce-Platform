'use client'

import { useState, useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useSearchParams, useRouter } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { CartSidebar } from '@/components/cart/CartSidebar'
import { ProductCard } from '@/components/products/ProductCard'
import api from '@/lib/api'
import { Product, PaginatedResponse, Category } from '@/types'
import { debounce } from '@/lib/utils'

export default function ProductsPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [search, setSearch] = useState(searchParams.get('search') || '')

  const params = {
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    min_price: searchParams.get('min_price') || '',
    max_price: searchParams.get('max_price') || '',
    ordering: searchParams.get('ordering') || '-created_at',
    page: searchParams.get('page') || '1',
  }

  const productsQuery = useQuery({
    queryKey: ['products', params],
    queryFn: () => api.get<PaginatedResponse<Product>>('/products/', { params }).then(r => r.data),
  })

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get<Category[]>('/products/categories/').then(r => r.data),
  })

  const updateParam = (key: string, value: string) => {
    const sp = new URLSearchParams(searchParams.toString())
    if (value) {
      sp.set(key, value)
    } else {
      sp.delete(key)
    }
    sp.delete('page')
    router.push(`/products?${sp.toString()}`)
  }

  const debouncedSearch = useCallback(
    debounce((val: string) => updateParam('search', val), 400),
    [searchParams]
  )

  const { data, isLoading } = productsQuery
  const categories = categoriesQuery.data || []

  return (
    <>
      <Header />
      <CartSidebar />
      <main className="min-h-screen">
        <div className="bg-white border-b border-primary-200">
          <div className="container-xl py-8">
            <h1 className="font-display text-3xl font-semibold text-primary-900">All Products</h1>
            {data && (
              <p className="text-sm text-primary-500 mt-1">{data.count} products found</p>
            )}
          </div>
        </div>

        <div className="container-xl py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            <aside className="w-full lg:w-56 flex-shrink-0">
              <div className="space-y-6">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-primary-500 mb-3">Search</h3>
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value)
                      debouncedSearch(e.target.value)
                    }}
                    placeholder="Search products..."
                    className="input-field text-sm"
                  />
                </div>

                {categories.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-widest text-primary-500 mb-3">Category</h3>
                    <ul className="space-y-1">
                      <li>
                        <button
                          onClick={() => updateParam('category', '')}
                          className={`text-sm w-full text-left py-1.5 transition-colors ${!params.category ? 'text-primary-900 font-medium' : 'text-primary-500 hover:text-primary-900'}`}
                        >
                          All
                        </button>
                      </li>
                      {categories.map((cat) => (
                        <li key={cat.id}>
                          <button
                            onClick={() => updateParam('category', cat.slug)}
                            className={`text-sm w-full text-left py-1.5 transition-colors ${params.category === cat.slug ? 'text-primary-900 font-medium' : 'text-primary-500 hover:text-primary-900'}`}
                          >
                            {cat.name}
                            {cat.product_count !== undefined && (
                              <span className="ml-1 text-xs text-primary-400">({cat.product_count})</span>
                            )}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-primary-500 mb-3">Price Range</h3>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      defaultValue={params.min_price}
                      onBlur={(e) => updateParam('min_price', e.target.value)}
                      className="input-field text-sm w-1/2"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      defaultValue={params.max_price}
                      onBlur={(e) => updateParam('max_price', e.target.value)}
                      className="input-field text-sm w-1/2"
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-primary-500 mb-3">Sort By</h3>
                  <select
                    value={params.ordering}
                    onChange={(e) => updateParam('ordering', e.target.value)}
                    className="input-field text-sm"
                  >
                    <option value="-created_at">Newest First</option>
                    <option value="created_at">Oldest First</option>
                    <option value="price">Price: Low to High</option>
                    <option value="-price">Price: High to Low</option>
                    <option value="name">Name A-Z</option>
                    <option value="-name">Name Z-A</option>
                  </select>
                </div>
              </div>
            </aside>

            <div className="flex-1">
              {isLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="aspect-square bg-primary-200 mb-3" />
                      <div className="h-4 bg-primary-200 mb-2 w-3/4" />
                      <div className="h-4 bg-primary-200 w-1/2" />
                    </div>
                  ))}
                </div>
              ) : data?.results.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-primary-500 text-sm">No products found matching your criteria.</p>
                  <button onClick={() => router.push('/products')} className="btn-primary mt-4">
                    Clear Filters
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                    {data?.results.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>

                  {data && data.total_pages > 1 && (
                    <div className="flex justify-center gap-2 mt-12">
                      {Array.from({ length: data.total_pages }).map((_, i) => (
                        <button
                          key={i}
                          onClick={() => updateParam('page', String(i + 1))}
                          className={`w-8 h-8 text-sm font-medium transition-colors ${
                            data.current_page === i + 1
                              ? 'bg-primary-900 text-white'
                              : 'border border-primary-300 text-primary-700 hover:border-primary-900'
                          }`}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

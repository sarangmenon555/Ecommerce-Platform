'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { CartSidebar } from '@/components/cart/CartSidebar'
import api from '@/lib/api'
import { Product, ProductVariant } from '@/types'
import { formatCurrency, formatDate } from '@/lib/utils'
import { useCart } from '@/hooks/useCart'
import { useAuthStore } from '@/store/authStore'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

interface ProductDetailPageProps {
  params: { id: string }
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const { addToCartMutation } = useCart()
  const { isAuthenticated } = useAuthStore()
  const router = useRouter()

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ['product', params.id],
    queryFn: () => api.get<Product>(`/products/${params.id}/`).then(r => r.data),
  })

  if (isLoading) {
    return (
      <>
        <Header />
        <main className="container-xl py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-pulse">
            <div className="aspect-square bg-primary-200" />
            <div className="space-y-4">
              <div className="h-8 bg-primary-200 w-3/4" />
              <div className="h-6 bg-primary-200 w-1/3" />
              <div className="h-4 bg-primary-200 w-full" />
              <div className="h-4 bg-primary-200 w-5/6" />
            </div>
          </div>
        </main>
        <Footer />
      </>
    )
  }

  if (isError || !product) return notFound()

  const images = product.images || []
  const activeImage = images[activeImageIndex] || product.primary_image

  const handleAddToCart = () => {
    if (!isAuthenticated()) {
      toast.error('Please login to add items to cart')
      router.push('/login')
      return
    }
    addToCartMutation.mutate({
      product_id: product.id,
      variant_id: selectedVariant?.id,
      quantity,
    })
  }

  const availableStock = selectedVariant
    ? selectedVariant.stock_quantity
    : (product.stock_quantity ?? 0)

  return (
    <>
      <Header />
      <CartSidebar />
      <main className="min-h-screen">
        <div className="container-xl py-8">
          <nav className="flex items-center gap-2 text-xs text-primary-400 mb-8">
            <Link href="/" className="hover:text-primary-900 transition-colors">Home</Link>
            <span>/</span>
            <Link href="/products" className="hover:text-primary-900 transition-colors">Products</Link>
            {product.category && (
              <>
                <span>/</span>
                <Link href={`/products?category=${product.category.slug}`} className="hover:text-primary-900 transition-colors">
                  {product.category.name}
                </Link>
              </>
            )}
            <span>/</span>
            <span className="text-primary-700 truncate max-w-xs">{product.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-20">
            <div className="space-y-3">
              <div className="aspect-square bg-primary-100 overflow-hidden relative">
                {activeImage ? (
                  <Image
                    src={activeImage.url}
                    alt={activeImage.alt_text || product.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    priority
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <svg className="w-20 h-20 text-primary-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                    </svg>
                  </div>
                )}
                {product.discount_percentage && product.discount_percentage > 0 ? (
                  <div className="absolute top-4 left-4 bg-accent-500 text-white text-xs px-2.5 py-1 font-medium">
                    -{product.discount_percentage}% OFF
                  </div>
                ) : null}
              </div>
              {images.length > 1 && (
                <div className="grid grid-cols-5 gap-2">
                  {images.map((img, idx) => (
                    <button
                      key={img.id}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`aspect-square overflow-hidden border-2 transition-colors ${activeImageIndex === idx ? 'border-primary-900' : 'border-transparent hover:border-primary-300'}`}
                    >
                      <Image
                        src={img.url}
                        alt={img.alt_text || product.name}
                        width={80}
                        height={80}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:py-4">
              {product.category && (
                <Link
                  href={`/products?category=${product.category.slug}`}
                  className="text-xs uppercase tracking-widest text-primary-400 hover:text-primary-700 transition-colors"
                >
                  {product.category.name}
                </Link>
              )}

              <h1 className="font-display text-3xl xl:text-4xl font-semibold text-primary-900 mt-2 leading-snug">
                {product.name}
              </h1>

              {(product.review_count ?? 0) > 0 && (
                <div className="flex items-center gap-2 mt-3">
                  <div className="flex">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <svg key={i} className={`w-4 h-4 ${i < Math.floor(product.average_rating ?? 0) ? 'text-accent-400' : 'text-primary-200'}`} fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <span className="text-sm text-primary-500">{product.average_rating} ({product.review_count} reviews)</span>
                </div>
              )}

              <div className="flex items-baseline gap-3 mt-4">
                <span className="text-3xl font-bold text-primary-900">
                  {formatCurrency(selectedVariant ? selectedVariant.price : product.price)}
                </span>
                {product.compare_at_price && product.compare_at_price > product.price && (
                  <span className="text-lg text-primary-400 line-through">
                    {formatCurrency(product.compare_at_price)}
                  </span>
                )}
              </div>

              {product.short_description && (
                <p className="text-primary-600 text-sm leading-relaxed mt-4 border-t border-primary-100 pt-4">
                  {product.short_description}
                </p>
              )}

              {product.variants && product.variants.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-primary-500 mb-3">Variants</h3>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((variant) => (
                      <button
                        key={variant.id}
                        onClick={() => setSelectedVariant(selectedVariant?.id === variant.id ? null : variant)}
                        disabled={variant.stock_quantity === 0}
                        className={`px-4 py-2 text-sm border transition-colors ${
                          selectedVariant?.id === variant.id
                            ? 'border-primary-900 bg-primary-900 text-white'
                            : variant.stock_quantity === 0
                            ? 'border-primary-200 text-primary-300 cursor-not-allowed line-through'
                            : 'border-primary-300 text-primary-700 hover:border-primary-900'
                        }`}
                      >
                        {variant.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-6">
                <div className="flex items-center gap-4">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-primary-500 mb-2">Quantity</h3>
                    <div className="flex items-center border border-primary-300">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="px-4 py-2.5 text-primary-500 hover:text-primary-900 transition-colors"
                      >
                        -
                      </button>
                      <span className="px-5 py-2.5 text-sm font-medium border-x border-primary-300">{quantity}</span>
                      <button
                        onClick={() => setQuantity(Math.min(availableStock, quantity + 1))}
                        className="px-4 py-2.5 text-primary-500 hover:text-primary-900 transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-primary-400 mt-6">
                    {availableStock > 0
                      ? availableStock <= 10
                        ? <span className="text-amber-600 font-medium">Only {availableStock} left</span>
                        : <span className="text-green-600 font-medium">In stock</span>
                      : <span className="text-red-500 font-medium">Out of stock</span>
                    }
                  </div>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={availableStock === 0 || addToCartMutation.isPending}
                  className="btn-primary w-full mt-4 py-3.5 text-sm"
                >
                  {addToCartMutation.isPending ? 'Adding to Cart...' : availableStock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>

              {product.sku && (
                <p className="text-xs text-primary-400 mt-4">SKU: {product.sku}</p>
              )}

              {product.tags && product.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {product.tags.map((tag) => (
                    <Link
                      key={tag.id}
                      href={`/products?tag=${tag.slug}`}
                      className="text-xs border border-primary-200 px-2.5 py-1 text-primary-500 hover:border-primary-900 hover:text-primary-900 transition-colors"
                    >
                      {tag.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-16 border-t border-primary-200 pt-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              <div className="lg:col-span-2">
                <h2 className="font-display text-xl font-semibold text-primary-900 mb-6">Product Description</h2>
                <div className="prose prose-sm text-primary-600 leading-relaxed whitespace-pre-line">
                  {product.description}
                </div>
              </div>

              {product.reviews && product.reviews.length > 0 && (
                <div>
                  <h2 className="font-display text-xl font-semibold text-primary-900 mb-6">
                    Reviews ({product.review_count})
                  </h2>
                  <div className="space-y-6">
                    {product.reviews.map((review) => (
                      <div key={review.id} className="border-b border-primary-100 pb-6 last:border-0">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-7 h-7 bg-primary-900 text-white flex items-center justify-center text-xs font-semibold flex-shrink-0">
                            {review.user_name?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-primary-900">{review.user_name}</p>
                            <p className="text-xs text-primary-400">{formatDate(review.created_at)}</p>
                          </div>
                        </div>
                        <div className="flex mb-2">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <svg key={i} className={`w-3.5 h-3.5 ${i < review.rating ? 'text-accent-400' : 'text-primary-200'}`} fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>
                        <p className="text-sm font-medium text-primary-800 mb-1">{review.title}</p>
                        <p className="text-sm text-primary-600 leading-relaxed">{review.body}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Product } from '@/types'
import { formatCurrency } from '@/lib/utils'
import { useCart } from '@/hooks/useCart'
import { useAuthStore } from '@/store/authStore'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCartMutation } = useCart()
  const { isAuthenticated } = useAuthStore()
  const router = useRouter()

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isAuthenticated()) {
      toast.error('Please login to add items to cart')
      router.push('/login')
      return
    }
    addToCartMutation.mutate({ product_id: product.id, quantity: 1 })
  }

  const primaryImage = product.primary_image

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="relative overflow-hidden bg-primary-100 aspect-square mb-3">
        {primaryImage ? (
          <Image
            src={primaryImage.url}
            alt={primaryImage.alt_text || product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="w-full h-full bg-primary-200 flex items-center justify-center">
            <svg className="w-12 h-12 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
            </svg>
          </div>
        )}
        {product.discount_percentage && product.discount_percentage > 0 && (
          <div className="absolute top-2 left-2 bg-accent-500 text-white text-xs px-2 py-0.5 font-medium">
            -{product.discount_percentage}%
          </div>
        )}
        {!product.is_in_stock && (
          <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
            <span className="text-xs font-semibold text-primary-600 uppercase tracking-wider bg-white px-3 py-1 border border-primary-200">
              Out of Stock
            </span>
          </div>
        )}
        {product.is_in_stock && (
          <button
            onClick={handleAddToCart}
            disabled={addToCartMutation.isPending}
            className="absolute bottom-0 left-0 right-0 bg-primary-900 text-white text-xs py-3 font-medium tracking-wide
                       translate-y-full group-hover:translate-y-0 transition-transform duration-300
                       hover:bg-primary-700 disabled:opacity-50"
          >
            {addToCartMutation.isPending ? 'Adding...' : 'Add to Cart'}
          </button>
        )}
      </div>

      <div>
        {product.category_name && (
          <p className="text-xs text-primary-400 uppercase tracking-wider mb-1">{product.category_name}</p>
        )}
        <h3 className="text-sm font-medium text-primary-900 group-hover:text-primary-600 transition-colors line-clamp-2 leading-snug">
          {product.name}
        </h3>
        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-sm font-semibold text-primary-900">{formatCurrency(product.price)}</span>
          {product.compare_at_price && product.compare_at_price > product.price && (
            <span className="text-xs text-primary-400 line-through">{formatCurrency(product.compare_at_price)}</span>
          )}
        </div>
        {product.average_rating !== undefined && product.review_count !== undefined && product.review_count > 0 && (
          <div className="flex items-center gap-1 mt-1">
            <div className="flex">
              {Array.from({ length: 5 }).map((_, i) => (
                <svg
                  key={i}
                  className={`w-3 h-3 ${i < Math.floor(product.average_rating!) ? 'text-accent-400' : 'text-primary-200'}`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="text-xs text-primary-400">({product.review_count})</span>
          </div>
        )}
      </div>
    </Link>
  )
}

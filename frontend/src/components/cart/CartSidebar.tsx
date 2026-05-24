'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useCartStore } from '@/store/cartStore'
import { useCart } from '@/hooks/useCart'
import { formatCurrency } from '@/lib/utils'

export function CartSidebar() {
  const { cart, isOpen, closeCart } = useCartStore()
  const { removeItemMutation, updateItemMutation } = useCart()

  if (!isOpen) return null

  return (
    <>
      <div
        className="fixed inset-0 bg-black/30 z-40 animate-fade-in"
        onClick={closeCart}
      />
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 shadow-xl animate-slide-down flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-primary-200">
          <h2 className="font-display text-lg font-semibold">
            Shopping Cart {cart && cart.total_items > 0 && `(${cart.total_items})`}
          </h2>
          <button onClick={closeCart} className="text-primary-400 hover:text-primary-900 transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!cart || cart.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <svg className="w-16 h-16 text-primary-200 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
              </svg>
              <p className="text-primary-500 text-sm">Your cart is empty</p>
              <button onClick={closeCart} className="mt-4 btn-primary text-sm py-2">
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="space-y-4">
              {cart.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4 border-b border-primary-100 last:border-0">
                  <div className="w-20 h-20 bg-primary-100 flex-shrink-0 overflow-hidden">
                    {item.product_detail.primary_image ? (
                      <Image
                        src={item.product_detail.primary_image.url}
                        alt={item.product_detail.name}
                        width={80}
                        height={80}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-primary-100" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-primary-900 truncate">{item.product_detail.name}</p>
                    {item.variant_detail && (
                      <p className="text-xs text-primary-500 mt-0.5">{item.variant_detail.name}</p>
                    )}
                    <p className="text-sm text-primary-700 mt-1">{formatCurrency(item.unit_price)}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center border border-primary-200">
                        <button
                          onClick={() => {
                            if (item.quantity === 1) {
                              removeItemMutation.mutate(item.id)
                            } else {
                              updateItemMutation.mutate({ item_id: item.id, quantity: item.quantity - 1 })
                            }
                          }}
                          className="px-2 py-1 text-primary-500 hover:text-primary-900 transition-colors text-sm"
                        >
                          -
                        </button>
                        <span className="px-3 py-1 text-sm font-medium border-x border-primary-200">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateItemMutation.mutate({ item_id: item.id, quantity: item.quantity + 1 })}
                          className="px-2 py-1 text-primary-500 hover:text-primary-900 transition-colors text-sm"
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => removeItemMutation.mutate(item.id)}
                        className="text-xs text-red-500 hover:text-red-700 transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-primary-900 flex-shrink-0">
                    {formatCurrency(item.total_price)}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart && cart.items.length > 0 && (
          <div className="p-6 border-t border-primary-200 bg-primary-50">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-primary-600">Subtotal</span>
              <span className="font-medium">{formatCurrency(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm mb-4">
              <span className="text-primary-500 text-xs">Shipping & taxes calculated at checkout</span>
            </div>
            <Link
              href="/cart"
              onClick={closeCart}
              className="btn-primary w-full text-center block"
            >
              Checkout
            </Link>
            <button onClick={closeCart} className="w-full text-center text-sm text-primary-500 hover:text-primary-900 mt-3 transition-colors">
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  )
}

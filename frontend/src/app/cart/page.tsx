'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { useCart } from '@/hooks/useCart'
import api from '@/lib/api'
import { Cart, Order, Address } from '@/types'
import { formatCurrency } from '@/lib/utils'
import toast from 'react-hot-toast'

interface CheckoutFormData {
  shipping_full_name: string
  shipping_address_line1: string
  shipping_address_line2?: string
  shipping_city: string
  shipping_state: string
  shipping_postal_code: string
  shipping_country: string
  shipping_phone: string
  payment_method: 'stripe' | 'cod'
  notes?: string
}

export default function CartPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuthStore()
  const { cart, setCart } = useCartStore()
  const { cartQuery, updateItemMutation, removeItemMutation } = useCart()
  const [checkoutMode, setCheckoutMode] = useState(false)

  useEffect(() => {
    if (!isAuthenticated()) router.push('/login')
  }, [isAuthenticated, router])

  const addressQuery = useQuery({
    queryKey: ['addresses'],
    queryFn: () => api.get<Address[]>('/auth/addresses/').then(r => r.data),
    enabled: isAuthenticated(),
  })

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<CheckoutFormData>({
    defaultValues: { payment_method: 'stripe' },
  })

  const createOrderMutation = useMutation({
    mutationFn: (data: CheckoutFormData) => api.post<Order>('/orders/create/', data).then(r => r.data),
    onSuccess: (order) => {
      toast.success('Order placed successfully!')
      router.push(`/orders/${order.id}`)
    },
    onError: (error: { response?: { data?: { detail?: string } } }) => {
      toast.error(error.response?.data?.detail || 'Failed to place order')
    },
  })

  const handleAddressSelect = (address: Address) => {
    setValue('shipping_full_name', address.full_name)
    setValue('shipping_address_line1', address.address_line1)
    setValue('shipping_address_line2', address.address_line2 || '')
    setValue('shipping_city', address.city)
    setValue('shipping_state', address.state)
    setValue('shipping_postal_code', address.postal_code)
    setValue('shipping_country', address.country)
    setValue('shipping_phone', address.phone)
  }

  if (!cart) return null

  const cartData = cartQuery.data || cart
  const taxRate = 0.08
  const tax = cartData.subtotal * taxRate
  const total = cartData.subtotal + tax

  return (
    <>
      <Header />
      <main className="min-h-screen bg-primary-50">
        <div className="container-xl py-8">
          <h1 className="font-display text-2xl font-semibold text-primary-900 mb-8">
            {checkoutMode ? 'Checkout' : 'Shopping Cart'}
          </h1>

          {cartData.items.length === 0 ? (
            <div className="text-center py-20 bg-white border border-primary-200">
              <svg className="w-16 h-16 text-primary-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
              </svg>
              <p className="text-primary-500 mb-4">Your cart is empty</p>
              <button onClick={() => router.push('/products')} className="btn-primary">
                Browse Products
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                {!checkoutMode ? (
                  <div className="bg-white border border-primary-200">
                    <div className="p-6 border-b border-primary-100">
                      <h2 className="font-medium text-primary-900">Cart Items ({cartData.total_items})</h2>
                    </div>
                    <ul className="divide-y divide-primary-100">
                      {cartData.items.map((item) => (
                        <li key={item.id} className="flex gap-4 p-5">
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
                              <div className="w-full h-full bg-primary-200" />
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-primary-900">{item.product_detail.name}</p>
                            {item.variant_detail && (
                              <p className="text-xs text-primary-400 mt-0.5">{item.variant_detail.name}</p>
                            )}
                            <p className="text-sm text-primary-600 mt-1">{formatCurrency(item.unit_price)}</p>
                            <div className="flex items-center gap-3 mt-2">
                              <div className="flex items-center border border-primary-200">
                                <button
                                  onClick={() => {
                                    if (item.quantity === 1) removeItemMutation.mutate(item.id)
                                    else updateItemMutation.mutate({ item_id: item.id, quantity: item.quantity - 1 })
                                  }}
                                  className="px-3 py-1 text-primary-500 hover:text-primary-900 text-sm"
                                >-</button>
                                <span className="px-3 py-1 text-sm border-x border-primary-200">{item.quantity}</span>
                                <button
                                  onClick={() => updateItemMutation.mutate({ item_id: item.id, quantity: item.quantity + 1 })}
                                  className="px-3 py-1 text-primary-500 hover:text-primary-900 text-sm"
                                >+</button>
                              </div>
                              <button onClick={() => removeItemMutation.mutate(item.id)} className="text-xs text-red-500 hover:text-red-700">
                                Remove
                              </button>
                            </div>
                          </div>
                          <div className="text-sm font-semibold text-primary-900">{formatCurrency(item.total_price)}</div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="bg-white border border-primary-200 p-6">
                    <h2 className="font-display text-base font-semibold text-primary-900 mb-6">Shipping Information</h2>

                    {addressQuery.data && addressQuery.data.length > 0 && (
                      <div className="mb-6">
                        <h3 className="text-xs uppercase tracking-wider text-primary-500 font-medium mb-3">Saved Addresses</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {addressQuery.data.map((address) => (
                            <button
                              key={address.id}
                              onClick={() => handleAddressSelect(address)}
                              className="text-left p-3 border border-primary-200 hover:border-primary-900 transition-colors text-sm"
                            >
                              <p className="font-medium text-primary-900">{address.full_name}</p>
                              <p className="text-primary-500 text-xs mt-0.5">{address.address_line1}, {address.city}</p>
                            </button>
                          ))}
                        </div>
                        <p className="text-xs text-primary-400 mt-2">Or fill in a new address below</p>
                      </div>
                    )}

                    <form id="checkout-form" onSubmit={handleSubmit((data) => createOrderMutation.mutate(data))} className="space-y-4">
                      <div>
                        <label className="label">Full Name</label>
                        <input {...register('shipping_full_name', { required: 'Required' })} className="input-field" />
                        {errors.shipping_full_name && <p className="text-xs text-red-500 mt-1">{errors.shipping_full_name.message}</p>}
                      </div>
                      <div>
                        <label className="label">Address Line 1</label>
                        <input {...register('shipping_address_line1', { required: 'Required' })} className="input-field" />
                        {errors.shipping_address_line1 && <p className="text-xs text-red-500 mt-1">{errors.shipping_address_line1.message}</p>}
                      </div>
                      <div>
                        <label className="label">Address Line 2 (Optional)</label>
                        <input {...register('shipping_address_line2')} className="input-field" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="label">City</label>
                          <input {...register('shipping_city', { required: 'Required' })} className="input-field" />
                          {errors.shipping_city && <p className="text-xs text-red-500 mt-1">{errors.shipping_city.message}</p>}
                        </div>
                        <div>
                          <label className="label">State</label>
                          <input {...register('shipping_state', { required: 'Required' })} className="input-field" />
                          {errors.shipping_state && <p className="text-xs text-red-500 mt-1">{errors.shipping_state.message}</p>}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="label">Postal Code</label>
                          <input {...register('shipping_postal_code', { required: 'Required' })} className="input-field" />
                          {errors.shipping_postal_code && <p className="text-xs text-red-500 mt-1">{errors.shipping_postal_code.message}</p>}
                        </div>
                        <div>
                          <label className="label">Country</label>
                          <input {...register('shipping_country', { required: 'Required' })} className="input-field" />
                          {errors.shipping_country && <p className="text-xs text-red-500 mt-1">{errors.shipping_country.message}</p>}
                        </div>
                      </div>
                      <div>
                        <label className="label">Phone</label>
                        <input {...register('shipping_phone', { required: 'Required' })} type="tel" className="input-field" />
                        {errors.shipping_phone && <p className="text-xs text-red-500 mt-1">{errors.shipping_phone.message}</p>}
                      </div>
                      <div>
                        <label className="label">Payment Method</label>
                        <select {...register('payment_method')} className="input-field">
                          <option value="stripe">Credit/Debit Card (Stripe)</option>
                          <option value="cod">Cash on Delivery</option>
                        </select>
                      </div>
                      <div>
                        <label className="label">Order Notes (Optional)</label>
                        <textarea {...register('notes')} rows={3} className="input-field resize-none" placeholder="Any special instructions..." />
                      </div>
                    </form>
                  </div>
                )}
              </div>

              <div>
                <div className="bg-white border border-primary-200 p-6 sticky top-20">
                  <h2 className="font-display text-base font-semibold text-primary-900 mb-4">Order Summary</h2>
                  <dl className="space-y-2 text-sm border-b border-primary-100 pb-4 mb-4">
                    <div className="flex justify-between">
                      <dt className="text-primary-500">Subtotal</dt>
                      <dd className="font-medium">{formatCurrency(cartData.subtotal)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-primary-500">Shipping</dt>
                      <dd className="font-medium text-green-600">Free</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-primary-500">Tax (8%)</dt>
                      <dd className="font-medium">{formatCurrency(tax)}</dd>
                    </div>
                  </dl>
                  <div className="flex justify-between text-base font-semibold text-primary-900 mb-6">
                    <span>Total</span>
                    <span>{formatCurrency(total)}</span>
                  </div>

                  {!checkoutMode ? (
                    <button onClick={() => setCheckoutMode(true)} className="btn-primary w-full">
                      Proceed to Checkout
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <button
                        type="submit"
                        form="checkout-form"
                        disabled={createOrderMutation.isPending}
                        className="btn-primary w-full"
                      >
                        {createOrderMutation.isPending ? 'Placing Order...' : 'Place Order'}
                      </button>
                      <button onClick={() => setCheckoutMode(false)} className="btn-secondary w-full">
                        Back to Cart
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}

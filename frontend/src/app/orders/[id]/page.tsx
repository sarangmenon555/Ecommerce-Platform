'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { CartSidebar } from '@/components/cart/CartSidebar'
import { useAuthStore } from '@/store/authStore'
import api from '@/lib/api'
import { Order } from '@/types'
import { formatCurrency, formatDate, getOrderStatusColor, getPaymentStatusColor } from '@/lib/utils'
import toast from 'react-hot-toast'

interface OrderDetailPageProps {
  params: { id: string }
}

export default function OrderDetailPage({ params }: OrderDetailPageProps) {
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()

  useEffect(() => {
    if (!isAuthenticated()) router.push('/login')
  }, [isAuthenticated, router])

  const { data: order, isLoading, refetch } = useQuery({
    queryKey: ['order', params.id],
    queryFn: () => api.get<Order>(`/orders/${params.id}/`).then(r => r.data),
    enabled: isAuthenticated(),
  })

  const cancelMutation = useMutation({
    mutationFn: () => api.post<Order>(`/orders/${params.id}/cancel/`).then(r => r.data),
    onSuccess: () => {
      toast.success('Order cancelled')
      refetch()
    },
    onError: (error: { response?: { data?: { detail?: string } } }) => {
      toast.error(error.response?.data?.detail || 'Cannot cancel order')
    },
  })

  if (isLoading) {
    return (
      <>
        <Header />
        <main className="container-xl py-12 animate-pulse">
          <div className="h-8 bg-primary-200 w-48 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 h-64 bg-primary-200" />
            <div className="h-48 bg-primary-200" />
          </div>
        </main>
        <Footer />
      </>
    )
  }

  if (!order) return null

  return (
    <>
      <Header />
      <CartSidebar />
      <main className="min-h-screen bg-primary-50">
        <div className="bg-white border-b border-primary-200">
          <div className="container-xl py-8">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-primary-400 mb-2">
                  <Link href="/orders" className="hover:text-primary-900 transition-colors">Orders</Link>
                  <span>/</span>
                  <span>{order.order_number}</span>
                </div>
                <h1 className="font-display text-2xl font-semibold text-primary-900">{order.order_number}</h1>
                <p className="text-sm text-primary-500 mt-1">Placed on {formatDate(order.created_at)}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`badge ${getOrderStatusColor(order.status)} capitalize`}>{order.status}</span>
                <span className={`badge ${getPaymentStatusColor(order.payment_status)} capitalize`}>{order.payment_status}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="container-xl py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white border border-primary-200">
                <div className="p-5 border-b border-primary-100">
                  <h2 className="font-medium text-primary-900">Order Items</h2>
                </div>
                <ul className="divide-y divide-primary-100">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex items-start justify-between p-5 gap-4">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-primary-900">{item.product_name}</p>
                        {item.variant_name && (
                          <p className="text-xs text-primary-400 mt-0.5">{item.variant_name}</p>
                        )}
                        <p className="text-xs text-primary-400 mt-0.5">SKU: {item.product_sku}</p>
                        <p className="text-sm text-primary-600 mt-1">
                          {formatCurrency(item.unit_price)} x {item.quantity}
                        </p>
                      </div>
                      <p className="text-sm font-semibold text-primary-900">{formatCurrency(item.total_price)}</p>
                    </li>
                  ))}
                </ul>
              </div>

              {order.status_history && order.status_history.length > 0 && (
                <div className="bg-white border border-primary-200 p-5">
                  <h2 className="font-medium text-primary-900 mb-4">Order History</h2>
                  <div className="relative">
                    <div className="absolute left-3 top-0 bottom-0 w-px bg-primary-200" />
                    <ul className="space-y-4">
                      {order.status_history.map((history, idx) => (
                        <li key={history.id} className="flex gap-4 pl-8 relative">
                          <div className={`absolute left-0 w-6 h-6 flex items-center justify-center rounded-full border-2 bg-white ${idx === 0 ? 'border-primary-900' : 'border-primary-300'}`}>
                            <div className={`w-2 h-2 rounded-full ${idx === 0 ? 'bg-primary-900' : 'bg-primary-300'}`} />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-primary-900 capitalize">{history.status}</p>
                            {history.note && <p className="text-xs text-primary-500 mt-0.5">{history.note}</p>}
                            <p className="text-xs text-primary-400 mt-0.5">{formatDate(history.created_at)}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="bg-white border border-primary-200 p-5">
                <h2 className="font-medium text-primary-900 mb-4">Order Summary</h2>
                <dl className="space-y-2 text-sm border-b border-primary-100 pb-4 mb-4">
                  <div className="flex justify-between">
                    <dt className="text-primary-500">Subtotal</dt>
                    <dd>{formatCurrency(order.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-primary-500">Shipping</dt>
                    <dd>{formatCurrency(order.shipping_cost)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-primary-500">Tax</dt>
                    <dd>{formatCurrency(order.tax)}</dd>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <dt>Discount</dt>
                      <dd>-{formatCurrency(order.discount)}</dd>
                    </div>
                  )}
                </dl>
                <div className="flex justify-between font-semibold text-primary-900">
                  <span>Total</span>
                  <span>{formatCurrency(order.total)}</span>
                </div>
                <p className="text-xs text-primary-400 mt-2">Payment: {order.payment_method === 'cod' ? 'Cash on Delivery' : 'Stripe'}</p>
              </div>

              <div className="bg-white border border-primary-200 p-5">
                <h2 className="font-medium text-primary-900 mb-4">Shipping Address</h2>
                <address className="not-italic text-sm text-primary-600 space-y-0.5">
                  <p className="font-medium text-primary-900">{order.shipping_full_name}</p>
                  <p>{order.shipping_address_line1}</p>
                  {order.shipping_address_line2 && <p>{order.shipping_address_line2}</p>}
                  <p>{order.shipping_city}, {order.shipping_state} {order.shipping_postal_code}</p>
                  <p>{order.shipping_country}</p>
                  <p className="text-primary-400 pt-1">{order.shipping_phone}</p>
                </address>
              </div>

              {order.tracking_number && (
                <div className="bg-white border border-primary-200 p-5">
                  <h2 className="font-medium text-primary-900 mb-2">Tracking</h2>
                  <p className="text-sm font-mono text-primary-700">{order.tracking_number}</p>
                </div>
              )}

              {['pending', 'confirmed'].includes(order.status) && (
                <button
                  onClick={() => {
                    if (confirm('Are you sure you want to cancel this order?')) {
                      cancelMutation.mutate()
                    }
                  }}
                  disabled={cancelMutation.isPending}
                  className="w-full border border-red-300 text-red-600 hover:bg-red-50 px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-50"
                >
                  {cancelMutation.isPending ? 'Cancelling...' : 'Cancel Order'}
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

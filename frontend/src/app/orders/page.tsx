'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { CartSidebar } from '@/components/cart/CartSidebar'
import { useAuthStore } from '@/store/authStore'
import api from '@/lib/api'
import { Order, PaginatedResponse } from '@/types'
import { formatCurrency, formatDateShort, getOrderStatusColor, getPaymentStatusColor } from '@/lib/utils'

export default function OrdersPage() {
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()

  useEffect(() => {
    if (!isAuthenticated()) router.push('/login')
  }, [isAuthenticated, router])

  const ordersQuery = useQuery({
    queryKey: ['orders'],
    queryFn: () => api.get<PaginatedResponse<Order>>('/orders/').then(r => r.data),
    enabled: isAuthenticated(),
  })

  const orders = ordersQuery.data?.results || []

  return (
    <>
      <Header />
      <CartSidebar />
      <main className="min-h-screen bg-primary-50">
        <div className="bg-white border-b border-primary-200">
          <div className="container-xl py-8">
            <h1 className="font-display text-2xl font-semibold text-primary-900">My Orders</h1>
            <p className="text-sm text-primary-500 mt-1">{ordersQuery.data?.count ?? 0} total orders</p>
          </div>
        </div>

        <div className="container-xl py-8">
          {ordersQuery.isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-white border border-primary-200 p-6 animate-pulse">
                  <div className="flex justify-between">
                    <div className="h-5 bg-primary-200 w-32" />
                    <div className="h-5 bg-primary-200 w-20" />
                  </div>
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white border border-primary-200 text-center py-20">
              <svg className="w-16 h-16 text-primary-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p className="text-primary-500 mb-4">No orders yet</p>
              <Link href="/products" className="btn-primary inline-block">
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <Link
                  key={order.id}
                  href={`/orders/${order.id}`}
                  className="block bg-white border border-primary-200 p-5 hover:border-primary-400 transition-colors group"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <p className="text-sm font-semibold text-primary-900">{order.order_number}</p>
                        <span className={`badge ${getOrderStatusColor(order.status)} capitalize`}>
                          {order.status}
                        </span>
                        <span className={`badge ${getPaymentStatusColor(order.payment_status)} capitalize`}>
                          {order.payment_status}
                        </span>
                      </div>
                      <p className="text-xs text-primary-400 mt-1">{formatDateShort(order.created_at)}</p>
                      {order.tracking_number && (
                        <p className="text-xs text-primary-500 mt-0.5">Tracking: {order.tracking_number}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-xs text-primary-400">Total</p>
                        <p className="text-base font-semibold text-primary-900">{formatCurrency(order.total)}</p>
                      </div>
                      <svg className="w-4 h-4 text-primary-300 group-hover:text-primary-900 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}

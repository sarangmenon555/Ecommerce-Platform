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
import { formatCurrency, formatDateShort, getOrderStatusColor } from '@/lib/utils'

export default function DashboardPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuthStore()

  useEffect(() => {
    if (!isAuthenticated()) router.push('/login')
  }, [isAuthenticated, router])

  const ordersQuery = useQuery({
    queryKey: ['orders', 'recent'],
    queryFn: () => api.get<PaginatedResponse<Order>>('/orders/', { params: { page_size: 5 } }).then(r => r.data),
    enabled: isAuthenticated(),
  })

  if (!user) return null

  const recentOrders = ordersQuery.data?.results || []

  return (
    <>
      <Header />
      <CartSidebar />
      <main className="min-h-screen bg-primary-50">
        <div className="bg-white border-b border-primary-200">
          <div className="container-xl py-8">
            <h1 className="font-display text-2xl font-semibold text-primary-900">
              Welcome back, {user.first_name}
            </h1>
            <p className="text-sm text-primary-500 mt-1">{user.email}</p>
          </div>
        </div>

        <div className="container-xl py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {[
              { label: 'Total Orders', value: ordersQuery.data?.count ?? 0, href: '/orders' },
              { label: 'Account Status', value: user.is_email_verified ? 'Verified' : 'Unverified', href: '#' },
              { label: 'Role', value: user.role.charAt(0).toUpperCase() + user.role.slice(1), href: '#' },
            ].map((stat) => (
              <div key={stat.label} className="card">
                <p className="text-xs uppercase tracking-wider text-primary-400 font-medium">{stat.label}</p>
                <p className="text-2xl font-display font-semibold text-primary-900 mt-2">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="bg-white border border-primary-200">
                <div className="flex items-center justify-between p-6 border-b border-primary-100">
                  <h2 className="font-display text-base font-semibold text-primary-900">Recent Orders</h2>
                  <Link href="/orders" className="text-xs text-primary-500 hover:text-primary-900 transition-colors uppercase tracking-wide">
                    View All
                  </Link>
                </div>
                {ordersQuery.isLoading ? (
                  <div className="p-6 space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="animate-pulse flex justify-between">
                        <div className="h-4 bg-primary-200 w-1/3" />
                        <div className="h-4 bg-primary-200 w-1/4" />
                      </div>
                    ))}
                  </div>
                ) : recentOrders.length === 0 ? (
                  <div className="p-12 text-center">
                    <p className="text-sm text-primary-400">No orders yet</p>
                    <Link href="/products" className="btn-primary mt-4 inline-block text-sm">
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-primary-100">
                    {recentOrders.map((order) => (
                      <Link
                        key={order.id}
                        href={`/orders/${order.id}`}
                        className="flex items-center justify-between p-5 hover:bg-primary-50 transition-colors"
                      >
                        <div>
                          <p className="text-sm font-medium text-primary-900">{order.order_number}</p>
                          <p className="text-xs text-primary-400 mt-0.5">{formatDateShort(order.created_at)}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className={`badge ${getOrderStatusColor(order.status)}`}>
                            {order.status}
                          </span>
                          <span className="text-sm font-semibold text-primary-900">{formatCurrency(order.total)}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-white border border-primary-200 p-6">
                <h2 className="font-display text-base font-semibold text-primary-900 mb-4">Quick Links</h2>
                <ul className="space-y-2">
                  {[
                    { href: '/products', label: 'Browse Products' },
                    { href: '/orders', label: 'My Orders' },
                    { href: '/cart', label: 'View Cart' },
                    ...(user.role === 'admin' || user.role === 'vendor'
                      ? [{ href: '/admin/products', label: 'Manage Products' }]
                      : []),
                    ...(user.role === 'admin'
                      ? [{ href: '/admin/orders', label: 'Manage Orders' }]
                      : []),
                  ].map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="flex items-center justify-between text-sm text-primary-700 hover:text-primary-900 py-1.5 transition-colors group"
                      >
                        {link.label}
                        <svg className="w-3.5 h-3.5 text-primary-300 group-hover:text-primary-900 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white border border-primary-200 p-6">
                <h2 className="font-display text-base font-semibold text-primary-900 mb-3">Account Info</h2>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-primary-500">Name</dt>
                    <dd className="text-primary-900 font-medium">{user.first_name} {user.last_name}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-primary-500">Email</dt>
                    <dd className="text-primary-900 font-medium truncate max-w-32">{user.email}</dd>
                  </div>
                  {user.phone && (
                    <div className="flex justify-between">
                      <dt className="text-primary-500">Phone</dt>
                      <dd className="text-primary-900 font-medium">{user.phone}</dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

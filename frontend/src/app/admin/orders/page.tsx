'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Header } from '@/components/layout/Header'
import { CartSidebar } from '@/components/cart/CartSidebar'
import { useAuthStore } from '@/store/authStore'
import api from '@/lib/api'
import { Order, PaginatedResponse } from '@/types'
import { formatCurrency, formatDateShort, getOrderStatusColor, getPaymentStatusColor } from '@/lib/utils'
import toast from 'react-hot-toast'

const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded']

export default function AdminOrdersPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuthStore()
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [newStatus, setNewStatus] = useState('')
  const [statusNote, setStatusNote] = useState('')
  const [trackingNumber, setTrackingNumber] = useState('')

  useEffect(() => {
    if (!isAuthenticated()) router.push('/login')
    else if (user && user.role !== 'admin') router.push('/dashboard')
  }, [isAuthenticated, user, router])

  const ordersQuery = useQuery({
    queryKey: ['admin-orders', page, statusFilter],
    queryFn: () => api.get<PaginatedResponse<Order>>('/orders/admin/all/', {
      params: { page, status: statusFilter || undefined, page_size: 15 }
    }).then(r => r.data),
    enabled: isAuthenticated() && user?.role === 'admin',
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status, note, tracking }: { id: string; status: string; note: string; tracking: string }) =>
      api.patch(`/orders/admin/${id}/status/`, { status, note, tracking_number: tracking }).then(r => r.data),
    onSuccess: () => {
      toast.success('Order status updated')
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
      setSelectedOrder(null)
    },
    onError: () => toast.error('Failed to update status'),
  })

  const handleUpdateStatus = () => {
    if (!selectedOrder || !newStatus) return
    updateStatusMutation.mutate({
      id: selectedOrder.id,
      status: newStatus,
      note: statusNote,
      tracking: trackingNumber,
    })
  }

  const orders = ordersQuery.data?.results || []

  return (
    <>
      <Header />
      <CartSidebar />
      <main className="min-h-screen bg-primary-50">
        <div className="bg-white border-b border-primary-200">
          <div className="container-xl py-6">
            <h1 className="font-display text-2xl font-semibold text-primary-900">Order Management</h1>
            <p className="text-sm text-primary-500 mt-0.5">{ordersQuery.data?.count ?? 0} total orders</p>
          </div>
        </div>

        <div className="container-xl py-8 space-y-6">
          {selectedOrder && (
            <div className="bg-white border border-primary-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-base font-semibold text-primary-900">
                  Update Order: {selectedOrder.order_number}
                </h2>
                <button onClick={() => setSelectedOrder(null)} className="text-primary-400 hover:text-primary-900 transition-colors">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="label">New Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="input-field"
                  >
                    <option value="">Select status</option>
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s} className="capitalize">{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Tracking Number (Optional)</label>
                  <input
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    className="input-field"
                    placeholder="e.g. 1Z999AA1..."
                  />
                </div>
                <div>
                  <label className="label">Note (Optional)</label>
                  <input
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    className="input-field"
                    placeholder="Status update note"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <button
                  onClick={handleUpdateStatus}
                  disabled={!newStatus || updateStatusMutation.isPending}
                  className="btn-primary text-sm"
                >
                  {updateStatusMutation.isPending ? 'Updating...' : 'Update Status'}
                </button>
                <button onClick={() => setSelectedOrder(null)} className="btn-secondary text-sm">
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="bg-white border border-primary-200">
            <div className="p-5 border-b border-primary-100 flex items-center gap-4">
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
                className="input-field max-w-xs text-sm"
              >
                <option value="">All Statuses</option>
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s} className="capitalize">{s}</option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-primary-50 text-xs uppercase tracking-wider text-primary-500">
                  <tr>
                    <th className="px-5 py-3 text-left font-medium">Order</th>
                    <th className="px-5 py-3 text-left font-medium">Customer</th>
                    <th className="px-5 py-3 text-left font-medium">Date</th>
                    <th className="px-5 py-3 text-left font-medium">Status</th>
                    <th className="px-5 py-3 text-left font-medium">Payment</th>
                    <th className="px-5 py-3 text-left font-medium">Total</th>
                    <th className="px-5 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary-100">
                  {ordersQuery.isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        <td colSpan={7} className="px-5 py-4">
                          <div className="h-4 bg-primary-100 animate-pulse rounded" />
                        </td>
                      </tr>
                    ))
                  ) : orders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-10 text-center text-sm text-primary-400">
                        No orders found
                      </td>
                    </tr>
                  ) : orders.map((order) => (
                    <tr key={order.id} className="hover:bg-primary-50 transition-colors">
                      <td className="px-5 py-4 font-medium text-primary-900 font-mono text-xs">{order.order_number}</td>
                      <td className="px-5 py-4">
                        <p className="text-primary-900">{order.user_name}</p>
                        <p className="text-xs text-primary-400">{order.user_email}</p>
                      </td>
                      <td className="px-5 py-4 text-primary-500 text-xs">{formatDateShort(order.created_at)}</td>
                      <td className="px-5 py-4">
                        <span className={`badge capitalize ${getOrderStatusColor(order.status)}`}>{order.status}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`badge capitalize ${getPaymentStatusColor(order.payment_status)}`}>{order.payment_status}</span>
                      </td>
                      <td className="px-5 py-4 font-semibold text-primary-900">{formatCurrency(order.total)}</td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => {
                            setSelectedOrder(order)
                            setNewStatus(order.status)
                            setTrackingNumber(order.tracking_number || '')
                            setStatusNote('')
                            window.scrollTo({ top: 0, behavior: 'smooth' })
                          }}
                          className="text-xs text-primary-600 hover:text-primary-900 font-medium transition-colors"
                        >
                          Update
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {ordersQuery.data && ordersQuery.data.total_pages > 1 && (
              <div className="flex justify-center gap-2 p-5 border-t border-primary-100">
                {Array.from({ length: ordersQuery.data.total_pages }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={`w-8 h-8 text-xs font-medium transition-colors ${page === i + 1 ? 'bg-primary-900 text-white' : 'border border-primary-300 text-primary-700 hover:border-primary-900'}`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  )
}

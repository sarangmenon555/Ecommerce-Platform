'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Header } from '@/components/layout/Header'
import { CartSidebar } from '@/components/cart/CartSidebar'
import { useAuthStore } from '@/store/authStore'
import api from '@/lib/api'
import { Product, PaginatedResponse, Category } from '@/types'
import { formatCurrency, formatDateShort } from '@/lib/utils'
import toast from 'react-hot-toast'

interface ProductFormData {
  name: string
  category: string
  description: string
  short_description: string
  sku: string
  price: number
  compare_at_price?: number
  stock_quantity: number
  status: string
  is_featured: boolean
}

export default function AdminProductsPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuthStore()
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    if (!isAuthenticated()) router.push('/login')
    else if (user && user.role === 'customer') router.push('/dashboard')
  }, [isAuthenticated, user, router])

  const productsQuery = useQuery({
    queryKey: ['admin-products', page, searchTerm],
    queryFn: () => api.get<PaginatedResponse<Product>>('/products/admin/all/', {
      params: { page, search: searchTerm, page_size: 15 }
    }).then(r => r.data),
    enabled: isAuthenticated(),
  })

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get<Category[]>('/products/categories/').then(r => r.data),
    enabled: isAuthenticated(),
  })

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<ProductFormData>()

  const createMutation = useMutation({
    mutationFn: (data: ProductFormData) => api.post('/products/create/', data).then(r => r.data),
    onSuccess: () => {
      toast.success('Product created')
      queryClient.invalidateQueries({ queryKey: ['admin-products'] })
      setShowForm(false)
      reset()
    },
    onError: () => toast.error('Failed to create product'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: ProductFormData }) =>
      api.patch(`/products/${id}/edit/`, data).then(r => r.data),
    onSuccess: () => {
      toast.success('Product updated')
      queryClient.invalidateQueries({ queryKey: ['admin-products'] })
      setShowForm(false)
      setEditingProduct(null)
      reset()
    },
    onError: () => toast.error('Failed to update product'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/products/${id}/edit/`),
    onSuccess: () => {
      toast.success('Product deleted')
      queryClient.invalidateQueries({ queryKey: ['admin-products'] })
    },
    onError: () => toast.error('Failed to delete product'),
  })

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setValue('name', product.name)
    setValue('description', product.description || '')
    setValue('short_description', product.short_description || '')
    setValue('sku', product.sku || '')
    setValue('price', product.price)
    setValue('compare_at_price', product.compare_at_price)
    setValue('stock_quantity', product.stock_quantity ?? 0)
    setValue('status', product.status || 'draft')
    setValue('is_featured', product.is_featured ?? false)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleFormSubmit = (data: ProductFormData) => {
    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.id, data })
    } else {
      createMutation.mutate(data)
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingProduct(null)
    reset()
  }

  const products = productsQuery.data?.results || []
  const categories = categoriesQuery.data || []

  return (
    <>
      <Header />
      <CartSidebar />
      <main className="min-h-screen bg-primary-50">
        <div className="bg-white border-b border-primary-200">
          <div className="container-xl py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="font-display text-2xl font-semibold text-primary-900">Product Management</h1>
                <p className="text-sm text-primary-500 mt-0.5">{productsQuery.data?.count ?? 0} total products</p>
              </div>
              <button
                onClick={() => { setShowForm(!showForm); setEditingProduct(null); reset() }}
                className="btn-primary text-sm"
              >
                {showForm && !editingProduct ? 'Cancel' : 'Add Product'}
              </button>
            </div>
          </div>
        </div>

        <div className="container-xl py-8 space-y-6">
          {showForm && (
            <div className="bg-white border border-primary-200 p-6">
              <h2 className="font-display text-base font-semibold text-primary-900 mb-6">
                {editingProduct ? 'Edit Product' : 'New Product'}
              </h2>
              <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="label">Product Name</label>
                    <input {...register('name', { required: 'Required' })} className="input-field" />
                    {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
                  </div>
                  <div>
                    <label className="label">SKU</label>
                    <input {...register('sku', { required: 'Required' })} className="input-field" />
                    {errors.sku && <p className="text-xs text-red-500 mt-1">{errors.sku.message}</p>}
                  </div>
                  <div>
                    <label className="label">Category</label>
                    <select {...register('category')} className="input-field">
                      <option value="">Select category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">Price</label>
                    <input {...register('price', { required: 'Required', valueAsNumber: true })} type="number" step="0.01" className="input-field" />
                    {errors.price && <p className="text-xs text-red-500 mt-1">{errors.price.message}</p>}
                  </div>
                  <div>
                    <label className="label">Compare At Price</label>
                    <input {...register('compare_at_price', { valueAsNumber: true })} type="number" step="0.01" className="input-field" />
                  </div>
                  <div>
                    <label className="label">Stock Quantity</label>
                    <input {...register('stock_quantity', { required: 'Required', valueAsNumber: true })} type="number" className="input-field" />
                    {errors.stock_quantity && <p className="text-xs text-red-500 mt-1">{errors.stock_quantity.message}</p>}
                  </div>
                  <div>
                    <label className="label">Status</label>
                    <select {...register('status')} className="input-field">
                      <option value="draft">Draft</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="label">Short Description</label>
                    <input {...register('short_description')} className="input-field" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="label">Description</label>
                    <textarea {...register('description', { required: 'Required' })} rows={4} className="input-field resize-none" />
                    {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" {...register('is_featured')} id="is_featured" className="w-4 h-4" />
                    <label htmlFor="is_featured" className="text-sm text-primary-700">Featured Product</label>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={createMutation.isPending || updateMutation.isPending}
                    className="btn-primary text-sm"
                  >
                    {(createMutation.isPending || updateMutation.isPending) ? 'Saving...' : editingProduct ? 'Update Product' : 'Create Product'}
                  </button>
                  <button type="button" onClick={handleCancel} className="btn-secondary text-sm">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="bg-white border border-primary-200">
            <div className="p-5 border-b border-primary-100">
              <input
                type="text"
                placeholder="Search products by name or SKU..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setPage(1) }}
                className="input-field max-w-sm text-sm"
              />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-primary-50 text-xs uppercase tracking-wider text-primary-500">
                  <tr>
                    <th className="px-5 py-3 text-left font-medium">Product</th>
                    <th className="px-5 py-3 text-left font-medium">SKU</th>
                    <th className="px-5 py-3 text-left font-medium">Price</th>
                    <th className="px-5 py-3 text-left font-medium">Stock</th>
                    <th className="px-5 py-3 text-left font-medium">Status</th>
                    <th className="px-5 py-3 text-left font-medium">Created</th>
                    <th className="px-5 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary-100">
                  {productsQuery.isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        <td colSpan={7} className="px-5 py-4">
                          <div className="h-4 bg-primary-100 animate-pulse rounded" />
                        </td>
                      </tr>
                    ))
                  ) : products.map((product) => (
                    <tr key={product.id} className="hover:bg-primary-50 transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-medium text-primary-900 max-w-xs truncate">{product.name}</p>
                        {product.category_name && (
                          <p className="text-xs text-primary-400 mt-0.5">{product.category_name}</p>
                        )}
                      </td>
                      <td className="px-5 py-4 text-primary-500 font-mono text-xs">{product.sku}</td>
                      <td className="px-5 py-4 font-medium text-primary-900">{formatCurrency(product.price)}</td>
                      <td className="px-5 py-4">
                        <span className={`font-medium ${(product.stock_quantity ?? 0) === 0 ? 'text-red-600' : (product.stock_quantity ?? 0) <= 10 ? 'text-amber-600' : 'text-green-600'}`}>
                          {product.stock_quantity ?? 0}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`badge capitalize ${
                          product.status === 'active' ? 'bg-green-100 text-green-800' :
                          product.status === 'draft' ? 'bg-gray-100 text-gray-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {product.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-primary-400 text-xs">{formatDateShort(product.created_at || '')}</td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => handleEdit(product)} className="text-xs text-primary-600 hover:text-primary-900 font-medium transition-colors">
                            Edit
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('Delete this product?')) deleteMutation.mutate(product.id)
                            }}
                            className="text-xs text-red-500 hover:text-red-700 font-medium transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {productsQuery.data && productsQuery.data.total_pages > 1 && (
              <div className="flex justify-center gap-2 p-5 border-t border-primary-100">
                {Array.from({ length: productsQuery.data.total_pages }).map((_, i) => (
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

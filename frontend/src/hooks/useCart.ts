import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { Cart } from '@/types'

interface AddToCartData {
  product_id: string
  variant_id?: string
  quantity?: number
}

interface UpdateItemData {
  item_id: string
  quantity: number
}

export function useCart() {
  const queryClient = useQueryClient()
  const { isAuthenticated } = useAuthStore()
  const { setCart, openCart } = useCartStore()

  const cartQuery = useQuery({
    queryKey: ['cart'],
    queryFn: () => api.get<Cart>('/cart/').then(r => r.data),
    enabled: isAuthenticated(),
    onSuccess: (data: Cart) => setCart(data),
  })

  const addToCartMutation = useMutation({
    mutationFn: (data: AddToCartData) => api.post<Cart>('/cart/', data).then(r => r.data),
    onSuccess: (data) => {
      setCart(data)
      queryClient.setQueryData(['cart'], data)
      toast.success('Added to cart')
      openCart()
    },
    onError: (error: { response?: { data?: { detail?: string } } }) => {
      toast.error(error.response?.data?.detail || 'Failed to add to cart')
    },
  })

  const updateItemMutation = useMutation({
    mutationFn: ({ item_id, quantity }: UpdateItemData) =>
      api.patch<Cart>(`/cart/items/${item_id}/`, { quantity }).then(r => r.data),
    onSuccess: (data) => {
      setCart(data)
      queryClient.setQueryData(['cart'], data)
    },
    onError: () => {
      toast.error('Failed to update cart')
    },
  })

  const removeItemMutation = useMutation({
    mutationFn: (item_id: string) => api.delete<Cart>(`/cart/items/${item_id}/`).then(r => r.data),
    onSuccess: (data) => {
      setCart(data)
      queryClient.setQueryData(['cart'], data)
      toast.success('Item removed')
    },
    onError: () => {
      toast.error('Failed to remove item')
    },
  })

  const clearCartMutation = useMutation({
    mutationFn: () => api.delete<Cart>('/cart/').then(r => r.data),
    onSuccess: (data) => {
      setCart(data)
      queryClient.setQueryData(['cart'], data)
    },
    onError: () => {
      toast.error('Failed to clear cart')
    },
  })

  return {
    cartQuery,
    addToCartMutation,
    updateItemMutation,
    removeItemMutation,
    clearCartMutation,
  }
}

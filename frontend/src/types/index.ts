export interface User {
  id: string
  email: string
  first_name: string
  last_name: string
  full_name: string
  role: 'customer' | 'vendor' | 'admin'
  phone?: string
  avatar?: string
  is_email_verified: boolean
  date_joined: string
}

export interface Address {
  id: string
  type: 'shipping' | 'billing'
  full_name: string
  address_line1: string
  address_line2?: string
  city: string
  state: string
  postal_code: string
  country: string
  phone: string
  is_default: boolean
  created_at: string
}

export interface AuthTokens {
  access: string
  refresh: string
}

export interface AuthState {
  user: User | null
  tokens: AuthTokens | null
  isLoading: boolean
}

export interface Category {
  id: string
  name: string
  slug: string
  description?: string
  image?: string
  parent?: string | null
  children?: Category[]
  product_count?: number
  is_active: boolean
}

export interface Tag {
  id: string
  name: string
  slug: string
}

export interface ProductImage {
  id: string
  url: string
  alt_text?: string
  is_primary: boolean
  sort_order: number
}

export interface ProductVariant {
  id: string
  name: string
  sku: string
  price: number
  stock_quantity: number
  attributes: Record<string, string>
}

export interface Review {
  id: string
  user_name: string
  user_avatar?: string
  rating: number
  title: string
  body: string
  is_approved: boolean
  created_at: string
}

export interface Product {
  id: string
  name: string
  slug: string
  description?: string
  short_description?: string
  sku?: string
  price: number
  compare_at_price?: number
  discount_percentage?: number
  stock_quantity?: number
  is_in_stock: boolean
  primary_image?: ProductImage
  images?: ProductImage[]
  variants?: ProductVariant[]
  tags?: Tag[]
  category?: Category
  category_name?: string
  average_rating?: number
  review_count?: number
  is_featured?: boolean
  status?: string
  vendor_name?: string
  reviews?: Review[]
  created_at?: string
  updated_at?: string
}

export interface CartItem {
  id: string
  product: string
  variant?: string
  product_detail: Product
  variant_detail?: ProductVariant
  quantity: number
  unit_price: number
  total_price: number
  added_at: string
}

export interface Cart {
  id: string
  items: CartItem[]
  total_items: number
  subtotal: number
  total: number
  updated_at: string
}

export interface OrderItem {
  id: string
  product: string
  variant?: string
  product_name: string
  product_sku: string
  variant_name?: string
  quantity: number
  unit_price: number
  total_price: number
}

export interface OrderStatusHistory {
  id: string
  status: string
  note?: string
  created_by_name?: string
  created_at: string
}

export interface Order {
  id: string
  order_number: string
  user_email?: string
  user_name?: string
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded'
  payment_method: 'stripe' | 'cod'
  shipping_full_name: string
  shipping_address_line1: string
  shipping_address_line2?: string
  shipping_city: string
  shipping_state: string
  shipping_postal_code: string
  shipping_country: string
  shipping_phone: string
  subtotal: number
  shipping_cost: number
  tax: number
  discount: number
  total: number
  notes?: string
  tracking_number?: string
  estimated_delivery?: string
  items: OrderItem[]
  status_history?: OrderStatusHistory[]
  client_secret?: string
  created_at: string
  updated_at: string
}

export interface PaginatedResponse<T> {
  count: number
  total_pages: number
  current_page: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface ApiError {
  detail?: string
  [key: string]: string | string[] | undefined
}

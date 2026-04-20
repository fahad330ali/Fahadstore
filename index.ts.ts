export interface Product {
  id: string
  name: string
  slug: string
  description: string
  html_description: string
  price: number
  discount_price: number | null
  category_id: string
  product_type: 'shoes' | 'watches' | 'clothes'
  sizes: string[]
  colors: string[]
  images: string[]
  stock: number
  sku: string
  rating: number
  review_count: number
  is_featured: boolean
  is_active: boolean
  created_at: string
  updated_at: string
  category?: Category
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
  parent_id: string | null
  sort_order: number
  is_active: boolean
  created_at: string
}

export interface CartItem {
  id: string
  user_id: string
  product_id: string
  quantity: number
  size: string | null
  color: string | null
  product?: Product
}

export interface Order {
  id: string
  order_number: string
  user_id: string
  customer_name: string
  customer_email: string
  customer_phone: string
  shipping_address: string
  shipping_city: string
  shipping_cost: number
  subtotal: number
  discount_amount: number
  total_amount: number
  payment_method: string | null
  payment_status: 'pending' | 'approved' | 'rejected'
  payment_proof_url: string | null
  transaction_id: string | null
  order_status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  notes: string | null
  created_at: string
  updated_at: string
  items?: OrderItem[]
}

export interface UserProfile {
  id: string
  email: string
  full_name: string | null
  phone: string | null
  address: string | null
  city: string | null
  role: 'user' | 'admin'
  created_at: string
  updated_at: string
}
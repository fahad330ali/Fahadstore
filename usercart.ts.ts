import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { CartItem } from '@/types'
import toast from 'react-hot-toast'

export function useCart() {
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCart()
    const { data: { subscription } } = supabase.channel('cart_changes').on('postgres_changes', { event: '*', schema: 'public', table: 'cart' }, () => fetchCart()).subscribe()
    return () => subscription.unsubscribe()
  }, [])

  const fetchCart = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { const localCart = localStorage.getItem('cart'); if (localCart) setCartItems(JSON.parse(localCart)); setLoading(false); return }
    const { data, error } = await supabase.from('cart').select('*, product:products(*)').eq('user_id', user.id)
    if (!error && data) setCartItems(data)
    setLoading(false)
  }

  const addToCart = async (productId: string, size?: string, color?: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      const product = await getProduct(productId)
      if (!product) return
      const newItem = { id: `local-${Date.now()}`, product_id: productId, product, quantity: 1, size: size || null, color: color || null }
      const updatedCart = [...cartItems, newItem]
      setCartItems(updatedCart)
      localStorage.setItem('cart', JSON.stringify(updatedCart))
      toast.success('Added to cart!')
      return
    }
    const { error } = await supabase.from('cart').upsert({ user_id: user.id, product_id: productId, size: size || null, color: color || null, quantity: 1 }, { onConflict: 'user_id,product_id,size,color', ignoreDuplicates: false })
    if (error) toast.error('Failed to add to cart')
    else toast.success('Added to cart!')
  }

  const updateQuantity = async (itemId: string, quantity: number) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      const updatedCart = cartItems.map(item => item.id === itemId ? { ...item, quantity } : item).filter(item => item.quantity > 0)
      setCartItems(updatedCart)
      localStorage.setItem('cart', JSON.stringify(updatedCart))
      return
    }
    if (quantity < 1) { await removeFromCart(itemId); return }
    await supabase.from('cart').update({ quantity }).eq('id', itemId)
  }

  const removeFromCart = async (itemId: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      const updatedCart = cartItems.filter(item => item.id !== itemId)
      setCartItems(updatedCart)
      localStorage.setItem('cart', JSON.stringify(updatedCart))
      return
    }
    await supabase.from('cart').delete().eq('id', itemId)
  }

  const clearCart = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setCartItems([]); localStorage.removeItem('cart'); return }
    await supabase.from('cart').delete().eq('user_id', user.id)
  }

  const getProduct = async (productId: string) => { const { data } = await supabase.from('products').select('*').eq('id', productId).single(); return data }
  const getTotal = () => cartItems.reduce((total, item) => { const price = item.product?.discount_price || item.product?.price || 0; return total + (price * item.quantity) }, 0)

  return { cartItems, loading, addToCart, updateQuantity, removeFromCart, clearCart, getTotal }
}
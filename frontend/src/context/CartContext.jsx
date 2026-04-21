import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import API from '../utils/api'
import { useAuth } from './AuthContext'
import toast from 'react-hot-toast'

const CartContext = createContext(null)

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([])
  const [cartLoading, setCartLoading] = useState(false)
  const { isAuthenticated } = useAuth()

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) { setCart([]); return }
    try {
      setCartLoading(true)
      const { data } = await API.get('/cart')
      setCart(data.cart || [])
    } catch {
      setCart([])
    } finally {
      setCartLoading(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    fetchCart()
  }, [fetchCart])

  const addToCart = async (productId, quantity = 1, size) => {
    try {
      const { data } = await API.post('/cart', { productId, quantity, size })
      setCart(data.cart)
      toast.success('Added to cart!')
      return true
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart')
      return false
    }
  }

  const updateCartItem = async (itemId, quantity) => {
    try {
      const { data } = await API.put(`/cart/${itemId}`, { quantity })
      setCart(data.cart)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update cart')
    }
  }

  const removeFromCart = async (itemId) => {
    try {
      const { data } = await API.delete(`/cart/${itemId}`)
      setCart(data.cart)
      toast.success('Item removed')
    } catch {
      toast.error('Failed to remove item')
    }
  }

  const clearCart = async () => {
    try {
      await API.delete('/cart')
      setCart([])
    } catch {}
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const cartTotal = cart.reduce((sum, item) => {
    const price = item.product?.price || 0
    return sum + price * item.quantity
  }, 0)

  return (
    <CartContext.Provider value={{ cart, cartLoading, cartCount, cartTotal, addToCart, updateCartItem, removeFromCart, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}

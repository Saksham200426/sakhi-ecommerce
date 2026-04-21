import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag } from 'lucide-react'
import { useCart } from '../context/CartContext'

const PLACEHOLDER = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=200&q=80'
const SHIPPING_THRESHOLD = 999
const SHIPPING_CHARGE = 79

export default function Cart() {
  const { cart, cartLoading, cartTotal, updateCartItem, removeFromCart } = useCart()
  const navigate = useNavigate()

  const shipping = cartTotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_CHARGE
  const finalTotal = cartTotal + shipping
  const savingsToFreeShipping = SHIPPING_THRESHOLD - cartTotal

  if (cartLoading) return (
    <div className="max-w-7xl mx-auto px-4 py-16 flex justify-center">
      <div className="w-8 h-8 border-4 border-brand-red border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (cart.length === 0) return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center animate-fade-in">
      <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
        <ShoppingBag size={36} className="text-gray-300" />
      </div>
      <h2 className="font-serif text-2xl font-semibold text-gray-900 mb-3">Your cart is empty</h2>
      <p className="text-gray-500 mb-8">Looks like you haven't added anything to your cart yet. Explore our collection!</p>
      <Link to="/products" className="btn-primary inline-flex items-center gap-2">
        Start Shopping <ArrowRight size={16} />
      </Link>
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 animate-fade-in">
      <h1 className="font-serif text-3xl font-semibold text-gray-900 mb-8">
        Shopping Cart <span className="text-gray-400 text-lg font-sans font-normal ml-2">({cart.length} {cart.length === 1 ? 'item' : 'items'})</span>
      </h1>

      {/* Free shipping bar */}
      {cartTotal < SHIPPING_THRESHOLD && (
        <div className="mb-6 bg-amber-50 border border-amber-100 px-4 py-3 flex items-center gap-2">
          <Tag size={14} className="text-amber-600 flex-shrink-0" />
          <p className="text-sm text-amber-700">
            Add <strong>₹{savingsToFreeShipping.toLocaleString('en-IN')}</strong> more for <strong>FREE shipping!</strong>
          </p>
        </div>
      )}
      {cartTotal >= SHIPPING_THRESHOLD && (
        <div className="mb-6 bg-green-50 border border-green-100 px-4 py-3 text-sm text-green-700 font-medium">
          🎉 You've unlocked Free Shipping!
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-0 divide-y divide-gray-100 border border-gray-100">
          {cart.map((item) => {
            const product = item.product
            if (!product) return null
            const imgUrl = product.images?.[0]?.url
              ? product.images[0].url.startsWith('http') ? product.images[0].url : `http://localhost:5000${product.images[0].url}`
              : PLACEHOLDER

            return (
              <div key={item._id} className="flex gap-4 p-4 bg-white hover:bg-gray-50/50 transition-colors">
                {/* Image */}
                <Link to={`/products/${product._id}`} className="flex-shrink-0">
                  <img src={imgUrl} alt={product.name} className="w-24 h-28 sm:w-28 sm:h-36 object-cover bg-gray-100"
                    onError={e => { e.target.src = PLACEHOLDER }} />
                </Link>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-2">
                    <div>
                      <p className="text-[10px] text-brand-red font-medium tracking-widest uppercase mb-1">{product.category}</p>
                      <Link to={`/products/${product._id}`} className="font-medium text-gray-900 text-sm leading-tight hover:text-brand-red line-clamp-2 block">
                        {product.name}
                      </Link>
                      {item.size && <p className="text-xs text-gray-500 mt-1">Size: {item.size}</p>}
                    </div>
                    <button onClick={() => removeFromCart(item._id)} className="flex-shrink-0 p-1 text-gray-400 hover:text-brand-red transition-colors">
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <div className="flex items-end justify-between mt-4">
                    {/* Quantity */}
                    <div className="flex items-center border border-gray-200">
                      <button onClick={() => item.quantity > 1 ? updateCartItem(item._id, item.quantity - 1) : removeFromCart(item._id)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 transition-colors">
                        <Minus size={12} />
                      </button>
                      <span className="w-9 h-8 flex items-center justify-center text-sm font-semibold border-x border-gray-200">
                        {item.quantity}
                      </span>
                      <button onClick={() => updateCartItem(item._id, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 transition-colors">
                        <Plus size={12} />
                      </button>
                    </div>

                    {/* Price */}
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">₹{(product.price * item.quantity).toLocaleString('en-IN')}</p>
                      {item.quantity > 1 && (
                        <p className="text-xs text-gray-400">₹{product.price.toLocaleString('en-IN')} each</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="border border-gray-100 bg-white p-6 sticky top-24">
            <h3 className="font-serif text-lg font-semibold text-gray-900 mb-5">Order Summary</h3>
            <div className="space-y-3 text-sm border-b border-gray-100 pb-4 mb-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({cart.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span>₹{cartTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                {shipping === 0
                  ? <span className="text-green-600 font-medium">FREE</span>
                  : <span>₹{shipping}</span>}
              </div>
            </div>
            <div className="flex justify-between font-semibold text-gray-900 mb-6">
              <span>Total</span>
              <span className="text-lg">₹{finalTotal.toLocaleString('en-IN')}</span>
            </div>
            <button onClick={() => navigate('/checkout')} className="w-full btn-primary flex items-center justify-center gap-2">
              Proceed to Checkout <ArrowRight size={16} />
            </button>
            <Link to="/products" className="block text-center text-sm text-gray-500 hover:text-brand-red mt-3 transition-colors">
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

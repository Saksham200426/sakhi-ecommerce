import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ShoppingBag, Heart, Share2, ChevronRight, Star, Shield, Truck, RefreshCcw } from 'lucide-react'
import API from '../utils/api'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const PLACEHOLDER = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const { isAuthenticated } = useAuth()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeImg, setActiveImg] = useState(0)
  const [selectedSize, setSelectedSize] = useState('')
  const [qty, setQty] = useState(1)

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await API.get(`/products/${id}`)
        setProduct(data.product)
        if (data.product.sizes?.length) setSelectedSize(data.product.sizes[0])
      } catch {
        navigate('/products')
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [id, navigate])

  const handleAddToCart = async () => {
    if (!isAuthenticated) { navigate('/login'); return }
    if (product.sizes?.length && !selectedSize) { toast.error('Please select a size'); return }
    await addToCart(product._id, qty, selectedSize)
  }

  const handleBuyNow = async () => {
    if (!isAuthenticated) { navigate('/login'); return }
    if (product.sizes?.length && !selectedSize) { toast.error('Please select a size'); return }
    const ok = await addToCart(product._id, qty, selectedSize)
    if (ok) navigate('/cart')
  }

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-12 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="aspect-[3/4] bg-gray-200" />
        <div className="space-y-4"><div className="h-6 bg-gray-200 w-1/3" /><div className="h-8 bg-gray-200" /><div className="h-6 bg-gray-200 w-1/4" /></div>
      </div>
    </div>
  )

  if (!product) return null

  const images = product.images?.length
    ? product.images.map(img => img.url.startsWith('http') ? img.url : `http://localhost:5000${img.url}`)
    : [PLACEHOLDER]

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-8">
        <Link to="/" className="hover:text-brand-red">Home</Link>
        <ChevronRight size={12} />
        <Link to="/products" className="hover:text-brand-red">Products</Link>
        <ChevronRight size={12} />
        <Link to={`/products?category=${product.category}`} className="hover:text-brand-red">{product.category}</Link>
        <ChevronRight size={12} />
        <span className="text-gray-900 truncate max-w-[150px]">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
        {/* Images */}
        <div>
          <div className="aspect-[3/4] bg-gray-50 mb-3 overflow-hidden">
            <img src={images[activeImg]} alt={product.name} className="w-full h-full object-cover"
              onError={(e) => { e.target.src = PLACEHOLDER }} />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto scrollbar-hide">
              {images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)}
                  className={`flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 overflow-hidden border-2 transition-colors ${activeImg === i ? 'border-brand-red' : 'border-transparent'}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <span className="badge bg-brand-red-light text-brand-red text-[10px] px-2 py-0.5 mb-3 inline-block">{product.category}</span>
          <h1 className="font-serif text-3xl font-semibold text-gray-900 mb-3 leading-tight">{product.name}</h1>

          {/* Rating */}
          {product.ratings?.count > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={14} className={i < Math.round(product.ratings.average) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'} />
                ))}
              </div>
              <span className="text-sm text-gray-500">{product.ratings.average.toFixed(1)} ({product.ratings.count} reviews)</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl font-semibold text-gray-900">₹{product.price.toLocaleString('en-IN')}</span>
            {product.originalPrice && (
              <span className="text-lg text-gray-400 line-through">₹{product.originalPrice.toLocaleString('en-IN')}</span>
            )}
            {discount && (
              <span className="bg-green-50 text-green-700 text-sm font-semibold px-2 py-0.5">{discount}% off</span>
            )}
          </div>

          {/* Stock */}
          <div className="mb-5">
            {product.stock > 10 ? (
              <span className="text-green-600 text-sm font-medium">✓ In Stock</span>
            ) : product.stock > 0 ? (
              <span className="text-amber-600 text-sm font-medium">⚠ Only {product.stock} left!</span>
            ) : (
              <span className="text-red-600 text-sm font-medium">✗ Out of Stock</span>
            )}
          </div>

          {/* Sizes */}
          {product.sizes?.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Size</span>
                <button className="text-xs text-brand-red underline">Size Guide</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[44px] px-3 py-2 text-sm border-2 font-medium transition-all ${selectedSize === size ? 'border-brand-red bg-brand-red text-white' : 'border-gray-200 text-gray-700 hover:border-gray-900'}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="flex items-center gap-4 mb-6">
            <span className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Qty</span>
            <div className="flex items-center border border-gray-200">
              <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-9 h-9 flex items-center justify-center hover:bg-gray-50 text-lg font-medium">−</button>
              <span className="w-10 h-9 flex items-center justify-center text-sm font-semibold border-x border-gray-200">{qty}</span>
              <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} className="w-9 h-9 flex items-center justify-center hover:bg-gray-50 text-lg font-medium">+</button>
            </div>
          </div>

          {/* CTAs */}
          <div className="flex gap-3 mb-8">
            <button onClick={handleAddToCart} disabled={product.stock === 0}
              className="flex-1 btn-outline flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">
              <ShoppingBag size={16} /> Add to Cart
            </button>
            <button onClick={handleBuyNow} disabled={product.stock === 0}
              className="flex-1 btn-primary flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed">
              Buy Now
            </button>
            <button className="w-11 h-11 border border-gray-200 flex items-center justify-center hover:border-brand-red hover:text-brand-red transition-colors">
              <Heart size={17} />
            </button>
          </div>

          {/* Trust */}
          <div className="border-t border-gray-100 pt-5 space-y-3">
            {[
              [Truck, 'Free delivery on orders above ₹999'],
              [Shield, '100% authentic & certified handloom'],
              [RefreshCcw, '15-day easy return policy'],
            ].map(([Icon, text]) => (
              <div key={text} className="flex items-center gap-3 text-sm text-gray-600">
                <Icon size={16} className="text-brand-red flex-shrink-0" />
                {text}
              </div>
            ))}
          </div>

          {/* Product details */}
          <div className="mt-6 border-t border-gray-100 pt-5 space-y-2">
            {product.fabric && <div className="flex text-sm"><span className="w-28 text-gray-500 flex-shrink-0">Fabric</span><span className="text-gray-900">{product.fabric}</span></div>}
            {product.origin && <div className="flex text-sm"><span className="w-28 text-gray-500 flex-shrink-0">Origin</span><span className="text-gray-900">{product.origin}</span></div>}
            {product.careInstructions && <div className="flex text-sm"><span className="w-28 text-gray-500 flex-shrink-0">Care</span><span className="text-gray-900">{product.careInstructions}</span></div>}
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="mt-12 border-t border-gray-100 pt-8 max-w-2xl">
        <h3 className="font-serif text-xl font-semibold mb-4">Product Description</h3>
        <p className="text-gray-600 leading-relaxed">{product.description}</p>
      </div>
    </div>
  )
}

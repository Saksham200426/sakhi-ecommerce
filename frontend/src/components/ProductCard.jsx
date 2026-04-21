import { Link } from 'react-router-dom'
import { ShoppingBag, Heart, Star } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

const PLACEHOLDER = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&q=80'

export default function ProductCard({ product }) {
  const { addToCart } = useCart()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null

  const handleAddToCart = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    await addToCart(product._id, 1, product.sizes?.[0])
  }

  const imageUrl = product.images?.[0]?.url
    ? product.images[0].url.startsWith('http') ? product.images[0].url : `http://localhost:5000${product.images[0].url}`
    : PLACEHOLDER

  return (
    <Link to={`/products/${product._id}`} className="product-card block">
      {/* Image */}
      <div className="relative aspect-[3/4] bg-gray-50 overflow-hidden">
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => { e.target.src = PLACEHOLDER }}
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {discount && (
            <span className="badge bg-brand-red text-white text-[10px] px-2 py-0.5">{discount}% OFF</span>
          )}
          {product.isFeatured && (
            <span className="badge bg-gray-900 text-white text-[10px] px-2 py-0.5">FEATURED</span>
          )}
          {product.stock < 5 && product.stock > 0 && (
            <span className="badge bg-amber-500 text-white text-[10px] px-2 py-0.5">ONLY {product.stock} LEFT</span>
          )}
          {product.stock === 0 && (
            <span className="badge bg-gray-400 text-white text-[10px] px-2 py-0.5">SOLD OUT</span>
          )}
        </div>

        {/* Wishlist */}
        <button className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-brand-red hover:text-white">
          <Heart size={14} />
        </button>

        {/* Add to cart overlay */}
        <div className="absolute bottom-0 left-0 right-0 bg-gray-900/90 text-white py-3 text-center text-xs font-medium tracking-wider opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-full group-hover:translate-y-0 uppercase">
          <button className="flex items-center justify-center gap-2 w-full" onClick={handleAddToCart} disabled={product.stock === 0}>
            <ShoppingBag size={13} />
            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-3">
        <p className="text-[10px] text-brand-red font-medium tracking-widest uppercase mb-1">{product.category}</p>
        <h3 className="font-medium text-gray-900 text-sm leading-tight mb-2 line-clamp-2">{product.name}</h3>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-900">₹{product.price.toLocaleString('en-IN')}</span>
            {product.originalPrice && (
              <span className="text-xs text-gray-400 line-through">₹{product.originalPrice.toLocaleString('en-IN')}</span>
            )}
          </div>
          {product.ratings?.count > 0 && (
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Star size={10} className="fill-amber-400 text-amber-400" />
              {product.ratings.average.toFixed(1)}
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}

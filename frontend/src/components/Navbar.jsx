import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ShoppingBag, User, Search, Menu, X, ChevronDown, Package, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth()
  const { cartCount } = useCart()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`)
      setSearchOpen(false)
      setSearchQuery('')
    }
  }

  const handleLogout = () => {
    logout()
    setUserMenuOpen(false)
    navigate('/')
  }

  const categories = [
    { label: 'All', href: '/products' },
    { label: 'Sarees', href: '/products?category=Sarees' },
    { label: 'Kurtas', href: '/products?category=Kurtas' },
    { label: 'Handloom', href: '/products?category=Handloom' },
    { label: 'Fabric', href: '/products?category=Fabric' },
    { label: 'Accessories', href: '/products?category=Accessories' },
  ]

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      {/* Top bar */}
      <div className="bg-brand-red text-white text-center py-1.5 text-xs tracking-widest font-medium">
        FREE SHIPPING ON ORDERS ABOVE ₹999 &nbsp;·&nbsp; AUTHENTIC HANDLOOM GUARANTEED
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Mobile menu button */}
          <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-brand-red flex items-center justify-center">
              <span className="text-white font-serif font-bold text-sm">S</span>
            </div>
            <span className="font-serif text-2xl font-semibold text-gray-900 tracking-tight">Sakhi</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            {categories.map((cat) => (
              <Link
                key={cat.label}
                to={cat.href}
                className={`hover:text-brand-red transition-colors duration-150 ${location.search.includes(cat.label) || (cat.label === 'All' && location.pathname === '/products' && !location.search) ? 'text-brand-red' : ''}`}
              >
                {cat.label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            {/* Search */}
            <button className="p-2 hover:text-brand-red transition-colors" onClick={() => setSearchOpen(!searchOpen)}>
              <Search size={20} />
            </button>

            {/* Cart */}
            <Link to="/cart" className="p-2 relative hover:text-brand-red transition-colors">
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-brand-red text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Link>

            {/* User */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  className="flex items-center gap-1.5 p-2 hover:text-brand-red transition-colors"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                >
                  <div className="w-7 h-7 bg-brand-red-light rounded-full flex items-center justify-center">
                    <span className="text-brand-red font-semibold text-xs">{user?.name?.[0]?.toUpperCase()}</span>
                  </div>
                  <ChevronDown size={14} />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-100 shadow-xl py-2 animate-slide-up">
                    <div className="px-4 py-2 border-b border-gray-50">
                      <p className="font-medium text-sm text-gray-900">{user?.name}</p>
                      <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                    </div>
                    <Link to="/orders" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-brand-red" onClick={() => setUserMenuOpen(false)}>
                      <Package size={15} /> My Orders
                    </Link>
                    <button onClick={handleLogout} className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-brand-red">
                      <LogOut size={15} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="hidden sm:flex items-center gap-1.5 text-sm font-medium hover:text-brand-red transition-colors p-2">
                <User size={20} />
              </Link>
            )}
          </div>
        </div>

        {/* Search bar dropdown */}
        {searchOpen && (
          <div className="py-3 border-t border-gray-100 animate-fade-in">
            <form onSubmit={handleSearch} className="flex gap-2">
              <input
                autoFocus
                type="text"
                placeholder="Search sarees, kurtas, handloom fabrics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-red"
              />
              <button type="submit" className="bg-brand-red text-white px-5 py-2.5 text-sm font-medium hover:bg-brand-red-dark transition-colors">
                Search
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 animate-fade-in">
          <nav className="px-4 py-3 flex flex-col gap-1">
            {categories.map((cat) => (
              <Link key={cat.label} to={cat.href} className="py-2.5 text-sm font-medium text-gray-700 border-b border-gray-50 hover:text-brand-red" onClick={() => setMobileOpen(false)}>
                {cat.label}
              </Link>
            ))}
            {!isAuthenticated && (
              <>
                <Link to="/login" className="py-2.5 text-sm font-medium text-brand-red" onClick={() => setMobileOpen(false)}>Login</Link>
                <Link to="/signup" className="py-2.5 text-sm font-medium text-gray-700" onClick={() => setMobileOpen(false)}>Create Account</Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}

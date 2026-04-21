import { useState } from 'react'
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom'
import {
  LayoutDashboard, Package, ShoppingBag, Users,
  LogOut, Menu, X, ChevronRight, Bell,
} from 'lucide-react'

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Dashboard',  href: '/admin' },
  { icon: Package,         label: 'Products',   href: '/admin/products' },
  { icon: ShoppingBag,     label: 'Orders',     href: '/admin/orders' },
]

export default function AdminLayout() {
  const location  = useLocation()
  const navigate  = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const admin = JSON.parse(localStorage.getItem('sakhi_admin') || '{}')

  const handleLogout = () => {
    localStorage.removeItem('sakhi_admin_token')
    localStorage.removeItem('sakhi_admin')
    navigate('/admin/login')
  }

  // Derive page title from current path
  const pageTitle = (() => {
    const p = location.pathname
    if (p === '/admin' || p === '/admin/') return 'Dashboard'
    if (p.includes('/products/add'))       return 'Add Product'
    if (p.includes('/products/edit'))      return 'Edit Product'
    if (p.includes('/products'))           return 'Products'
    if (p.includes('/orders'))             return 'Orders'
    return 'Admin'
  })()

  const SidebarContent = () => (
    <aside className="w-60 bg-gray-900 h-full flex flex-col flex-shrink-0">
      {/* Logo */}
      <div className="p-5 border-b border-gray-800">
        <Link to="/admin" className="flex items-center gap-2.5" onClick={() => setSidebarOpen(false)}>
          <div className="w-8 h-8 bg-brand-red flex items-center justify-center">
            <span className="text-white font-serif font-bold text-sm">S</span>
          </div>
          <div>
            <p className="text-white font-semibold text-sm leading-tight">Sakhi Admin</p>
            <p className="text-gray-500 text-[10px]">Management Panel</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ icon: Icon, label, href }) => {
          const isActive =
            href === '/admin'
              ? location.pathname === '/admin' || location.pathname === '/admin/'
              : location.pathname.startsWith(href)

          return (
            <Link
              key={href} to={href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-brand-red text-white'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <Icon size={17} />
              {label}
              {isActive && <ChevronRight size={13} className="ml-auto" />}
            </Link>
          )
        })}
      </nav>

      {/* Admin user info + logout */}
      <div className="p-3 border-t border-gray-800">
        <div className="flex items-center gap-2.5 px-3 py-2.5 mb-1">
          <div className="w-7 h-7 bg-brand-red rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-bold">
              {admin?.name?.[0]?.toUpperCase() || 'A'}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-white text-xs font-medium truncate">{admin?.name || 'Admin'}</p>
            <p className="text-gray-500 text-[10px] truncate">{admin?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium text-gray-400 hover:bg-gray-800 hover:text-red-400 transition-colors"
        >
          <LogOut size={16} /> Logout
        </button>
      </div>
    </aside>
  )

  return (
    <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden md:flex h-full">
        <SidebarContent />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <SidebarContent />
          <div className="flex-1 bg-black/50" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-14 bg-white border-b border-gray-100 flex items-center justify-between px-4 sm:px-6 flex-shrink-0 shadow-sm">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-1.5" onClick={() => setSidebarOpen(true)}>
              <Menu size={20} />
            </button>
            <h1 className="font-semibold text-gray-900 text-base">{pageTitle}</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/" target="_blank"
              className="text-xs text-gray-400 hover:text-brand-red border border-gray-200 px-3 py-1.5 transition-colors"
            >
              View Store ↗
            </Link>
          </div>
        </header>

        {/* ── Nested page content renders here ── */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

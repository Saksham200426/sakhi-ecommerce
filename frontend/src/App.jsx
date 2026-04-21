import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuth } from './context/AuthContext'

// Pages
import Home from './pages/Home'
import ProductListing from './pages/ProductListing'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderSuccess from './pages/OrderSuccess'
import MyOrders from './pages/MyOrders'
import OrderDetail from './pages/OrderDetail'
import Login from './pages/Login'
import Signup from './pages/Signup'

// Admin Pages
import AdminLogin from './admin/AdminLogin'
import AdminDashboard from './admin/AdminDashboard'
import AdminProducts from './admin/AdminProducts'
import AdminOrders from './admin/AdminOrders'
import AdminAddProduct from './admin/AdminAddProduct'
import AdminEditProduct from './admin/AdminEditProduct'

// Components
import Navbar from './components/Navbar'
import Footer from './components/Footer'

// ─── Loading Spinner ──────────────────────────────────
const LoadingSpinner = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="w-10 h-10 border-4 border-brand-red border-t-transparent rounded-full animate-spin" />
  </div>
)

// ─── Private route guard (customer) ──────────────────
const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <LoadingSpinner />
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

// ─── Private route guard (admin) ─────────────────────
const AdminRoute = ({ children }) => {
  const adminToken = localStorage.getItem('sakhi_admin_token')
  return adminToken ? children : <Navigate to="/admin/login" replace />
}

// ─── Customer shell layout ────────────────────────────
const CustomerLayout = () => (
  <div className="flex flex-col min-h-screen">
    <Navbar />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
  </div>
)

// ─── Admin shell layout (Outlet-based) ───────────────
// AdminLayout renders <Outlet /> internally — see AdminLayout.jsx
import AdminLayoutShell from './admin/AdminLayout'
const AdminShell = () => (
  <AdminRoute>
    <AdminLayoutShell />
  </AdminRoute>
)

function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: { fontFamily: 'DM Sans, sans-serif', fontSize: '14px' },
          success: { iconTheme: { primary: '#C8102E', secondary: '#fff' } },
        }}
      />

      <Routes>
        {/* ── Admin (no Navbar/Footer) ── */}
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route path="/admin" element={<AdminShell />}>
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/add" element={<AdminAddProduct />} />
          <Route path="products/edit/:id" element={<AdminEditProduct />} />
          <Route path="orders" element={<AdminOrders />} />
        </Route>

        {/* ── Customer (with Navbar/Footer) ── */}
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<ProductListing />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/cart" element={<PrivateRoute><Cart /></PrivateRoute>} />
          <Route path="/checkout" element={<PrivateRoute><Checkout /></PrivateRoute>} />
          <Route path="/order-success/:orderId" element={<PrivateRoute><OrderSuccess /></PrivateRoute>} />
          <Route path="/orders" element={<PrivateRoute><MyOrders /></PrivateRoute>} />
          <Route path="/orders/:id" element={<PrivateRoute><OrderDetail /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Route>
      </Routes>
    </>
  )
}

export default App

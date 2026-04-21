import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { TrendingUp, Users, Package, ShoppingBag, ArrowRight, AlertCircle } from 'lucide-react'
import AdminAPI from './adminApi'

const STATUS_BADGE = {
  Pending: 'bg-gray-100 text-gray-600', Confirmed: 'bg-blue-50 text-blue-700',
  Processing: 'bg-purple-50 text-purple-700', Shipped: 'bg-amber-50 text-amber-700',
  Delivered: 'bg-green-50 text-green-700', Cancelled: 'bg-red-50 text-red-600',
}

const StatCard = ({ icon: Icon, label, value, sub, color }) => (
  <div className="bg-white border border-gray-100 p-5 flex items-start justify-between">
    <div>
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
    <div className={`w-10 h-10 flex items-center justify-center ${color}`}>
      <Icon size={20} className="text-white" />
    </div>
  </div>
)

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    AdminAPI.get('/admin/dashboard')
      .then(({ data }) => setStats(data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-brand-red border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!stats) return <div className="text-center py-20 text-gray-500">Failed to load dashboard data.</div>

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={TrendingUp} label="Total Revenue" value={`₹${(stats.stats.totalRevenue || 0).toLocaleString('en-IN')}`} sub="All time" color="bg-brand-red" />
        <StatCard icon={ShoppingBag} label="Total Orders" value={stats.stats.totalOrders} sub="Paid orders" color="bg-blue-500" />
        <StatCard icon={Package} label="Products" value={stats.stats.totalProducts} sub="Active listings" color="bg-purple-500" />
        <StatCard icon={Users} label="Customers" value={stats.stats.totalUsers} sub="Registered" color="bg-green-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Orders */}
        <div className="bg-white border border-gray-100">
          <div className="flex items-center justify-between p-5 border-b border-gray-50">
            <h3 className="font-semibold text-gray-900">Recent Orders</h3>
            <Link to="/admin/orders" className="text-xs text-brand-red hover:underline flex items-center gap-1">View all <ArrowRight size={12} /></Link>
          </div>
          <div className="divide-y divide-gray-50">
            {stats.recentOrders?.length === 0 && <p className="p-5 text-sm text-gray-400">No orders yet.</p>}
            {stats.recentOrders?.map(order => (
              <div key={order._id} className="flex items-center justify-between p-4">
                <div>
                  <p className="font-mono text-sm font-medium text-gray-900">{order.orderNumber}</p>
                  <p className="text-xs text-gray-500">{order.userId?.name} · {new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-sm">₹{order.finalAmount?.toLocaleString('en-IN')}</p>
                  <span className={`text-[10px] font-medium px-2 py-0.5 ${STATUS_BADGE[order.orderStatus] || 'bg-gray-100 text-gray-500'}`}>{order.orderStatus}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock */}
        <div className="bg-white border border-gray-100">
          <div className="flex items-center justify-between p-5 border-b border-gray-50">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <AlertCircle size={16} className="text-amber-500" /> Low Stock Alert
            </h3>
            <Link to="/admin/products" className="text-xs text-brand-red hover:underline flex items-center gap-1">Manage <ArrowRight size={12} /></Link>
          </div>
          <div className="divide-y divide-gray-50">
            {stats.lowStockProducts?.length === 0 && <p className="p-5 text-sm text-gray-400">All products well stocked! ✅</p>}
            {stats.lowStockProducts?.map(product => (
              <Link to={`/admin/products/edit/${product._id}`} key={product._id} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-gray-900 truncate max-w-[180px]">{product.name}</p>
                  <p className="text-xs text-gray-500">{product.category}</p>
                </div>
                <span className={`text-xs font-semibold px-2 py-1 ${product.stock === 0 ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-700'}`}>
                  {product.stock === 0 ? 'Out of Stock' : `${product.stock} left`}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Monthly Revenue */}
      {stats.monthlyRevenue?.length > 0 && (
        <div className="bg-white border border-gray-100">
          <div className="p-5 border-b border-gray-50">
            <h3 className="font-semibold text-gray-900">Monthly Revenue (Last 6 Months)</h3>
          </div>
          <div className="p-5 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left pb-3 font-medium text-gray-500">Month</th>
                  <th className="text-right pb-3 font-medium text-gray-500">Orders</th>
                  <th className="text-right pb-3 font-medium text-gray-500">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {stats.monthlyRevenue.map(m => {
                  const monthName = new Date(m._id.year, m._id.month - 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
                  return (
                    <tr key={`${m._id.year}-${m._id.month}`}>
                      <td className="py-3 text-gray-700">{monthName}</td>
                      <td className="py-3 text-right text-gray-700">{m.count}</td>
                      <td className="py-3 text-right font-semibold text-gray-900">₹{m.revenue.toLocaleString('en-IN')}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

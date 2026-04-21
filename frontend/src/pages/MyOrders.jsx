// MyOrders.jsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, ChevronRight, Clock } from 'lucide-react'
import API from '../utils/api'

const STATUS_COLORS = {
  Pending: 'bg-gray-100 text-gray-600',
  Confirmed: 'bg-blue-50 text-blue-700',
  Processing: 'bg-purple-50 text-purple-700',
  Shipped: 'bg-amber-50 text-amber-700',
  'Out for Delivery': 'bg-orange-50 text-orange-700',
  Delivered: 'bg-green-50 text-green-700',
  Cancelled: 'bg-red-50 text-red-600',
  Returned: 'bg-gray-100 text-gray-500',
}

export default function MyOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    API.get('/orders/my-orders')
      .then(({ data }) => setOrders(data.orders))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-brand-red border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (orders.length === 0) return (
    <div className="max-w-md mx-auto px-4 py-24 text-center animate-fade-in">
      <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-5">
        <Package size={36} className="text-gray-300" />
      </div>
      <h2 className="font-serif text-2xl font-semibold text-gray-900 mb-3">No orders yet</h2>
      <p className="text-gray-500 mb-6">Your order history will appear here once you make your first purchase.</p>
      <Link to="/products" className="btn-primary inline-flex">Start Shopping</Link>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 animate-fade-in">
      <h1 className="font-serif text-3xl font-semibold text-gray-900 mb-8">My Orders</h1>
      <div className="space-y-4">
        {orders.map((order) => (
          <Link key={order._id} to={`/orders/${order._id}`} className="block bg-white border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all duration-200 group">
            <div className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                <div>
                  <p className="font-mono text-sm font-semibold text-gray-900">{order.orderNumber}</p>
                  <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                    <Clock size={11} /> {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-semibold px-2.5 py-1 ${STATUS_COLORS[order.orderStatus] || 'bg-gray-100 text-gray-600'}`}>
                    {order.orderStatus}
                  </span>
                  <ChevronRight size={16} className="text-gray-300 group-hover:text-brand-red transition-colors" />
                </div>
              </div>
              {/* Items preview */}
              <div className="flex items-center gap-3 mb-3">
                <div className="flex -space-x-2">
                  {order.products?.slice(0, 3).map((item, i) => (
                    <div key={i} className="w-10 h-12 bg-gray-100 border-2 border-white overflow-hidden flex-shrink-0">
                      {item.image ? (
                        <img src={item.image.startsWith('http') ? item.image : `http://localhost:5000${item.image}`} alt={item.name} className="w-full h-full object-cover"
                          onError={e => { e.target.style.display = 'none' }} />
                      ) : (
                        <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-300"><Package size={12} /></div>
                      )}
                    </div>
                  ))}
                  {order.products?.length > 3 && (
                    <div className="w-10 h-12 bg-gray-100 border-2 border-white flex items-center justify-center text-xs text-gray-500 font-medium">
                      +{order.products.length - 3}
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-sm text-gray-700">
                    {order.products?.slice(0, 2).map(p => p.name).join(', ')}
                    {order.products?.length > 2 ? ` +${order.products.length - 2} more` : ''}
                  </p>
                  <p className="text-xs text-gray-400">{order.products?.reduce((s, p) => s + p.quantity, 0)} item(s)</p>
                </div>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-gray-50">
                <span className="text-xs text-gray-400">{order.paymentStatus === 'Paid' ? '✅ Payment confirmed' : '⏳ Payment pending'}</span>
                <span className="font-semibold text-gray-900">₹{order.finalAmount?.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

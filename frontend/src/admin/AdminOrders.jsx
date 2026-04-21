import { useEffect, useState } from 'react'
import { X, Eye } from 'lucide-react'
import AdminAPI from './adminApi'
import toast from 'react-hot-toast'

const STATUS_OPTIONS = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled']
const STATUS_COLORS = {
  Pending: 'bg-gray-100 text-gray-600', Confirmed: 'bg-blue-50 text-blue-700',
  Processing: 'bg-purple-50 text-purple-700', Shipped: 'bg-amber-50 text-amber-700',
  'Out for Delivery': 'bg-orange-50 text-orange-700', Delivered: 'bg-green-50 text-green-700',
  Cancelled: 'bg-red-50 text-red-600',
}

// ── Order detail / status update modal ───────────────
function OrderModal({ order, onClose, onStatusUpdate }) {
  const [newStatus, setNewStatus] = useState(order.orderStatus)
  const [note, setNote] = useState('')
  const [updating, setUpdating] = useState(false)

  const handleUpdate = async () => {
    if (newStatus === order.orderStatus) { toast('No change'); return }
    setUpdating(true)
    try {
      const { data } = await AdminAPI.put(`/orders/admin/${order._id}/status`, { orderStatus: newStatus, note })
      toast.success(`Status → ${newStatus}`)
      onStatusUpdate(data.order)
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed')
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-slide-up">
        <div className="flex items-center justify-between p-5 border-b border-gray-100 sticky top-0 bg-white z-10">
          <div>
            <h3 className="font-semibold text-gray-900">{order.orderNumber}</h3>
            <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleString('en-IN')}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100"><X size={18} /></button>
        </div>

        <div className="p-5 space-y-5">
          {/* Customer */}
          <div className="bg-gray-50 p-4">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">Customer</p>
            <p className="font-medium text-gray-900">{order.userId?.name || 'N/A'}</p>
            <p className="text-sm text-gray-600">{order.userId?.email}</p>
            <p className="text-sm text-gray-600">📞 {order.address?.phone}</p>
          </div>

          {/* Address */}
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Delivery Address</p>
            <p className="text-sm text-gray-700">
              {order.address?.addressLine1}{order.address?.addressLine2 ? `, ${order.address.addressLine2}` : ''}, {order.address?.city}, {order.address?.state} — {order.address?.pincode}
            </p>
          </div>

          {/* Products */}
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">Products</p>
            <div className="space-y-2">
              {order.products?.map((item, i) => (
                <div key={i} className="flex items-center justify-between text-sm py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="font-medium text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity}{item.size ? ` · ${item.size}` : ''} · ₹{item.price?.toLocaleString('en-IN')}</p>
                  </div>
                  <span className="font-semibold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Payment summary */}
          <div className="bg-gray-50 p-4">
            <div className="flex justify-between text-sm mb-1 text-gray-500"><span>Subtotal</span><span>₹{order.totalAmount?.toLocaleString('en-IN')}</span></div>
            <div className="flex justify-between text-sm mb-1 text-gray-500"><span>Shipping</span><span>{order.shippingCharge === 0 ? 'FREE' : `₹${order.shippingCharge}`}</span></div>
            <div className="flex justify-between font-bold pt-2 border-t border-gray-200"><span>Total</span><span>₹{order.finalAmount?.toLocaleString('en-IN')}</span></div>
            <p className="text-xs text-gray-400 mt-1 font-mono truncate">Payment: {order.paymentId}</p>
          </div>

          {/* Status update */}
          <div className="border border-gray-100 p-4">
            <p className="text-sm font-semibold text-gray-900 mb-3">Update Order Status</p>
            <div className="flex flex-wrap gap-2 mb-3">
              {STATUS_OPTIONS.map(s => (
                <button key={s} type="button" onClick={() => setNewStatus(s)}
                  className={`px-3 py-1.5 text-xs font-medium border-2 transition-colors ${newStatus === s ? 'border-brand-red bg-brand-red text-white' : 'border-gray-200 text-gray-600 hover:border-gray-400'}`}>
                  {s}
                </button>
              ))}
            </div>
            <textarea value={note} onChange={e => setNote(e.target.value)}
              placeholder="Optional note (e.g. Tracking: DTDC123456)"
              rows={2} className="w-full border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:border-brand-red resize-none mb-3" />
            <button onClick={handleUpdate} disabled={updating}
              className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-60">
              {updating ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Update Status'}
            </button>
          </div>

          {/* History */}
          {order.statusHistory?.length > 0 && (
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">History</p>
              <div className="space-y-2">
                {[...order.statusHistory].reverse().map((h, i) => (
                  <div key={i} className="flex gap-3 text-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-red mt-1.5 flex-shrink-0" />
                    <div>
                      <span className="font-medium text-gray-900">{h.status}</span>
                      {h.note && <span className="text-gray-500"> — {h.note}</span>}
                      <p className="text-xs text-gray-400">{new Date(h.timestamp).toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Main component ────────────────────────────────────
export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [pagination, setPagination] = useState({})
  const [stats, setStats] = useState({})
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [filterStatus, setFilterStatus] = useState('')
  const [page, setPage] = useState(1)

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page, limit: 20 })
      if (filterStatus) params.set('status', filterStatus)
      const { data } = await AdminAPI.get(`/orders/admin/all?${params}`)
      setOrders(data.orders)
      setPagination(data.pagination)
      setStats(data.stats)
    } catch {
      toast.error('Failed to load orders')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchOrders() }, [page, filterStatus])

  const handleStatusUpdate = (updated) => {
    setOrders(prev => prev.map(o => o._id === updated._id ? updated : o))
  }

  return (
    <div className="animate-fade-in">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-gray-100 p-4 text-center">
          <p className="text-2xl font-bold text-gray-900">{stats.totalOrders || 0}</p>
          <p className="text-xs text-gray-400 mt-1">Total Orders</p>
        </div>
        <div className="bg-white border border-gray-100 p-4 text-center">
          <p className="text-2xl font-bold text-brand-red">₹{(stats.totalRevenue || 0).toLocaleString('en-IN')}</p>
          <p className="text-xs text-gray-400 mt-1">Revenue</p>
        </div>
        <div className="bg-white border border-gray-100 p-4 text-center">
          <p className="text-2xl font-bold text-green-600">{stats.paidOrders || 0}</p>
          <p className="text-xs text-gray-400 mt-1">Paid</p>
        </div>
      </div>

      {/* Status filter */}
      <div className="flex flex-wrap gap-2 mb-4">
        <button onClick={() => { setFilterStatus(''); setPage(1) }}
          className={`px-3 py-1.5 text-xs font-medium border transition-colors ${!filterStatus ? 'bg-brand-red text-white border-brand-red' : 'border-gray-200 text-gray-600 hover:border-gray-400'}`}>
          All
        </button>
        {STATUS_OPTIONS.map(s => (
          <button key={s} onClick={() => { setFilterStatus(s); setPage(1) }}
            className={`px-3 py-1.5 text-xs font-medium border transition-colors ${filterStatus === s ? 'bg-brand-red text-white border-brand-red' : 'border-gray-200 text-gray-600 hover:border-gray-400'}`}>
            {s}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-4 border-brand-red border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Order</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 hidden sm:table-cell">Customer</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 hidden md:table-cell">Date</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-500">Amount</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-500">Payment</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-500">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-12 text-gray-400">No orders found.</td></tr>
                ) : orders.map(order => (
                  <tr key={order._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-mono font-semibold text-gray-900 text-xs">{order.orderNumber}</p>
                      <p className="text-xs text-gray-400">{order.products?.length} item(s)</p>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <p className="font-medium text-gray-900">{order.userId?.name}</p>
                      <p className="text-xs text-gray-400 truncate max-w-[140px]">{order.userId?.email}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs hidden md:table-cell">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">₹{order.finalAmount?.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs px-2 py-0.5 font-medium ${order.paymentStatus === 'Paid' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs px-2 py-0.5 font-medium ${STATUS_COLORS[order.orderStatus] || 'bg-gray-100 text-gray-600'}`}>
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => setSelectedOrder(order)} className="p-2 text-gray-400 hover:text-brand-red hover:bg-brand-red-light transition-colors">
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center gap-2 mt-5">
          {[...Array(pagination.pages)].map((_, i) => (
            <button key={i} onClick={() => setPage(i + 1)}
              className={`w-9 h-9 text-sm font-medium border transition-colors ${page === i + 1 ? 'bg-brand-red text-white border-brand-red' : 'border-gray-200 text-gray-700 hover:border-brand-red'}`}>
              {i + 1}
            </button>
          ))}
        </div>
      )}

      {selectedOrder && (
        <OrderModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onStatusUpdate={handleStatusUpdate}
        />
      )}
    </div>
  )
}

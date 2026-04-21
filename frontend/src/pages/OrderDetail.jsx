import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ChevronLeft, Package, MapPin, CreditCard, Clock } from 'lucide-react'
import API from '../utils/api'

const STATUS_STEPS = ['Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered']
const STATUS_COLORS = {
  Pending: 'bg-gray-100 text-gray-600', Confirmed: 'bg-blue-50 text-blue-700',
  Processing: 'bg-purple-50 text-purple-700', Shipped: 'bg-amber-50 text-amber-700',
  'Out for Delivery': 'bg-orange-50 text-orange-700', Delivered: 'bg-green-50 text-green-700',
  Cancelled: 'bg-red-50 text-red-600',
}

export default function OrderDetail() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    API.get(`/orders/${id}`)
      .then(({ data }) => setOrder(data.order))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-brand-red border-t-transparent rounded-full animate-spin" /></div>
  if (!order) return <div className="text-center py-20 text-gray-500">Order not found. <Link to="/orders" className="text-brand-red underline">Go back</Link></div>

  const currentIdx = STATUS_STEPS.indexOf(order.orderStatus)

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 animate-fade-in">
      <Link to="/orders" className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-brand-red mb-6 transition-colors">
        <ChevronLeft size={16} /> Back to Orders
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-gray-900">{order.orderNumber}</h1>
          <p className="text-sm text-gray-500 mt-1">Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        <span className={`text-sm font-semibold px-3 py-1 ${STATUS_COLORS[order.orderStatus] || 'bg-gray-100 text-gray-600'}`}>{order.orderStatus}</span>
      </div>

      <div className="space-y-4">
        {/* Progress Tracker */}
        {order.orderStatus !== 'Cancelled' && (
          <div className="bg-white border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-900 mb-5 text-sm">Order Tracking</h3>
            <div className="flex items-center">
              {STATUS_STEPS.map((step, i) => {
                const isDone = i <= currentIdx
                const isActive = i === currentIdx
                return (
                  <div key={step} className="flex items-center flex-1 last:flex-none">
                    <div className="flex flex-col items-center">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${isDone ? 'bg-brand-red text-white' : 'bg-gray-100 text-gray-400'} ${isActive ? 'ring-4 ring-brand-red/20' : ''}`}>
                        {isDone ? '✓' : i + 1}
                      </div>
                      <p className={`text-[9px] mt-1.5 text-center max-w-[55px] leading-tight ${isActive ? 'text-brand-red font-bold' : isDone ? 'text-gray-600' : 'text-gray-300'}`}>{step}</p>
                    </div>
                    {i < STATUS_STEPS.length - 1 && <div className={`flex-1 h-0.5 mb-4 mx-0.5 ${i < currentIdx ? 'bg-brand-red' : 'bg-gray-100'}`} />}
                  </div>
                )
              })}
            </div>
            {order.estimatedDelivery && order.orderStatus !== 'Delivered' && (
              <p className="text-xs text-amber-600 bg-amber-50 px-3 py-2 mt-4 flex items-center gap-1.5">
                <Clock size={12} /> Estimated delivery: {new Date(order.estimatedDelivery).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
            )}
          </div>
        )}

        {/* Status History */}
        {order.statusHistory?.length > 0 && (
          <div className="bg-white border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-900 mb-4 text-sm">Status History</h3>
            <div className="space-y-3">
              {[...order.statusHistory].reverse().map((h, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-red mt-1.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{h.status}</p>
                    {h.note && <p className="text-xs text-gray-500">{h.note}</p>}
                    <p className="text-xs text-gray-400">{new Date(h.timestamp).toLocaleString('en-IN')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Items */}
        <div className="bg-white border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-900 mb-4 text-sm flex items-center gap-2"><Package size={15} /> Items ({order.products?.length})</h3>
          <div className="space-y-3">
            {order.products?.map((item, i) => (
              <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                <div className="w-12 h-14 bg-gray-100 flex-shrink-0 overflow-hidden">
                  {item.image ? <img src={item.image.startsWith('http') ? item.image : `http://localhost:5000${item.image}`} alt={item.name} className="w-full h-full object-cover" onError={e => { e.target.style.display='none' }} /> : <Package size={16} className="m-auto mt-3 text-gray-300" />}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{item.name}</p>
                  <p className="text-xs text-gray-500">Qty: {item.quantity}{item.size ? ` · Size: ${item.size}` : ''} · ₹{item.price?.toLocaleString('en-IN')} each</p>
                </div>
                <span className="font-semibold text-sm">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Address */}
          <div className="bg-white border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-900 mb-3 text-sm flex items-center gap-2"><MapPin size={14} /> Delivery Address</h3>
            <p className="text-sm font-medium text-gray-900">{order.address?.fullName}</p>
            <p className="text-sm text-gray-600">{order.address?.addressLine1}</p>
            {order.address?.addressLine2 && <p className="text-sm text-gray-600">{order.address.addressLine2}</p>}
            <p className="text-sm text-gray-600">{order.address?.city}, {order.address?.state}</p>
            <p className="text-sm text-gray-600">PIN: {order.address?.pincode}</p>
            <p className="text-sm text-gray-600 mt-1">📞 {order.address?.phone}</p>
          </div>

          {/* Payment Summary */}
          <div className="bg-white border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-900 mb-3 text-sm flex items-center gap-2"><CreditCard size={14} /> Payment</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex justify-between"><span>Subtotal</span><span>₹{order.totalAmount?.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{order.shippingCharge === 0 ? <span className="text-green-600">FREE</span> : `₹${order.shippingCharge}`}</span></div>
              <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-100"><span>Total</span><span>₹{order.finalAmount?.toLocaleString('en-IN')}</span></div>
            </div>
            <p className="text-xs text-gray-400 mt-3 font-mono truncate">ID: {order.paymentId}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

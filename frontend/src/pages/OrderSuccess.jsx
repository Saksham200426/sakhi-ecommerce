import { useEffect, useState } from 'react'
import { useParams, useLocation, Link } from 'react-router-dom'
import { CheckCircle, Package, MapPin, CreditCard, Clock, ArrowRight } from 'lucide-react'
import API from '../utils/api'

const STATUS_STEPS = ['Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered']

export default function OrderSuccess() {
  const { orderId } = useParams()
  const location = useLocation()
  const [order, setOrder] = useState(location.state?.order || null)
  const [loading, setLoading] = useState(!order)

  useEffect(() => {
    if (!order) {
      API.get(`/orders/${orderId}`)
        .then(({ data }) => setOrder(data.order))
        .catch(console.error)
        .finally(() => setLoading(false))
    }
  }, [orderId, order])

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-brand-red border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!order) return (
    <div className="text-center py-20">
      <p className="text-gray-500">Order not found.</p>
      <Link to="/orders" className="text-brand-red underline mt-2 block">View My Orders</Link>
    </div>
  )

  const estimatedDelivery = order.estimatedDelivery
    ? new Date(order.estimatedDelivery).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })
    : '5–7 business days'

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 animate-fade-in">
      {/* Success Header */}
      <div className="text-center mb-10">
        <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle size={44} className="text-green-500" />
        </div>
        <h1 className="font-serif text-3xl font-semibold text-gray-900 mb-2">Order Placed!</h1>
        <p className="text-gray-500">Thank you for shopping with Sakhi 🌸</p>
      </div>

      {/* Order Info Card */}
      <div className="bg-white border border-gray-100 divide-y divide-gray-50 mb-5">
        {/* Order Number & Payment */}
        <div className="p-5 flex flex-wrap gap-4 justify-between">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Order Number</p>
            <p className="font-semibold text-gray-900 font-mono">{order.orderNumber}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Payment ID</p>
            <p className="font-mono text-sm text-gray-700">{order.paymentId}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Status</p>
            <span className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 text-xs font-semibold px-2.5 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
              {order.paymentStatus}
            </span>
          </div>
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Amount Paid</p>
            <p className="font-semibold text-gray-900 text-lg">₹{order.finalAmount?.toLocaleString('en-IN')}</p>
          </div>
        </div>

        {/* Order Status Progress */}
        <div className="p-5">
          <p className="text-xs text-gray-400 uppercase tracking-wider mb-4">Order Progress</p>
          <div className="flex items-center gap-0">
            {STATUS_STEPS.map((step, i) => {
              const currentIdx = STATUS_STEPS.indexOf(order.orderStatus)
              const isDone = i <= currentIdx
              const isActive = i === currentIdx
              return (
                <div key={step} className="flex items-center flex-1 last:flex-none">
                  <div className="flex flex-col items-center">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${isDone ? 'bg-brand-red text-white' : 'bg-gray-100 text-gray-400'} ${isActive ? 'ring-4 ring-brand-red/20' : ''}`}>
                      {isDone ? '✓' : i + 1}
                    </div>
                    <p className={`text-[10px] mt-1.5 text-center max-w-[60px] leading-tight ${isActive ? 'text-brand-red font-semibold' : isDone ? 'text-gray-600' : 'text-gray-300'}`}>{step}</p>
                  </div>
                  {i < STATUS_STEPS.length - 1 && (
                    <div className={`flex-1 h-0.5 mb-4 mx-1 ${i < currentIdx ? 'bg-brand-red' : 'bg-gray-100'}`} />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Estimated Delivery */}
        <div className="p-5 bg-amber-50 flex items-start gap-3">
          <Clock size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-gray-900 text-sm">Estimated Delivery</p>
            <p className="text-amber-700 text-sm font-medium">{estimatedDelivery}</p>
          </div>
        </div>

        {/* Items */}
        <div className="p-5">
          <p className="text-xs text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Package size={12} /> Items Ordered
          </p>
          <div className="space-y-3">
            {order.products?.map((item, i) => (
              <div key={i} className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {item.image && (
                    <img
                      src={item.image.startsWith('http') ? item.image : `http://localhost:5000${item.image}`}
                      alt={item.name}
                      className="w-12 h-14 object-cover bg-gray-100 flex-shrink-0"
                      onError={e => { e.target.style.display = 'none' }}
                    />
                  )}
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{item.name}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity}{item.size ? ` · Size: ${item.size}` : ''}</p>
                  </div>
                </div>
                <span className="font-semibold text-gray-900 text-sm flex-shrink-0">
                  ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Delivery Address */}
        <div className="p-5">
          <p className="text-xs text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <MapPin size={12} /> Delivery Address
          </p>
          <p className="font-medium text-gray-900 text-sm">{order.address?.fullName}</p>
          <p className="text-sm text-gray-600">{order.address?.addressLine1}{order.address?.addressLine2 ? `, ${order.address.addressLine2}` : ''}</p>
          <p className="text-sm text-gray-600">{order.address?.city}, {order.address?.state} — {order.address?.pincode}</p>
          <p className="text-sm text-gray-600">📞 {order.address?.phone}</p>
        </div>

        {/* Price Breakdown */}
        <div className="p-5 bg-gray-50">
          <p className="text-xs text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <CreditCard size={12} /> Payment Summary
          </p>
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₹{order.totalAmount?.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Shipping</span>
              <span>{order.shippingCharge === 0 ? <span className="text-green-600 font-medium">FREE</span> : `₹${order.shippingCharge}`}</span>
            </div>
            <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-200 mt-2">
              <span>Total Paid</span>
              <span>₹{order.finalAmount?.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* CTAs */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Link to="/orders" className="flex-1 btn-primary flex items-center justify-center gap-2">
          Track Orders <ArrowRight size={16} />
        </Link>
        <Link to="/products" className="flex-1 btn-outline flex items-center justify-center gap-2">
          Continue Shopping
        </Link>
      </div>
    </div>
  )
}

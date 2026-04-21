import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CreditCard, MapPin, ChevronRight, Lock, AlertCircle } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import API from '../utils/api'
import toast from 'react-hot-toast'

const SHIPPING_THRESHOLD = 999
const SHIPPING_CHARGE = 79

const STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi','Jammu & Kashmir','Ladakh','Puducherry','Chandigarh']

export default function Checkout() {
  const navigate = useNavigate()
  const { cart, cartTotal } = useCart()
  const { user } = useAuth()

  const [step, setStep] = useState(1) // 1: address, 2: review
  const [processing, setProcessing] = useState(false)
  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
  })

  const shipping = cartTotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_CHARGE
  const finalAmount = cartTotal + shipping

  const handleAddressChange = (e) => setAddress({ ...address, [e.target.name]: e.target.value })

  const validateAddress = () => {
    const { fullName, phone, addressLine1, city, state, pincode } = address
    if (!fullName.trim()) { toast.error('Full name is required'); return false }
    if (!phone.trim() || phone.length < 10) { toast.error('Valid phone number is required'); return false }
    if (!addressLine1.trim()) { toast.error('Address is required'); return false }
    if (!city.trim()) { toast.error('City is required'); return false }
    if (!state) { toast.error('State is required'); return false }
    if (!pincode.trim() || pincode.length !== 6) { toast.error('Valid 6-digit pincode is required'); return false }
    return true
  }

  // ══════════════════════════════════════════════════════
  // RAZORPAY PAYMENT FLOW
  // ══════════════════════════════════════════════════════
  const handlePayNow = async () => {
    if (!validateAddress()) return
    if (cart.length === 0) { toast.error('Your cart is empty'); return }
    setProcessing(true)

    try {
      // ── STEP 1: Create Razorpay order on backend ──────
      const { data: orderData } = await API.post('/payment/create-order', {
        amount: finalAmount,
        currency: 'INR',
        receipt: `receipt_${Date.now()}`,
      })

      if (!orderData.success) throw new Error('Failed to create payment order')

      const { orderId, keyId, amount, currency } = orderData

      // ── STEP 2: Open Razorpay checkout ───────────────
      const options = {
        key: keyId,
        amount,
        currency,
        name: 'Sakhi',
        description: `Order of ${cart.length} item(s)`,
        image: '/sakhi-icon.svg',
        order_id: orderId,
        prefill: {
          name: address.fullName,
          contact: address.phone,
          email: user?.email || '',
        },
        theme: { color: '#C8102E' },
        modal: {
          ondismiss: () => {
            setProcessing(false)
            toast('Payment cancelled. Your cart is safe.', { icon: 'ℹ️' })
          },
        },
        // ── STEP 3: On payment success → create order ──
        handler: async (response) => {
          try {
            const products = cart.map((item) => ({
              productId: item.product._id,
              name: item.product.name,
              price: item.product.price,
              quantity: item.quantity,
              size: item.size || '',
              image: item.product.images?.[0]?.url || '',
            }))

            // ── STEP 4: Create order in DB (server re-verifies signature) ──
            const { data: newOrder } = await API.post('/orders', {
              products,
              totalAmount: cartTotal,
              discount: 0,
              shippingCharge: shipping,
              finalAmount,
              address,
              razorpayOrderId: orderId,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            })

            if (!newOrder.success) throw new Error('Order creation failed after payment')

            toast.success('Order placed successfully! 🎉')
            navigate(`/order-success/${newOrder.order._id}`, {
              state: { order: newOrder.order },
              replace: true,
            })
          } catch (err) {
            toast.error(err.response?.data?.message || 'Payment received but order failed. Contact support.')
            setProcessing(false)
          }
        },
      }

      if (!window.Razorpay) {
        toast.error('Payment system unavailable. Please refresh the page.')
        setProcessing(false)
        return
      }

      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', (resp) => {
        toast.error(`Payment failed: ${resp.error.description}`)
        setProcessing(false)
      })
      rzp.open()
    } catch (err) {
      console.error('Checkout error:', err)
      toast.error(err.response?.data?.message || 'Failed to initiate payment')
      setProcessing(false)
    }
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <p className="text-gray-500">Your cart is empty. <a href="/products" className="text-brand-red underline">Shop now</a></p>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 animate-fade-in">
      <h1 className="font-serif text-3xl font-semibold text-gray-900 mb-8">Checkout</h1>

      {/* Steps */}
      <div className="flex items-center gap-2 mb-8 text-sm">
        <div className={`flex items-center gap-1.5 font-medium ${step >= 1 ? 'text-brand-red' : 'text-gray-400'}`}>
          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step >= 1 ? 'bg-brand-red text-white' : 'bg-gray-200 text-gray-500'}`}>1</div>
          Delivery Address
        </div>
        <ChevronRight size={14} className="text-gray-300" />
        <div className={`flex items-center gap-1.5 font-medium ${step >= 2 ? 'text-brand-red' : 'text-gray-400'}`}>
          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step >= 2 ? 'bg-brand-red text-white' : 'bg-gray-200 text-gray-500'}`}>2</div>
          Review & Pay
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Form */}
        <div className="lg:col-span-2">
          {step === 1 && (
            <div className="bg-white border border-gray-100 p-6 animate-slide-up">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2 mb-5">
                <MapPin size={18} className="text-brand-red" /> Delivery Address
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name <span className="text-brand-red">*</span></label>
                  <input name="fullName" value={address.fullName} onChange={handleAddressChange} placeholder="As on govt. ID" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Mobile Number <span className="text-brand-red">*</span></label>
                  <input name="phone" value={address.phone} onChange={handleAddressChange} placeholder="10-digit mobile" className="input-field" maxLength={10} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Address Line 1 <span className="text-brand-red">*</span></label>
                  <input name="addressLine1" value={address.addressLine1} onChange={handleAddressChange} placeholder="House No., Building, Street, Area" className="input-field" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Address Line 2 <span className="text-gray-400">(optional)</span></label>
                  <input name="addressLine2" value={address.addressLine2} onChange={handleAddressChange} placeholder="Landmark, Nearby area" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">City <span className="text-brand-red">*</span></label>
                  <input name="city" value={address.city} onChange={handleAddressChange} placeholder="New Delhi" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Pincode <span className="text-brand-red">*</span></label>
                  <input name="pincode" value={address.pincode} onChange={handleAddressChange} placeholder="110001" className="input-field" maxLength={6} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">State <span className="text-brand-red">*</span></label>
                  <select name="state" value={address.state} onChange={handleAddressChange} className="input-field">
                    <option value="">Select State</option>
                    {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <button onClick={() => { if (validateAddress()) setStep(2) }}
                className="mt-6 btn-primary flex items-center gap-2">
                Continue to Review <ChevronRight size={16} />
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 animate-slide-up">
              {/* Address summary */}
              <div className="bg-white border border-gray-100 p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-2">
                      <MapPin size={16} className="text-brand-red" /> Delivering to
                    </h3>
                    <p className="font-medium text-gray-900 text-sm">{address.fullName}</p>
                    <p className="text-sm text-gray-600 mt-0.5">{address.addressLine1}{address.addressLine2 ? `, ${address.addressLine2}` : ''}</p>
                    <p className="text-sm text-gray-600">{address.city}, {address.state} — {address.pincode}</p>
                    <p className="text-sm text-gray-600">📞 {address.phone}</p>
                  </div>
                  <button onClick={() => setStep(1)} className="text-sm text-brand-red font-medium hover:underline">Change</button>
                </div>
              </div>

              {/* Items summary */}
              <div className="bg-white border border-gray-100 p-5">
                <h3 className="font-semibold text-gray-900 mb-4">Order Items ({cart.length})</h3>
                <div className="space-y-3">
                  {cart.map((item) => (
                    <div key={item._id} className="flex items-center gap-3">
                      <img
                        src={item.product?.images?.[0]?.url ? (item.product.images[0].url.startsWith('http') ? item.product.images[0].url : `http://localhost:5000${item.product.images[0].url}`) : 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=100&q=60'}
                        alt={item.product?.name}
                        className="w-12 h-14 object-cover bg-gray-100 flex-shrink-0"
                        onError={e => { e.target.src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=100&q=60' }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{item.product?.name}</p>
                        <p className="text-xs text-gray-500">Qty: {item.quantity}{item.size ? ` · Size: ${item.size}` : ''}</p>
                      </div>
                      <span className="text-sm font-semibold text-gray-900 flex-shrink-0">
                        ₹{((item.product?.price || 0) * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment button */}
              <div className="bg-white border border-gray-100 p-5">
                <div className="flex items-center gap-2 bg-amber-50 border border-amber-100 px-3 py-2 mb-4 text-xs text-amber-700">
                  <AlertCircle size={13} className="flex-shrink-0" />
                  Payments are secured by Razorpay. We never store your card details.
                </div>
                <button
                  onClick={handlePayNow}
                  disabled={processing}
                  className="w-full py-4 bg-brand-red text-white font-semibold text-base flex items-center justify-center gap-3 hover:bg-brand-red-dark transition-colors disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.99]"
                >
                  {processing ? (
                    <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing…</>
                  ) : (
                    <><Lock size={17} /> Pay ₹{finalAmount.toLocaleString('en-IN')} Securely</>
                  )}
                </button>
                <p className="text-center text-xs text-gray-400 mt-3 flex items-center justify-center gap-1">
                  <Lock size={11} /> 256-bit SSL encrypted · Safe & secure checkout
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right: Summary */}
        <div>
          <div className="bg-white border border-gray-100 p-5 sticky top-24">
            <h3 className="font-serif text-lg font-semibold text-gray-900 mb-4">Price Details</h3>
            <div className="space-y-3 text-sm text-gray-600 border-b border-gray-100 pb-4 mb-4">
              <div className="flex justify-between">
                <span>Price ({cart.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span>₹{cartTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Charges</span>
                {shipping === 0
                  ? <span className="text-green-600 font-medium">FREE</span>
                  : <span>₹{shipping}</span>}
              </div>
            </div>
            <div className="flex justify-between font-bold text-gray-900 text-base mb-1">
              <span>Total Amount</span>
              <span>₹{finalAmount.toLocaleString('en-IN')}</span>
            </div>
            {shipping === 0 && (
              <p className="text-green-600 text-xs font-medium">You save ₹{SHIPPING_CHARGE} on shipping! 🎉</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

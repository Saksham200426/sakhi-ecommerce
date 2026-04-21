import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Shield } from 'lucide-react'
import AdminAPI from './adminApi'
import toast from 'react-hot-toast'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await AdminAPI.post('/admin/login', form)
      localStorage.setItem('sakhi_admin_token', data.token)
      localStorage.setItem('sakhi_admin', JSON.stringify(data.admin))
      toast.success(`Welcome, ${data.admin.name}!`)
      navigate('/admin')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
      <div className="w-full max-w-sm animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-brand-red flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-serif text-2xl font-bold">S</span>
          </div>
          <h1 className="font-serif text-2xl text-white font-semibold">Admin Panel</h1>
          <p className="text-gray-500 text-sm mt-1">Sakhi Management System</p>
        </div>

        <div className="bg-gray-800 border border-gray-700 p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Email</label>
              <input
                type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="admin@sakhi.com"
                className="w-full bg-gray-900 border border-gray-600 text-white px-4 py-3 text-sm focus:outline-none focus:border-brand-red placeholder-gray-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'} value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter password"
                  className="w-full bg-gray-900 border border-gray-600 text-white px-4 py-3 pr-11 text-sm focus:outline-none focus:border-brand-red placeholder-gray-600"
                />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-brand-red text-white py-3 font-medium hover:bg-brand-red-dark transition-colors flex items-center justify-center gap-2 disabled:opacity-60 mt-2">
              {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Shield size={16} /> Sign In to Admin</>}
            </button>
          </form>

          <div className="mt-4 p-3 bg-gray-900/50 border border-gray-700 text-xs text-gray-500">
            <p className="font-medium text-gray-400 mb-1">First time setup?</p>
            <p>Run: <code className="text-brand-red font-mono">GET /api/admin/seed</code> to create default admin</p>
            <p className="mt-1">Default: admin@sakhi.com / Admin@123</p>
          </div>
        </div>
      </div>
    </div>
  )
}

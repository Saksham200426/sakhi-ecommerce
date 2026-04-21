import { createContext, useContext, useState, useEffect } from 'react'
import API from '../utils/api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedUser = localStorage.getItem('sakhi_user')
    const token = localStorage.getItem('sakhi_token')
    if (savedUser && token) {
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  const signup = async (name, email, password, phone) => {
    const { data } = await API.post('/auth/signup', { name, email, password, phone })
    localStorage.setItem('sakhi_token', data.token)
    localStorage.setItem('sakhi_user', JSON.stringify(data.user))
    setUser(data.user)
    return data
  }

  const login = async (email, password) => {
    const { data } = await API.post('/auth/login', { email, password })
    localStorage.setItem('sakhi_token', data.token)
    localStorage.setItem('sakhi_user', JSON.stringify(data.user))
    setUser(data.user)
    return data
  }

  const logout = () => {
    localStorage.removeItem('sakhi_token')
    localStorage.removeItem('sakhi_user')
    setUser(null)
    toast.success('Logged out successfully')
  }

  const refreshUser = async () => {
    try {
      const { data } = await API.get('/auth/me')
      setUser(data.user)
      localStorage.setItem('sakhi_user', JSON.stringify(data.user))
    } catch {
      logout()
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, logout, refreshUser, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

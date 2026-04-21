import axios from 'axios'

const AdminAPI = axios.create({ baseURL: '/api' })

AdminAPI.interceptors.request.use((config) => {
  const token = localStorage.getItem('sakhi_admin_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

AdminAPI.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('sakhi_admin_token')
      localStorage.removeItem('sakhi_admin')
      window.location.href = '/admin/login'
    }
    return Promise.reject(err)
  }
)

export default AdminAPI

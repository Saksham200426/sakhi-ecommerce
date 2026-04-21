// AdminEditProduct.jsx
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import AdminAPI from './adminApi'
import ProductForm from './ProductForm'

export default function AdminEditProduct() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    AdminAPI.get(`/products/${id}`)
      .then(({ data }) => setProduct(data.product))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-brand-red border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!product) return (
    <p className="text-gray-500 text-center py-10">Product not found.</p>
  )

  return <ProductForm mode="edit" initial={product} />
}

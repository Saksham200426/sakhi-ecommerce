import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react'
import API from '../utils/api'
import ProductCard from '../components/ProductCard'

const CATEGORIES = ['Garments', 'Handloom', 'Sarees', 'Kurtas', 'Dupattas', 'Fabric', 'Accessories']
const SORT_OPTIONS = [
  { label: 'Newest First', value: '-createdAt' },
  { label: 'Price: Low to High', value: 'price' },
  { label: 'Price: High to Low', value: '-price' },
  { label: 'Most Popular', value: '-ratings.count' },
]

export default function ProductListing() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState({})
  const [loading, setLoading] = useState(true)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const search = searchParams.get('search') || ''
  const category = searchParams.get('category') || ''
  const sort = searchParams.get('sort') || '-createdAt'
  const minPrice = searchParams.get('minPrice') || ''
  const maxPrice = searchParams.get('maxPrice') || ''
  const page = parseInt(searchParams.get('page') || '1')

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (category) params.set('category', category)
      if (sort) params.set('sort', sort)
      if (minPrice) params.set('minPrice', minPrice)
      if (maxPrice) params.set('maxPrice', maxPrice)
      params.set('page', page)
      params.set('limit', 12)

      const { data } = await API.get(`/products?${params}`)
      setProducts(data.products)
      setPagination(data.pagination)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [search, category, sort, minPrice, maxPrice, page])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    next.delete('page')
    setSearchParams(next)
  }

  const clearFilters = () => {
    setSearchParams({})
  }

  const hasFilters = category || minPrice || maxPrice || search

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-serif text-3xl font-semibold text-gray-900">
          {search ? `Results for "${search}"` : category || 'All Products'}
        </h1>
        {pagination.total !== undefined && (
          <p className="text-gray-500 text-sm mt-1">{pagination.total} products</p>
        )}
      </div>

      <div className="flex gap-6">
        {/* ── Sidebar Filters ── */}
        <aside className={`
          ${filtersOpen ? 'fixed inset-0 z-40 bg-white overflow-y-auto md:relative md:inset-auto md:z-auto md:bg-transparent' : 'hidden md:block'}
          w-full md:w-56 flex-shrink-0
        `}>
          <div className="flex items-center justify-between mb-5 md:hidden p-4">
            <h3 className="font-semibold">Filters</h3>
            <button onClick={() => setFiltersOpen(false)}><X size={20} /></button>
          </div>

          <div className="p-4 md:p-0 space-y-6">
            {hasFilters && (
              <button onClick={clearFilters} className="text-xs text-brand-red font-medium flex items-center gap-1 hover:underline">
                <X size={12} /> Clear all filters
              </button>
            )}

            {/* Category */}
            <div>
              <h4 className="font-semibold text-gray-900 text-sm mb-3 uppercase tracking-wider">Category</h4>
              <div className="space-y-1.5">
                <label className="flex items-center gap-2.5 cursor-pointer group">
                  <input type="radio" name="category" checked={!category} onChange={() => updateParam('category', '')}
                    className="accent-brand-red" />
                  <span className="text-sm text-gray-700 group-hover:text-brand-red transition-colors">All</span>
                </label>
                {CATEGORIES.map((cat) => (
                  <label key={cat} className="flex items-center gap-2.5 cursor-pointer group">
                    <input type="radio" name="category" value={cat} checked={category === cat} onChange={() => updateParam('category', cat)}
                      className="accent-brand-red" />
                    <span className="text-sm text-gray-700 group-hover:text-brand-red transition-colors">{cat}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <h4 className="font-semibold text-gray-900 text-sm mb-3 uppercase tracking-wider">Price Range</h4>
              <div className="space-y-2">
                {[['Under ₹500', '', '500'], ['₹500 – ₹1,000', '500', '1000'], ['₹1,000 – ₹3,000', '1000', '3000'], ['₹3,000 – ₹5,000', '3000', '5000'], ['Above ₹5,000', '5000', '']].map(([label, min, max]) => (
                  <label key={label} className="flex items-center gap-2.5 cursor-pointer group">
                    <input type="radio" name="price" checked={minPrice === min && maxPrice === max}
                      onChange={() => { updateParam('minPrice', min); updateParam('maxPrice', max) }}
                      className="accent-brand-red" />
                    <span className="text-sm text-gray-700 group-hover:text-brand-red transition-colors">{label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* ── Product Grid ── */}
        <div className="flex-1 min-w-0">
          {/* Sort & Filter Bar */}
          <div className="flex items-center justify-between mb-5 gap-3">
            <button
              className="md:hidden flex items-center gap-2 border border-gray-200 px-3 py-2 text-sm font-medium"
              onClick={() => setFiltersOpen(true)}
            >
              <SlidersHorizontal size={15} /> Filters
              {hasFilters && <span className="w-4 h-4 bg-brand-red text-white text-[10px] rounded-full flex items-center justify-center">!</span>}
            </button>

            <div className="flex items-center gap-2 ml-auto">
              <span className="text-sm text-gray-500 hidden sm:block">Sort by:</span>
              <div className="relative">
                <select
                  value={sort}
                  onChange={(e) => updateParam('sort', e.target.value)}
                  className="appearance-none border border-gray-200 px-3 py-2 pr-8 text-sm focus:outline-none focus:border-brand-red bg-white"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400" />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[3/4] bg-gray-200 mb-3" />
                  <div className="h-3 bg-gray-200 rounded mb-2 w-2/3" />
                  <div className="h-4 bg-gray-200 rounded mb-2" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 text-gray-500">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="font-serif text-2xl text-gray-700 mb-2">No products found</h3>
              <p className="mb-4">Try adjusting your filters or search query.</p>
              <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          )}

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-10">
              {[...Array(pagination.pages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => updateParam('page', i + 1)}
                  className={`w-9 h-9 text-sm font-medium border transition-colors ${page === i + 1 ? 'bg-brand-red text-white border-brand-red' : 'border-gray-200 text-gray-700 hover:border-brand-red hover:text-brand-red'}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

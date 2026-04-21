import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Upload, X, Plus, ImagePlus, Tag, Info,
  CheckCircle, AlertCircle, Sparkles, Package,
} from 'lucide-react'
import AdminAPI from './adminApi'
import toast from 'react-hot-toast'

const CATEGORIES = [
  { value: 'Sarees',       label: '🥻 Sarees',       desc: 'Silk, Cotton, Banarasi...' },
  { value: 'Kurtas',       label: '👘 Kurtas',       desc: 'Men & Women' },
  { value: 'Handloom',     label: '🧶 Handloom',     desc: 'Authentic woven fabrics' },
  { value: 'Garments',     label: '👗 Garments',     desc: 'Ready to wear' },
  { value: 'Dupattas',     label: '🧣 Dupattas',     desc: 'Stoles & scarves' },
  { value: 'Fabric',       label: '🎨 Fabric',       desc: 'Raw material by meter' },
  { value: 'Accessories',  label: '💍 Accessories',  desc: 'Jewellery & more' },
]

const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size', 'Custom']

const COLOR_PRESETS = [
  { name: 'Red',       hex: '#E53E3E' },
  { name: 'Maroon',    hex: '#7B2D2D' },
  { name: 'Blue',      hex: '#3182CE' },
  { name: 'Navy',      hex: '#1A365D' },
  { name: 'Green',     hex: '#38A169' },
  { name: 'Yellow',    hex: '#D69E2E' },
  { name: 'Orange',    hex: '#DD6B20' },
  { name: 'Pink',      hex: '#D53F8C' },
  { name: 'Purple',    hex: '#805AD5' },
  { name: 'White',     hex: '#F7FAFC' },
  { name: 'Black',     hex: '#1A202C' },
  { name: 'Gold',      hex: '#B7791F' },
  { name: 'Cream',     hex: '#FFFFF0' },
  { name: 'Turquoise', hex: '#319795' },
]

// ─── Reusable field wrapper ───────────────────────────
const Field = ({ label, required, hint, children }) => (
  <div>
    <div className="flex items-center justify-between mb-1.5">
      <label className="text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-brand-red ml-0.5">*</span>}
      </label>
      {hint && <span className="text-[11px] text-gray-400">{hint}</span>}
    </div>
    {children}
  </div>
)

// ─── Section header ───────────────────────────────────
const Section = ({ icon: Icon, title, children }) => (
  <div className="bg-white border border-gray-100 overflow-hidden">
    <div className="flex items-center gap-2.5 px-5 py-3.5 bg-gray-50 border-b border-gray-100">
      <Icon size={16} className="text-brand-red" />
      <h3 className="font-semibold text-gray-800 text-sm">{title}</h3>
    </div>
    <div className="p-5 space-y-5">{children}</div>
  </div>
)

// ─────────────────────────────────────────────────────────
export default function ProductForm({ initial = {}, mode = 'add' }) {
  const navigate  = useNavigate()
  const fileRef   = useRef(null)
  const [loading, setLoading] = useState(false)

  // Image state: { url, file } — file=null means existing server image
  const [images, setImages] = useState(
    initial.images?.map(img => ({
      url: img.url.startsWith('http') ? img.url : `http://localhost:5000${img.url}`,
      file: null,
    })) || []
  )
  const [dragging, setDragging] = useState(false)

  const [form, setForm] = useState({
    name:             initial.name             || '',
    description:      initial.description      || '',
    price:            initial.price            || '',
    originalPrice:    initial.originalPrice    || '',
    category:         initial.category         || '',
    subCategory:      initial.subCategory      || '',
    stock:            initial.stock            ?? 0,
    fabric:           initial.fabric           || '',
    origin:           initial.origin           || '',
    careInstructions: initial.careInstructions || '',
    isFeatured:       initial.isFeatured       || false,
    isActive:         initial.isActive         ?? true,
    sizes:            initial.sizes            || [],
    colors:           initial.colors           || [],
    tags:             initial.tags             || [],
  })

  const [tagInput,   setTagInput]   = useState('')
  const [colorInput, setColorInput] = useState('')

  // ── Computed discount ──
  const discount = form.price && form.originalPrice && Number(form.originalPrice) > Number(form.price)
    ? Math.round(((form.originalPrice - form.price) / form.originalPrice) * 100)
    : null

  // ── Handlers ──────────────────────────────────────
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleSizeToggle = (size) => {
    setForm(f => ({
      ...f,
      sizes: f.sizes.includes(size)
        ? f.sizes.filter(s => s !== size)
        : [...f.sizes, size],
    }))
  }

  const addColor = (name) => {
    const trimmed = name.trim()
    if (trimmed && !form.colors.includes(trimmed)) {
      setForm(f => ({ ...f, colors: [...f.colors, trimmed] }))
      setColorInput('')
    }
  }

  const removeColor = (c) => setForm(f => ({ ...f, colors: f.colors.filter(x => x !== c) }))

  const addTag = () => {
    const trimmed = tagInput.trim()
    if (trimmed && !form.tags.includes(trimmed)) {
      setForm(f => ({ ...f, tags: [...f.tags, trimmed] }))
      setTagInput('')
    }
  }

  const removeTag = (t) => setForm(f => ({ ...f, tags: f.tags.filter(x => x !== t) }))

  // ── Image handling ────────────────────────────────
  const addImageFiles = (files) => {
    const valid = Array.from(files).filter(f => f.type.startsWith('image/'))
    if (images.length + valid.length > 5) {
      toast.error('Maximum 5 images allowed')
      return
    }
    const newPreviews = valid.map(file => ({
      url: URL.createObjectURL(file),
      file,
    }))
    setImages(prev => [...prev, ...newPreviews])
  }

  const removeImage = (index) => setImages(prev => prev.filter((_, i) => i !== index))

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    addImageFiles(e.dataTransfer.files)
  }

  // ── Submit ────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validation
    if (!form.name.trim())        return toast.error('Product name is required')
    if (!form.price || form.price <= 0) return toast.error('Valid price is required')
    if (!form.category)           return toast.error('Please select a category')
    if (!form.description.trim()) return toast.error('Product description is required')
    if (!form.stock && form.stock !== 0) return toast.error('Stock quantity is required')

    setLoading(true)
    try {
      const fd = new FormData()

      // Append scalar fields
      const scalarFields = ['name','description','price','originalPrice','category',
        'subCategory','stock','fabric','origin','careInstructions']
      scalarFields.forEach(key => {
        if (form[key] !== '' && form[key] !== undefined) fd.append(key, form[key])
      })

      fd.append('isFeatured', form.isFeatured)
      fd.append('isActive', form.isActive)

      // Append arrays as JSON strings
      fd.append('sizes',  JSON.stringify(form.sizes))
      fd.append('colors', JSON.stringify(form.colors))
      fd.append('tags',   JSON.stringify(form.tags))

      // Append new image files
      images.forEach(img => {
        if (img.file) fd.append('images', img.file)
      })

      const url    = mode === 'add' ? '/products' : `/products/${initial._id}`
      const method = mode === 'add' ? 'post' : 'put'

      await AdminAPI[method](url, fd, { headers: { 'Content-Type': 'multipart/form-data' } })

      toast.success(mode === 'add' ? '✅ Product created!' : '✅ Product updated!')
      navigate('/admin/products')
    } catch (err) {
      console.error(err)
      toast.error(err.response?.data?.message || 'Failed to save product')
    } finally {
      setLoading(false)
    }
  }

  // ─────────────────────────────────────────────────
  return (
    <form onSubmit={handleSubmit} className="animate-fade-in">
      {/* ── Top action bar ── */}
      <div className="flex items-center justify-between mb-6">
        <button
          type="button"
          onClick={() => navigate('/admin/products')}
          className="text-sm text-gray-500 hover:text-brand-red transition-colors flex items-center gap-1"
        >
          ← Back to Products
        </button>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate('/admin/products')}
            className="border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Discard
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex items-center gap-2 disabled:opacity-60 text-sm px-5 py-2"
          >
            {loading
              ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving…</>
              : <><CheckCircle size={15} /> {mode === 'add' ? 'Publish Product' : 'Save Changes'}</>
            }
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* ════════ LEFT (2 cols) ════════ */}
        <div className="xl:col-span-2 space-y-5">

          {/* Basic Info */}
          <Section icon={Package} title="Basic Information">
            <Field label="Product Name" required hint="Max 80 characters">
              <input
                name="name" value={form.name} onChange={handleChange}
                placeholder="e.g. Banarasi Silk Saree — Royal Red"
                maxLength={80}
                className="input-field"
              />
              {form.name && (
                <p className="text-[11px] text-gray-400 mt-1">{form.name.length}/80 characters</p>
              )}
            </Field>

            <Field label="Description" required hint="Describe material, occasion, uniqueness">
              <textarea
                name="description" value={form.description} onChange={handleChange}
                placeholder="Describe the product in detail — fabric quality, weave style, occasion suitability, special features..."
                rows={5}
                className="input-field resize-none leading-relaxed"
              />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Category" required>
                <select name="category" value={form.category} onChange={handleChange} className="input-field">
                  <option value="">— Select Category —</option>
                  {CATEGORIES.map(c => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </Field>
              <Field label="Sub-category" hint="Optional">
                <input
                  name="subCategory" value={form.subCategory} onChange={handleChange}
                  placeholder="e.g. Bridal, Casual, Festive"
                  className="input-field"
                />
              </Field>
            </div>
          </Section>

          {/* Pricing */}
          <Section icon={Tag} title="Pricing & Inventory">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Selling Price (₹)" required>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium text-sm">₹</span>
                  <input
                    type="number" name="price" value={form.price} onChange={handleChange}
                    placeholder="1999" min="0" className="input-field pl-7"
                  />
                </div>
              </Field>
              <Field label="Original / MRP (₹)" hint="For showing discount">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium text-sm">₹</span>
                  <input
                    type="number" name="originalPrice" value={form.originalPrice} onChange={handleChange}
                    placeholder="2499" min="0" className="input-field pl-7"
                  />
                </div>
              </Field>
            </div>

            {/* Discount preview */}
            {discount && (
              <div className="flex items-center gap-2 text-sm bg-green-50 border border-green-100 px-4 py-2.5">
                <CheckCircle size={14} className="text-green-600 flex-shrink-0" />
                <span className="text-green-700">
                  Customers will see <strong>{discount}% off</strong> — saving ₹{(Number(form.originalPrice) - Number(form.price)).toLocaleString('en-IN')}
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <Field label="Stock Quantity" required>
                <input
                  type="number" name="stock" value={form.stock} onChange={handleChange}
                  min="0" placeholder="0"
                  className="input-field"
                />
                {Number(form.stock) === 0 && (
                  <p className="text-xs text-amber-600 mt-1 flex items-center gap-1">
                    <AlertCircle size={11} /> Product will show as "Out of Stock"
                  </p>
                )}
                {Number(form.stock) > 0 && Number(form.stock) < 10 && (
                  <p className="text-xs text-amber-600 mt-1 flex items-center gap-1">
                    <AlertCircle size={11} /> Low stock — "Only {form.stock} left" label will appear
                  </p>
                )}
              </Field>
              <Field label="Sub-category / Style">
                <input
                  name="subCategory" value={form.subCategory} onChange={handleChange}
                  placeholder="Bridal / Casual / Festive"
                  className="input-field"
                />
              </Field>
            </div>
          </Section>

          {/* Sizes */}
          <Section icon={Info} title="Sizes">
            <div className="flex flex-wrap gap-2">
              {SIZE_OPTIONS.map(size => (
                <button
                  type="button" key={size}
                  onClick={() => handleSizeToggle(size)}
                  className={`px-4 py-2 text-sm border-2 font-medium transition-all ${
                    form.sizes.includes(size)
                      ? 'border-brand-red bg-brand-red text-white shadow-sm'
                      : 'border-gray-200 text-gray-600 hover:border-gray-400'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
            {form.sizes.length > 0 && (
              <p className="text-xs text-gray-500">
                Selected: <strong>{form.sizes.join(', ')}</strong>
              </p>
            )}
          </Section>

          {/* Colors */}
          <Section icon={Sparkles} title="Colors Available">
            {/* Preset palette */}
            <div>
              <p className="text-xs text-gray-400 mb-2 uppercase tracking-wider">Quick select</p>
              <div className="flex flex-wrap gap-2">
                {COLOR_PRESETS.map(c => (
                  <button
                    type="button" key={c.name}
                    title={c.name}
                    onClick={() => addColor(c.name)}
                    className={`relative w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${
                      form.colors.includes(c.name) ? 'border-brand-red scale-110' : 'border-gray-200'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  >
                    {form.colors.includes(c.name) && (
                      <span className="absolute inset-0 flex items-center justify-center text-white text-[10px] font-bold">✓</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom color input */}
            <div>
              <p className="text-xs text-gray-400 mb-2 uppercase tracking-wider">Custom color name</p>
              <div className="flex gap-2">
                <input
                  value={colorInput} onChange={e => setColorInput(e.target.value)}
                  placeholder="e.g. Royal Blue, Peacock Green"
                  className="input-field text-sm flex-1"
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addColor(colorInput))}
                />
                <button
                  type="button" onClick={() => addColor(colorInput)}
                  className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-sm font-medium transition-colors"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Selected colors chips */}
            {form.colors.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {form.colors.map(c => (
                  <span key={c} className="flex items-center gap-1.5 bg-gray-100 text-gray-700 text-xs px-3 py-1.5 font-medium">
                    {c}
                    <button type="button" onClick={() => removeColor(c)} className="hover:text-brand-red">
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </Section>

          {/* Tags */}
          <Section icon={Tag} title="Tags">
            <p className="text-xs text-gray-500 -mt-2">Tags help customers find your product via search. Use occasion, style, or fabric keywords.</p>
            <div className="flex gap-2">
              <input
                value={tagInput} onChange={e => setTagInput(e.target.value)}
                placeholder="e.g. wedding, festive, silk, handwoven"
                className="input-field text-sm flex-1"
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTag())}
              />
              <button
                type="button" onClick={addTag}
                className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-sm font-medium transition-colors flex items-center gap-1"
              >
                <Plus size={14} /> Add
              </button>
            </div>
            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {form.tags.map(t => (
                  <span key={t} className="flex items-center gap-1.5 bg-brand-red-light text-brand-red text-xs px-3 py-1.5 font-medium">
                    #{t}
                    <button type="button" onClick={() => removeTag(t)} className="hover:text-brand-red-dark">
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </Section>

          {/* Additional details */}
          <Section icon={Info} title="Additional Details">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Fabric / Material">
                <input
                  name="fabric" value={form.fabric} onChange={handleChange}
                  placeholder="e.g. Pure Banarasi Silk"
                  className="input-field"
                />
              </Field>
              <Field label="Region / Origin">
                <input
                  name="origin" value={form.origin} onChange={handleChange}
                  placeholder="e.g. Varanasi, West Bengal"
                  className="input-field"
                />
              </Field>
            </div>
            <Field label="Care Instructions">
              <input
                name="careInstructions" value={form.careInstructions} onChange={handleChange}
                placeholder="e.g. Dry clean only. Do not wring."
                className="input-field"
              />
            </Field>
          </Section>
        </div>

        {/* ════════ RIGHT (1 col) ════════ */}
        <div className="space-y-5">

          {/* Images */}
          <Section icon={ImagePlus} title="Product Images">
            <p className="text-xs text-gray-400 -mt-2">Upload up to 5 images. First image is the main display photo.</p>

            {/* Drop zone */}
            <div
              onDragOver={e => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current?.click()}
              className={`border-2 border-dashed rounded-none py-8 flex flex-col items-center justify-center cursor-pointer transition-colors ${
                dragging ? 'border-brand-red bg-brand-red-light' : 'border-gray-200 hover:border-brand-red hover:bg-gray-50'
              }`}
            >
              <Upload size={24} className={`mb-2 ${dragging ? 'text-brand-red' : 'text-gray-300'}`} />
              <p className="text-sm font-medium text-gray-600">Drop images here</p>
              <p className="text-xs text-gray-400 mt-1">or click to browse</p>
              <p className="text-[11px] text-gray-300 mt-2">JPG, PNG, WEBP · Max 5MB each</p>
            </div>
            <input
              ref={fileRef} type="file" accept="image/*" multiple
              onChange={e => addImageFiles(e.target.files)}
              className="hidden"
            />

            {/* Image grid */}
            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {images.map((img, i) => (
                  <div key={i} className="relative aspect-square group overflow-hidden bg-gray-100">
                    <img
                      src={img.url} alt=""
                      className="w-full h-full object-cover"
                      onError={e => { e.target.src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=200&q=60' }}
                    />
                    {/* Main badge */}
                    {i === 0 && (
                      <span className="absolute bottom-1 left-1 bg-brand-red text-white text-[9px] font-bold px-1.5 py-0.5 uppercase tracking-wide">
                        Main
                      </span>
                    )}
                    {/* Remove button */}
                    <button
                      type="button" onClick={() => removeImage(i)}
                      className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                    >
                      <X size={11} />
                    </button>
                    {/* New file indicator */}
                    {img.file && (
                      <span className="absolute top-1 left-1 bg-green-500 text-white text-[9px] px-1.5 py-0.5 font-bold">NEW</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Section>

          {/* Settings */}
          <Section icon={Sparkles} title="Product Settings">
            <label className="flex items-start gap-3 cursor-pointer group p-3 border border-gray-100 hover:border-brand-red hover:bg-brand-red-light/30 transition-colors">
              <input
                type="checkbox" name="isActive" checked={form.isActive} onChange={handleChange}
                className="w-4 h-4 accent-brand-red mt-0.5 flex-shrink-0"
              />
              <div>
                <p className="text-sm font-medium text-gray-800">Published & Active</p>
                <p className="text-xs text-gray-400 mt-0.5">Visible to all customers on the store</p>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer group p-3 border border-gray-100 hover:border-amber-400 hover:bg-amber-50/50 transition-colors">
              <input
                type="checkbox" name="isFeatured" checked={form.isFeatured} onChange={handleChange}
                className="w-4 h-4 accent-amber-500 mt-0.5 flex-shrink-0"
              />
              <div>
                <p className="text-sm font-medium text-gray-800">Featured Product ⭐</p>
                <p className="text-xs text-gray-400 mt-0.5">Appears in the Featured section on homepage</p>
              </div>
            </label>
          </Section>

          {/* Live preview card */}
          {(form.name || images.length > 0) && (
            <div className="border border-gray-100 overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-100">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Preview</span>
              </div>
              <div className="p-3">
                <div className="aspect-[3/4] bg-gray-100 overflow-hidden mb-3">
                  {images.length > 0 ? (
                    <img src={images[0].url} alt="" className="w-full h-full object-cover" onError={e => { e.target.style.display = 'none' }} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                      <Package size={32} />
                    </div>
                  )}
                </div>
                {form.category && (
                  <p className="text-[10px] text-brand-red font-medium uppercase tracking-widest mb-1">{form.category}</p>
                )}
                <p className="font-medium text-gray-900 text-sm leading-tight mb-2">
                  {form.name || 'Product Name'}
                </p>
                <div className="flex items-center gap-2">
                  {form.price && (
                    <span className="font-semibold text-gray-900">₹{Number(form.price).toLocaleString('en-IN')}</span>
                  )}
                  {form.originalPrice && Number(form.originalPrice) > Number(form.price) && (
                    <span className="text-xs text-gray-400 line-through">₹{Number(form.originalPrice).toLocaleString('en-IN')}</span>
                  )}
                  {discount && (
                    <span className="text-[10px] bg-green-50 text-green-700 font-bold px-1.5 py-0.5">{discount}% off</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Submit (also at bottom of right col) */}
          <button
            type="submit" disabled={loading}
            className="w-full btn-primary flex items-center justify-center gap-2 py-3.5 disabled:opacity-60"
          >
            {loading
              ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving…</>
              : <><CheckCircle size={16} /> {mode === 'add' ? 'Publish Product' : 'Save Changes'}</>
            }
          </button>
        </div>
      </div>
    </form>
  )
}

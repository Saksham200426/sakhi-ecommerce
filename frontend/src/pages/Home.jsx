import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles, Shield, RefreshCcw, Truck } from 'lucide-react'
import API from '../utils/api'
import ProductCard from '../components/ProductCard'

const HERO_BG = 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=1400&q=80'

const CATEGORIES = [
  { name: 'Sarees', href: '/products?category=Sarees', img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&q=80', desc: 'Handwoven elegance' },
  { name: 'Kurtas', href: '/products?category=Kurtas', img: 'https://images.unsplash.com/photo-1617627143233-ed2d5d5f1ac6?w=400&q=80', desc: 'Everyday grace' },
  { name: 'Handloom', href: '/products?category=Handloom', img: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400&q=80', desc: 'Artisan crafted' },
  { name: 'Fabric', href: '/products?category=Fabric', img: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400&q=80', desc: 'Pure & authentic' },
]

const TRUST_BADGES = [
  { icon: Truck, title: 'Free Shipping', desc: 'On orders above ₹999' },
  { icon: Shield, title: '100% Authentic', desc: 'Verified handloom products' },
  { icon: RefreshCcw, title: 'Easy Returns', desc: '15-day hassle-free returns' },
  { icon: Sparkles, title: 'Premium Quality', desc: 'Certified artisan weaves' },
]

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [newArrivals, setNewArrivals] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const [featuredRes, newRes] = await Promise.all([
          API.get('/products?featured=true&limit=8'),
          API.get('/products?sort=-createdAt&limit=4'),
        ])
        setFeatured(featuredRes.data.products)
        setNewArrivals(newRes.data.products)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [])

  return (
    <div className="animate-fade-in">
      {/* ── HERO ─────────────────────────────────────── */}
      <section className="relative h-[85vh] min-h-[500px] overflow-hidden">
        <img src={HERO_BG} alt="Sakhi Banner" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
        <div className="relative z-10 h-full flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full">
            <div className="max-w-xl">
              <span className="inline-block bg-brand-red text-white text-xs font-medium tracking-[0.2em] uppercase px-3 py-1.5 mb-5">New Collection 2025</span>
              <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl text-white font-semibold leading-tight mb-5">
                Wear the <br />
                <em className="not-italic text-red-300">Soul</em> of India
              </h1>
              <p className="text-gray-200 text-lg mb-8 leading-relaxed">
                Handcrafted sarees, kurtas & handloom fabrics — each piece tells a story of tradition, artistry, and pride.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/products" className="btn-primary flex items-center gap-2">
                  Explore Collection <ArrowRight size={16} />
                </Link>
                <Link to="/products?category=Handloom" className="border border-white text-white px-6 py-3 font-medium hover:bg-white hover:text-gray-900 transition-all duration-200">
                  Handloom Edit
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TRUST BADGES ──────────────────────────────── */}
      <section className="bg-brand-cream border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-gray-100">
            {TRUST_BADGES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-center gap-3 px-6 py-5">
                <div className="w-9 h-9 bg-brand-red/10 flex items-center justify-center flex-shrink-0">
                  <Icon size={17} className="text-brand-red" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{title}</p>
                  <p className="text-xs text-gray-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CATEGORIES ────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-10">
          <p className="text-brand-red text-xs tracking-[0.2em] uppercase font-medium mb-2">Browse by Category</p>
          <h2 className="section-title">Shop the Collection</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {CATEGORIES.map((cat) => (
            <Link key={cat.name} to={cat.href} className="group relative overflow-hidden aspect-[3/4] bg-gray-100">
              <img src={cat.img} alt={cat.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&q=80' }} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-0 left-0 p-4">
                <h3 className="font-serif text-white text-xl font-semibold">{cat.name}</h3>
                <p className="text-gray-300 text-xs mt-0.5">{cat.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── FEATURED PRODUCTS ─────────────────────────── */}
      <section className="bg-brand-warm py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-brand-red text-xs tracking-[0.2em] uppercase font-medium mb-2">Curated for You</p>
              <h2 className="section-title">Featured Products</h2>
            </div>
            <Link to="/products?featured=true" className="text-sm font-medium text-brand-red hover:underline flex items-center gap-1">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[3/4] bg-gray-200 mb-3" />
                  <div className="h-3 bg-gray-200 rounded mb-2 w-2/3" />
                  <div className="h-4 bg-gray-200 rounded mb-2" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : featured.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {featured.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <p>No featured products yet. Add some from the admin panel!</p>
              <Link to="/products" className="btn-primary mt-4 inline-flex">Browse All Products</Link>
            </div>
          )}
        </div>
      </section>

      {/* ── BANNER CTA ────────────────────────────────── */}
      <section className="relative py-20 bg-gray-900 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-96 h-96 bg-brand-red rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-brand-red rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 text-center">
          <p className="text-brand-red text-xs tracking-[0.3em] uppercase font-medium mb-3">The Handloom Movement</p>
          <h2 className="font-serif text-4xl md:text-5xl text-white font-semibold mb-4">
            Every Thread Has a Story
          </h2>
          <p className="text-gray-400 text-lg mb-8 leading-relaxed">
            Our weavers put their heart into every saree, every kurta. When you buy from Sakhi, you support real artisans across India.
          </p>
          <Link to="/products?category=Handloom" className="btn-primary inline-flex items-center gap-2">
            Shop Handloom <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* ── NEW ARRIVALS ──────────────────────────────── */}
      {newArrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-brand-red text-xs tracking-[0.2em] uppercase font-medium mb-2">Just In</p>
              <h2 className="section-title">New Arrivals</h2>
            </div>
            <Link to="/products?sort=-createdAt" className="text-sm font-medium text-brand-red hover:underline flex items-center gap-1">
              See All <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {newArrivals.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  )
}

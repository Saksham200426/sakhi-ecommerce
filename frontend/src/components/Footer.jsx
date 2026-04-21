import { Link } from 'react-router-dom'
import { Instagram, Facebook, Twitter, Mail, Phone, MapPin } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-gray-800">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-brand-red flex items-center justify-center">
                <span className="text-white font-serif font-bold text-sm">S</span>
              </div>
              <span className="font-serif text-2xl font-semibold text-white">Sakhi</span>
            </div>
            <p className="text-sm leading-relaxed mb-4">
              Premium Indian garments & handloom — crafted with tradition, worn with pride.
            </p>
            <div className="flex gap-3">
              {[Instagram, Facebook, Twitter].map((Icon, i) => (
                <a key={i} href="#" className="w-8 h-8 bg-gray-800 flex items-center justify-center hover:bg-brand-red transition-colors duration-200">
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-white font-semibold mb-4 tracking-wide text-sm uppercase">Shop</h4>
            <ul className="space-y-2.5 text-sm">
              {[['Sarees', '/products?category=Sarees'], ['Kurtas', '/products?category=Kurtas'], ['Handloom', '/products?category=Handloom'], ['Fabric', '/products?category=Fabric'], ['Accessories', '/products?category=Accessories']].map(([label, href]) => (
                <li key={label}><Link to={href} className="hover:text-white hover:translate-x-1 transition-all inline-block">{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="text-white font-semibold mb-4 tracking-wide text-sm uppercase">Help</h4>
            <ul className="space-y-2.5 text-sm">
              {['Track Order', 'Returns & Exchange', 'Size Guide', 'Care Instructions', 'FAQ'].map((item) => (
                <li key={item}><a href="#" className="hover:text-white transition-colors">{item}</a></li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4 tracking-wide text-sm uppercase">Contact</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2.5"><Mail size={14} className="text-brand-red flex-shrink-0" /> support@sakhi.in</li>
              <li className="flex items-center gap-2.5"><Phone size={14} className="text-brand-red flex-shrink-0" /> +91 98765 43210</li>
              <li className="flex items-start gap-2.5"><MapPin size={14} className="text-brand-red flex-shrink-0 mt-0.5" /> Connaught Place, New Delhi — 110001</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-600">
          <p>© {new Date().getFullYear()} Sakhi. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-gray-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-gray-400 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-gray-400 transition-colors">Shipping Policy</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

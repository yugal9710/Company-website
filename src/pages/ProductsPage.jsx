import React, { useState, useEffect } from 'react';
import { useSite } from '../context/SiteContext';
import { 
  Search, 
  Filter, 
  CheckCircle2, 
  Calendar, 
  ArrowRight, 
  ShieldCheck, 
  SlidersHorizontal,
  Layers,
  Sparkles,
  Mountain,
  Server,
  Cpu
} from 'lucide-react';

export default function ProductsPage({ setActivePage, setSelectedProductSlug }) {
  const { formatPrice } = useSite();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPlatform, setSelectedPlatform] = useState('All');
  const [loading, setLoading] = useState(true);

  const categories = [
    'All',
    'Education Technology & Institutional ERP',
    'AgriTech & Cooperative ERP',
    'Retail, Wholesale & Hardware ERP',
    'HealthTech & Clinical ERP',
    'Cybersecurity & BFSI Security',
    'Cloud Infrastructure & FinOps',
    'Managed IT & Security Services'
  ];

  const platforms = [
    'All',
    'Web SaaS Cloud',
    'Windows Desktop',
    'Android Mobile (Offline Mode)',
    'iPad & Android Tablet Operatory',
    'WhatsApp Cloud API',
    'CEHRD IEMIS Government Portal',
    '80mm Thermal Receipt Printers',
    'Digital Weighbridge & Scales',
    'Kathmandu Private Cloud',
    'AWS Asia Pacific',
    'Kubernetes'
  ];

  useEffect(() => {
    fetchProducts();
  }, [search, selectedCategory, selectedPlatform]);

  const fetchProducts = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (selectedCategory !== 'All') params.append('category', selectedCategory);
    if (selectedPlatform !== 'All') params.append('platform', selectedPlatform);
    params.append('publicOnly', 'true');

    fetch(`/api/products?${params.toString()}`)
      .then(res => res.json())
      .then(data => {
        setProducts(data.products || []);
      })
      .catch(err => console.error('Failed to load products:', err))
      .finally(() => setLoading(false));
  };

  const handleProductClick = (slug) => {
    setSelectedProductSlug(slug);
    setActivePage('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookDemo = (slug) => {
    setSelectedProductSlug(slug);
    setActivePage('demo-booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 animate-fade-in">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-crimson-500/10 border border-crimson-500/20 text-xs font-semibold text-crimson-400">
          <Mountain className="w-3.5 h-3.5 text-crimson-400" />
          <span>Sovereign Himalayan Enterprise Tech</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
          Enterprise Products & Managed Cloud
        </h1>
        <p className="text-slate-300 text-base leading-relaxed">
          Engineered for Nepal Rastra Bank (NRB) compliance, BFSI zero-trust isolation, sub-millisecond local network routing, and 24/7 Kathmandu SOC operations.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-5">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Search Input */}
          <div className="relative w-full md:w-96">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search products by keyword, feature, or platform..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-brand-500 transition"
            />
          </div>

          {/* Platform selector */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-brand-400" /> Platform:
            </span>
            <select
              value={selectedPlatform}
              onChange={(e) => setSelectedPlatform(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg text-xs text-white px-3 py-2 focus:outline-none focus:border-brand-500 cursor-pointer"
            >
              {platforms.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800/80">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-crimson-600 to-brand-600 text-white shadow-glow'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-850 border border-slate-800/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <span>Showing {products.length} sovereign enterprise solutions</span>
        {(search || selectedCategory !== 'All' || selectedPlatform !== 'All') && (
          <button
            onClick={() => {
              setSearch('');
              setSelectedCategory('All');
              setSelectedPlatform('All');
            }}
            className="text-brand-400 hover:text-white underline cursor-pointer"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="py-20 text-center text-slate-400">Loading enterprise solutions catalog...</div>
      ) : products.length === 0 ? (
        <div className="glass-card p-12 rounded-2xl text-center space-y-4">
          <p className="text-slate-300 text-base">No products matched your search criteria.</p>
          <button
            onClick={() => {
              setSearch('');
              setSelectedCategory('All');
              setSelectedPlatform('All');
            }}
            className="px-4 py-2 bg-brand-600 text-white rounded-lg text-xs font-semibold cursor-pointer"
          >
            View All Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map(product => (
            <div
              key={product.id}
              className="glass-card rounded-3xl overflow-hidden flex flex-col group transition-all duration-300 hover:border-brand-500/50 hover:shadow-glow-humanist"
            >
              {/* Media image */}
              <div className="relative h-52 overflow-hidden bg-slate-900 flex flex-col justify-between">
                <img
                  src={product.media?.hero || '/images/products/hamro-vidhyalaya-hero.jpg'}
                  alt=""
                  onError={(e) => {
                    const fallback = product.media?.fallback || 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800';
                    if (e.currentTarget.src !== fallback) {
                      e.currentTarget.src = fallback;
                    }
                  }}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent pointer-events-none" />
                
                {/* Top Badges Bar: Clean Non-Overlapping Layout */}
                <div className="relative z-10 p-3 flex items-start justify-between gap-2 pointer-events-none">
                  <span
                    className="px-2.5 py-1 rounded-full bg-slate-950/85 backdrop-blur-md border border-slate-700/80 text-[10px] font-semibold text-brand-300 truncate max-w-[55%] shadow-sm"
                    title={product.category}
                  >
                    {product.category}
                  </span>
                  {product.media?.badge && (
                    <span className="px-2.5 py-1 rounded-full bg-crimson-950/90 backdrop-blur-md text-crimson-300 border border-crimson-500/50 text-[10px] font-bold shrink-0 shadow-sm">
                      {product.media.badge}
                    </span>
                  )}
                </div>
              </div>

              {/* Body */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-bold text-white group-hover:text-brand-300 transition font-display">
                    {product.name}
                  </h3>
                  <p className="text-xs text-brand-400 font-semibold mt-1 font-sans">
                    {product.tagline}
                  </p>
                  <p className="text-slate-300 text-xs mt-3 line-clamp-3 leading-relaxed font-sans">
                    {product.summary}
                  </p>

                  {/* Top Features */}
                  <div className="mt-5 space-y-2">
                    {product.features?.slice(0, 3).map((f, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                        <span><strong>{f.title}:</strong> {f.desc.slice(0, 55)}...</span>
                      </div>
                    ))}
                  </div>

                  {/* Platforms */}
                  <div className="pt-4 mt-4 border-t border-slate-800 flex flex-wrap gap-1">
                    {product.supported_platforms?.slice(0, 4).map(plat => (
                      <span key={plat} className="px-2 py-0.5 rounded bg-slate-900 text-slate-400 text-[10px] font-medium border border-slate-800">
                        {plat}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer and Pricing / Actions */}
                <div className="pt-6 mt-6 border-t border-slate-800/80">
                  {product.pricing_tiers?.[0] && (
                    <div className="flex items-baseline justify-between mb-4">
                      <span className="text-xs text-slate-400">Starting from:</span>
                      <div>
                        <span className="text-base font-bold text-white">
                          {formatPrice(product.pricing_tiers[0].price)}
                        </span>
                        <span className="text-[11px] text-slate-400 ml-1">/ {product.pricing_tiers[0].period}</span>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleProductClick(product.slug)}
                      className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold transition text-center cursor-pointer"
                    >
                      Specifications
                    </button>
                    <button
                      onClick={() => handleBookDemo(product.slug)}
                      className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white text-xs font-semibold shadow-glow transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Book Demo</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

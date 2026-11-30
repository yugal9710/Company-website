import React, { useState, useEffect } from 'react';
import { useSite } from '../context/SiteContext';
import { 
  ShieldCheck, 
  ArrowLeft, 
  Calendar, 
  CheckCircle2, 
  Layers, 
  Server, 
  Cpu, 
  Lock, 
  Download, 
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Sparkles,
  HelpCircle,
  Mountain
} from 'lucide-react';

export default function ProductDetailPage({ slug, setActivePage, setSelectedProductSlug }) {
  const { formatPrice, showToast } = useSite();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeMediaTab, setActiveMediaTab] = useState('architecture');

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    fetch(`/api/products/${slug}`)
      .then(res => {
        if (!res.ok) throw new Error('Product not found');
        return res.json();
      })
      .then(data => {
        setProduct(data.product);
      })
      .catch(err => {
        console.error('Error fetching product detail:', err);
        showToast('Failed to load product specifications', 'error');
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const handleBookDemo = () => {
    setSelectedProductSlug(product.slug);
    setActivePage('demo-booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center text-slate-400">
        Loading technical specifications & architecture topology...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center space-y-4">
        <h2 className="text-2xl font-bold text-white">Product Not Found</h2>
        <p className="text-slate-400 text-sm">The requested product could not be located or may have been archived.</p>
        <button
          onClick={() => setActivePage('products')}
          className="px-5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-semibold cursor-pointer"
        >
          Return to Product Catalog
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16 animate-fade-in">
      {/* Back button */}
      <div>
        <button
          onClick={() => setActivePage('products')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Products & Services Catalog</span>
        </button>
      </div>

      {/* Hero Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left column info */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-3 py-1 rounded-full bg-crimson-500/10 border border-crimson-500/20 text-crimson-300 text-xs font-semibold flex items-center gap-1.5">
              <Mountain className="w-3.5 h-3.5 text-crimson-400" />
              {product.category}
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300 text-xs font-medium flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-brand-400" />
              {product.demo_duration || 45} Min Guided Demonstration
            </span>
            {product.status !== 'published' && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-bold">
                Draft Preview Mode
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight font-display">
            {product.name}
          </h1>

          <p className="text-base sm:text-lg text-brand-300 font-semibold leading-relaxed font-sans">
            {product.tagline}
          </p>

          <p className="text-slate-200 text-sm leading-relaxed font-sans">
            {product.description}
          </p>

          {/* Action cluster */}
          <div className="pt-4 flex flex-wrap items-center gap-4">
            <button
              onClick={handleBookDemo}
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-crimson-600 via-brand-600 to-brand-500 hover:from-crimson-500 hover:to-brand-400 text-white font-bold text-sm shadow-glow transition flex items-center gap-2 cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span>{product.cta_text || 'Schedule Live Demo'}</span>
            </button>

            <button
              onClick={() => {
                showToast('Anaya Craft Technical Architecture Spec (PDF) prepared for download.', 'success');
              }}
              className="px-6 py-4 rounded-xl bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-700 text-sm font-semibold transition flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4 text-brand-400" />
              <span>Architecture Spec (PDF)</span>
            </button>
          </div>
        </div>

        {/* Right column: Interactive Visual Showcase */}
        <div className="lg:col-span-5">
          <div className="glass-panel p-3 rounded-3xl border border-slate-700 shadow-2xl overflow-hidden">
            {/* Visual Header tabs */}
            <div className="flex gap-2 p-1 bg-slate-900/90 rounded-2xl mb-3 border border-slate-800 text-xs font-semibold">
              <button
                onClick={() => setActiveMediaTab('architecture')}
                className={`flex-1 py-2 rounded-xl transition cursor-pointer ${
                  activeMediaTab === 'architecture' ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                Architecture Topology
              </button>
              <button
                onClick={() => setActiveMediaTab('overview')}
                className={`flex-1 py-2 rounded-xl transition cursor-pointer ${
                  activeMediaTab === 'overview' ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                Production Cluster
              </button>
            </div>

            {/* Visual image */}
            <div className="relative h-72 rounded-2xl overflow-hidden bg-slate-950">
              <img
                src={
                  activeMediaTab === 'architecture'
                    ? (product.media?.architecture || '/images/products/dairy-arch.jpg')
                    : (product.media?.hero || '/images/products/dairy-hero.jpg')
                }
                alt="Product System View"
                onError={(e) => {
                  const fallback = product.media?.fallback || 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800';
                  if (e.currentTarget.src !== fallback) {
                    e.currentTarget.src = fallback;
                  }
                }}
                className="w-full h-full object-cover transition-all duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-slate-300">
                <span className="flex items-center gap-1.5 bg-slate-900/90 px-3 py-1 rounded-lg border border-slate-700">
                  <Lock className="w-3.5 h-3.5 text-emerald-400" /> NRB Directive 2080 & ISO 27001
                </span>
                <span className="text-[11px] text-brand-300 font-mono">Kathmandu Enclave</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quantifiable Customer Benefits */}
      {product.benefits?.length > 0 && (
        <section className="space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Proven Enterprise ROI</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">Quantifiable Business Impact</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {product.benefits.map((b, i) => (
              <div key={i} className="glass-card p-6 rounded-2xl border border-slate-700/80">
                <span className="text-4xl font-extrabold text-emerald-400 tracking-tight">{b.metric}</span>
                <h4 className="text-base font-bold text-white mt-2">{b.title}</h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Technical Features Matrix */}
      <section className="space-y-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-400">Deep Capabilities</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">Technical Architecture & Features</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {product.features?.map((f, i) => (
            <div key={i} className="glass-card p-6 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400 flex-shrink-0">
                <Cpu className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-bold text-white">{f.title}</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Supported Platforms & Infrastructure Ecosystem */}
      <section className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-6">
        <div>
          <h3 className="text-lg font-bold text-white">Supported Platforms & Multi-Cloud Native Ecosystem</h3>
          <p className="text-xs text-slate-400 mt-1">Integrates seamlessly across modern cloud architectures, core banking, and Nepal colocation centers.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {product.supported_platforms?.map((plat) => (
            <div
              key={plat}
              className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-xs font-semibold text-slate-200 flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-brand-400" />
              <span>{plat}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Transparent Pricing Tiers */}
      {product.pricing_tiers?.length > 0 && (
        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">Enterprise Licensing</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">Transparent Pricing Models</h2>
            <p className="text-xs text-slate-400 mt-2">Annual agreements include dedicated technical account management, Kathmandu on-site support, and 99.99% SLAs.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {product.pricing_tiers.map((tier, i) => (
              <div
                key={i}
                className={`glass-card p-8 rounded-2xl flex flex-col justify-between relative ${
                  tier.popular ? 'border-brand-500 shadow-glow' : 'border-slate-800'
                }`}
              >
                {tier.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-brand-500 text-white text-[11px] font-bold shadow-md">
                    Most Popular
                  </span>
                )}

                <div>
                  <h3 className="text-xl font-bold text-white">{tier.name}</h3>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-white tracking-tight">
                      {formatPrice(tier.price)}
                    </span>
                    <span className="text-xs text-slate-400">/ {tier.period}</span>
                  </div>

                  <ul className="mt-6 space-y-3 pt-6 border-t border-slate-800 text-xs">
                    {tier.highlights?.map((h, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-8">
                  <button
                    onClick={handleBookDemo}
                    className={`w-full py-3 rounded-xl text-xs font-bold transition cursor-pointer ${
                      tier.popular
                        ? 'bg-gradient-to-r from-crimson-600 to-brand-600 hover:from-crimson-500 hover:to-brand-500 text-white shadow-glow'
                        : 'bg-slate-900 hover:bg-slate-800 text-white border border-slate-700'
                    }`}
                  >
                    Select & Book Demo
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Bottom Sticky Action Banner */}
      <div className="glass-panel p-8 rounded-2xl border border-brand-500/30 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h3 className="text-xl font-bold text-white">Experience {product.name} in Action</h3>
          <p className="text-xs text-slate-300 mt-1">Pair with our Kathmandu-based Senior Solutions Architects for a zero-obligation customized demonstration.</p>
        </div>
        <button
          onClick={handleBookDemo}
          className="px-6 py-3.5 bg-gradient-to-r from-crimson-600 to-brand-600 hover:from-crimson-500 hover:to-brand-500 text-white text-xs font-bold rounded-xl shadow-glow transition flex items-center gap-2 cursor-pointer flex-shrink-0"
        >
          <Calendar className="w-4 h-4" />
          <span>Schedule Live Demo</span>
        </button>
      </div>
    </div>
  );
}

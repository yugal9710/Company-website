import React, { useState, useEffect } from 'react';
import { useSite } from '../context/SiteContext';
import { useAuth } from '../context/AuthContext';
import { 
  Shield, 
  Mountain, 
  Database, 
  Cpu, 
  Lock, 
  ArrowRight, 
  CheckCircle2, 
  Calendar, 
  Sparkles, 
  TrendingUp, 
  Server, 
  Clock, 
  Users, 
  Star,
  ChevronRight,
  Calculator,
  ExternalLink,
  Award,
  Tag,
  Edit,
  Sliders,
  Package,
  Heart,
  GraduationCap,
  Smile,
  ShieldCheck,
  Building2,
  Activity
} from 'lucide-react';

export default function HomePage({ setActivePage, setSelectedProductSlug, setSelectedPromotionId, setAdminInitialTab }) {
  const { siteBundle, formatPrice, currency } = useSite();
  const { user, hasRole } = useAuth();
  const [products, setProducts] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Interactive ROI Calculator states (Default 8,50,000 NPR monthly spend)
  const [workloadsCount, setWorkloadsCount] = useState(120);
  const [monthlyCloudSpendNpr, setMonthlyCloudSpendNpr] = useState(850000);

  useEffect(() => {
    Promise.all([
      fetch('/api/products?publicOnly=true').then(r => r.json()),
      fetch('/api/promotions?publicOnly=true').then(r => r.json())
    ])
      .then(([prodData, promoData]) => {
        setProducts(prodData.products || []);
        setPromotions(promoData.promotions || []);
      })
      .catch(err => console.error('Failed to load home data:', err))
      .finally(() => setLoading(false));
  }, []);

  const handleProductClick = (slug) => {
    setSelectedProductSlug(slug);
    setActivePage('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookDemoForProduct = (slug) => {
    setSelectedProductSlug(slug);
    setActivePage('demo-booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClaimPromotion = (promoId) => {
    setSelectedPromotionId(promoId);
    setActivePage('demo-booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ROI calculation based on 45% autonomous optimization
  const estimatedSavings = Math.round(monthlyCloudSpendNpr * 0.45 * 12);
  const hoursFreedPerWeek = Math.round(workloadsCount * 0.45);

  return (
    <div className="space-y-24">
      {/* 1. Hero Section with Himalayan Atmospheric Glow */}
      <section className="relative pt-12 pb-20 md:pt-24 md:pb-36 overflow-hidden bg-grid-pattern">
        {/* Glow ambient background orbs with subtle Nepal crimson and royal blue hints */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[750px] h-[480px] bg-gradient-to-tr from-himalaya-600/25 via-himalaya-500/15 to-crimson-600/10 blur-3xl pointer-events-none rounded-full" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          {/* Humanitarian & Community Welfare Trust Pill */}
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-slate-900/90 border border-amber-500/30 text-xs font-semibold text-amber-300 shadow-warm mb-8 animate-fade-in font-sans">
            <span className="text-base">🇳🇵</span>
            <span>Human-Centered Technology & Sovereign Digital Platforms</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span className="text-slate-300 text-[11px] hidden sm:inline">Public Education &bull; Cooperative Agriculture &bull; Fair Trade &bull; Healthcare</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-5xl mx-auto leading-[1.14] font-display">
            Technology Built Around <span className="bg-gradient-to-r from-amber-300 via-sky-300 to-rose-400 bg-clip-text text-transparent">People, Communities</span> & Nepal’s Future
          </h1>

          <p className="mt-6 text-base sm:text-xl text-slate-200 max-w-3xl mx-auto leading-relaxed font-sans font-normal">
            Empowering schools with <strong>हाम्रो विद्यालय (Hamro Vidhyalaya)</strong> (CDC 2078 grading & IEMIS data), dairy cooperatives with <strong>Dairy ERP 2.0</strong> (fair milk payouts & thermal slips), local merchants with <strong>Nepal Iron Store ERP</strong> (honest measurements & IRD billing), and clinics with <strong>Apex Dental ERP</strong>.
          </p>

          {/* Dual Primary Call-to-Actions */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
            <button
              onClick={() => {
                setActivePage('demo-booking');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-sky-600 via-himalaya-500 to-rose-600 hover:from-sky-500 hover:to-rose-500 text-white font-bold shadow-glow hover:shadow-glow-lg transition-all duration-200 flex items-center justify-center gap-2.5 text-sm cursor-pointer border border-white/10 font-sans"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Friendly Demo (NPT)</span>
            </button>

            <button
              onClick={() => {
                setActivePage('products');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-slate-900/90 hover:bg-slate-850 text-slate-200 border border-slate-700/80 font-semibold transition flex items-center justify-center gap-2 text-sm cursor-pointer font-sans"
            >
              <span>Explore All Solutions</span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>

          {/* Human Impact & Excellence Metrics Bar */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <div className="glass-card p-5 rounded-2xl text-left border border-slate-800/80 hover:border-amber-500/40">
              <span className="text-3xl font-extrabold text-white tracking-tight font-display">50,000+</span>
              <p className="text-xs text-amber-400 font-bold uppercase mt-1 font-sans">Students & Teachers</p>
              <p className="text-[11px] text-slate-300 mt-1 font-sans">Automated CDC 2078 grading & IEMIS</p>
            </div>
            <div className="glass-card p-5 rounded-2xl text-left border border-slate-800/80 hover:border-emerald-500/40">
              <span className="text-3xl font-extrabold text-white tracking-tight font-display">1,200+</span>
              <p className="text-xs text-emerald-400 font-bold uppercase mt-1 font-sans">Dairy Farmers Supported</p>
              <p className="text-[11px] text-slate-300 mt-1 font-sans">Transparent FAT/SNF payouts</p>
            </div>
            <div className="glass-card p-5 rounded-2xl text-left border border-slate-800/80 hover:border-sky-500/40">
              <span className="text-3xl font-extrabold text-white tracking-tight font-display">100%</span>
              <p className="text-xs text-sky-400 font-bold uppercase mt-1 font-sans">Sovereign & Localized</p>
              <p className="text-[11px] text-slate-300 mt-1 font-sans">वि.सं. calendar & अक्षरेपी bills</p>
            </div>
            <div className="glass-card p-5 rounded-2xl text-left border border-slate-800/80 hover:border-rose-500/40">
              <span className="text-3xl font-extrabold text-white tracking-tight font-display">7 Provinces</span>
              <p className="text-xs text-rose-400 font-bold uppercase mt-1 font-sans">Community Reach</p>
              <p className="text-[11px] text-slate-300 mt-1 font-sans">Terai to Himalayan outposts</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Flagship Enterprise Solutions Showcase (Configurable via Developer Console) */}
      {(() => {
        const prodConfig = siteBundle?.products_section || {
          enabled: true,
          badge: 'Nepal Flagship Software Platforms',
          title: 'Enterprise Platforms Built for Nepal & Global Scale',
          subtitle: 'Mission-critical platforms for school education, dairy chilling & cooperatives, steel & hardware rebar trading, and dental practice clinics across Nepal.',
          view_all_text: 'View Full Catalog',
          card_cta_text: 'Book Demo',
          card_secondary_cta_text: 'View Specs',
          max_display_count: 4
        };

        if (prodConfig.enabled === false) return null;

        const displayedProducts = products.slice(0, prodConfig.max_display_count || 4);

        return (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Developer / Staff Quick Console Bar */}
            {user && hasRole(['Administrator', 'Marketing Editor']) && (
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 rounded-2xl bg-cyan-950/60 border border-cyan-500/40 mb-6">
                <div className="flex items-center gap-2 text-xs font-mono text-cyan-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
                  <span className="font-bold">[Developer / Staff Console]</span>
                  <span className="text-slate-300">Flagship Products & Cards Controls</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (setAdminInitialTab) setAdminInitialTab('cms');
                      setActivePage('admin');
                    }}
                    className="px-3 py-1 rounded-lg bg-cyan-900/80 hover:bg-cyan-800 text-cyan-200 border border-cyan-400/40 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                    title="Edit Section Title, Subtitle & Badge in Developer Console"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit Section in Console</span>
                  </button>
                  <button
                    onClick={() => {
                      if (setAdminInitialTab) setAdminInitialTab('products');
                      setActivePage('admin');
                    }}
                    className="px-3 py-1 rounded-lg bg-emerald-900/80 hover:bg-emerald-800 text-emerald-200 border border-emerald-400/40 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                    title="Edit, Reorder & Add Product Cards in Console"
                  >
                    <Package className="w-3.5 h-3.5" />
                    <span>Manage & Reorder Cards ({products.length})</span>
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-himalaya-500/10 text-himalaya-400 text-xs font-bold uppercase tracking-wider mb-3">
                  {prodConfig.badge || 'Mission-Critical Solutions'}
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  {prodConfig.title || 'Enterprise Platforms Built for Nepal & Global Scale'}
                </h2>
                <p className="text-slate-400 text-sm mt-2 max-w-2xl leading-relaxed">
                  {prodConfig.subtitle || 'Mission-critical platforms for school education, dairy chilling & cooperatives, steel & hardware rebar trading, and dental practice clinics across Nepal.'}
                </p>
              </div>
              <button
                onClick={() => setActivePage('products')}
                className="mt-4 md:mt-0 inline-flex items-center gap-2 text-himalaya-400 hover:text-himalaya-300 font-semibold text-xs transition cursor-pointer"
              >
                <span>{prodConfig.view_all_text || 'View Full Catalog'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Product Cards Grid: Show all flagship Nepal solutions */}
            <div className={`grid grid-cols-1 md:grid-cols-2 ${displayedProducts.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-6`}>
              {displayedProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="glass-card rounded-2xl overflow-hidden flex flex-col group transition-all duration-300 hover:border-himalaya-500/40 relative"
                >
                  {/* In-Context Card Edit Button for Staff */}
                  {user && hasRole(['Administrator', 'Marketing Editor']) && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (setSelectedProductSlug) setSelectedProductSlug(prod.slug);
                        if (setAdminInitialTab) setAdminInitialTab('products');
                        setActivePage('admin');
                      }}
                      className="absolute top-2 right-2 z-20 px-2 py-1 rounded-md bg-cyan-950/90 hover:bg-cyan-900 text-cyan-200 border border-cyan-400/60 text-[10px] font-bold shadow-md transition flex items-center gap-1 cursor-pointer"
                      title="Edit this product in Admin Console"
                    >
                      <Edit className="w-3 h-3 text-cyan-400" />
                      <span>Edit Card</span>
                    </button>
                  )}

                  {/* Card Header Image */}
                  <div className="relative h-44 overflow-hidden bg-slate-900 flex flex-col justify-between">
                    <img
                      src={prod.media?.hero || '/images/products/hamro-vidhyalaya-hero.jpg'}
                      alt=""
                      onError={(e) => {
                        const fallback = prod.media?.fallback || 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800';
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
                        className="px-2.5 py-1 rounded-full bg-slate-950/85 backdrop-blur-md border border-slate-700/80 text-[10px] font-semibold text-himalaya-300 truncate max-w-[55%] shadow-sm"
                        title={prod.category}
                      >
                        {prod.category}
                      </span>
                      {prod.media?.badge && !user && (
                        <span className="px-2.5 py-1 rounded-full bg-crimson-950/90 backdrop-blur-md text-crimson-300 border border-crimson-500/50 text-[10px] font-bold shrink-0 shadow-sm">
                          {prod.media.badge}
                        </span>
                      )}
                      {prod.media?.badge && user && (
                        <span className="px-2 py-0.5 rounded-full bg-crimson-950/90 backdrop-blur-md text-crimson-300 border border-crimson-500/50 text-[10px] font-bold shrink-0 shadow-sm mr-16">
                          {prod.media.badge}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="text-base font-bold text-white group-hover:text-himalaya-300 transition line-clamp-2 min-h-[44px]">
                      {prod.name}
                    </h3>
                    <p className="text-slate-300 text-xs mt-2 line-clamp-2 leading-relaxed">
                      {prod.summary}
                    </p>

                    {/* Features Highlights */}
                    <div className="my-4 space-y-2 flex-1">
                      {prod.features?.slice(0, 3).map((f, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-slate-300">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{f.title}</span>
                        </div>
                      ))}
                    </div>

                    {/* Platforms supported */}
                    <div className="pt-3 border-t border-slate-800/80 flex flex-wrap gap-1 mb-5">
                      {prod.supported_platforms?.slice(0, 3).map((plat) => (
                        <span key={plat} className="px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 text-[10px] font-medium border border-slate-800 truncate max-w-[120px]">
                          {plat}
                        </span>
                      ))}
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-2 mt-auto">
                      <button
                        onClick={() => handleProductClick(prod.slug)}
                        className="w-full py-2 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold transition text-center cursor-pointer"
                      >
                        {prodConfig.card_secondary_cta_text || 'View Specs'}
                      </button>
                      <button
                        onClick={() => handleBookDemoForProduct(prod.slug)}
                        className="w-full py-2 px-2.5 rounded-xl bg-himalaya-600 hover:bg-himalaya-500 text-white text-xs font-semibold shadow-glow transition text-center cursor-pointer"
                      >
                        {prod.cta_text || prodConfig.card_cta_text || 'Book Demo'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })()}

      {/* 2b. Human-Centered Technology & Humanitarian Social Impact Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card p-8 sm:p-12 rounded-3xl border border-amber-500/20 bg-gradient-to-br from-slate-900/90 via-slate-950/95 to-slate-900/90 relative overflow-hidden shadow-glow-humanist">
          {/* Subtle warm glow orbs */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-xs font-semibold text-rose-300 shadow-sm mb-4">
              <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
              <span>Human-Centered Technology &bull; जनहित तथा सामाजिक प्रभाव</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-display">
              Empowering Real People, Families & Communities Across Nepal
            </h2>
            <p className="mt-3 text-slate-300 text-sm sm:text-base leading-relaxed font-sans font-normal">
              Software is not just lines of code; it is how a child gets their exam report card on time, how a farmer gets paid every single rupee they earned, how a local hardware store owner trades honestly, and how a family smiles with confidence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
            {/* 1. Education Impact */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-700/60 hover:border-amber-400/50 transition-all flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-300 mb-4 group-hover:scale-105 transition-transform">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 block mb-1">
                  Public & Institutional Schools
                </span>
                <h3 className="text-base font-bold text-white mb-2 font-display">
                  हाम्रो विद्यालय (Hamro Vidhyalaya)
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Bringing digital equality to community schools. Enforces official CDC Letter Grading 2078 rules, 1-click CEHRD IEMIS interoperability, and dual-copy NPR receipts (अक्षरेपी).
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Impact Metric</span>
                <span className="font-bold text-amber-300">50,000+ Students</span>
              </div>
            </div>

            {/* 2. Dairy Farmers Impact */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-700/60 hover:border-emerald-400/50 transition-all flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-300 mb-4 group-hover:scale-105 transition-transform">
                  <Users className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block mb-1">
                  Dairy Cooperative Livelihoods
                </span>
                <h3 className="text-base font-bold text-white mb-2 font-display">
                  Dairy ERP 2.0 (दुग्ध सहकारी)
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Protecting hardworking dairy farming families. Automated FAT/SNF testing eliminates milk quality disputes, delivering instant thermal slips and verified ledger accounts.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Fair Payouts</span>
                <span className="font-bold text-emerald-300">1,200+ Farmers</span>
              </div>
            </div>

            {/* 3. Local Trade Impact */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-700/60 hover:border-sky-400/50 transition-all flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-300 mb-4 group-hover:scale-105 transition-transform">
                  <Building2 className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400 block mb-1">
                  Family-Owned Hardware Stores
                </span>
                <h3 className="text-base font-bold text-white mb-2 font-display">
                  Nepal Iron Store ERP
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Simplifying complex steel calculations for domestic retailers. Automates d²/162 rebar formulas, remnants management, and Schedule 5 IRD CBMS tax invoices (कर विजक).
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Compliance</span>
                <span className="font-bold text-sky-300">IRD Schedule 5</span>
              </div>
            </div>

            {/* 4. Healthcare Impact */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-700/60 hover:border-rose-400/50 transition-all flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-300 mb-4 group-hover:scale-105 transition-transform">
                  <Smile className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-400 block mb-1">
                  Patient Health & Wellness
                </span>
                <h3 className="text-base font-bold text-white mb-2 font-display">
                  Apex Dental ERP
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Making dental health empathetic and transparent. Interactive 3D odontograms allow patients to see their treatment clearly, with friendly WhatsApp appointment recalls.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Healthier Smiles</span>
                <span className="font-bold text-rose-300">15,000+ Consults</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Active Nepal Promotional Grants (Configurable via Developer Console) */}
      {(() => {
        const promoConfig = siteBundle?.promotions_section || {
          enabled: true,
          badge: 'Nepal Modernization Grants',
          title: 'Current Promotional Campaigns & Subsidies',
          subtitle: 'Funded migration grants, complimentary NRB 2080 security audits, and enterprise GPU compute credits.',
          view_all_text: 'View All Grants',
          card_cta_text: 'Claim Grant & Book Demo',
          max_display_count: 3
        };

        if (promoConfig.enabled === false || promotions.length === 0) return null;

        const displayedPromotions = promotions.slice(0, promoConfig.max_display_count || 3);

        return (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-himalaya-500/20 bg-gradient-to-br from-slate-900/90 via-himalaya-950/40 to-slate-950">
              {/* Developer / Staff Quick Console Bar */}
              {user && hasRole(['Administrator', 'Marketing Editor']) && (
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 rounded-2xl bg-cyan-950/60 border border-cyan-500/40 mb-6">
                  <div className="flex items-center gap-2 text-xs font-mono text-cyan-300">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
                    <span className="font-bold">[Developer / Staff Console]</span>
                    <span className="text-slate-300">Promotions Section Live Controls</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        if (setAdminInitialTab) setAdminInitialTab('cms');
                        setActivePage('admin');
                      }}
                      className="px-3 py-1 rounded-lg bg-cyan-900/80 hover:bg-cyan-800 text-cyan-200 border border-cyan-400/40 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                      title="Edit Section Title, Badge & Visibility in Developer Console"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit Section in Console</span>
                    </button>
                    <button
                      onClick={() => {
                        if (setAdminInitialTab) setAdminInitialTab('promotions');
                        setActivePage('admin');
                      }}
                      className="px-3 py-1 rounded-lg bg-emerald-900/80 hover:bg-emerald-800 text-emerald-200 border border-emerald-400/40 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                      title="Manage Individual Grant Cards in Developer Console"
                    >
                      <Tag className="w-3.5 h-3.5" />
                      <span>Manage Vouchers ({promotions.length})</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 mb-8">
                <div>
                  <span className="px-3 py-1 rounded-full bg-crimson-600/20 text-crimson-300 border border-crimson-500/30 text-xs font-bold uppercase tracking-wider">
                    {promoConfig.badge || 'Nepal Modernization Grants'}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-3">
                    {promoConfig.title || 'Current Promotional Campaigns & Subsidies'}
                  </h2>
                  <p className="text-slate-400 text-sm mt-1">
                    {promoConfig.subtitle || 'Funded migration grants, complimentary NRB 2080 security audits, and enterprise GPU compute credits.'}
                  </p>
                </div>

                <button
                  onClick={() => setActivePage('promotions')}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition flex items-center gap-2 cursor-pointer"
                >
                  <span>{promoConfig.view_all_text || `View All ${promotions.length} Grants`}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayedPromotions.map((promo) => (
                  <div key={promo.id} className="p-6 rounded-2xl bg-slate-900/80 border border-slate-700/60 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-md bg-himalaya-500/20 text-himalaya-300 text-xs font-mono font-bold border border-himalaya-500/30">
                            {promo.code}
                          </span>
                          {user && hasRole(['Administrator', 'Marketing Editor']) && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (setAdminInitialTab) setAdminInitialTab('promotions');
                                setActivePage('admin');
                              }}
                              className="px-2 py-0.5 rounded bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-500/40 text-[10px] font-semibold flex items-center gap-1 transition cursor-pointer"
                              title="Modify this voucher card in Developer Console"
                            >
                              <Edit className="w-2.5 h-2.5" />
                              <span>Edit</span>
                            </button>
                          )}
                        </div>
                        <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> Valid to {promo.end_date}
                        </span>
                      </div>

                      <h4 className="text-base font-bold text-white mb-2 leading-snug">{promo.title}</h4>
                      <p className="text-xs text-slate-300 leading-relaxed mb-4">{promo.details}</p>

                      <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs mb-4">
                        <span className="text-slate-400 block text-[10px] uppercase font-semibold">Subsidy Value</span>
                        <span className="text-emerald-400 font-bold">{promo.discount_value}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleClaimPromotion(promo.id)}
                      className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>{promoConfig.card_cta_text || 'Claim Grant & Book Demo'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      })()}

      {/* 4. Interactive Enterprise Cloud ROI Estimator in NPR / Multi-Currency */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card p-8 sm:p-12 rounded-3xl border border-slate-700">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Inputs */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-cyan-500/10 text-cyan-400 text-xs font-bold uppercase tracking-wider">
                <Calculator className="w-3.5 h-3.5" /> Interactive Value Estimator
              </div>

              <h2 className="text-3xl font-extrabold text-white">
                Calculate Projected Cloud & Security Savings
              </h2>
              <p className="text-slate-300 text-sm leading-relaxed">
                Estimate the direct financial impact of automated FinOps arbitration, idle cluster elimination, and legacy VPN deprecation.
              </p>

              <div className="space-y-5 pt-4">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-300 mb-2">
                    <span>Monthly Cloud & Data Center Expense</span>
                    <span className="text-himalaya-400 font-bold font-mono">{formatPrice(monthlyCloudSpendNpr)} / month</span>
                  </div>
                  <input
                    type="range"
                    min="100000"
                    max="10000000"
                    step="50000"
                    value={monthlyCloudSpendNpr}
                    onChange={(e) => setMonthlyCloudSpendNpr(Number(e.target.value))}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-himalaya-500"
                  />
                  <div className="flex justify-between text-[11px] text-slate-500 mt-1 font-mono">
                    <span>रू 1,00,000</span>
                    <span>रू 50,00,000</span>
                    <span>रू 1 Crore+</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-300 mb-2">
                    <span>Active Workloads / Microservices in Nepal</span>
                    <span className="text-himalaya-400 font-bold font-mono">{workloadsCount} workloads</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="1000"
                    step="10"
                    value={workloadsCount}
                    onChange={(e) => setWorkloadsCount(Number(e.target.value))}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-himalaya-500"
                  />
                  <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                    <span>20</span>
                    <span>500</span>
                    <span>1,000+</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Display */}
            <div className="lg:col-span-6 bg-slate-900/90 border border-slate-700/80 p-8 rounded-2xl relative overflow-hidden">
              <div className="space-y-6">
                <div>
                  <span className="text-xs uppercase font-bold text-slate-400">Projected Annual Cost Reduction</span>
                  <div className="text-4xl sm:text-5xl font-black text-emerald-400 tracking-tight mt-1 font-mono">
                    {formatPrice(estimatedSavings)}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Based on verified 45% FinOps autonomous optimization.
                  </p>
                </div>

                <div className="pt-6 border-t border-slate-800 grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-xs text-slate-400 block">Engineering Time Saved</span>
                    <span className="text-2xl font-bold text-white mt-1 block">{hoursFreedPerWeek} hrs / wk</span>
                    <p className="text-[11px] text-slate-500 mt-0.5">Redirected to innovation</p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block">Payback Horizon</span>
                    <span className="text-2xl font-bold text-cyan-400 mt-1 block">&lt; 21 Days</span>
                    <p className="text-[11px] text-slate-500 mt-0.5">Immediate cashflow positive</p>
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    onClick={() => {
                      setActivePage('demo-booking');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full py-3.5 rounded-xl bg-himalaya-600 hover:bg-himalaya-500 text-white font-bold text-xs shadow-glow transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Schedule Custom Architectural Audit</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Customer Testimonials & Case Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="px-3 py-1 rounded-full bg-slate-900 text-slate-300 border border-slate-800 text-xs font-semibold uppercase tracking-wider">
            Verified Enterprise Trust
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-3">
            Trusted by Commercial Banks & FinTech Leaders in Nepal
          </h2>
          <p className="text-slate-400 text-sm mt-2">
            Read how prominent Nepali institutions, schools, cooperatives, and clinics streamline operations with Anaya Craft.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {(siteBundle?.testimonials || []).map((t) => (
            <div key={t.id} className="glass-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex gap-1 text-amber-400 mb-4">
                  {[...Array(t.rating || 5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-slate-300 text-xs leading-relaxed italic mb-6">
                  "{t.content}"
                </p>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-slate-800">
                <img
                  src={t.avatar}
                  alt={t.name}
                  className="w-10 h-10 rounded-full object-cover border border-slate-700"
                />
                <div>
                  <h4 className="text-sm font-bold text-white">{t.name}</h4>
                  <p className="text-[11px] text-slate-400">{t.role}, <span className="text-himalaya-300 font-semibold">{t.company}</span></p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Bottom Call to Action */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-10 sm:p-16 rounded-3xl bg-gradient-to-r from-himalaya-950 via-himalaya-900 to-crimson-950 border border-himalaya-500/30 text-center relative overflow-hidden shadow-2xl">
          <div className="relative z-10 max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              Ready to Modernize Your Enterprise Cloud & Security in Nepal?
            </h2>
            <p className="text-slate-200 text-sm sm:text-base leading-relaxed">
              Book a live demonstration with our Principal Solutions Architects in Lalitpur. We review your topology, security posture, and NRB compliance requirements with live interactive Q&A.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <button
                onClick={() => {
                  setActivePage('demo-booking');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white text-slate-950 font-bold hover:bg-slate-100 shadow-xl transition flex items-center justify-center gap-2 cursor-pointer text-xs"
              >
                <Calendar className="w-4 h-4 text-himalaya-600" />
                <span>Schedule Live Demonstration (NPT)</span>
              </button>
              <button
                onClick={() => {
                  setActivePage('contact');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-900/80 text-white font-semibold border border-slate-700 hover:bg-slate-850 transition flex items-center justify-center gap-2 cursor-pointer text-xs"
              >
                <span>Contact Kathmandu Office</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useSite } from '../context/SiteContext';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  ArrowRight, 
  Info, 
  Gift, 
  Tag, 
  Copy, 
  Check,
  ShieldCheck,
  Mountain,
  Edit,
  Sliders
} from 'lucide-react';

export default function PromotionsPage({ setActivePage, setSelectedPromotionId, setSelectedProductSlug }) {
  const { showToast } = useSite();
  const { user, hasRole } = useAuth();
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState(null);
  const [expandedTerms, setExpandedTerms] = useState(null);

  useEffect(() => {
    fetch('/api/promotions?publicOnly=true')
      .then(res => res.json())
      .then(data => {
        setPromotions(data.promotions || []);
      })
      .catch(err => {
        console.error('Failed to load promotions:', err);
        showToast('Failed to load active promotions', 'error');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    showToast(`Promotion code ${code} copied to clipboard!`, 'info');
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const handleClaim = (promo) => {
    setSelectedPromotionId(promo.id);
    let appProds = promo.applicable_products;
    if (typeof appProds === 'string') {
      try { appProds = JSON.parse(appProds); } catch { appProds = []; }
    }
    if (appProds?.length > 0 && appProds[0] !== 'all') {
      setSelectedProductSlug(appProds[0]);
    }
    setActivePage('demo-booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 animate-fade-in">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-xs font-semibold text-amber-300 shadow-sm font-sans">
          <Mountain className="w-3.5 h-3.5 text-amber-400" />
          <span>Nepal IT Modernization Grants & Subsidies &bull; सामुदायिक अनुदान</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight font-display">
          Community Grants & Software Subsidies
        </h1>
        <p className="text-slate-200 text-base leading-relaxed font-sans font-normal">
          Empowering schools, agricultural cooperatives, and local merchants across Nepal with 50% license subsidies, complimentary thermal slip hardware, and free IRD Schedule 5 CBMS electronic billing setups.
        </p>

        {/* Developer / Staff Direct Console Link */}
        {user && hasRole(['Administrator', 'Marketing Editor']) && (
          <div className="pt-2">
            <button
              onClick={() => setActivePage('admin')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-xs font-semibold shadow-sm transition cursor-pointer"
            >
              <Edit className="w-3.5 h-3.5" />
              <span>[Developer Console] Add or Modify Campaigns & Vouchers</span>
            </button>
          </div>
        )}
      </div>

      {/* Promotions List */}
      {loading ? (
        <div className="py-20 text-center text-slate-400">Loading active promotional programs...</div>
      ) : promotions.length === 0 ? (
        <div className="glass-card p-12 rounded-2xl text-center space-y-4">
          <p className="text-slate-300">No active promotions are available at this moment.</p>
          <button
            onClick={() => setActivePage('products')}
            className="px-4 py-2 bg-brand-600 text-white rounded-lg text-xs font-semibold cursor-pointer"
          >
            Explore Product Suite
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {promotions.map((promo) => (
            <div
              key={promo.id}
              className="glass-panel p-8 sm:p-10 rounded-3xl border border-slate-700/80 hover:border-brand-500/40 transition-all duration-300 relative overflow-hidden shadow-xl"
            >
              {/* Background gradient hint */}
              <div className="absolute top-0 right-0 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl pointer-events-none" />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10">
                {/* Left side info */}
                <div className="lg:col-span-8 space-y-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
                      {promo.badge}
                    </span>
                    <span className="text-xs text-slate-400 flex items-center gap-1.5 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
                      <Clock className="w-3.5 h-3.5 text-brand-400" />
                      Valid: {promo.start_date} &ndash; {promo.end_date}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    {promo.title}
                  </h2>

                  <p className="text-sm text-slate-300 leading-relaxed">
                    {promo.details}
                  </p>

                  {/* Eligibility box */}
                  <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-brand-300 font-semibold">
                      <ShieldCheck className="w-4 h-4 text-brand-400" />
                      <span>Eligibility Criteria</span>
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      {promo.eligibility}
                    </p>
                  </div>

                  {/* Terms Toggle */}
                  <div>
                    <button
                      onClick={() => setExpandedTerms(expandedTerms === promo.id ? null : promo.id)}
                      className="text-xs text-slate-400 hover:text-white underline flex items-center gap-1 cursor-pointer"
                    >
                      <Info className="w-3.5 h-3.5" />
                      {expandedTerms === promo.id ? 'Hide Terms & Conditions' : 'View Terms & Conditions'}
                    </button>

                    {expandedTerms === promo.id && (
                      <div className="mt-3 p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400 leading-relaxed animate-fade-in">
                        <strong className="text-white block mb-1">Official Campaign Terms:</strong>
                        {promo.terms}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right side CTA & Code Box */}
                <div className="lg:col-span-4 bg-slate-900/95 border border-slate-700/80 p-6 rounded-2xl flex flex-col justify-between space-y-6">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 block mb-1">
                      Promotional Voucher Code
                    </span>
                    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-brand-500/30">
                      <span className="font-mono text-base font-bold text-brand-300 tracking-wider">
                        {promo.code}
                      </span>
                      <button
                        onClick={() => handleCopyCode(promo.code)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
                        title="Copy Code"
                      >
                        {copiedCode === promo.code ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 block mb-1">
                      Included Benefit
                    </span>
                    <span className="text-sm font-bold text-emerald-400 block">
                      {promo.discount_value}
                    </span>
                  </div>

                  <button
                    onClick={() => handleClaim(promo)}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-crimson-600 via-brand-600 to-brand-500 hover:from-crimson-500 hover:to-brand-400 text-white font-bold text-xs shadow-glow transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{promo.cta_text || 'Claim Offer & Book Demo'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

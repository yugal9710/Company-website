import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { 
  FileText, 
  Save, 
  Sparkles, 
  Building, 
  HelpCircle, 
  MessageSquare, 
  CheckCircle2, 
  Plus, 
  Trash2,
  Sliders,
  Tag,
  Eye,
  ArrowRight,
  Package
} from 'lucide-react';

export default function AdminCMS({ setAdminTab }) {
  const { token, hasRole } = useAuth();
  const { showToast, refreshBundle } = useSite();

  const [activeSection, setActiveSection] = useState('announcement');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // States
  const [announcement, setAnnouncement] = useState({
    active: true,
    text: '',
    link: '/about',
    badge: 'Announcement'
  });

  const [promotionsSection, setPromotionsSection] = useState({
    enabled: true,
    badge: 'Nepal Modernization Grants',
    title: 'Current Promotional Campaigns & Subsidies',
    subtitle: 'Funded migration grants, complimentary NRB 2080 security audits, and enterprise GPU compute credits.',
    view_all_text: 'View All Grants',
    card_cta_text: 'Claim Grant & Book Demo',
    max_display_count: 3
  });

  const [productsSection, setProductsSection] = useState({
    enabled: true,
    badge: 'Nepal Flagship Software Platforms',
    title: 'Enterprise Platforms Built for Nepal & Global Scale',
    subtitle: 'Mission-critical platforms for school education, dairy chilling & cooperatives, steel & hardware rebar trading, and dental practice clinics across Nepal.',
    view_all_text: 'View Full Catalog',
    card_cta_text: 'Book Demo',
    card_secondary_cta_text: 'View Specs',
    max_display_count: 4
  });

  const [companyInfo, setCompanyInfo] = useState({
    name: 'Anaya Craft IT Solutions',
    tagline: '',
    description: '',
    contact: {
      phone: '',
      sales_email: '',
      support_email: ''
    }
  });

  const [faqs, setFaqs] = useState([]);
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    fetchBundle();
  }, []);

  const fetchBundle = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/content/bundle');
      const data = await res.json();
      const b = data.content || {};

      if (b.announcement) setAnnouncement(b.announcement);
      if (b.promotions_section) setPromotionsSection(b.promotions_section);
      if (b.products_section) setProductsSection(b.products_section);
      if (b.company_info) setCompanyInfo(b.company_info);
      if (b.faqs) setFaqs(b.faqs);
      if (b.testimonials) setTestimonials(b.testimonials);
    } catch (err) {
      console.error('Error fetching CMS bundle:', err);
    } finally {
      setLoading(false);
    }
  };

  const saveSection = async (key, value, summary) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/content/${key}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ value, summary })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save section');

      if (refreshBundle) await refreshBundle();
      showToast(`CMS section "${key}" saved and updated live.`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddFaq = () => {
    setFaqs([...faqs, { q: 'New frequently asked question?', a: 'Detailed architectural answer goes here.' }]);
  };

  const handleRemoveFaq = (index) => {
    setFaqs(faqs.filter((_, i) => i !== index));
  };

  const handleAddTestimonial = () => {
    setTestimonials([...testimonials, {
      id: 'test_' + Date.now(),
      name: 'Executive Name',
      role: 'VP of Infrastructure',
      company: 'Enterprise Corp',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      content: 'Anaya Craft transformed our operational efficiency and technology systems with outstanding local support.',
      rating: 5
    }]);
  };

  const handleRemoveTestimonial = (index) => {
    setTestimonials(testimonials.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">Website Content Management & CMS</h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Update announcements, company contacts, testimonials, and FAQs without code deployments.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-2 text-xs">
        {[
          { id: 'announcement', label: 'Top Announcement Banner', icon: Sparkles },
          { id: 'products_section', label: 'Flagship Platforms Section', icon: Sliders },
          { id: 'promotions_section', label: 'Promotions & Grants Section', icon: Tag },
          { id: 'company', label: 'Company Info & Contacts', icon: Building },
          { id: 'testimonials', label: 'Client Testimonials', icon: MessageSquare },
          { id: 'faqs', label: 'Frequently Asked Questions', icon: HelpCircle },
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id)}
              className={`px-4 py-2 rounded-xl font-semibold flex items-center gap-2 transition cursor-pointer ${
                activeSection === tab.id
                  ? 'bg-brand-600 text-white shadow-glow'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Section Content */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800">
        {activeSection === 'announcement' && (
          <div className="space-y-5 text-xs max-w-2xl">
            <h3 className="text-base font-bold text-white">Announcement Banner Settings</h3>

            <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-900 border border-slate-800">
              <input
                type="checkbox"
                id="annActive"
                checked={announcement.active}
                onChange={(e) => setAnnouncement({ ...announcement, active: e.target.checked })}
                className="w-4 h-4 rounded text-brand-500 focus:ring-brand-500 bg-slate-800 border-slate-700"
              />
              <label htmlFor="annActive" className="text-white font-semibold cursor-pointer">
                Display Announcement Banner across Website Header
              </label>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Badge Tag</label>
              <input
                type="text"
                value={announcement.badge || ''}
                onChange={(e) => setAnnouncement({ ...announcement, badge: e.target.value })}
                className="glass-input w-full px-3 py-2 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Announcement Text *</label>
              <textarea
                rows={3}
                value={announcement.text || ''}
                onChange={(e) => setAnnouncement({ ...announcement, text: e.target.value })}
                className="glass-input w-full px-3 py-2 rounded-xl text-xs"
              />
            </div>

            <button
              onClick={() => saveSection('announcement', announcement, 'Updated announcement banner text')}
              disabled={saving}
              className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl shadow-glow transition flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Publishing...' : 'Save & Publish Banner'}</span>
            </button>
          </div>
        )}

        {/* Flagship Platforms Section CMS Tab */}
        {activeSection === 'products_section' && (
          <div className="space-y-6 text-xs max-w-4xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-cyan-400" />
                  <span>Homepage Flagship Platforms Section Controls</span>
                </h3>
                <p className="text-slate-400 text-xs mt-0.5">
                  Configure the section badge, headline, descriptive subtitle, and display count of the 4 flagship software platforms on the homepage.
                </p>
              </div>

              {/* Jump to Products Manager */}
              {setAdminTab && (
                <button
                  type="button"
                  onClick={() => setAdminTab('products')}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shrink-0"
                >
                  <span>Edit & Reorder Product Cards</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Visibility & Display Settings */}
            <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block text-sm">Display Flagship Platforms Section on Home Page</span>
                  <p className="text-slate-400 text-xs mt-0.5">
                    Toggle to immediately show or hide the 4-card flagship software platforms grid on the home page.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productsSection.enabled !== false}
                    onChange={(e) => setProductsSection({ ...productsSection, enabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
                </label>
              </div>
            </div>

            {/* Section Texts Form */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Section Badge Tag</label>
                <input
                  type="text"
                  value={productsSection.badge || ''}
                  onChange={(e) => setProductsSection({ ...productsSection, badge: e.target.value })}
                  placeholder="e.g. Mission-Critical Solutions"
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Max Cards Displayed on Home</label>
                <select
                  value={productsSection.max_display_count || 4}
                  onChange={(e) => setProductsSection({ ...productsSection, max_display_count: parseInt(e.target.value) })}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs bg-slate-900"
                >
                  <option value={4}>4 Cards (Recommended - Balanced 4-Card Row)</option>
                  <option value={3}>3 Cards</option>
                  <option value={6}>6 Cards</option>
                  <option value={8}>8 Cards</option>
                  <option value={20}>All Published Products</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Main Section Headline *</label>
              <input
                type="text"
                value={productsSection.title || ''}
                onChange={(e) => setProductsSection({ ...productsSection, title: e.target.value })}
                placeholder="e.g. Enterprise Platforms Built for Nepal & Global Scale"
                className="glass-input w-full px-3 py-2 rounded-xl text-xs font-bold"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Section Subtitle / Description *</label>
              <textarea
                rows={2}
                value={productsSection.subtitle || ''}
                onChange={(e) => setProductsSection({ ...productsSection, subtitle: e.target.value })}
                placeholder="Brief description of your flagship software offerings across Nepal"
                className="glass-input w-full px-3 py-2 rounded-xl text-xs leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Primary Card CTA Button</label>
                <input
                  type="text"
                  value={productsSection.card_cta_text || 'Book Demo'}
                  onChange={(e) => setProductsSection({ ...productsSection, card_cta_text: e.target.value })}
                  placeholder="e.g. Book Demo"
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Secondary Card CTA Button</label>
                <input
                  type="text"
                  value={productsSection.card_secondary_cta_text || 'View Specs'}
                  onChange={(e) => setProductsSection({ ...productsSection, card_secondary_cta_text: e.target.value })}
                  placeholder="e.g. View Specs"
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">"View All" Catalog Link</label>
                <input
                  type="text"
                  value={productsSection.view_all_text || 'View Full Catalog'}
                  onChange={(e) => setProductsSection({ ...productsSection, view_all_text: e.target.value })}
                  placeholder="e.g. View Full Catalog"
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>
            </div>

            {/* Live Visual Preview */}
            <div className="space-y-2 pt-2">
              <span className="text-slate-400 font-semibold flex items-center gap-1.5 text-xs">
                <Eye className="w-3.5 h-3.5 text-cyan-400" /> Live Home Page Section Header Preview
              </span>
              <div className="p-6 rounded-2xl border border-cyan-500/30 bg-slate-950/90 space-y-3">
                <span className="px-3 py-0.5 rounded-full bg-cyan-600/20 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold uppercase tracking-wider">
                  {productsSection.badge || 'Nepal Flagship Software Platforms'}
                </span>
                <h4 className="text-xl font-extrabold text-white">
                  {productsSection.title || 'Enterprise Platforms Built for Nepal & Global Scale'}
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {productsSection.subtitle || 'Mission-critical platforms for school education, dairy chilling & cooperatives, steel & hardware rebar trading, and dental practice clinics across Nepal.'}
                </p>
                <div className="pt-2 text-[11px] text-cyan-400 font-medium">
                  Showing top {productsSection.max_display_count || 4} published flagship solutions in a responsive grid.
                </div>
              </div>
            </div>

            {/* Action Bar */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
              <button
                type="button"
                onClick={() => saveSection('products_section', productsSection, 'Updated Homepage Flagship Platforms section')}
                disabled={saving}
                className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl shadow-glow transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Publishing Changes...' : 'Save & Update Homepage'}</span>
              </button>

              {setAdminTab && (
                <button
                  type="button"
                  onClick={() => setAdminTab('products')}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Package className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Manage Individual Product Cards</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Promotions & Grants Section CMS Tab */}
        {activeSection === 'promotions_section' && (
          <div className="space-y-6 text-xs max-w-4xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Tag className="w-4 h-4 text-emerald-400" />
                  <span>Home Page Promotions & Modernization Grants Section</span>
                </h3>
                <p className="text-slate-400 text-xs mt-0.5">
                  Configure the section badge, headline, descriptive text, and card visibility displayed on the website.
                </p>
              </div>

              {/* Jump to Voucher Manager */}
              {setAdminTab && (
                <button
                  type="button"
                  onClick={() => setAdminTab('promotions')}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shrink-0"
                >
                  <span>Edit Individual Voucher Cards</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Visibility & Display Settings */}
            <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block text-sm">Display Promotions Section on Home Page</span>
                  <p className="text-slate-400 text-xs mt-0.5">
                    Toggle to immediately show or hide the entire grants and subsidies block on the home page.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={promotionsSection.enabled !== false}
                    onChange={(e) => setPromotionsSection({ ...promotionsSection, enabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>
            </div>

            {/* Section Texts Form */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Section Badge Tag</label>
                <input
                  type="text"
                  value={promotionsSection.badge || ''}
                  onChange={(e) => setPromotionsSection({ ...promotionsSection, badge: e.target.value })}
                  placeholder="e.g. Nepal Modernization Grants"
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Max Cards Displayed</label>
                <select
                  value={promotionsSection.max_display_count || 3}
                  onChange={(e) => setPromotionsSection({ ...promotionsSection, max_display_count: parseInt(e.target.value) })}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs bg-slate-900"
                >
                  <option value={3}>3 Cards (Standard Responsive Grid)</option>
                  <option value={4}>4 Cards</option>
                  <option value={6}>6 Cards</option>
                  <option value={10}>All Active Grants</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Main Section Headline *</label>
              <input
                type="text"
                value={promotionsSection.title || ''}
                onChange={(e) => setPromotionsSection({ ...promotionsSection, title: e.target.value })}
                placeholder="e.g. Current Promotional Campaigns & Subsidies"
                className="glass-input w-full px-3 py-2 rounded-xl text-xs font-bold"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Section Subtitle / Description *</label>
              <textarea
                rows={2}
                value={promotionsSection.subtitle || ''}
                onChange={(e) => setPromotionsSection({ ...promotionsSection, subtitle: e.target.value })}
                placeholder="Brief description of the subsidy programs and target recipients"
                className="glass-input w-full px-3 py-2 rounded-xl text-xs leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Card CTA Button Label</label>
                <input
                  type="text"
                  value={promotionsSection.card_cta_text || 'Claim Grant & Book Demo'}
                  onChange={(e) => setPromotionsSection({ ...promotionsSection, card_cta_text: e.target.value })}
                  placeholder="e.g. Claim Grant & Book Demo"
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">"View All" Button Label</label>
                <input
                  type="text"
                  value={promotionsSection.view_all_text || 'View All Grants'}
                  onChange={(e) => setPromotionsSection({ ...promotionsSection, view_all_text: e.target.value })}
                  placeholder="e.g. View All Grants"
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>
            </div>

            {/* Live Visual Preview */}
            <div className="space-y-2 pt-2">
              <span className="text-slate-400 font-semibold flex items-center gap-1.5 text-xs">
                <Eye className="w-3.5 h-3.5 text-cyan-400" /> Live Home Page Section Preview
              </span>
              <div className="p-6 rounded-2xl border border-himalaya-500/30 bg-slate-950/90 space-y-4">
                <span className="px-3 py-0.5 rounded-full bg-crimson-600/20 text-crimson-300 border border-crimson-500/30 text-[10px] font-bold uppercase tracking-wider">
                  {promotionsSection.badge || 'Nepal Modernization Grants'}
                </span>
                <h4 className="text-xl font-extrabold text-white">
                  {promotionsSection.title || 'Current Promotional Campaigns & Subsidies'}
                </h4>
                <p className="text-xs text-slate-400">
                  {promotionsSection.subtitle || 'Funded migration grants, complimentary NRB 2080 security audits, and enterprise GPU compute credits.'}
                </p>

                {/* Sample Card Preview */}
                <div className="max-w-sm p-4 rounded-xl bg-slate-900/90 border border-slate-700/80 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-himalaya-500/20 text-himalaya-300 text-[10px] font-mono font-bold border border-himalaya-500/30">
                      PALIKA50
                    </span>
                    <span className="text-[10px] text-emerald-400 font-semibold">Valid to 2027-05-31</span>
                  </div>
                  <p className="text-xs font-bold text-white">Palika Digital Education Subsidy: 50% Off Hamro Vidhyalaya</p>
                  <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-[11px]">
                    <span className="text-slate-400 block text-[9px] uppercase font-semibold">Subsidy Value</span>
                    <span className="text-emerald-400 font-bold">50% License Discount + Free IEMIS Setup</span>
                  </div>
                  <div className="py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-semibold rounded-lg text-center flex items-center justify-center gap-1.5">
                    <span>{promotionsSection.card_cta_text || 'Claim Grant & Book Demo'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                onClick={() => saveSection('promotions_section', promotionsSection, 'Updated Home Page Promotions Section')}
                disabled={saving}
                className="px-6 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl shadow-glow transition flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Publishing...' : 'Save & Publish Promotions Section'}</span>
              </button>
            </div>
          </div>
        )}

        {activeSection === 'company' && (
          <div className="space-y-5 text-xs max-w-2xl">
            <h3 className="text-base font-bold text-white">Company Identity & Global Contact Details</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Company Legal Name</label>
                <input
                  type="text"
                  value={companyInfo.name || ''}
                  onChange={(e) => setCompanyInfo({ ...companyInfo, name: e.target.value })}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Tagline</label>
                <input
                  type="text"
                  value={companyInfo.tagline || ''}
                  onChange={(e) => setCompanyInfo({ ...companyInfo, tagline: e.target.value })}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Mission / Overview Paragraph</label>
              <textarea
                rows={3}
                value={companyInfo.description || ''}
                onChange={(e) => setCompanyInfo({ ...companyInfo, description: e.target.value })}
                className="glass-input w-full px-3 py-2 rounded-xl text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Enterprise Sales Phone</label>
                <input
                  type="text"
                  value={companyInfo.contact?.phone || ''}
                  onChange={(e) => setCompanyInfo({
                    ...companyInfo,
                    contact: { ...companyInfo.contact, phone: e.target.value }
                  })}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Sales Email Channel</label>
                <input
                  type="email"
                  value={companyInfo.contact?.sales_email || ''}
                  onChange={(e) => setCompanyInfo({
                    ...companyInfo,
                    contact: { ...companyInfo.contact, sales_email: e.target.value }
                  })}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>
            </div>

            <button
              onClick={() => saveSection('company_info', companyInfo, 'Updated company details and contacts')}
              disabled={saving}
              className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl shadow-glow transition flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Company Details</span>
            </button>
          </div>
        )}

        {activeSection === 'testimonials' && (
          <div className="space-y-6 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-white">Client Quotes & Testimonials</h3>
              <button
                onClick={handleAddTestimonial}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Testimonial</span>
              </button>
            </div>

            <div className="space-y-4">
              {testimonials.map((t, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Name"
                      value={t.name}
                      onChange={(e) => {
                        const copy = [...testimonials];
                        copy[idx].name = e.target.value;
                        setTestimonials(copy);
                      }}
                      className="glass-input px-3 py-1.5 rounded-xl text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Role"
                      value={t.role}
                      onChange={(e) => {
                        const copy = [...testimonials];
                        copy[idx].role = e.target.value;
                        setTestimonials(copy);
                      }}
                      className="glass-input px-3 py-1.5 rounded-xl text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Company"
                      value={t.company}
                      onChange={(e) => {
                        const copy = [...testimonials];
                        copy[idx].company = e.target.value;
                        setTestimonials(copy);
                      }}
                      className="glass-input px-3 py-1.5 rounded-xl text-xs"
                    />
                  </div>

                  <textarea
                    rows={2}
                    placeholder="Testimonial Quote"
                    value={t.content}
                    onChange={(e) => {
                      const copy = [...testimonials];
                      copy[idx].content = e.target.value;
                      setTestimonials(copy);
                    }}
                    className="glass-input w-full px-3 py-1.5 rounded-xl text-xs"
                  />

                  <div className="flex justify-end">
                    <button
                      onClick={() => handleRemoveTestimonial(idx)}
                      className="text-rose-400 hover:text-rose-300 text-[11px] flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => saveSection('testimonials', testimonials, 'Updated testimonials')}
              disabled={saving}
              className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl shadow-glow transition flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Testimonials</span>
            </button>
          </div>
        )}

        {activeSection === 'faqs' && (
          <div className="space-y-6 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-white">Frequently Asked Questions (FAQ)</h3>
              <button
                onClick={handleAddFaq}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add FAQ</span>
              </button>
            </div>

            <div className="space-y-4">
              {faqs.map((faq, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                  <input
                    type="text"
                    placeholder="Question"
                    value={faq.q}
                    onChange={(e) => {
                      const copy = [...faqs];
                      copy[idx].q = e.target.value;
                      setFaqs(copy);
                    }}
                    className="glass-input w-full px-3 py-1.5 rounded-xl text-xs font-semibold"
                  />
                  <textarea
                    rows={2}
                    placeholder="Answer"
                    value={faq.a}
                    onChange={(e) => {
                      const copy = [...faqs];
                      copy[idx].a = e.target.value;
                      setFaqs(copy);
                    }}
                    className="glass-input w-full px-3 py-1.5 rounded-xl text-xs"
                  />
                  <div className="flex justify-end">
                    <button
                      onClick={() => handleRemoveFaq(idx)}
                      className="text-rose-400 hover:text-rose-300 text-[11px] flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => saveSection('faqs', faqs, 'Updated FAQs')}
              disabled={saving}
              className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl shadow-glow transition flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save FAQs</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

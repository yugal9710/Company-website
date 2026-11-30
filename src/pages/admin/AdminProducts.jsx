import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { 
  Package, 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  CheckCircle, 
  CheckCircle2,
  Clock, 
  Archive, 
  History, 
  Search, 
  X, 
  Check,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  Layers,
  Sparkles,
  Image as ImageIcon,
  Tag,
  ChevronRight
} from 'lucide-react';

export default function AdminProducts({ setActivePage, setSelectedProductSlug, selectedProductSlug }) {
  const { user, token, hasRole } = useAuth();
  const { showToast, formatPrice } = useSite();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Edit / Create modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    category: 'Education Technology & Institutional ERP',
    badgeText: 'CDC Directive 2078 Certified',
    heroImage: '/images/products/hamro-vidhyalaya-hero.jpg',
    fallbackImage: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800',
    order_index: 1,
    tagline: '',
    summary: '',
    description: '',
    featuresText: '',
    benefitsText: '',
    supported_platforms: 'Web SaaS Cloud, Windows Desktop, Android Mobile (Offline Mode)',
    price: 'Rs. 4,500',
    period: 'month',
    demo_duration: 45,
    cta_text: 'Book Demo',
    status: 'published'
  });

  // Revisions modal state
  const [revisionModalOpen, setRevisionModalOpen] = useState(false);
  const [selectedRevisions, setSelectedRevisions] = useState([]);
  const [revisionProduct, setRevisionProduct] = useState(null);

  const presetImages = [
    { label: 'School Classroom', url: '/images/products/hamro-vidhyalaya-hero.jpg' },
    { label: 'Dairy Farm & Cows', url: '/images/products/dairy-hero.jpg' },
    { label: 'Hardware & Rebar', url: '/images/products/iron-store-hero.jpg' },
    { label: 'Dental Clinic Chair', url: '/images/products/dental-hero.jpg' },
    { label: 'Zero-Trust Cyber SOC', url: '/images/products/himalayashield-hero.jpg' },
    { label: 'Multi-Cloud Cluster', url: '/images/products/sagarmatha-hero.jpg' },
    { label: 'Managed SOC Operations', url: '/images/products/gorkha-soc-hero.jpg' }
  ];

  const presetBadges = [
    'CDC Directive 2078 Certified',
    'Dairy Cooperative Leader',
    'IRD CBMS Certified',
    'Nepal Dental Council Ready',
    'NRB Directive 2080 Certified',
    'CEHRD IEMIS Compatible',
    'ISO 27001 Certified'
  ];

  const categories = [
    'Education Technology & Institutional ERP',
    'AgriTech & Cooperative ERP',
    'Retail, Wholesale & Hardware ERP',
    'HealthTech & Clinical ERP',
    'Cybersecurity & Zero Trust',
    'Cloud Infrastructure & FinOps',
    'AI & Data Engineering',
    'DevOps & App Modernization',
    'Managed IT & Security Services'
  ];

  useEffect(() => {
    fetchProducts();
  }, [token, statusFilter, search]);

  // If a slug was passed (e.g. from homepage "Edit Card in Console"), auto-open its edit modal
  useEffect(() => {
    if (selectedProductSlug && products.length > 0 && !modalOpen) {
      const match = products.find(p => p.slug === selectedProductSlug || p.id === selectedProductSlug);
      if (match) {
        openEditModal(match);
      }
    }
  }, [selectedProductSlug, products]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.append('status', statusFilter);
      if (search) params.append('search', search);

      const res = await fetch(`/api/admin/products?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setProducts(data.products || []);
    } catch (err) {
      console.error('Error fetching admin products:', err);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      slug: '',
      category: 'Education Technology & Institutional ERP',
      badgeText: 'Featured Offering',
      heroImage: '/images/products/hamro-vidhyalaya-hero.jpg',
      fallbackImage: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800',
      order_index: (products.length + 1),
      tagline: '',
      summary: '',
      description: '',
      featuresText: 'High Throughput Engine: Processes millions of real-time events.\nIdentity Microsegmentation: Zero trust cryptographic enforcement.\nDomestic Cloud Integration: Sub-millisecond latency in Kathmandu.',
      benefitsText: '40% Cost Reduction: Immediate automated savings.\n99.99% Availability: Resilient multi-cloud mesh.',
      supported_platforms: 'Web SaaS Cloud, Windows Desktop, Android Mobile (Offline Mode)',
      price: 'Rs. 4,500',
      period: 'month',
      demo_duration: 45,
      cta_text: 'Book Demo',
      status: 'draft'
    });
    setModalOpen(true);
  };

  const openEditModal = (p) => {
    setEditingProduct(p);
    const featuresStr = (p.features || []).map(f => `${f.title}: ${f.desc}`).join('\n');
    const benefitsStr = (p.benefits || []).map(b => `${b.metric} - ${b.title}: ${b.desc}`).join('\n');
    const platformsStr = (p.supported_platforms || []).join(', ');
    const tier = p.pricing_tiers?.[0] || { price: 'Rs. 4,500', period: 'month' };

    setFormData({
      name: p.name,
      slug: p.slug,
      category: p.category || 'Education Technology & Institutional ERP',
      badgeText: p.media?.badge || '',
      heroImage: p.media?.hero || '/images/products/hamro-vidhyalaya-hero.jpg',
      fallbackImage: p.media?.fallback || 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800',
      order_index: p.order_index || 1,
      tagline: p.tagline || '',
      summary: p.summary || '',
      description: p.description || '',
      featuresText: featuresStr,
      benefitsText: benefitsStr,
      supported_platforms: platformsStr,
      price: tier.price || 'Rs. 4,500',
      period: tier.period || 'month',
      demo_duration: p.demo_duration || 45,
      cta_text: p.cta_text || 'Book Demo',
      status: p.status || 'published'
    });
    setModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    // Parse features text into array of { title, desc }
    const features = formData.featuresText.split('\n').filter(l => l.trim()).map(line => {
      const parts = line.split(':');
      return {
        title: parts[0]?.trim() || 'Core Feature',
        desc: parts.slice(1).join(':')?.trim() || line
      };
    });

    // Parse benefits text into array of { metric, title, desc }
    const benefits = formData.benefitsText.split('\n').filter(l => l.trim()).map(line => {
      const parts = line.split(':');
      const left = parts[0]?.split('-') || [];
      return {
        metric: left[0]?.trim() || '100%',
        title: left[1]?.trim() || 'Verified Performance',
        desc: parts.slice(1).join(':')?.trim() || line
      };
    });

    const platforms = formData.supported_platforms.split(',').map(s => s.trim()).filter(Boolean);

    const defaultTiers = [
      {
        name: 'Standard Tier',
        price: formData.price,
        period: formData.period,
        highlights: ['Full Platform Access', '24/7 Kathmandu Support', 'Dedicated Account Manager'],
        popular: true
      }
    ];

    const payload = {
      name: formData.name,
      slug: formData.slug || formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      category: formData.category,
      tagline: formData.tagline,
      summary: formData.summary,
      description: formData.description,
      features,
      benefits,
      media: {
        ...(editingProduct?.media || {}),
        hero: formData.heroImage,
        badge: formData.badgeText,
        fallback: formData.fallbackImage
      },
      order_index: Number(formData.order_index) || 1,
      supported_platforms: platforms,
      pricing_tiers: editingProduct?.pricing_tiers?.length > 1 ? editingProduct.pricing_tiers : defaultTiers,
      demo_duration: Number(formData.demo_duration),
      cta_text: formData.cta_text,
      status: formData.status
    };

    try {
      const url = editingProduct ? `/api/admin/products/${editingProduct.id}` : '/api/admin/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save product');

      showToast(`Product "${formData.name}" saved successfully!`, 'success');
      setModalOpen(false);
      fetchProducts();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleStatusChange = async (productId, newStatus) => {
    try {
      const res = await fetch(`/api/admin/products/${productId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update status');

      showToast(data.message, 'success');
      fetchProducts();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleMoveOrder = async (product, delta) => {
    const currentOrder = product.order_index || 1;
    const newOrder = Math.max(1, currentOrder + delta);
    if (newOrder === currentOrder) return;

    try {
      const res = await fetch(`/api/admin/products/${product.id}/order`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ order_index: newOrder })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update display order');

      showToast(`Updated display order of "${product.name}" to #${newOrder}`, 'success');
      fetchProducts();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (productId, name) => {
    if (!confirm(`Are you sure you want to permanently delete "${name}"?`)) return;

    try {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');

      showToast(`Product "${name}" deleted.`, 'info');
      fetchProducts();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleViewRevisions = async (product) => {
    setRevisionProduct(product);
    try {
      const res = await fetch(`/api/admin/revisions/Product/${product.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setSelectedRevisions(data.revisions || []);
      setRevisionModalOpen(true);
    } catch (err) {
      showToast('Failed to load revision history', 'error');
    }
  };

  const handlePreviewProduct = (slug) => {
    setSelectedProductSlug(slug);
    setActivePage('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Preview helper values
  const previewFeatures = formData.featuresText
    .split('\n')
    .filter(l => l.trim())
    .map(line => {
      const parts = line.split(':');
      return {
        title: parts[0]?.trim() || line,
        desc: parts.slice(1).join(':')?.trim() || ''
      };
    })
    .slice(0, 3);

  const previewPlatforms = formData.supported_platforms
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)
    .slice(0, 3);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Package className="w-5 h-5 text-cyan-400" />
            <span>Products & Solutions Catalog</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Add, edit, reorder, change card images, badges, and toggle homepage publication without developer support.
          </p>
        </div>

        {hasRole(['Administrator', 'Marketing Editor']) && (
          <button
            onClick={openCreateModal}
            className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs rounded-xl shadow-glow flex items-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title, slug, summary..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="glass-input w-full pl-9 pr-3 py-2 rounded-xl text-xs"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          <span className="text-slate-400 font-semibold mr-1">Status:</span>
          {['All', 'published', 'draft', 'archived'].map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg capitalize font-semibold transition cursor-pointer ${
                statusFilter === s
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Products Table */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-3 text-center w-16">Order</th>
                <th className="py-3 px-3 w-16">Image</th>
                <th className="py-3 px-4">Solution & Slug</th>
                <th className="py-3 px-4">Category & Badge</th>
                <th className="py-3 px-4">Starting Price</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">Loading catalog records...</td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">No products found matching filters.</td>
                </tr>
              ) : (
                products.map((p, index) => (
                  <tr key={p.id} className="hover:bg-slate-900/60 transition group">
                    {/* Order Index & Reorder Buttons */}
                    <td className="py-3.5 px-3 text-center">
                      <div className="inline-flex items-center gap-1 bg-slate-950/80 px-2 py-1 rounded-lg border border-slate-800 font-mono font-bold text-cyan-300">
                        <span>#{p.order_index || (index + 1)}</span>
                        {hasRole(['Administrator', 'Marketing Editor']) && (
                          <div className="flex flex-col ml-1">
                            <button
                              onClick={() => handleMoveOrder(p, -1)}
                              className="text-slate-400 hover:text-white leading-none p-0.5"
                              title="Move Up on Homepage"
                            >
                              ▲
                            </button>
                            <button
                              onClick={() => handleMoveOrder(p, 1)}
                              className="text-slate-400 hover:text-white leading-none p-0.5"
                              title="Move Down on Homepage"
                            >
                              ▼
                            </button>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Image Thumbnail */}
                    <td className="py-3.5 px-3">
                      <div className="w-12 h-9 rounded-lg overflow-hidden bg-slate-950 border border-slate-800 flex-shrink-0">
                        <img
                          src={p.media?.hero || '/images/products/hamro-vidhyalaya-hero.jpg'}
                          alt=""
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                          onError={(e) => {
                            e.currentTarget.src = 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800';
                          }}
                        />
                      </div>
                    </td>

                    {/* Solution Name & Slug */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white text-sm group-hover:text-cyan-300 transition">{p.name}</div>
                      <div className="text-[11px] font-mono text-slate-400">/{p.slug}</div>
                      <div className="text-[11px] text-slate-400 line-clamp-1 max-w-sm mt-0.5">{p.summary}</div>
                    </td>

                    {/* Category & Badge */}
                    <td className="py-3.5 px-4 space-y-1">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-semibold">
                        {p.category}
                      </span>
                      {p.media?.badge && (
                        <div>
                          <span className="inline-block px-2 py-0.5 rounded-full bg-crimson-950/80 text-crimson-300 border border-crimson-500/40 text-[9px] font-bold">
                            {p.media.badge}
                          </span>
                        </div>
                      )}
                    </td>

                    {/* Starting Price */}
                    <td className="py-3.5 px-4 font-mono font-semibold text-white whitespace-nowrap">
                      {p.pricing_tiers?.[0]?.price || 'Custom'}
                      <span className="text-[10px] text-slate-400 font-sans block">/{p.pricing_tiers?.[0]?.period || 'month'}</span>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold capitalize ${
                        p.status === 'published' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        p.status === 'draft' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}>
                        {p.status === 'published' ? <CheckCircle className="w-3 h-3" /> :
                         p.status === 'draft' ? <Clock className="w-3 h-3" /> :
                         <Archive className="w-3 h-3" />}
                        {p.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Live Preview Button */}
                        <button
                          onClick={() => handlePreviewProduct(p.slug)}
                          className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition"
                          title="Preview Product Page"
                        >
                          <Eye className="w-3.5 h-3.5 text-cyan-400" />
                        </button>

                        {/* Revision History */}
                        <button
                          onClick={() => handleViewRevisions(p)}
                          className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition"
                          title="Audit Revisions"
                        >
                          <History className="w-3.5 h-3.5 text-slate-400" />
                        </button>

                        {/* Status Switcher Actions */}
                        {p.status === 'published' && (
                          <button
                            onClick={() => handleStatusChange(p.id, 'draft')}
                            className="px-2 py-1 rounded bg-amber-950/80 hover:bg-amber-900 text-amber-300 text-[10px] font-bold border border-amber-500/30 transition cursor-pointer"
                            title="Unpublish to Draft"
                          >
                            Unpublish
                          </button>
                        )}
                        {p.status === 'draft' && (
                          <button
                            onClick={() => handleStatusChange(p.id, 'published')}
                            className="px-2 py-1 rounded bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 text-[10px] font-bold border border-emerald-500/30 transition cursor-pointer"
                            title="Publish Live"
                          >
                            Publish
                          </button>
                        )}
                        {p.status !== 'archived' ? (
                          <button
                            onClick={() => handleStatusChange(p.id, 'archived')}
                            className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-[10px] font-bold border border-slate-700 transition cursor-pointer"
                            title="Archive and De-list"
                          >
                            Archive
                          </button>
                        ) : (
                          <button
                            onClick={() => handleStatusChange(p.id, 'draft')}
                            className="px-2 py-1 rounded bg-brand-950/80 hover:bg-brand-900 text-brand-300 text-[10px] font-bold border border-brand-500/30 transition cursor-pointer"
                            title="Restore from Archive"
                          >
                            Restore
                          </button>
                        )}

                        {/* Edit Button */}
                        <button
                          onClick={() => openEditModal(p)}
                          className="p-1.5 rounded-lg bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-500/40 transition cursor-pointer"
                          title="Edit Card & Details"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete Button (Admin Only) */}
                        {hasRole('Administrator') && (
                          <button
                            onClick={() => handleDelete(p.id, p.name)}
                            className="p-1.5 rounded-lg bg-slate-900 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition cursor-pointer"
                            title="Delete Product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Comprehensive Create / Edit Modal with Live Card Preview */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md animate-fade-in">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-700 w-full max-w-6xl max-h-[92vh] overflow-y-auto space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  <Edit className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {editingProduct ? `Edit Card & Specs: ${editingProduct.name}` : 'Create New Product Offering'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Changes made here directly update the homepage product card and product detail specifications.
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setModalOpen(false)} 
                className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Two-Column Editor Layout: Form on Left, Real-Time Live Card on Right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Form Controls (7 cols) */}
              <form onSubmit={handleFormSubmit} className="lg:col-span-7 space-y-4 text-xs">
                {/* 1. Basic Identity */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-300 mb-1">Product Title *</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Apex Dental ERP & Clinic Management"
                      className="glass-input w-full px-3 py-2 rounded-xl text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Display Order (#)</label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={formData.order_index}
                      onChange={(e) => setFormData({ ...formData, order_index: parseInt(e.target.value) || 1 })}
                      className="glass-input w-full px-3 py-2 rounded-xl text-xs font-mono font-bold text-cyan-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">URL Slug *</label>
                    <input
                      type="text"
                      required
                      value={formData.slug}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-') })}
                      className="glass-input w-full px-3 py-2 rounded-xl text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Publication Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="glass-input w-full px-3 py-2 rounded-xl text-xs bg-slate-900"
                    >
                      <option value="published">Published (Live on Website & Homepage)</option>
                      <option value="draft">Draft (Staff Preview Mode Only)</option>
                      <option value="archived">Archived (De-listed from Catalog)</option>
                    </select>
                  </div>
                </div>

                {/* 2. Top Badges: Category (Left) and Top-Right Badge */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Category (Top-Left Pill)</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="glass-input w-full px-3 py-2 rounded-xl text-xs bg-slate-900"
                    >
                      {categories.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Top-Right Certification Badge</label>
                    <input
                      type="text"
                      value={formData.badgeText}
                      onChange={(e) => setFormData({ ...formData, badgeText: e.target.value })}
                      placeholder="e.g. Nepal Dental Council Ready"
                      className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                    />
                  </div>
                </div>

                {/* Preset Badge Chips */}
                <div className="space-y-1">
                  <span className="text-[11px] text-slate-400">Quick Badge Presets:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {presetBadges.map((badge) => (
                      <button
                        type="button"
                        key={badge}
                        onClick={() => setFormData({ ...formData, badgeText: badge })}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border transition cursor-pointer ${
                          formData.badgeText === badge
                            ? 'bg-crimson-900/80 text-crimson-200 border-crimson-500'
                            : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                        }`}
                      >
                        {badge}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Card Hero Image & Presets */}
                <div className="space-y-2 p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
                  <div className="flex items-center justify-between">
                    <label className="font-semibold text-slate-300 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Card Hero Image URL *</span>
                    </label>
                    <span className="text-[10px] text-slate-400">High-Resolution Local Photography</span>
                  </div>

                  <input
                    type="text"
                    required
                    value={formData.heroImage}
                    onChange={(e) => setFormData({ ...formData, heroImage: e.target.value })}
                    placeholder="/images/products/dental-hero.jpg or https://..."
                    className="glass-input w-full px-3 py-2 rounded-xl text-xs font-mono"
                  />

                  {/* Preset Image Chips */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {presetImages.map((preset) => (
                      <button
                        type="button"
                        key={preset.url}
                        onClick={() => setFormData({ ...formData, heroImage: preset.url })}
                        className={`px-2 py-1 rounded-md text-[10px] font-semibold border transition cursor-pointer ${
                          formData.heroImage === preset.url
                            ? 'bg-cyan-900/80 text-cyan-200 border-cyan-400'
                            : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. One-Line Tagline & Summary */}
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">One-Line Tagline</label>
                  <input
                    type="text"
                    placeholder="e.g. 3D odontogram charting, WhatsApp CRM automation & AI chairside notes"
                    value={formData.tagline}
                    onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                    className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Card Summary Pitch (2-Line description on card) *</label>
                  <textarea
                    rows={2}
                    required
                    value={formData.summary}
                    onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                    className="glass-input w-full px-3 py-2 rounded-xl text-xs leading-relaxed"
                  />
                </div>

                {/* 5. Features Checklist on Card */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="font-semibold text-slate-300">
                      Feature Checklist Items (First 3 appear on the Homepage Card)
                    </label>
                    <span className="text-[10px] text-slate-400">Format: <code className="text-cyan-300">Title: Description</code></span>
                  </div>
                  <textarea
                    rows={3}
                    value={formData.featuresText}
                    onChange={(e) => setFormData({ ...formData, featuresText: e.target.value })}
                    className="glass-input w-full px-3 py-2 rounded-xl text-xs font-mono"
                  />
                </div>

                {/* 6. Platforms, Price, CTA Button */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Platforms (comma-sep)</label>
                    <input
                      type="text"
                      value={formData.supported_platforms}
                      onChange={(e) => setFormData({ ...formData, supported_platforms: e.target.value })}
                      className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Starting Price</label>
                    <input
                      type="text"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Primary CTA Button</label>
                    <input
                      type="text"
                      value={formData.cta_text}
                      onChange={(e) => setFormData({ ...formData, cta_text: e.target.value })}
                      placeholder="Book Demo"
                      className="glass-input w-full px-3 py-2 rounded-xl text-xs font-bold"
                    />
                  </div>
                </div>

                {/* Full Description for detail page */}
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Full Technical Description (Product Detail Page)</label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="glass-input w-full px-3 py-2 rounded-xl text-xs leading-relaxed"
                  />
                </div>

                {/* Submit Actions */}
                <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold shadow-glow transition cursor-pointer"
                  >
                    Save & Update Product
                  </button>
                </div>
              </form>

              {/* Right Column: Live Real-Time Card Preview (5 cols) */}
              <div className="lg:col-span-5 space-y-3 sticky top-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-400 flex items-center gap-1.5 uppercase tracking-wider">
                    <Eye className="w-3.5 h-3.5" /> Real-Time Homepage Card Preview
                  </span>
                  <span className="text-[10px] text-slate-400">Position #{formData.order_index || 1}</span>
                </div>

                {/* The Exact Homepage Card Component */}
                <div className="glass-card rounded-2xl overflow-hidden flex flex-col border border-slate-700/80 shadow-2xl bg-slate-950">
                  {/* Card Header Image */}
                  <div className="relative h-44 overflow-hidden bg-slate-900 flex flex-col justify-between">
                    <img
                      src={formData.heroImage || '/images/products/hamro-vidhyalaya-hero.jpg'}
                      alt=""
                      onError={(e) => {
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800';
                      }}
                      className="absolute inset-0 w-full h-full object-cover opacity-85"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent pointer-events-none" />
                    
                    {/* Top Badges Bar */}
                    <div className="relative z-10 p-3 flex items-start justify-between gap-2 pointer-events-none">
                      <span
                        className="px-2.5 py-1 rounded-full bg-slate-950/85 backdrop-blur-md border border-slate-700/80 text-[10px] font-semibold text-cyan-300 truncate max-w-[55%] shadow-sm"
                        title={formData.category}
                      >
                        {formData.category}
                      </span>
                      {formData.badgeText && (
                        <span className="px-2.5 py-1 rounded-full bg-crimson-950/90 backdrop-blur-md text-crimson-300 border border-crimson-500/50 text-[10px] font-bold shrink-0 shadow-sm">
                          {formData.badgeText}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="text-base font-bold text-white transition line-clamp-2 min-h-[44px]">
                      {formData.name || 'Untitled Solution'}
                    </h3>
                    <p className="text-slate-300 text-xs mt-2 line-clamp-2 leading-relaxed">
                      {formData.summary || 'Summary pitch will appear here as you type in the editor...'}
                    </p>

                    {/* Features Highlights */}
                    <div className="my-4 space-y-2 flex-1">
                      {previewFeatures.length === 0 ? (
                        <p className="text-[11px] text-slate-500 italic">No feature bullet points entered yet.</p>
                      ) : (
                        previewFeatures.map((f, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-slate-300">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                            <span className="line-clamp-1">{f.title}</span>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Platforms supported */}
                    <div className="pt-3 border-t border-slate-800/80 flex flex-wrap gap-1 mb-5">
                      {previewPlatforms.map((plat) => (
                        <span key={plat} className="px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 text-[10px] font-medium border border-slate-800 truncate max-w-[120px]">
                          {plat}
                        </span>
                      ))}
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-2 mt-auto">
                      <button
                        type="button"
                        className="w-full py-2 px-2.5 rounded-xl bg-slate-900 text-slate-200 border border-slate-700 text-xs font-semibold text-center"
                      >
                        View Specs
                      </button>
                      <button
                        type="button"
                        className="w-full py-2 px-2.5 rounded-xl bg-himalaya-600 text-white text-xs font-semibold shadow-glow text-center"
                      >
                        {formData.cta_text || 'Book Demo'}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>The live card updates dynamically as you type or pick preset imagery.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Revision History Modal */}
      {revisionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="glass-panel p-6 rounded-3xl border border-slate-700 w-full max-w-xl max-h-[80vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">Revision History: {revisionProduct?.name}</h3>
              <button onClick={() => setRevisionModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {selectedRevisions.length === 0 ? (
                <p className="text-slate-400 py-4 text-center">No revision snapshots recorded yet.</p>
              ) : (
                selectedRevisions.map((rev) => (
                  <div key={rev.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                    <div className="flex justify-between items-center text-slate-400">
                      <span className="font-semibold text-brand-300">{rev.admin_name}</span>
                      <span>{new Date(rev.created_at).toLocaleString()}</span>
                    </div>
                    <p className="text-white font-medium">{rev.summary}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

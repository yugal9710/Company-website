import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { 
  Tag, 
  Plus, 
  Edit, 
  Trash2, 
  Clock, 
  CheckCircle2, 
  X, 
  AlertCircle,
  Eye,
  ArrowRight,
  Power,
  Layers,
  Sparkles
} from 'lucide-react';

export default function AdminPromotions() {
  const { user, token, hasRole } = useAuth();
  const { showToast } = useSite();

  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState(null);

  const availableProducts = [
    { id: 'prod_hamro_vidhyalaya', name: 'हाम्रो विद्यालय (School ERP)' },
    { id: 'prod_dairy_erp', name: 'Dairy ERP 2.0 (Milk Management)' },
    { id: 'prod_iron_store', name: 'Nepal Iron Store ERP (CBMS Billing)' },
    { id: 'prod_apex_dental', name: 'Apex Dental ERP (Clinical Odontogram)' },
    { id: 'prod_himalaya_shield', name: 'HimalayaShield Zero-Trust ZTNA' },
    { id: 'prod_sagarmatha_cloud', name: 'Sagarmatha Multi-Cloud' },
    { id: 'prod_gorkha_soc', name: 'GorkhaPulse 24/7 Managed SOC' },
  ];

  const [formData, setFormData] = useState({
    title: '',
    code: '',
    badge: 'Limited Time Offer',
    details: '',
    discount_value: '50% First-Year License Discount + Free Setup (Save रू 50,000)',
    start_date: new Date().toISOString().split('T')[0],
    end_date: '2027-05-31',
    eligibility: 'Eligible schools and cooperatives across Nepal.',
    terms: 'Valid for licenses contracted during promotion period.',
    applicable_products: ['prod_hamro_vidhyalaya'],
    status: 'active',
    cta_text: 'Claim Grant & Book Demo'
  });

  useEffect(() => {
    fetchPromotions();
  }, [token]);

  const fetchPromotions = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/promotions', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setPromotions(data.promotions || []);
    } catch (err) {
      console.error('Failed to load promotions:', err);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingPromo(null);
    setFormData({
      title: '',
      code: '',
      badge: 'Nepal Modernization Incentive',
      details: '',
      discount_value: '50% First-Year License Discount + Free Setup',
      start_date: new Date().toISOString().split('T')[0],
      end_date: '2027-05-31',
      eligibility: 'Eligible schools, cooperatives, and commercial enterprises.',
      terms: 'Terms and conditions apply. One voucher grant per organization.',
      applicable_products: ['prod_hamro_vidhyalaya'],
      status: 'active',
      cta_text: 'Claim Grant & Book Demo'
    });
    setModalOpen(true);
  };

  const openEditModal = (p) => {
    setEditingPromo(p);
    let appProds = p.applicable_products;
    if (typeof appProds === 'string') {
      try { appProds = JSON.parse(appProds); } catch { appProds = ['all']; }
    }
    setFormData({
      title: p.title,
      code: p.code,
      badge: p.badge,
      details: p.details,
      discount_value: p.discount_value,
      start_date: p.start_date,
      end_date: p.end_date,
      eligibility: p.eligibility,
      terms: p.terms,
      applicable_products: Array.isArray(appProds) ? appProds : ['all'],
      status: p.status,
      cta_text: p.cta_text || 'Claim Grant & Book Demo'
    });
    setModalOpen(true);
  };

  const handleToggleProduct = (prodId) => {
    let current = [...(formData.applicable_products || [])];
    if (prodId === 'all') {
      current = current.includes('all') ? [] : ['all'];
    } else {
      current = current.filter(x => x !== 'all');
      if (current.includes(prodId)) {
        current = current.filter(x => x !== prodId);
      } else {
        current.push(prodId);
      }
      if (current.length === 0) current = ['all'];
    }
    setFormData({ ...formData, applicable_products: current });
  };

  const handleToggleStatus = async (promo) => {
    const newStatus = promo.status === 'active' ? 'paused' : 'active';
    try {
      const res = await fetch(`/api/admin/promotions/${promo.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (!res.ok) throw new Error('Failed to update status');
      showToast(`Campaign "${promo.code}" is now ${newStatus === 'active' ? 'Active on Website' : 'Paused'}.`, 'info');
      fetchPromotions();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = editingPromo ? `/api/admin/promotions/${editingPromo.id}` : '/api/admin/promotions';
      const method = editingPromo ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save promotion');

      showToast(`Promotion ${editingPromo ? 'updated' : 'created'} successfully!`, 'success');
      setModalOpen(false);
      fetchPromotions();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (id, title) => {
    if (!confirm(`Are you sure you want to delete campaign "${title}"?`)) return;

    try {
      const res = await fetch(`/api/admin/promotions/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');

      showToast(`Campaign "${title}" deleted.`, 'info');
      fetchPromotions();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Tag className="w-5 h-5 text-emerald-400" />
            <span>Developer Console: Promotional Grants & Vouchers</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Create and edit subsidy vouchers, map to products, set validity dates, and toggle visibility on the live site.
          </p>
        </div>

        {hasRole(['Administrator', 'Marketing Editor']) && (
          <button
            onClick={openCreateModal}
            className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs rounded-xl shadow-glow flex items-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Grant Voucher</span>
          </button>
        )}
      </div>

      {/* Promotions Table */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">Voucher Code</th>
                <th className="py-3 px-4">Campaign Title & Target</th>
                <th className="py-3 px-4">Subsidy / Incentive Value</th>
                <th className="py-3 px-4">Valid Through</th>
                <th className="py-3 px-4">Website Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">Loading promotional records...</td>
                </tr>
              ) : promotions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">No active promotions found.</td>
                </tr>
              ) : (
                promotions.map((promo) => (
                  <tr key={promo.id} className="hover:bg-slate-900/60 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-300">
                      <span className="px-2 py-1 rounded bg-himalaya-500/10 border border-himalaya-500/20">
                        {promo.code}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-white max-w-xs">
                      {promo.title}
                      <span className="block text-[11px] font-normal text-slate-400 mt-0.5 truncate">
                        {promo.details}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-emerald-400 font-semibold max-w-xs">
                      {promo.discount_value}
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">
                      <span className="flex items-center gap-1 text-[11px]">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{promo.end_date}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {/* Interactive 1-click Toggle */}
                      <button
                        onClick={() => handleToggleStatus(promo)}
                        className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer ${
                          promo.status === 'active' 
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30' 
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30'
                        }`}
                        title="Click to toggle active/paused status on website"
                      >
                        <Power className="w-2.5 h-2.5" />
                        <span>{promo.status === 'active' ? 'Active (Live)' : 'Paused (Hidden)'}</span>
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEditModal(promo)}
                          className="p-1.5 rounded-lg bg-slate-900 hover:bg-cyan-900 text-slate-300 hover:text-cyan-300 transition"
                          title="Edit Details in Console"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>

                        {hasRole('Administrator') && (
                          <button
                            onClick={() => handleDelete(promo.id, promo.title)}
                            className="p-1.5 rounded-lg bg-slate-900 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition"
                            title="Delete Campaign"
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

      {/* Create / Edit Modal with Live Card Preview */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-700 w-full max-w-4xl max-h-[92vh] overflow-y-auto space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Tag className="w-4 h-4 text-emerald-400" />
                  <span>{editingPromo ? `Edit Voucher Grant: ${editingPromo.code}` : 'Create New Promotional Grant Voucher'}</span>
                </h3>
                <p className="text-slate-400 text-xs mt-0.5">
                  Update content and settings for the promotion card shown on the Home and Promotions pages.
                </p>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-6 text-xs">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Form Fields (Left 7 Columns) */}
                <div className="lg:col-span-7 space-y-4">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Campaign Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Palika Digital Education Subsidy: 50% Off Hamro Vidhyalaya"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="glass-input w-full px-3 py-2 rounded-xl text-xs font-semibold"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">Voucher Code (uppercase) *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. PALIKA50"
                        value={formData.code}
                        onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                        className="glass-input w-full px-3 py-2 rounded-xl text-xs font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">Expiration / End Date *</label>
                      <input
                        type="date"
                        required
                        value={formData.end_date}
                        onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                        className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Subsidy / Incentive Value Display *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 50% First-Year License Discount + Free IEMIS Setup (Save up to रू 57,000)"
                      value={formData.discount_value}
                      onChange={(e) => setFormData({ ...formData, discount_value: e.target.value })}
                      className="glass-input w-full px-3 py-2 rounded-xl text-xs font-semibold text-emerald-400"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Campaign Description *</label>
                    <textarea
                      rows={3}
                      required
                      placeholder="Detailed explanation of the grant benefits and qualification parameters"
                      value={formData.details}
                      onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                      className="glass-input w-full px-3 py-2 rounded-xl text-xs leading-relaxed"
                    />
                  </div>

                  {/* Applicable Products Selection */}
                  <div className="space-y-2 pt-1">
                    <label className="block font-semibold text-slate-300">
                      Eligible Products for this Voucher Grant:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
                      {availableProducts.map((p) => {
                        const isChecked = (formData.applicable_products || []).includes(p.id) || (formData.applicable_products || []).includes('all');
                        return (
                          <label key={p.id} className="flex items-center gap-2 text-slate-300 hover:text-white cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleProduct(p.id)}
                              className="rounded border-slate-700 text-brand-600 focus:ring-0"
                            />
                            <span className="truncate">{p.name}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">Card CTA Button Label</label>
                      <input
                        type="text"
                        value={formData.cta_text}
                        onChange={(e) => setFormData({ ...formData, cta_text: e.target.value })}
                        className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">Status</label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="glass-input w-full px-3 py-2 rounded-xl text-xs bg-slate-900"
                      >
                        <option value="active">Active (Visible on Home & Promotions)</option>
                        <option value="paused">Paused (Temporarily Hidden)</option>
                        <option value="expired">Expired</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Live Card Preview (Right 5 Columns) */}
                <div className="lg:col-span-5 space-y-3 sticky top-4">
                  <span className="text-slate-400 font-semibold flex items-center gap-1.5 text-xs">
                    <Eye className="w-3.5 h-3.5 text-cyan-400" /> Live Card Preview (As Seen on Website)
                  </span>

                  <div className="p-6 rounded-2xl bg-slate-900 border border-slate-700 flex flex-col justify-between space-y-4 shadow-xl">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="px-2.5 py-1 rounded-md bg-himalaya-500/20 text-himalaya-300 text-xs font-mono font-bold border border-himalaya-500/30">
                          {formData.code || 'CODE'}
                        </span>
                        <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> Valid to {formData.end_date || '2027-05-31'}
                        </span>
                      </div>

                      <h4 className="text-base font-bold text-white mb-2 leading-snug">
                        {formData.title || 'Palika Digital Education Subsidy: 50% Off Hamro Vidhyalaya'}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed mb-4">
                        {formData.details || 'Campaign description and details will appear here as you type in the editor.'}
                      </p>

                      <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs">
                        <span className="text-slate-400 block text-[10px] uppercase font-semibold">Subsidy Value</span>
                        <span className="text-emerald-400 font-bold">
                          {formData.discount_value || '50% First-Year License Discount'}
                        </span>
                      </div>
                    </div>

                    <div className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-semibold rounded-xl shadow-sm text-center flex items-center justify-center gap-2">
                      <span>{formData.cta_text || 'Claim Grant & Book Demo'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold shadow-glow cursor-pointer"
                >
                  Save & Update Live
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

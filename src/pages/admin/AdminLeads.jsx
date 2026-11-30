import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { 
  Users, 
  Search, 
  Filter, 
  Download, 
  Trash2, 
  CheckCircle2, 
  Calendar, 
  Clock, 
  MessageSquare, 
  UserPlus, 
  ChevronRight, 
  X, 
  Lock, 
  FileText,
  ShieldCheck,
  Send
} from 'lucide-react';

export default function AdminLeads() {
  const { user, token, hasRole } = useAuth();
  const { showToast } = useSite();

  const [leads, setLeads] = useState([]);
  const [products, setProducts] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [productFilter, setProductFilter] = useState('All');
  const [campaignFilter, setCampaignFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('All');

  // Selected lead drawer
  const [selectedLead, setSelectedLead] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [newNoteText, setNewNoteText] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);

  useEffect(() => {
    loadLeads();
    loadLookups();
  }, [token, statusFilter, productFilter, campaignFilter, dateFilter, search]);

  const loadLookups = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [prodsRes, staffRes, promoRes] = await Promise.all([
        fetch('/api/admin/products', { headers }).then(r => r.json()),
        fetch('/api/admin/staff', { headers }).then(r => r.json()),
        fetch('/api/admin/promotions', { headers }).then(r => r.json())
      ]);
      setProducts(prodsRes.products || []);
      setStaff(staffRes.staff || []);
      setPromotions(promoRes.promotions || []);
    } catch (err) {
      console.error('Error loading lookups:', err);
    }
  };

  const loadLeads = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.append('status', statusFilter);
      if (productFilter !== 'All') params.append('product_id', productFilter);
      if (campaignFilter !== 'All') params.append('campaign', campaignFilter);
      if (dateFilter !== 'All') params.append('date_range', dateFilter);
      if (search) params.append('search', search);

      const res = await fetch(`/api/admin/leads?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setLeads(data.leads || []);
    } catch (err) {
      console.error('Error loading leads:', err);
    } finally {
      setLoading(false);
    }
  };

  const openLeadDetail = async (leadId) => {
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/admin/leads/${leadId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setSelectedLead(data.lead);
    } catch (err) {
      showToast('Failed to load lead details', 'error');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    if (!selectedLead) return;
    try {
      const res = await fetch(`/api/admin/leads/${selectedLead.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (!res.ok) throw new Error('Failed to update status');

      showToast(`Status updated to ${newStatus}`, 'success');
      setSelectedLead({ ...selectedLead, status: newStatus });
      loadLeads();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAssignStaff = async (staffId) => {
    if (!selectedLead) return;
    try {
      const res = await fetch(`/api/admin/leads/${selectedLead.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ assigned_to: staffId })
      });
      if (!res.ok) throw new Error('Failed to assign staff');

      showToast('Lead assigned successfully', 'success');
      setSelectedLead({ ...selectedLead, assigned_to: staffId });
      loadLeads();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleUpdateFollowUp = async (dateStr) => {
    if (!selectedLead) return;
    try {
      const res = await fetch(`/api/admin/leads/${selectedLead.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ follow_up_date: dateStr })
      });
      if (!res.ok) throw new Error('Failed to update follow-up date');

      showToast('Follow up date saved', 'success');
      setSelectedLead({ ...selectedLead, follow_up_date: dateStr });
      loadLeads();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNoteText.trim() || !selectedLead) return;

    setSubmittingNote(true);
    try {
      const res = await fetch(`/api/admin/leads/${selectedLead.id}/notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ text: newNoteText })
      });
      const data = await res.json();
      if (!res.ok) throw new Error('Failed to add note');

      showToast('Internal note recorded', 'success');
      setNewNoteText('');
      setSelectedLead({ ...selectedLead, internal_notes: data.notes });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingNote(false);
    }
  };

  const handleExport = async (format = 'csv') => {
    if (!hasRole(['Administrator', 'Sales User'])) {
      showToast('Exporting leads is restricted to Administrator and Sales roles.', 'error');
      return;
    }

    try {
      const res = await fetch(`/api/admin/leads-export?format=${format}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Export denied');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `anayacraft_leads_export.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast(`Leads exported as ${format.toUpperCase()}`, 'success');
    } catch (err) {
      showToast('Failed to export leads', 'error');
    }
  };

  const handleDeleteLead = async (leadId, email) => {
    if (!confirm(`GDPR Permanent Deletion: Are you sure you want to permanently erase all records for ${email}?`)) return;

    try {
      const res = await fetch(`/api/admin/leads/${leadId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Delete failed');

      showToast(`Lead record for ${email} permanently purged.`, 'info');
      setSelectedLead(null);
      loadLeads();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Enterprise Inquiries & Lead Pipeline</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Triage inbound inquiries, schedule demos, add sales notes, and track conversions.
          </p>
        </div>

        {hasRole(['Administrator', 'Sales User']) && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleExport('csv')}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={() => handleExport('json')}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>Export JSON</span>
            </button>
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search leads by name, company, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="glass-input w-full pl-9 pr-3 py-2 rounded-xl text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Status filter */}
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
            {['All', 'New', 'Contacted', 'Demo Scheduled', 'Qualified', 'Closed'].map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer text-[11px] ${
                  statusFilter === s ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {/* Product filter */}
          <select
            value={productFilter}
            onChange={(e) => setProductFilter(e.target.value)}
            className="glass-input px-3 py-1.5 rounded-xl text-xs bg-slate-900 cursor-pointer"
          >
            <option value="All">All Products</option>
            {products.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          {/* Campaign filter */}
          <select
            value={campaignFilter}
            onChange={(e) => setCampaignFilter(e.target.value)}
            className="glass-input px-3 py-1.5 rounded-xl text-xs bg-slate-900 cursor-pointer"
          >
            <option value="All">All Campaigns</option>
            {promotions.map(promo => (
              <option key={promo.id} value={promo.id}>{promo.code} ({promo.title.slice(0, 25)}...)</option>
            ))}
          </select>

          {/* Submission Date filter */}
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="glass-input px-3 py-1.5 rounded-xl text-xs bg-slate-900 cursor-pointer"
          >
            <option value="All">All Dates</option>
            <option value="today">Today</option>
            <option value="7d">Past 7 Days</option>
            <option value="30d">Past 30 Days</option>
          </select>
        </div>
      </div>

      {/* Table & Drawer Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Leads Table */}
        <div className={`glass-panel rounded-2xl border border-slate-800 overflow-hidden ${selectedLead ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-4">Organization & Contact</th>
                  <th className="py-3 px-4">Solution of Interest</th>
                  <th className="py-3 px-4">Pipeline Status</th>
                  <th className="py-3 px-4">Source / Campaign</th>
                  <th className="py-3 px-4">Follow-up</th>
                  <th className="py-3 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500">Loading leads data...</td>
                  </tr>
                ) : leads.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500">No leads found matching criteria.</td>
                  </tr>
                ) : (
                  leads.map((l) => (
                    <tr
                      key={l.id}
                      onClick={() => openLeadDetail(l.id)}
                      className={`hover:bg-slate-900/80 transition cursor-pointer ${
                        selectedLead?.id === l.id ? 'bg-slate-900 border-l-2 border-brand-500' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white text-sm">{l.name}</div>
                        <div className="text-[11px] text-slate-400">{l.company} &bull; {l.email}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300 font-medium">
                        {l.product_name || 'General Solutions'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          l.status === 'New' ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30' :
                          l.status === 'Demo Scheduled' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' :
                          l.status === 'Qualified' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                          l.status === 'Contacted' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' :
                          'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}>
                          {l.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                        <div>{l.source}</div>
                        {l.utm_campaign && <div className="text-brand-400 text-[10px]">utm: {l.utm_campaign}</div>}
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                        {l.follow_up_date || 'None'}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button className="p-1 rounded text-slate-400 hover:text-white">
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Lead Detail Drawer */}
        {selectedLead && (
          <div className="lg:col-span-5 glass-panel p-6 rounded-3xl border border-brand-500/30 space-y-6 animate-fade-in">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <span className="text-[10px] uppercase font-bold text-brand-400 font-mono">Lead Detail ID: {selectedLead.id}</span>
                <h3 className="text-lg font-bold text-white mt-0.5">{selectedLead.name}</h3>
                <span className="text-xs text-slate-400">{selectedLead.company} &bull; {selectedLead.job_title || 'Executive'}</span>
              </div>
              <button
                onClick={() => setSelectedLead(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Status and Assignment Controls */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Pipeline Status</label>
                <select
                  value={selectedLead.status}
                  onChange={(e) => handleUpdateStatus(e.target.value)}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs bg-slate-900 font-semibold"
                >
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Demo Scheduled">Demo Scheduled</option>
                  <option value="Qualified">Qualified</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Assigned Sales Rep</label>
                <select
                  value={selectedLead.assigned_to || ''}
                  onChange={(e) => handleAssignStaff(e.target.value)}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs bg-slate-900 font-semibold"
                >
                  <option value="">Unassigned</option>
                  {staff.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.role})</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1 text-xs">Next Follow-Up Date</label>
              <input
                type="date"
                value={selectedLead.follow_up_date || ''}
                onChange={(e) => handleUpdateFollowUp(e.target.value)}
                className="glass-input w-full px-3 py-1.5 rounded-xl text-xs"
              />
            </div>

            {/* Contact details */}
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 text-xs text-slate-300">
              <span className="font-bold text-white block mb-1">Contact & Verification Metadata</span>
              <p><strong className="text-slate-400">Email:</strong> {selectedLead.email}</p>
              <p><strong className="text-slate-400">Phone:</strong> {selectedLead.phone || 'Not provided'}</p>
              <p><strong className="text-slate-400">Company Size:</strong> {selectedLead.company_size || 'Enterprise'}</p>
              <p><strong className="text-slate-400">Product:</strong> {selectedLead.product_name || 'General Inquiry'}</p>
              <p><strong className="text-slate-400">Source:</strong> {selectedLead.source}</p>
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-emerald-400">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Consent Recorded:
                </span>
                <span>{new Date(selectedLead.consent_timestamp).toLocaleString()} ({selectedLead.ip_address})</span>
              </div>
            </div>

            {/* Inbound Requirements message */}
            {selectedLead.message && (
              <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs">
                <span className="font-bold text-white block mb-1">Customer Requirements / Note:</span>
                <p className="text-slate-300 leading-relaxed italic">{selectedLead.message}</p>
              </div>
            )}

            {/* Internal Notes Timeline */}
            <div className="space-y-3 pt-2 border-t border-slate-800 text-xs">
              <span className="font-bold text-white block">Internal Sales & Engineering Notes</span>

              <form onSubmit={handleAddNote} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add note e.g. Met on call, qualified Rs. 15,00,000 budget for NRB compliance..."
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  className="glass-input flex-1 px-3 py-2 rounded-xl text-xs"
                />
                <button
                  type="submit"
                  disabled={submittingNote}
                  className="px-3 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </form>

              <div className="space-y-2 max-h-48 overflow-y-auto pt-1">
                {(selectedLead.internal_notes || []).map((note, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                    <div className="flex justify-between items-center text-[10px] text-slate-400">
                      <strong className="text-brand-300">{note.author}</strong>
                      <span>{new Date(note.created_at).toLocaleString()}</span>
                    </div>
                    <p className="text-slate-200 text-xs leading-relaxed">{note.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* GDPR Permanent Delete (Admin Only) */}
            {hasRole('Administrator') && (
              <div className="pt-4 border-t border-slate-800">
                <button
                  onClick={() => handleDeleteLead(selectedLead.id, selectedLead.email)}
                  className="w-full py-2 bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-500/40 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>GDPR Permanent Erasure (Right to Be Forgotten)</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

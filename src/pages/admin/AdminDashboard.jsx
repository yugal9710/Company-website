import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { 
  Users, 
  Calendar, 
  Package, 
  Tag, 
  TrendingUp, 
  Clock, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  Activity,
  Plus,
  ExternalLink,
  Download
} from 'lucide-react';

export default function AdminDashboard({ setAdminTab, setActivePage, setSelectedProductSlug }) {
  const { user, token, hasRole } = useAuth();
  const { showToast } = useSite();

  const [stats, setStats] = useState({
    totalLeads: 0,
    newLeads: 0,
    demosScheduled: 0,
    qualifiedLeads: 0,
    productsCount: 0,
    promotionsCount: 0
  });

  const [recentLeads, setRecentLeads] = useState([]);
  const [upcomingDemos, setUpcomingDemos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [token]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };

      const [leadsRes, prodsRes, promosRes, demosRes] = await Promise.all([
        fetch('/api/admin/leads', { headers }).then(r => r.ok ? r.json() : { leads: [] }),
        fetch('/api/admin/products', { headers }).then(r => r.ok ? r.json() : { products: [] }),
        fetch('/api/admin/promotions', { headers }).then(r => r.ok ? r.json() : { promotions: [] }),
        fetch('/api/admin/demos', { headers }).then(r => r.ok ? r.json() : { bookings: [] })
      ]);

      const leads = leadsRes.leads || [];
      const prods = prodsRes.products || [];
      const promos = promosRes.promotions || [];
      const demos = demosRes.bookings || [];

      setStats({
        totalLeads: leads.length,
        newLeads: leads.filter(l => l.status === 'New').length,
        demosScheduled: leads.filter(l => l.status === 'Demo Scheduled').length,
        qualifiedLeads: leads.filter(l => l.status === 'Qualified').length,
        productsCount: prods.length,
        promotionsCount: promos.filter(p => p.status === 'active').length
      });

      setRecentLeads(leads.slice(0, 5));
      setUpcomingDemos(demos.slice(0, 4));
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportQuick = async () => {
    if (!hasRole(['Administrator', 'Sales User'])) {
      showToast('Exporting leads is restricted to Administrator and Sales roles.', 'error');
      return;
    }
    try {
      const res = await fetch('/api/admin/leads-export?format=csv', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Export denied');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'anayacraft_leads_export.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast('Leads CSV downloaded successfully!', 'success');
    } catch (err) {
      showToast('Export failed or access forbidden', 'error');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header & Quick Action Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Enterprise Operations Overview</h1>
          <p className="text-xs text-slate-400 mt-1">
            Logged in as <strong className="text-brand-300">{user?.name}</strong> ({user?.role})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasRole(['Administrator', 'Marketing Editor']) && (
            <button
              onClick={() => setAdminTab('products')}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Package className="w-3.5 h-3.5 text-brand-400" />
              <span>Catalog</span>
            </button>
          )}

          {hasRole(['Administrator', 'Sales User']) && (
            <button
              onClick={handleExportQuick}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Export CSV</span>
            </button>
          )}

          <button
            onClick={() => {
              setActivePage('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-3.5 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-semibold shadow-glow flex items-center gap-1.5 transition cursor-pointer"
          >
            <span>Preview Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Total Leads</span>
            <div className="p-2 rounded-xl bg-brand-500/10 text-brand-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <span className="text-3xl font-extrabold text-white mt-3 block">{stats.totalLeads}</span>
          <span className="text-[11px] text-brand-400 font-medium">{stats.newLeads} new submissions</span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Demos Scheduled</span>
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <span className="text-3xl font-extrabold text-cyan-400 mt-3 block">{stats.demosScheduled}</span>
          <span className="text-[11px] text-slate-400">Active calendar slots locked</span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Qualified Pipeline</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <span className="text-3xl font-extrabold text-emerald-400 mt-3 block">{stats.qualifiedLeads}</span>
          <span className="text-[11px] text-emerald-400">High intent enterprises</span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Catalog & Promos</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <Tag className="w-4 h-4" />
            </div>
          </div>
          <span className="text-3xl font-extrabold text-amber-300 mt-3 block">{stats.productsCount}</span>
          <span className="text-[11px] text-slate-400">{stats.promotionsCount} live promotions</span>
        </div>
      </div>

      {/* Pipeline Funnel Visualization */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">Enterprise Inbound Pipeline</h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'New', count: stats.newLeads, color: 'border-brand-500 bg-brand-950/40 text-brand-300' },
            { label: 'Contacted', count: stats.totalLeads - stats.newLeads - stats.demosScheduled - stats.qualifiedLeads, color: 'border-cyan-500 bg-cyan-950/40 text-cyan-300' },
            { label: 'Demo Scheduled', count: stats.demosScheduled, color: 'border-indigo-500 bg-indigo-950/40 text-indigo-300' },
            { label: 'Qualified', count: stats.qualifiedLeads, color: 'border-emerald-500 bg-emerald-950/40 text-emerald-300' },
            { label: 'Closed / Won', count: Math.max(0, stats.totalLeads - stats.newLeads - 1), color: 'border-teal-500 bg-teal-950/40 text-teal-300' },
          ].map((stage, i) => (
            <div key={i} className={`p-4 rounded-2xl border ${stage.color} flex flex-col justify-between`}>
              <span className="text-xs font-semibold opacity-90">{stage.label}</span>
              <span className="text-2xl font-bold mt-2">{Math.max(0, stage.count)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Two Column Grid: Recent Leads & Upcoming Demos */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Inquiries */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Recent Inquiries & Demo Requests</h3>
            {hasRole(['Administrator', 'Sales User']) && (
              <button
                onClick={() => setAdminTab('leads')}
                className="text-xs text-brand-400 hover:text-white font-semibold transition"
              >
                View All Leads &rarr;
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {recentLeads.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No leads currently in queue.</p>
            ) : (
              recentLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs"
                >
                  <div className="space-y-0.5">
                    <strong className="text-white block font-semibold">{lead.name} &bull; <span className="text-slate-400 font-normal">{lead.company}</span></strong>
                    <span className="text-[11px] text-slate-400">{lead.email} &bull; {lead.product_name || 'General Inquiry'}</span>
                  </div>

                  <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                    lead.status === 'New' ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30' :
                    lead.status === 'Demo Scheduled' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' :
                    'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  }`}>
                    {lead.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upcoming Demos */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Upcoming Demonstrations</h3>
            {hasRole(['Administrator', 'Sales User']) && (
              <button
                onClick={() => setAdminTab('demos')}
                className="text-xs text-brand-400 hover:text-white font-semibold transition"
              >
                Schedule &rarr;
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {upcomingDemos.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No upcoming appointments.</p>
            ) : (
              upcomingDemos.map((demo) => (
                <div key={demo.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between items-start">
                    <div>
                      <strong className="text-white block font-semibold">{demo.lead_name} ({demo.lead_company})</strong>
                      <span className="text-[11px] text-brand-300">{demo.product_name}</span>
                    </div>
                    <span className="font-mono text-[10px] text-slate-400">{demo.id}</span>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[11px]">
                    <span className="text-emerald-400 font-medium">
                      {new Date(demo.start_at).toLocaleDateString()} at {new Date(demo.start_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <a
                      href={demo.meeting_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-400 hover:text-white underline font-semibold"
                    >
                      Join Room
                    </a>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

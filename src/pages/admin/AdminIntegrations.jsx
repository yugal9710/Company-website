import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { 
  Webhook, 
  Calendar, 
  Mail, 
  BarChart3, 
  CheckCircle2, 
  Play, 
  RefreshCw,
  Sliders,
  ExternalLink 
} from 'lucide-react';

export default function AdminIntegrations() {
  const { token } = useAuth();
  const { showToast } = useSite();

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [testingCrm, setTestingCrm] = useState(false);

  useEffect(() => {
    fetchLogs();
  }, [token]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/integrations', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setLogs(data.logs || []);
    } catch (err) {
      console.error('Failed to load integration logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTestCrm = async () => {
    setTestingCrm(true);
    try {
      const res = await fetch('/api/admin/integrations/test-crm', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Test failed');

      showToast('CRM webhook handshake verified (200 OK)', 'success');
      fetchLogs();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setTestingCrm(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Enterprise Integrations Hub</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Connect leads, calendars, and campaigns to your enterprise CRM, marketing tools, and analytics.
          </p>
        </div>

        <button
          onClick={handleTestCrm}
          disabled={testingCrm}
          className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs rounded-xl shadow-glow flex items-center gap-1.5 transition cursor-pointer"
        >
          <Play className="w-3.5 h-3.5" />
          <span>{testingCrm ? 'Testing Handshake...' : 'Test CRM Webhook Sync'}</span>
        </button>
      </div>

      {/* Integration Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white">CRM Webhooks</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Automatic real-time sync with Salesforce & HubSpot formats on every lead creation and status change.
          </p>
          <div className="pt-2 text-[10px] text-emerald-400 font-mono font-semibold">
            Status: Active & Synced
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white">Calendar Services</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Dynamic slot generator with double booking prevention and .ics calendar invite generation.
          </p>
          <div className="pt-2 text-[10px] text-emerald-400 font-mono font-semibold">
            Status: Concurrency Locked
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white">Transactional Outbox</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Automated customer receipts and sales engineering alerts with sanitized, PII-free subject lines.
          </p>
          <div className="pt-2 text-[10px] text-emerald-400 font-mono font-semibold">
            Status: Queue Healthy
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white">Campaign & UTM Tracking</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Tracks origin sources: product pages, promotional campaigns, ad UTM parameters, and referrals.
          </p>
          <div className="pt-2 text-[10px] text-emerald-400 font-mono font-semibold">
            Status: Tracking Active
          </div>
        </div>
      </div>

      {/* Integration Activity Log */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
        <div className="p-4 bg-slate-900 border-b border-slate-800 flex justify-between items-center text-xs">
          <span className="font-bold text-white">Recent Integration Webhook Dispatch Logs</span>
          <button onClick={fetchLogs} className="text-slate-400 hover:text-white flex items-center gap-1">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase tracking-wider font-sans text-[11px]">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Service</th>
                <th className="py-3 px-4">Event Triggered</th>
                <th className="py-3 px-4">HTTP Status</th>
                <th className="py-3 px-4">Response Message</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-[11px]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500 font-sans">Loading integration stream...</td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500 font-sans">No integration records yet.</td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-900/60 transition">
                    <td className="py-3 px-4 text-slate-400">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-bold text-brand-300">
                      {log.service}
                    </td>
                    <td className="py-3 px-4 text-slate-200">
                      {log.event}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                        {log.response_code} OK
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-400 font-sans">
                      {log.response_message}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

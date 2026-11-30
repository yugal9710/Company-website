import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { 
  Mail, 
  CheckCircle2, 
  Eye, 
  ShieldCheck, 
  Clock, 
  X,
  ExternalLink 
} from 'lucide-react';

export default function AdminOutbox() {
  const { token } = useAuth();
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewEmail, setPreviewEmail] = useState(null);

  useEffect(() => {
    fetchOutbox();
  }, [token]);

  const fetchOutbox = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/outbox', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setEmails(data.emails || []);
    } catch (err) {
      console.error('Failed to load email outbox:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">Notification Dispatcher & Outbox</h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Verify transactional email notifications, customer confirmations, and security compliant subject lines.
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-brand-950/40 border border-brand-500/30 flex items-center gap-3 text-xs text-brand-200">
        <ShieldCheck className="w-5 h-5 text-brand-400 flex-shrink-0" />
        <span>
          <strong>Privacy Rule Enforced:</strong> All notification subject lines strictly omit sensitive customer personally identifiable information (PII) and display sanitized reference tokens only.
        </span>
      </div>

      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">Recipient</th>
                <th className="py-3 px-4">Notification Type</th>
                <th className="py-3 px-4">Subject (Safe & PII-Free)</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4 text-right">Inspect Body</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500">Loading outbox records...</td>
                </tr>
              ) : emails.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500">No dispatched notifications yet.</td>
                </tr>
              ) : (
                emails.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-900/60 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white">{e.recipient_name}</div>
                      <div className="text-[11px] text-slate-400">{e.recipient_email}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full bg-slate-900 text-brand-300 font-mono text-[10px] border border-slate-800">
                        {e.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-200">
                      {e.subject}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                      {new Date(e.created_at).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setPreviewEmail(e)}
                        className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Preview HTML</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Email Preview Modal */}
      {previewEmail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-700 w-full max-w-xl max-h-[85vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <span className="text-[10px] uppercase font-bold text-brand-400">Rendered Email Template</span>
                <h3 className="text-sm font-bold text-white mt-0.5">{previewEmail.subject}</h3>
              </div>
              <button onClick={() => setPreviewEmail(null)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 text-xs text-slate-400 space-y-1">
              <p><strong>To:</strong> {previewEmail.recipient_name} &lt;{previewEmail.recipient_email}&gt;</p>
              <p><strong>Date:</strong> {new Date(previewEmail.created_at).toUTCString()}</p>
            </div>

            <div className="p-6 rounded-2xl bg-white text-slate-900 overflow-hidden text-xs shadow-inner">
              <div dangerouslySetInnerHTML={{ __html: previewEmail.body_html }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { 
  Calendar, 
  Clock, 
  Video, 
  CheckCircle2, 
  XCircle, 
  ExternalLink, 
  UserCheck, 
  Search,
  Filter 
} from 'lucide-react';

export default function AdminDemos() {
  const { user, token, hasRole } = useAuth();
  const { showToast } = useSite();

  const [demos, setDemos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    fetchDemos();
  }, [token]);

  const fetchDemos = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/demos', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setDemos(data.bookings || []);
    } catch (err) {
      console.error('Failed to load demo schedule:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await fetch(`/api/admin/demos/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (!res.ok) throw new Error('Failed to update demo status');

      showToast(`Demo marked as ${newStatus}`, 'success');
      fetchDemos();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const filteredDemos = demos.filter(d => {
    const matchesStatus = statusFilter === 'All' || d.status === statusFilter;
    const matchesSearch = !search || 
      d.id.toLowerCase().includes(search.toLowerCase()) ||
      d.lead_name?.toLowerCase().includes(search.toLowerCase()) ||
      d.lead_company?.toLowerCase().includes(search.toLowerCase()) ||
      d.product_name?.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Demonstration Bookings & Calendar</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage scheduled technical demos, launch video conferences, and resolve conflicts.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by reference, attendee, company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="glass-input w-full pl-9 pr-3 py-2 rounded-xl text-xs"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          <span className="text-slate-400 font-semibold mr-1">Status:</span>
          {['All', 'confirmed', 'rescheduled', 'completed', 'cancelled'].map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg capitalize font-semibold transition cursor-pointer text-[11px] ${
                statusFilter === s ? 'bg-brand-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Demos Table */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">Demo Reference</th>
                <th className="py-3 px-4">Organization & Attendee</th>
                <th className="py-3 px-4">Scheduled Slot (NPT / Target Time)</th>
                <th className="py-3 px-4">Solution</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">Loading scheduled demonstrations...</td>
                </tr>
              ) : filteredDemos.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">No demonstration appointments found.</td>
                </tr>
              ) : (
                filteredDemos.map((demo) => (
                  <tr key={demo.id} className="hover:bg-slate-900/60 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-300">
                      {demo.id}
                      <span className="block text-[10px] text-slate-500 font-normal">{demo.time_zone}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white text-sm">{demo.lead_name}</div>
                      <div className="text-[11px] text-slate-400">{demo.lead_company} &bull; {demo.lead_email}</div>
                    </td>
                    <td className="py-3.5 px-4 text-emerald-400 font-medium">
                      <div>{new Date(demo.start_at).toLocaleString('en-US', { timeZone: demo.time_zone || 'Asia/Kathmandu', dateStyle: 'medium', timeStyle: 'short' })}</div>
                      <div className="text-[10px] text-slate-500 font-mono">({demo.time_zone || 'Asia/Kathmandu'})</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-200 font-semibold">
                      {demo.product_name}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        demo.status === 'confirmed' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                        demo.status === 'rescheduled' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' :
                        demo.status === 'completed' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' :
                        'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      }`}>
                        {demo.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <a
                          href={demo.meeting_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-brand-300 border border-slate-700 rounded-lg text-[11px] font-semibold flex items-center gap-1"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Room</span>
                        </a>

                        {demo.status === 'confirmed' && (
                          <button
                            onClick={() => handleStatusChange(demo.id, 'completed')}
                            className="px-2.5 py-1 bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/30 rounded-lg text-[11px] font-bold transition"
                          >
                            Mark Done
                          </button>
                        )}

                        {demo.status !== 'cancelled' && (
                          <button
                            onClick={() => handleStatusChange(demo.id, 'cancelled')}
                            className="px-2.5 py-1 bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-500/30 rounded-lg text-[11px] font-bold transition"
                          >
                            Cancel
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
    </div>
  );
}

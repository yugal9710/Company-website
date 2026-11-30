import React, { useState, useEffect } from 'react';
import { useSite } from '../context/SiteContext';
import { 
  Calendar, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  ArrowLeft, 
  ExternalLink, 
  AlertCircle,
  RefreshCw,
  Search
} from 'lucide-react';

export default function DemoManagePage({ setActivePage }) {
  const { showToast } = useSite();
  const [tokenInput, setTokenInput] = useState('');
  const [token, setToken] = useState('');
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);

  // Reschedule state
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [newDate, setNewDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split('T')[0];
  });
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlotIso, setSelectedSlotIso] = useState('');
  const [rescheduleReason, setRescheduleReason] = useState('');
  const [submittingAction, setSubmittingAction] = useState(false);

  // Cancel state
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  // Auto extract token from URL query/hash if available
  useEffect(() => {
    const hash = window.location.hash;
    const searchParams = new URLSearchParams(window.location.search);
    let extractedToken = searchParams.get('token');

    if (!extractedToken && hash.includes('token=')) {
      extractedToken = hash.split('token=')[1]?.split('&')[0];
    }

    if (extractedToken) {
      setToken(extractedToken);
      setTokenInput(extractedToken);
      fetchBooking(extractedToken);
    }
  }, []);

  const fetchBooking = async (tok) => {
    if (!tok) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/demos/booking-by-token/${tok}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Booking not found');
      }
      setBooking(data.booking);
    } catch (err) {
      showToast(err.message, 'error');
      setBooking(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLookup = (e) => {
    e.preventDefault();
    if (!tokenInput.trim()) return;
    setToken(tokenInput.trim());
    fetchBooking(tokenInput.trim());
  };

  // Fetch slots for reschedule
  useEffect(() => {
    if (!isRescheduling || !newDate) return;
    fetch(`/api/demos/available-slots?date=${newDate}`)
      .then(res => res.json())
      .then(data => {
        setAvailableSlots(data.slots || []);
        const firstAvailable = (data.slots || []).find(s => s.available);
        if (firstAvailable) setSelectedSlotIso(firstAvailable.iso);
      })
      .catch(err => console.error('Error fetching reschedule slots:', err));
  }, [isRescheduling, newDate]);

  const handleRescheduleSubmit = async () => {
    if (!selectedSlotIso) {
      showToast('Please select a new appointment slot', 'error');
      return;
    }

    setSubmittingAction(true);
    try {
      const res = await fetch('/api/demos/reschedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cancel_token: token,
          new_start_at: selectedSlotIso,
          reason: rescheduleReason
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reschedule');

      showToast('Demonstration appointment successfully rescheduled!', 'success');
      setIsRescheduling(false);
      fetchBooking(token);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleCancelSubmit = async () => {
    setSubmittingAction(true);
    try {
      const res = await fetch('/api/demos/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cancel_token: token,
          reason: cancelReason
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to cancel appointment');

      showToast('Demonstration appointment cancelled.', 'info');
      setIsCancelling(false);
      fetchBooking(token);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingAction(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div>
        <button
          onClick={() => setActivePage('home')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return Home</span>
        </button>
      </div>

      <div className="text-center max-w-2xl mx-auto">
        <span className="px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-xs font-semibold text-brand-400 uppercase tracking-wider">
          Self-Service Appointment Portal
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-4 tracking-tight">
          Manage Demonstration Appointment
        </h1>
        <p className="text-slate-300 text-sm mt-2">
          Review your scheduled demonstration, reschedule to a different time slot, or cancel your appointment.
        </p>
      </div>

      {/* Token Lookup Bar if not loaded */}
      {!booking && (
        <div className="glass-panel p-8 rounded-2xl border border-slate-700 max-w-lg mx-auto">
          <form onSubmit={handleLookup} className="space-y-4">
            <label className="block text-xs font-semibold text-slate-300">
              Enter Demonstration Reference / Management Token:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="tok_..."
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                className="glass-input flex-1 px-3.5 py-2.5 rounded-xl text-sm"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>Find</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              Your management token was included in your confirmation email.
            </p>
          </form>
        </div>
      )}

      {/* Booking View */}
      {booking && (
        <div className="glass-panel p-8 sm:p-10 rounded-3xl border border-slate-700/80 space-y-8 animate-fade-in shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-800 gap-4">
            <div>
              <span className="text-xs uppercase font-bold text-slate-400">Appointment Reference</span>
              <div className="flex items-center gap-2 mt-1">
                <span className="font-mono text-xl font-bold text-brand-300">{booking.id}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                  booking.status === 'confirmed' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                  booking.status === 'rescheduled' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' :
                  'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                }`}>
                  {booking.status}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              {booking.status !== 'cancelled' && (
                <>
                  <button
                    onClick={() => {
                      setIsRescheduling(true);
                      setIsCancelling(false);
                    }}
                    className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs rounded-xl shadow-glow transition cursor-pointer"
                  >
                    Reschedule
                  </button>
                  <button
                    onClick={() => {
                      setIsCancelling(true);
                      setIsRescheduling(false);
                    }}
                    className="px-4 py-2 bg-slate-800 hover:bg-rose-950 text-slate-300 hover:text-rose-300 border border-slate-700 text-xs font-semibold rounded-xl transition cursor-pointer"
                  >
                    Cancel Appointment
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Details Table */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-300">
            <div className="space-y-3 bg-slate-900/80 p-5 rounded-2xl border border-slate-800">
              <span className="font-bold text-white text-sm block mb-1">Session Details</span>
              <p><strong className="text-slate-400">Solution:</strong> {booking.product_name}</p>
              <p><strong className="text-slate-400">Scheduled Time:</strong> <span className="text-emerald-400 font-semibold">{new Date(booking.start_at).toUTCString()}</span></p>
              <p><strong className="text-slate-400">Time Zone:</strong> {booking.time_zone}</p>
              <p><strong className="text-slate-400">Duration:</strong> {booking.duration_minutes || 45} minutes</p>
            </div>

            <div className="space-y-3 bg-slate-900/80 p-5 rounded-2xl border border-slate-800">
              <span className="font-bold text-white text-sm block mb-1">Attendee Information</span>
              <p><strong className="text-slate-400">Name:</strong> {booking.lead_name}</p>
              <p><strong className="text-slate-400">Organization:</strong> {booking.lead_company}</p>
              <p><strong className="text-slate-400">Email:</strong> {booking.lead_email}</p>
              <p>
                <strong className="text-slate-400">Video Room:</strong>{' '}
                <a href={booking.meeting_link} target="_blank" rel="noopener noreferrer" className="text-brand-400 underline font-semibold">
                  Open Meeting Room
                </a>
              </p>
            </div>
          </div>

          {/* Reschedule View */}
          {isRescheduling && (
            <div className="p-6 rounded-2xl bg-slate-900 border border-brand-500/40 space-y-5 animate-fade-in">
              <div className="flex justify-between items-center">
                <h4 className="text-base font-bold text-white">Select New Date & Time Slot</h4>
                <button onClick={() => setIsRescheduling(false)} className="text-xs text-slate-400 hover:text-white">
                  Cancel Reschedule
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">New Date</label>
                  <input
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Reason for Rescheduling (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Calendar conflict"
                    value={rescheduleReason}
                    onChange={(e) => setRescheduleReason(e.target.value)}
                    className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-300 mb-2">Available Slots:</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                  {availableSlots.map(slot => (
                    <button
                      key={slot.time}
                      disabled={!slot.available}
                      onClick={() => setSelectedSlotIso(slot.iso)}
                      className={`p-2 rounded-xl text-xs font-semibold transition ${
                        !slot.available ? 'bg-slate-950/40 text-slate-600 line-through' :
                        selectedSlotIso === slot.iso ? 'bg-brand-600 text-white shadow-glow' :
                        'bg-slate-950 text-slate-300 border border-slate-800'
                      }`}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleRescheduleSubmit}
                disabled={submittingAction}
                className="w-full py-3 bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs rounded-xl shadow-glow cursor-pointer transition"
              >
                {submittingAction ? 'Rescheduling...' : 'Confirm New Appointment Time'}
              </button>
            </div>
          )}

          {/* Cancel View */}
          {isCancelling && (
            <div className="p-6 rounded-2xl bg-rose-950/30 border border-rose-500/40 space-y-4 animate-fade-in">
              <h4 className="text-base font-bold text-white">Confirm Demonstration Cancellation</h4>
              <p className="text-xs text-slate-300">
                Are you sure you want to cancel your session for <strong>{booking.product_name}</strong>? Your slot will be released back into general availability.
              </p>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Reason (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Schedule changed, project deferred"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleCancelSubmit}
                  disabled={submittingAction}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  {submittingAction ? 'Cancelling...' : 'Yes, Cancel Demonstration'}
                </button>
                <button
                  onClick={() => setIsCancelling(false)}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl"
                >
                  Keep Appointment
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

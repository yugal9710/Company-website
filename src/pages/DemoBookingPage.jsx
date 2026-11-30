import React, { useState, useEffect } from 'react';
import { useSite } from '../context/SiteContext';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  ArrowRight, 
  Video, 
  Download, 
  HelpCircle,
  ExternalLink,
  ChevronRight,
  Globe,
  Mountain,
  Sparkles,
  Tag
} from 'lucide-react';

export default function DemoBookingPage({ 
  setActivePage, 
  selectedProductSlug, 
  selectedPromotionId,
  setSelectedProductSlug 
}) {
  const { showToast, formatPrice } = useSite();

  const [products, setProducts] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [loadingInitial, setLoadingInitial] = useState(true);

  // Form states
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [companySize, setCompanySize] = useState('100-500');
  const [productId, setProductId] = useState('');
  const [promotionId, setPromotionId] = useState(selectedPromotionId || '');
  const [timeZone, setTimeZone] = useState('Asia/Kathmandu');
  const [requirements, setRequirements] = useState('');
  const [consent, setConsent] = useState(false);
  const [hpWebsite, setHpWebsite] = useState(''); // Honeypot spam defense

  // Default to tomorrow or next business day
  const defaultDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  };

  const [selectedDate, setSelectedDate] = useState(defaultDate());
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlotIso, setSelectedSlotIso] = useState('');
  const [useCustomTimeFallback, setUseCustomTimeFallback] = useState(false);
  const [customPreferredTime, setCustomPreferredTime] = useState('');

  // Booking result states
  const [submitting, setSubmitting] = useState(false);
  const [bookingConfirmation, setBookingConfirmation] = useState(null);
  const [conflictError, setConflictError] = useState(null);

  // Load products & promotions
  useEffect(() => {
    Promise.all([
      fetch('/api/products?publicOnly=true').then(r => r.json()),
      fetch('/api/promotions?publicOnly=true').then(r => r.json())
    ])
      .then(([prodData, promoData]) => {
        const prodList = prodData.products || [];
        setProducts(prodList);
        setPromotions(promoData.promotions || []);

        if (selectedProductSlug) {
          const matched = prodList.find(p => p.slug === selectedProductSlug || p.id === selectedProductSlug);
          if (matched) {
            setProductId(matched.id);
          } else if (prodList.length > 0) {
            setProductId(prodList[0].id);
          }
        } else if (prodList.length > 0) {
          setProductId(prodList[0].id);
        }
      })
      .catch(err => console.error('Error loading initial demo form data:', err))
      .finally(() => setLoadingInitial(false));
  }, [selectedProductSlug]);

  useEffect(() => {
    if (selectedPromotionId) {
      setPromotionId(selectedPromotionId);
    }
  }, [selectedPromotionId]);

  // Load available slots whenever date changes
  useEffect(() => {
    if (!selectedDate) return;
    setLoadingSlots(true);
    setConflictError(null);

    fetch(`/api/demos/available-slots?date=${selectedDate}&time_zone=${encodeURIComponent(timeZone)}`)
      .then(res => res.json())
      .then(data => {
        setAvailableSlots(data.slots || []);
        const firstAvailable = (data.slots || []).find(s => s.available);
        if (firstAvailable) {
          setSelectedSlotIso(firstAvailable.iso);
        } else {
          setSelectedSlotIso('');
        }
      })
      .catch(err => console.error('Error fetching available demo slots:', err))
      .finally(() => setLoadingSlots(false));
  }, [selectedDate, timeZone]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setConflictError(null);

    if (!name || !company || !email || !productId) {
      showToast('Please complete all required fields.', 'error');
      return;
    }

    if (!useCustomTimeFallback && !selectedSlotIso) {
      showToast('Please select an available appointment time slot or request a custom window.', 'error');
      return;
    }

    if (!consent) {
      showToast('Please accept the consent terms to proceed.', 'error');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        name,
        company,
        email,
        phone,
        job_title: jobTitle,
        company_size: companySize,
        product_id: productId,
        promotion_id: promotionId || null,
        start_at: useCustomTimeFallback ? null : selectedSlotIso,
        preferred_custom_time: useCustomTimeFallback ? customPreferredTime : null,
        time_zone: timeZone,
        requirements,
        consent: consent ? 1 : 0,
        source: 'Demo Booking Portal (Nepal)',
        hp_website: hpWebsite
      };

      const res = await fetch('/api/demos/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.status === 409) {
        setConflictError(data.error || 'This slot was just claimed by another enterprise. Please select another slot.');
        showToast('Time slot conflict: Please choose an alternate slot.', 'error');
        fetch(`/api/demos/available-slots?date=${selectedDate}&time_zone=${encodeURIComponent(timeZone)}`)
          .then(r => r.json())
          .then(d => setAvailableSlots(d.slots || []));
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || 'Failed to complete demo booking');
      }

      setBookingConfirmation(data);
      showToast('Demonstration confirmed! A confirmation receipt has been dispatched.', 'success');
    } catch (err) {
      console.error('Booking error:', err);
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const downloadIcs = () => {
    if (!bookingConfirmation) return;
    const { booking_id, product_name, start_at, meeting_link } = bookingConfirmation;
    const start = new Date(start_at);
    const end = new Date(start.getTime() + 45 * 60000);

    const pad = (n) => String(n).padStart(2, '0');
    const formatIcsDate = (d) => 
      `${d.getUTCFullYear()}${pad(d.getUTCMonth()+1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Anaya Craft Solutions//Demo Scheduler//EN',
      'BEGIN:VEVENT',
      `UID:${booking_id}@anayacraft.com.np`,
      `DTSTAMP:${formatIcsDate(new Date())}`,
      `DTSTART:${formatIcsDate(start)}`,
      `DTEND:${formatIcsDate(end)}`,
      `SUMMARY:Anaya Craft Demonstration: ${product_name} [${booking_id}]`,
      `DESCRIPTION:Product demonstration of ${product_name} with Anaya Craft Solutions Engineering.\\n\\nMeeting Link: ${meeting_link}`,
      `URL:${meeting_link}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `${booking_id}_AnayaCraft_Demo.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Calendar invite (.ics) downloaded', 'info');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <span className="px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-xs font-semibold text-amber-300 shadow-sm font-sans">
          Friendly Solutions Demonstration &bull; प्रत्यक्ष डेमो प्रदर्शन
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white mt-4 tracking-tight font-display">
          Request a Live Product Demonstration
        </h1>
        <p className="text-slate-200 text-sm mt-3 leading-relaxed font-sans font-normal">
          Select your platform of interest, choose a convenient time slot in Nepal Time (NPT), and receive a guided architectural walkthrough from our Kathmandu engineering team.
        </p>
        <div className="pt-3">
          <button
            type="button"
            onClick={() => {
              setActivePage('demo-manage');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-slate-900/90 hover:bg-slate-800 text-xs text-brand-300 hover:text-white border border-slate-700/80 transition cursor-pointer shadow-sm"
          >
            <Clock className="w-3.5 h-3.5 text-brand-400" />
            <span>Already have an appointment? Reschedule or cancel here</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {bookingConfirmation ? (
        /* Success Screen */
        <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-emerald-500/30 text-center space-y-8 animate-fade-in shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Appointment Confirmed</span>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
              Your Demonstration is Booked
            </h2>
            <p className="text-slate-300 text-sm max-w-lg mx-auto mt-2">
              A calendar invitation and confirmation receipt have been dispatched to <strong className="text-white">{email}</strong>.
            </p>
          </div>

          {/* Details Box */}
          <div className="max-w-lg mx-auto bg-slate-900/90 border border-slate-700/80 p-6 rounded-2xl text-left space-y-3.5 text-xs text-slate-300">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <span className="text-slate-400">Reference Number</span>
              <span className="font-mono font-bold text-himalaya-300 text-sm">{bookingConfirmation.booking_id}</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <span className="text-slate-400">Solution Focus</span>
              <span className="font-semibold text-white">{bookingConfirmation.product_name}</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <span className="text-slate-400">Appointment Slot</span>
              <span className="font-semibold text-emerald-400">
                {new Date(bookingConfirmation.start_at).toUTCString()}
              </span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <span className="text-slate-400">Time Zone</span>
              <span className="font-medium text-white">{bookingConfirmation.time_zone}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Secure Video Conference</span>
              <a
                href={bookingConfirmation.meeting_link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-himalaya-400 hover:text-himalaya-300 underline font-semibold flex items-center gap-1"
              >
                Launch Room <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              onClick={downloadIcs}
              className="px-6 py-3 rounded-xl bg-himalaya-600 hover:bg-himalaya-500 text-white font-semibold text-xs shadow-glow transition flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Add to Calendar (.ics)</span>
            </button>

            <button
              onClick={() => {
                window.location.hash = `token=${bookingConfirmation.cancel_token}`;
                setActivePage('demo-manage');
              }}
              className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition flex items-center gap-2 cursor-pointer"
            >
              <span>Manage or Reschedule Appointment</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        /* Booking Form */
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Conflict Alert Banner if double booking attempted */}
          {conflictError && (
            <div className="p-4 rounded-2xl bg-rose-950/80 border border-rose-500/50 text-rose-200 flex items-start gap-3 animate-fade-in">
              <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed">
                <strong className="block text-sm font-bold text-white mb-0.5">Slot Conflict Detected</strong>
                {conflictError}
              </div>
            </div>
          )}

          {/* Honeypot hidden input */}
          <input
            type="text"
            name="hp_website"
            value={hpWebsite}
            onChange={(e) => setHpWebsite(e.target.value)}
            style={{ display: 'none' }}
            tabIndex="-1"
            autoComplete="off"
          />

          {/* Section 1: Product & Promotion Selection */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-700/80 space-y-6">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-himalaya-500/20 text-himalaya-400 border border-himalaya-500/30 flex items-center justify-center text-xs font-bold">
                1
              </div>
              <h3 className="text-lg font-bold text-white">Select Solution & Incentive</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Platform or Service of Interest *
                </label>
                <select
                  required
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="glass-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm bg-slate-900"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Promotional Incentive / Campaign Voucher
                </label>
                <select
                  value={promotionId}
                  onChange={(e) => setPromotionId(e.target.value)}
                  className="glass-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm bg-slate-900"
                >
                  <option value="">None (Standard Evaluation)</option>
                  {promotions.map(promo => (
                    <option key={promo.id} value={promo.id}>
                      {promo.code} &ndash; {promo.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Active Applied Voucher Banner */}
            {promotionId && (
              <div className="p-4 rounded-2xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 text-xs flex items-center justify-between gap-3 animate-fade-in shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-mono font-bold text-white uppercase text-xs tracking-wider">
                      Voucher Applied: {promotions.find(p => p.id === promotionId)?.code}
                    </span>
                    <p className="text-[11px] text-emerald-300 font-medium mt-0.5">
                      {promotions.find(p => p.id === promotionId)?.discount_value} &bull; {promotions.find(p => p.id === promotionId)?.title}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPromotionId('')}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-[10px] font-semibold cursor-pointer transition"
                >
                  Remove
                </button>
              </div>
            )}

            {/* Suggested Voucher for selected product */}
            {!promotionId && (() => {
              const suggested = promotions.find(p => {
                try {
                  const list = Array.isArray(p.applicable_products) ? p.applicable_products : JSON.parse(p.applicable_products || '[]');
                  return list.includes(productId) || list.includes('all');
                } catch {
                  return false;
                }
              });
              if (!suggested) return null;
              return (
                <div className="p-3.5 rounded-2xl bg-brand-950/60 border border-brand-500/30 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 animate-fade-in">
                  <div className="flex items-center gap-2 text-slate-200">
                    <Sparkles className="w-4 h-4 text-brand-400 flex-shrink-0" />
                    <span>Eligible Grant Available: <strong className="text-white">{suggested.title}</strong></span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPromotionId(suggested.id)}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-crimson-600 to-brand-600 hover:from-crimson-500 hover:to-brand-500 text-white font-bold text-[11px] shadow-sm transition cursor-pointer flex-shrink-0"
                  >
                    Apply Voucher ({suggested.code})
                  </button>
                </div>
              );
            })()}
          </div>

          {/* Section 2: Real-time Slot Availability Selector */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-700/80 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-himalaya-500/20 text-himalaya-400 border border-himalaya-500/30 flex items-center justify-center text-xs font-bold">
                  2
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Choose Appointment Slot (Nepal Time)</h3>
                  <p className="text-xs text-slate-400">Times are automatically validated against real-time engineer availability in Kathmandu.</p>
                </div>
              </div>

              {/* Custom time fallback toggle */}
              <button
                type="button"
                onClick={() => setUseCustomTimeFallback(!useCustomTimeFallback)}
                className="text-xs text-himalaya-400 hover:text-white underline cursor-pointer"
              >
                {useCustomTimeFallback ? 'Use Real-Time Calendar Slots' : 'Cannot find a suitable slot? Request Custom Window'}
              </button>
            </div>

            {useCustomTimeFallback ? (
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <label className="block text-xs font-semibold text-slate-300">
                  Provide Your Preferred Date & Time Windows:
                </label>
                <input
                  type="text"
                  placeholder="e.g., Next Wednesday between 2:00 PM - 4:00 PM NPT"
                  value={customPreferredTime}
                  onChange={(e) => setCustomPreferredTime(e.target.value)}
                  className="glass-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
                />
                <p className="text-[11px] text-slate-400">
                  Our Kathmandu scheduling coordinator will confirm a custom session with you.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Select Date (Sunday &ndash; Friday in Nepal) *
                    </label>
                    <input
                      type="date"
                      required
                      min={new Date().toISOString().split('T')[0]}
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="glass-input w-full px-3.5 py-2 rounded-xl text-xs sm:text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-himalaya-400" />
                      Time Zone *
                    </label>
                    <select
                      value={timeZone}
                      onChange={(e) => setTimeZone(e.target.value)}
                      className="glass-input w-full px-3.5 py-2 rounded-xl text-xs sm:text-sm bg-slate-900"
                    >
                      <option value="Asia/Kathmandu">Kathmandu / Nepal Time (NPT, UTC+05:45)</option>
                      <option value="Asia/Kolkata">India Standard Time (IST, UTC+05:30)</option>
                      <option value="Asia/Singapore">Singapore / SGT (UTC+08:00)</option>
                      <option value="Europe/London">London / GMT / BST</option>
                      <option value="America/New_York">Eastern Time (EST/EDT, UTC-05:00)</option>
                      <option value="America/Los_Angeles">Pacific Time (PST/PDT, UTC-08:00)</option>
                      <option value="UTC">Coordinated Universal Time (UTC)</option>
                    </select>
                  </div>
                </div>

                {/* Slots Grid */}
                <div>
                  <span className="block text-xs font-semibold text-slate-300 mb-2.5">
                    Available 45-Minute Demonstration Slots on {selectedDate}:
                  </span>

                  {loadingSlots ? (
                    <div className="p-8 text-center text-xs text-slate-400">Checking slot availability in Kathmandu...</div>
                  ) : availableSlots.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400 bg-slate-900 rounded-xl">
                      No demonstration slots available on this date. Please select another business day.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
                      {availableSlots.map((slot) => {
                        const isSelected = selectedSlotIso === slot.iso;
                        return (
                          <button
                            key={slot.time}
                            type="button"
                            disabled={!slot.available}
                            onClick={() => setSelectedSlotIso(slot.iso)}
                            className={`p-3 rounded-xl text-xs font-semibold flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                              !slot.available
                                ? 'bg-slate-900/40 text-slate-600 border border-slate-800/50 cursor-not-allowed line-through'
                                : isSelected
                                ? 'bg-himalaya-600 text-white shadow-glow border border-himalaya-400'
                                : 'bg-slate-900 text-slate-200 border border-slate-800 hover:border-himalaya-500/50 hover:bg-slate-850'
                            }`}
                          >
                            <Clock className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-himalaya-400'}`} />
                            <span>{slot.time}</span>
                            <span className="text-[10px] font-normal opacity-75">
                              {slot.available ? 'Available' : 'Booked'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Professional Contact Details */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-700/80 space-y-6">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-himalaya-500/20 text-himalaya-400 border border-himalaya-500/30 flex items-center justify-center text-xs font-bold">
                3
              </div>
              <h3 className="text-lg font-bold text-white">Enterprise Contact Information</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sunil Karki"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="glass-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Work Email (Corporate Domain) *
                </label>
                <input
                  type="email"
                  required
                  placeholder="s.karki@bank.com.np"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="glass-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Organization / Institution *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Nepal FinTech Ltd."
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="glass-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="+977 98XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="glass-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Organization Size
                </label>
                <select
                  value={companySize}
                  onChange={(e) => setCompanySize(e.target.value)}
                  className="glass-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm bg-slate-900"
                >
                  <option value="1-50">1 - 50 employees</option>
                  <option value="50-200">50 - 200 employees</option>
                  <option value="200-1000">200 - 1,000 employees</option>
                  <option value="1000+">1,000+ Enterprise / Bank</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Specific Architecture Focus / Regulatory Requirements (Optional)
              </label>
              <textarea
                rows={3}
                placeholder="e.g. NRB Directive 2080 compliance, Finacle core banking micro-segmentation, local Kathmandu data residency..."
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
              />
            </div>

            {/* Consent check */}
            <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-900/70 border border-slate-800 text-xs text-slate-300">
              <input
                type="checkbox"
                id="demoConsent"
                required
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="w-4 h-4 rounded text-himalaya-500 focus:ring-himalaya-500 bg-slate-800 border-slate-700 mt-0.5"
              />
              <label htmlFor="demoConsent" className="leading-relaxed">
                I consent to having Anaya Craft contact me to schedule this demonstration. I understand I will receive appointment notifications and can reschedule or cancel at any time. *
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-himalaya-600 via-himalaya-500 to-crimson-600 hover:from-himalaya-500 hover:to-crimson-500 disabled:opacity-50 text-white font-bold text-xs sm:text-sm shadow-glow hover:shadow-glow-lg transition flex items-center justify-center gap-2 cursor-pointer border border-white/10"
            >
              {submitting ? (
                <span>Confirming Slot & Locking Concurrency...</span>
              ) : (
                <>
                  <CalendarIcon className="w-4 h-4" />
                  <span>Confirm Demonstration Reservation (NPT)</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

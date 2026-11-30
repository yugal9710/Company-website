import React, { useState } from 'react';
import { useSite } from '../context/SiteContext';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  Send, 
  CheckCircle2, 
  ShieldCheck, 
  MessageSquare,
  Building
} from 'lucide-react';

export default function ContactPage({ setActivePage }) {
  const { siteBundle, showToast } = useSite();
  const company = siteBundle?.company_info;

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    job_title: '',
    inquiry_type: 'Enterprise Sales',
    message: '',
    consent: false,
    hp_website: '' // Honeypot field
  });

  const [submitting, setSubmitting] = useState(false);
  const [submittedLeadId, setSubmittedLeadId] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.company || !formData.message) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }

    if (!formData.consent) {
      showToast('Please provide consent to process your information.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/leads/inquire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          source: 'Contact Page Form (Nepal Portal)'
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit inquiry');
      }

      setSubmittedLeadId(data.lead_id);
      showToast('Inquiry submitted successfully! A confirmation email has been dispatched.', 'success');
    } catch (err) {
      console.error('Contact submission error:', err);
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-xs font-semibold text-amber-300 shadow-sm font-sans">
          Friendly Local Support in Nepal &bull; सम्पर्क तथा सहायता
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white mt-4 tracking-tight font-display">
          Connect with Our Solutions Team in Kathmandu
        </h1>
        <p className="text-slate-200 text-sm sm:text-base mt-3 leading-relaxed font-sans font-normal">
          Whether evaluating Hamro Vidhyalaya for your school network, automating milk collection for your dairy cooperative, modernizing your hardware store's IRD billing, or exploring custom IT solutions, our team in Kupondole, Lalitpur is here to help.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Form */}
        <div className="lg:col-span-7">
          <div className="glass-panel p-8 sm:p-10 rounded-3xl border border-slate-700/80 shadow-2xl">
            {submittedLeadId ? (
              <div className="text-center py-12 space-y-5 animate-fade-in">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h3 className="text-2xl font-bold text-white">Inquiry Received in Kathmandu</h3>
                <p className="text-slate-300 text-xs sm:text-sm max-w-md mx-auto leading-relaxed">
                  Thank you for reaching out. An Enterprise Solutions Specialist in Lalitpur has been notified and will reply within 1 business day.
                </p>
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 max-w-xs mx-auto">
                  <span className="text-slate-500 block uppercase font-mono text-[10px]">Tracking Reference</span>
                  <span className="font-mono text-sm font-bold text-himalaya-300">
                    INQ-{submittedLeadId.substr(-6).toUpperCase()}
                  </span>
                </div>
                <div className="pt-4 flex justify-center gap-3">
                  <button
                    onClick={() => {
                      setSubmittedLeadId(null);
                      setFormData({
                        name: '', email: '', company: '', phone: '', job_title: '',
                        inquiry_type: 'Enterprise Sales', message: '', consent: false, hp_website: ''
                      });
                    }}
                    className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Submit Another Message
                  </button>
                  <button
                    onClick={() => setActivePage('demo-booking')}
                    className="px-5 py-2.5 rounded-xl bg-himalaya-600 hover:bg-himalaya-500 text-white text-xs font-semibold shadow-glow cursor-pointer"
                  >
                    Book Live Demo (NPT)
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">Submit an Inquiry</h3>
                  <p className="text-xs text-slate-400">All fields marked with an asterisk (*) are required.</p>
                </div>

                {/* Honeypot hidden input */}
                <input
                  type="text"
                  name="hp_website"
                  value={formData.hp_website}
                  onChange={(e) => setFormData({ ...formData, hp_website: e.target.value })}
                  style={{ display: 'none' }}
                  tabIndex="-1"
                  autoComplete="off"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Roshan Sharma"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="glass-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Work Email *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="name@company.com.np"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="glass-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Organization / Institution *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Himalayan Commercial Bank Ltd."
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      className="glass-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Nepal Phone Number
                    </label>
                    <input
                      type="tel"
                      placeholder="+977 98XXXXXXXX / 01-XXXXXXX"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="glass-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Designation / Role
                    </label>
                    <input
                      type="text"
                      placeholder="Head of IT / CISO / Engineering Lead"
                      value={formData.job_title}
                      onChange={(e) => setFormData({ ...formData, job_title: e.target.value })}
                      className="glass-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Department / Focus Area
                    </label>
                    <select
                      value={formData.inquiry_type}
                      onChange={(e) => setFormData({ ...formData, inquiry_type: e.target.value })}
                      className="glass-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm bg-slate-900"
                    >
                      <option value="Enterprise Sales">Enterprise Cloud & Licensing (NPR)</option>
                      <option value="NRB Compliance">NRB Cyber Security Directive 2080</option>
                      <option value="Technical Architecture">Technical Architecture & Topology</option>
                      <option value="SOC & MDR">Kathmandu 24/7 Managed SOC</option>
                      <option value="General Inquiries">General Support & Partnerships</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Your Requirements or Architecture Focus *
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Describe your current cloud topology, banking core software, or migration roadmap..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="glass-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
                  />
                </div>

                {/* Consent Checkbox */}
                <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    id="contactConsent"
                    required
                    checked={formData.consent}
                    onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
                    className="w-4 h-4 rounded text-himalaya-500 focus:ring-himalaya-500 bg-slate-800 border-slate-700 mt-0.5"
                  />
                  <label htmlFor="contactConsent" className="leading-relaxed">
                    I consent to having Anaya Craft collect and process my contact details to reply to this inquiry in accordance with the Nepal Privacy Act 2075 and our <button type="button" onClick={() => setActivePage('privacy')} className="text-himalaya-400 underline">Privacy Policy</button>. *
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl bg-himalaya-600 hover:bg-himalaya-500 disabled:opacity-50 text-white font-bold text-xs sm:text-sm shadow-glow transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <span>Dispatching Request...</span>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Enterprise Inquiry to Kathmandu Office</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right Info Details */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card p-8 rounded-3xl border border-slate-800 space-y-6 shadow-2xl">
            <h3 className="text-xl font-bold text-white">Direct Kathmandu Contacts</h3>

            <div className="space-y-4 text-xs text-slate-300">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                <MapPin className="w-5 h-5 text-himalaya-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block text-sm">Kathmandu Valley Headquarters</strong>
                  <p className="text-slate-400">Anaya Craft IT Tower, 4th Floor<br />Kupondole & Jhamsikhel, Lalitpur, Nepal</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                <Phone className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block text-sm">Enterprise Sales & Solutions</strong>
                  <p className="text-slate-400">+977 (1) 526-9800 &bull; +977 9801446252 (Hotline)</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                <Mail className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block text-sm">Official Email Channels</strong>
                  <p className="text-slate-400">sales@anayacraft.com.np &bull; support@anayacraft.com.np</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                <Clock className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block text-sm">Support Hours & Nepal SLA</strong>
                  <p className="text-slate-400">Sunday &ndash; Friday 9:00 AM &ndash; 6:00 PM NPT<br />24/7/365 for GorkhaPulse Managed SOC clients</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-gradient-to-br from-crimson-950/40 via-himalaya-950/40 to-slate-900 border border-himalaya-500/20 text-xs text-slate-300 space-y-3">
            <span className="text-himalaya-300 font-bold uppercase tracking-wider block">Local Procurement & Billing in NPR</span>
            <p>
              We provide standard Nepal Value Added Tax (VAT) invoices and accept local bank transfers via ConnectIPS, NCHL, and direct SWIFT, eliminating overseas currency complications.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

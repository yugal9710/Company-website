import React, { useState } from 'react';
import { useSite } from '../context/SiteContext';
import { 
  ShieldCheck, 
  Lock, 
  Download, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  ArrowLeft,
  Mountain 
} from 'lucide-react';

export default function PrivacyPolicyPage({ setActivePage }) {
  const { showToast } = useSite();
  const [emailInput, setEmailInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [privacyResult, setPrivacyResult] = useState(null);

  const handleDataRequest = async (type) => {
    if (!emailInput || !emailInput.includes('@')) {
      showToast('Please enter a valid corporate or work email address.', 'error');
      return;
    }

    setLoading(true);
    setPrivacyResult(null);

    try {
      const res = await fetch('/api/privacy/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput, request_type: type })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Privacy request failed');

      setPrivacyResult({ type, ...data });
      showToast(data.message, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 animate-fade-in">
      <div>
        <button
          onClick={() => setActivePage('home')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return Home</span>
        </button>
      </div>

      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-crimson-500/10 border border-crimson-500/20 text-xs font-semibold text-crimson-400">
          <Mountain className="w-3.5 h-3.5 text-crimson-400" />
          <span>Nepal Privacy Act 2075 & GDPR Compliance</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
          Privacy Policy & Customer Data Rights
        </h1>
        <p className="text-slate-300 text-sm leading-relaxed">
          Anaya Craft Technologies Pvt. Ltd. (अनाया क्राफ्ट) is committed to customer data sovereignty and strict compliance with the Nepal Privacy Act 2075 (वैयक्तिक गोपनीयता ऐन २०७५), GDPR, and ISO 27001 standards.
        </p>
      </div>

      {/* Interactive Self-Service GDPR / Nepal Privacy Tool */}
      <div className="glass-panel p-8 sm:p-10 rounded-3xl border border-brand-500/30 bg-gradient-to-br from-slate-900 via-brand-950/20 to-slate-950">
        <div className="max-w-2xl mx-auto text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-brand-500/20 text-brand-400 border border-brand-500/30 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white">Exercise Your Statutory Data Rights (Nepal & GDPR)</h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            In compliance with the Nepal Privacy Act 2075 (Sections 11 & 14) and GDPR Articles 15 & 17, you can inspect or permanently erase any inquiry, demonstration, or internal record associated with your corporate identity.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              placeholder="Enter your corporate email address..."
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              className="glass-input flex-1 px-4 py-2.5 rounded-xl text-sm"
            />
            <button
              onClick={() => handleDataRequest('export')}
              disabled={loading}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4 text-brand-400" />
              <span>Export My Records</span>
            </button>
            <button
              onClick={() => handleDataRequest('delete')}
              disabled={loading}
              className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Permanently Erase</span>
            </button>
          </div>

          {privacyResult && (
            <div className="mt-6 p-5 rounded-2xl bg-slate-950 border border-slate-800 text-left text-xs animate-fade-in">
              <span className="font-bold text-emerald-400 block mb-2">{privacyResult.message}</span>
              {privacyResult.records && (
                <div className="overflow-x-auto">
                  <pre className="text-[11px] text-slate-300 font-mono bg-slate-900 p-3 rounded-lg overflow-x-auto">
                    {JSON.stringify(privacyResult.records, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Structured Policy Content */}
      <div className="glass-card p-8 sm:p-12 rounded-3xl border border-slate-800 space-y-8 text-sm text-slate-300 leading-relaxed">
        <section className="space-y-3">
          <h3 className="text-lg font-bold text-white">1. Information We Collect</h3>
          <p>
            When you request an enterprise demonstration, submit an architectural inquiry, or participate in modernization grant programs, we collect only the minimum data required to facilitate engagement:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs">
            <li><strong>Contact Information:</strong> Full name, corporate email address, contact phone number, job title, and company name.</li>
            <li><strong>Infrastructure Context:</strong> Details regarding cloud platforms, core banking frameworks, and time zone requirements.</li>
            <li><strong>Audit & Consent Metadata:</strong> Cryptographic timestamp, IP address, and record of explicit consent for follow-up communications.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h3 className="text-lg font-bold text-white">2. Lawful Basis and Purpose of Processing</h3>
          <p>
            Processing is conducted under legitimate business interest and explicit customer consent:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs">
            <li>Conducting live technical demonstrations with certified Nepali Solutions Architects.</li>
            <li>Validating eligibility for Nepal BFSI Modernization Grants and migration vouchers.</li>
            <li>Coordinating follow-ups and enterprise service level agreements (SLAs).</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h3 className="text-lg font-bold text-white">3. Sovereign Data Storage & Zero Third-Party Monetization</h3>
          <p>
            Anaya Craft operates under a strict sovereign data handling policy. We never monetize, sell, or rent your corporate data to advertisers or third-party brokers. All enterprise demonstration databases and inquiry records are stored on secure servers located in Kathmandu Valley.
          </p>
          <p>
            Records are retained for up to 24 months for customer relationship continuity or until an erasure request is executed through this portal.
          </p>
        </section>

        <section className="space-y-3">
          <h3 className="text-lg font-bold text-white">4. Data Protection Officer & Nepal Contact Point</h3>
          <p>
            For compliance questions or regulatory audits, contact our Data Protection Officer:
          </p>
          <p className="font-mono text-xs text-brand-300">
            privacy@anayacraft.com.np &bull; Level 4, Anaya Craft IT Tower, Kupondole & Jhamsikhel Road, Lalitpur, Kathmandu Valley, Nepal
          </p>
        </section>
      </div>
    </div>
  );
}

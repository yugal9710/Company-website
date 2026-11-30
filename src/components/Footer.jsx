import React, { useState } from 'react';
import { useSite } from '../context/SiteContext';
import { 
  Mountain, 
  MapPin, 
  Phone, 
  Mail, 
  CheckCircle2, 
  ExternalLink, 
  ArrowRight, 
  Lock,
  Globe
} from 'lucide-react';

export default function Footer({ setActivePage }) {
  const { siteBundle, showToast } = useSite();
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const company = siteBundle?.company_info;

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      showToast('Please enter a valid work email address', 'error');
      return;
    }
    showToast('Subscribed! You will receive our monthly Nepal Enterprise Tech & Cyber Briefing.', 'success');
    setNewsletterEmail('');
  };

  const navTo = (pageId) => {
    setActivePage(pageId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-950 border-t border-slate-800/80 text-slate-400 text-sm mt-28">
      {/* Upper Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand & Mission */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white p-1 flex items-center justify-center shadow-glow border border-slate-200/50 overflow-hidden">
                <img
                  src="/anaya-craft-icon.png"
                  alt="Anaya Craft"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <span className="text-xl font-extrabold tracking-tight text-white font-display">ANAYA <span className="text-[#38bdf8]">CRAFT</span></span>
                <span className="block text-[10px] text-amber-400 font-semibold tracking-wider font-sans">अनाया क्राफ्ट &bull; Human-Centered IT Solutions</span>
              </div>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
              {company?.description || 'Anaya Craft engineers and delivers mission-critical software products for education, dairy cooperatives, steel & construction trading, dental practices, and enterprise IT solutions across Nepal.'}
            </p>

            <div className="pt-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block mb-2">
                Certified Industry Standards
              </span>
              <div className="flex flex-wrap gap-2">
                {['NRB Directive 2080', 'ISO 27001', 'SOC 2 Type II', 'CAN Federation #CF-2081', 'AWS Premier Partner'].map((cert) => (
                  <span
                    key={cert}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-[10px] font-medium flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    {cert}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Solutions Column */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Enterprise Platforms</h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button onClick={() => navTo('products')} className="hover:text-white transition cursor-pointer text-left">
                  HimalayaShield Zero-Trust
                </button>
              </li>
              <li>
                <button onClick={() => navTo('products')} className="hover:text-white transition cursor-pointer text-left">
                  Sagarmatha Multi-Cloud Orchestrator
                </button>
              </li>
              <li>
                <button onClick={() => navTo('products')} className="hover:text-white transition cursor-pointer text-left">
                  GorkhaPulse 24/7 Managed SOC
                </button>
              </li>
              <li>
                <button onClick={() => navTo('products')} className="hover:text-white transition cursor-pointer text-left">
                  DataPulse Nepali AI Lakehouse
                </button>
              </li>
              <li>
                <button onClick={() => navTo('products')} className="hover:text-white transition cursor-pointer text-left">
                  DevPulse DevSecOps Himalayan Pipeline
                </button>
              </li>
            </ul>
          </div>

          {/* Navigation Column */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Company & Resources</h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button onClick={() => navTo('about')} className="hover:text-white transition cursor-pointer">
                  About Our Kathmandu Hub
                </button>
              </li>
              <li>
                <button onClick={() => navTo('stories')} className="hover:text-white transition cursor-pointer">
                  Nepal Banking Case Studies
                </button>
              </li>
              <li>
                <button onClick={() => navTo('promotions')} className="hover:text-white transition cursor-pointer flex items-center gap-1.5">
                  <span>NRB Modernization Grants</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                </button>
              </li>
              <li>
                <button onClick={() => navTo('demo-booking')} className="hover:text-white transition cursor-pointer">
                  Schedule Demo (NPT Slot)
                </button>
              </li>
              <li>
                <button onClick={() => navTo('contact')} className="hover:text-white transition cursor-pointer">
                  Contact Solutions Team
                </button>
              </li>
              <li>
                <button onClick={() => navTo('privacy')} className="hover:text-white transition cursor-pointer">
                  Nepal Privacy Act 2075 Portal
                </button>
              </li>
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Kathmandu Valley HQ</h4>
            <div className="space-y-2.5 text-xs text-slate-400 mb-6">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-himalaya-400 flex-shrink-0 mt-0.5" />
                <span>Anaya Craft IT Tower, 4th Floor<br />Kupondole & Jhamsikhel, Lalitpur, Nepal</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-himalaya-400 flex-shrink-0" />
                <span>+977 (1) 526-9800 &bull; +977 9801446252</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-himalaya-400 flex-shrink-0" />
                <span>contact@anayacraft.com.np</span>
              </p>
            </div>

            {/* Newsletter */}
            <div>
              <span className="text-white text-xs font-semibold block mb-2">Nepal Tech Briefing</span>
              <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
                <input
                  type="email"
                  placeholder="name@company.com.np"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-himalaya-500 flex-1"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-himalaya-600 hover:bg-himalaya-500 text-white rounded-lg text-xs font-semibold transition flex items-center justify-center cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-12 mt-12 border-t border-slate-900 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            &copy; 2026 Anaya Craft Technologies Pvt. Ltd. (अनाया क्राफ्ट). Reg No: 284910/078/079. All rights reserved.
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <button onClick={() => navTo('privacy')} className="hover:text-slate-300 transition cursor-pointer">
              Privacy Policy (Nepal Act 2075)
            </button>
            <button onClick={() => navTo('terms')} className="hover:text-slate-300 transition cursor-pointer">
              Terms of Service
            </button>
            <button onClick={() => navTo('privacy')} className="hover:text-slate-300 transition cursor-pointer">
              Data Rights
            </button>
            <button
              onClick={() => navTo('admin-login')}
              className="hover:text-himalaya-400 transition flex items-center gap-1 cursor-pointer text-slate-400"
            >
              <Lock className="w-3 h-3" />
              Staff Portal
            </button>
          </div>

          {/* Social Links */}
          <div className="flex items-center gap-3 text-xs">
            <span className="text-slate-400 font-semibold">Connect:</span>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-slate-900 hover:text-white transition" title="LinkedIn">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.64 1.64 0 0 0 0-3.28 1.64 1.64 0 0 0 0 3.28m1.4 9.74v-8.37H5.06v8.37h2.8z"/></svg>
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-slate-900 hover:text-white transition" title="X (Twitter)">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </a>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-slate-900 hover:text-white transition" title="GitHub">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

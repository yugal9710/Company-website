import React from 'react';
import { useSite } from '../context/SiteContext';
import { 
  ShieldCheck, 
  Mountain, 
  Award, 
  MapPin, 
  Users, 
  Server, 
  Cpu, 
  Globe2, 
  CheckCircle2, 
  Building2, 
  Mail, 
  Phone 
} from 'lucide-react';

export default function AboutPage({ setActivePage }) {
  const { siteBundle } = useSite();
  const company = siteBundle?.company_info;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-20">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="px-3.5 py-1.5 rounded-full bg-himalaya-500/10 border border-himalaya-500/20 text-xs font-bold text-himalaya-400 uppercase tracking-wider">
          Company & Architecture
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white mt-4 tracking-tight">
          Pioneering High-Resilience Cloud & Cybersecurity in Nepal
        </h1>
        <p className="text-slate-300 text-sm sm:text-base mt-3 leading-relaxed">
          Anaya Craft (अनाया क्राफ्ट) delivers Silicon Valley-grade distributed enterprise software, specialized vertical ERPs, and high-security cloud solutions to Nepal's rapidly digitizing economy.
        </p>
      </div>

      {/* Story & Philosophy Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-5">
          <span className="text-xs font-bold uppercase tracking-wider text-crimson-400">Our Heritage & Mission</span>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Engineered by Veterans of Distributed Systems & Nepal Banking Cyber Defense
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
            Headquartered in the tech corridor of Kupondole, Lalitpur (Kathmandu Valley), Anaya Craft was founded by seasoned software engineers and domain specialists to build world-class, purpose-built digital platforms for schools, cooperatives, trade businesses, and healthcare providers across Nepal.
          </p>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
            From securing multi-billion rupee daily transaction volumes across commercial banks to architecting sovereign electronic health records and Devanagari AI lakehouses, we combine zero-trust cryptographic isolation with autonomous multi-cloud FinOps orchestration.
          </p>
          <div className="pt-2 grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-2xl font-bold text-white">100+</span>
              <p className="text-xs text-slate-400 mt-0.5">Enterprises Protected in Nepal</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-2xl font-bold text-himalaya-400">99.99%</span>
              <p className="text-xs text-slate-400 mt-0.5">Verified System SLA</p>
            </div>
          </div>
        </div>

        <div className="relative rounded-3xl overflow-hidden glass-card p-2 border border-slate-700 shadow-2xl">
          <img
            src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=1000&q=80"
            alt="Kathmandu Himalayas Valley Tech Hub"
            className="w-full h-80 object-cover rounded-2xl opacity-85"
          />
          <div className="p-5 text-xs text-slate-300 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-himalaya-400" />
              Kathmandu Technology Center & 24/7 SOC
            </span>
            <span className="text-emerald-400 font-semibold font-mono">NRB Directive 2080 Certified</span>
          </div>
        </div>
      </div>

      {/* Enterprise Certifications & Compliance */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Security Baseline</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Compliance & Industry Accreditations</h2>
          <p className="text-xs text-slate-400 mt-1">Our products and managed operations satisfy the most demanding regulatory frameworks.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(company?.certifications || []).map((c, i) => (
            <div key={i} className="glass-card p-6 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex-shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-bold text-white">{c.name}</h4>
                <p className="text-xs text-slate-400 mt-1">{c.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Leadership Team */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">Executive Guidance</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Leadership Team in Nepal</h2>
          <p className="text-xs text-slate-400 mt-1">Pioneers in high-throughput cloud engineering and national cybersecurity defense.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {(company?.leadership || []).map((leader, i) => (
            <div key={i} className="glass-card p-5 rounded-2xl flex flex-col justify-between text-left">
              <div>
                <div className="h-48 rounded-xl overflow-hidden mb-4 bg-slate-900">
                  <img
                    src={leader.photo}
                    alt={leader.name}
                    className="w-full h-full object-cover grayscale hover:grayscale-0 transition duration-300"
                  />
                </div>
                <h4 className="text-base font-bold text-white">{leader.name}</h4>
                <p className="text-xs text-himalaya-400 font-semibold mb-2">{leader.role}</p>
                <p className="text-[11px] text-slate-300 leading-relaxed">{leader.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Global Locations & Contact */}
      <section className="glass-panel p-8 sm:p-12 rounded-3xl border border-slate-800">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-himalaya-400">Regional Centers</span>
            <h3 className="text-2xl font-bold text-white mt-1">Headquarters & Engineering Facilities</h3>
            <div className="mt-6 space-y-4 text-xs text-slate-300">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-himalaya-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block text-sm">Kathmandu Valley Headquarters & Primary SOC</strong>
                  <p className="text-slate-400">Anaya Craft IT Tower, 4th Floor, Kupondole & Jhamsikhel, Lalitpur, Bagmati 44700, Nepal</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block text-sm">Pokhara Gandaki Innovation Lab</strong>
                  <p className="text-slate-400">Lakeside Innovation Hub, Pokhara 33700, Gandaki Province, Nepal</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-crimson-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block text-sm">London Global Liaison Office</strong>
                  <p className="text-slate-400">30 St Mary Axe, 14th Floor, London EC3A 8EP, United Kingdom</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/80 p-6 rounded-2xl border border-slate-800 space-y-4 flex flex-col justify-center">
            <h4 className="text-base font-bold text-white">Need an Architectural Evaluation in Nepal?</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Our Senior Solutions Architects in Kathmandu are available to discuss banking compliance, cloud migration, and private local data center hosting.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => setActivePage('contact')}
                className="px-5 py-2.5 bg-himalaya-600 hover:bg-himalaya-500 text-white rounded-xl text-xs font-semibold shadow-glow transition cursor-pointer"
              >
                Contact Solutions Team
              </button>
              <button
                onClick={() => setActivePage('demo-booking')}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Schedule Demonstration
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

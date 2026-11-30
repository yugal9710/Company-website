import React, { useState } from 'react';
import { useSite } from '../context/SiteContext';
import { 
  Building, 
  TrendingUp, 
  Quote, 
  CheckCircle2, 
  ArrowRight, 
  ShieldCheck, 
  Calendar,
  Layers,
  Mountain
} from 'lucide-react';

export default function CustomerStoriesPage({ setActivePage }) {
  const { siteBundle } = useSite();
  const caseStudies = siteBundle?.case_studies || [];
  const [selectedIndustry, setSelectedIndustry] = useState('All');

  const dynamicIndustries = ['All', ...Array.from(new Set(caseStudies.map(s => s.industry).filter(Boolean)))];
  const industries = dynamicIndustries.length > 1 ? dynamicIndustries : [
    'All',
    'Education & Academic Institutions',
    'AgriTech & Dairy Cooperatives',
    'Retail, Wholesale & Construction Trading',
    'Banking & Financial Services (BFSI)'
  ];

  const filteredStories = selectedIndustry === 'All'
    ? caseStudies
    : caseStudies.filter(s => s.industry.toLowerCase().includes(selectedIndustry.toLowerCase()));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16 animate-fade-in">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-xs font-semibold text-emerald-300 shadow-sm font-sans">
          <Mountain className="w-3.5 h-3.5 text-emerald-400" />
          <span>Real Community Impact & Outcomes &bull; सफलताका कथाहरू</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight font-display">
          Community Stories & Real-World Impact
        </h1>
        <p className="text-slate-200 text-base leading-relaxed font-sans font-normal">
          Discover how Nepali community schools, dairy farmer cooperatives, local hardware dealers, and medical clinics empower their people and streamline daily operations with Anaya Craft.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap justify-center gap-2">
        {industries.map(ind => (
          <button
            key={ind}
            onClick={() => setSelectedIndustry(ind)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              selectedIndustry === ind
                ? 'bg-gradient-to-r from-crimson-600 to-brand-600 text-white shadow-glow'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            {ind}
          </button>
        ))}
      </div>

      {/* Stories List */}
      <div className="space-y-12">
        {filteredStories.map((story) => (
          <div
            key={story.id}
            className="glass-panel p-8 sm:p-12 rounded-3xl border border-slate-700/80 shadow-2xl relative overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              {/* Left narrative */}
              <div className="lg:col-span-8 space-y-6">
                <div className="flex items-center gap-2.5">
                  <span className="px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-semibold">
                    {story.industry}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    Client: {story.client}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight leading-tight">
                  {story.headline}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
                    <span className="text-xs font-bold uppercase tracking-wider text-rose-400 block mb-1">
                      The Challenge
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {story.challenge}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 block mb-1">
                      The Anaya Craft Architecture
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {story.solution}
                    </p>
                  </div>
                </div>

                {/* Verified quote */}
                {story.quote && (
                  <div className="p-5 rounded-2xl bg-brand-950/40 border border-brand-500/30 flex items-start gap-4">
                    <Quote className="w-8 h-8 text-brand-400 flex-shrink-0 opacity-60" />
                    <div>
                      <p className="text-xs text-slate-200 italic leading-relaxed">
                        "{story.quote}"
                      </p>
                      <div className="mt-2 text-[11px] font-semibold text-brand-300">
                        {story.quote_author} &bull; <span className="text-slate-400">{story.quote_role}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right quantifiable metrics */}
              <div className="lg:col-span-4 bg-slate-900/90 p-6 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-4">
                    Quantified Outcomes
                  </span>
                  <div className="space-y-4">
                    {story.outcomes?.map((out, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                        <span className="text-2xl font-black text-emerald-400 block tracking-tight">
                          {out.value}
                        </span>
                        <span className="text-xs font-semibold text-white mt-0.5 block">
                          {out.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setActivePage('demo-booking');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full py-3 bg-gradient-to-r from-crimson-600 to-brand-600 hover:from-crimson-500 hover:to-brand-500 text-white rounded-xl text-xs font-bold shadow-glow transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Achieve Similar Results</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

import React from 'react';
import { ArrowLeft, ShieldCheck, Scale, FileText, Mountain } from 'lucide-react';

export default function TermsPage({ setActivePage }) {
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
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300">
          <Mountain className="w-3.5 h-3.5 text-crimson-400" />
          <span>Legal Agreement & Governance</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
          Enterprise Terms of Service
        </h1>
        <p className="text-slate-300 text-sm leading-relaxed">
          Standard terms governing access to Anaya Craft demonstration environments, software evaluations, and managed cloud & IT solutions.
        </p>
      </div>

      <div className="glass-card p-8 sm:p-12 rounded-3xl border border-slate-800 space-y-8 text-sm text-slate-300 leading-relaxed">
        <section className="space-y-3">
          <h3 className="text-lg font-bold text-white">1. Service Evaluations & Demonstration Environments</h3>
          <p>
            Anaya Craft Technologies Pvt. Ltd. provides software demonstrations, architectural sandboxes, and proof-of-concept environments solely for authorized business evaluation by prospective enterprise clients, institutions, and clinics. Demonstration sessions and sandbox credentials may not be reverse-engineered, benchmarked for public dissemination, or accessed by unauthorized third parties without prior written authorization.
          </p>
        </section>

        <section className="space-y-3">
          <h3 className="text-lg font-bold text-white">2. Intellectual Property & System Architecture</h3>
          <p>
            All proprietary software code, ERP systems, algorithms, documentation, and technical whitepapers provided through this portal remain the sole intellectual property of Anaya Craft Technologies Pvt. Ltd. and its licensors.
          </p>
        </section>

        <section className="space-y-3">
          <h3 className="text-lg font-bold text-white">3. Enterprise Service Level Commitments</h3>
          <p>
            Production service level agreements (SLAs) with 99.99% availability guarantees, sub-15 minute SOC containment response times, and dedicated on-site Technical Account Management in Kathmandu are governed by individual Enterprise Master Services Agreements (MSAs).
          </p>
        </section>

        <section className="space-y-3">
          <h3 className="text-lg font-bold text-white">4. Governing Law & Jurisdiction</h3>
          <p>
            These terms and any evaluation disputes shall be governed by and construed in accordance with the laws of Nepal, including the Electronic Transactions Act 2063 (विद्युतीय कारोबार ऐन २०६३) and the Privacy Act 2075. The competent courts located in Lalitpur/Kathmandu, Nepal, shall possess exclusive jurisdiction over any disputes arising hereunder.
          </p>
        </section>
      </div>
    </div>
  );
}

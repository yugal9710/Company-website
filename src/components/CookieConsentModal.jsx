import React, { useState, useEffect } from 'react';
import { ShieldCheck, Settings, X, Check, Mountain } from 'lucide-react';

export default function CookieConsentModal() {
  const [visible, setVisible] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [prefs, setPrefs] = useState({
    necessary: true,
    analytics: true,
    marketing: false
  });

  useEffect(() => {
    const consent = localStorage.getItem('anayacraft_cookie_consent') || localStorage.getItem('himalayatech_cookie_consent');
    if (!consent) {
      const timer = setTimeout(() => setVisible(true), 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  const acceptAll = () => {
    localStorage.setItem('anayacraft_cookie_consent', JSON.stringify({ necessary: true, analytics: true, marketing: true, date: new Date().toISOString() }));
    setVisible(false);
  };

  const acceptSelected = () => {
    localStorage.setItem('anayacraft_cookie_consent', JSON.stringify({ ...prefs, date: new Date().toISOString() }));
    setVisible(false);
  };

  const declineNonEssential = () => {
    localStorage.setItem('anayacraft_cookie_consent', JSON.stringify({ necessary: true, analytics: false, marketing: false, date: new Date().toISOString() }));
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-8 md:right-auto md:max-w-xl z-50 animate-fade-in">
      <div className="glass-panel p-5 md:p-6 rounded-2xl shadow-2xl border border-slate-700/60 bg-slate-900/95 text-slate-200">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-white p-1 border border-slate-200/40 flex-shrink-0 flex items-center justify-center overflow-hidden">
            <img src="/anaya-craft-icon.png" alt="Anaya Craft" className="w-full h-full object-contain" />
          </div>
          <div className="flex-1">
            <h4 className="text-base font-semibold text-white mb-1">Enterprise Privacy & Cookie Governance</h4>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Anaya Craft uses necessary cookies to ensure system security, role authentication, and demo scheduling conflict locks. We also utilize privacy-preserving analytics to optimize platform performance. Your data is never sold to third-party data brokers.
            </p>

            {showPreferences && (
              <div className="space-y-3 py-3 border-y border-slate-800 my-3 text-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-white">Strictly Necessary</span>
                    <p className="text-slate-400">Required for session authentication and demo conflict locks.</p>
                  </div>
                  <span className="text-emerald-400 font-medium">Always Active</span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-white">Performance Analytics</span>
                    <p className="text-slate-400">Aggregated telemetry to optimize domestic Kathmandu cloud routing.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.analytics}
                    onChange={(e) => setPrefs({ ...prefs, analytics: e.target.checked })}
                    className="rounded bg-slate-800 border-slate-700 text-brand-500 focus:ring-brand-500 cursor-pointer"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-white">Marketing & Campaigns</span>
                    <p className="text-slate-400">Tailored subsidy grant notifications and event invitations.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.marketing}
                    onChange={(e) => setPrefs({ ...prefs, marketing: e.target.checked })}
                    className="rounded bg-slate-800 border-slate-700 text-brand-500 focus:ring-brand-500 cursor-pointer"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                onClick={acceptAll}
                className="px-4 py-2 bg-gradient-to-r from-crimson-600 to-brand-600 hover:from-crimson-500 hover:to-brand-500 text-white rounded-xl text-xs font-semibold shadow-sm transition cursor-pointer"
              >
                Accept All
              </button>
              {showPreferences ? (
                <button
                  onClick={acceptSelected}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition cursor-pointer"
                >
                  Save Preferences
                </button>
              ) : (
                <button
                  onClick={() => setShowPreferences(true)}
                  className="px-3.5 py-2 bg-slate-800/80 hover:bg-slate-750 text-slate-300 hover:text-white rounded-xl text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Customize</span>
                </button>
              )}
              <button
                onClick={declineNonEssential}
                className="px-3 py-2 text-slate-400 hover:text-white text-xs transition cursor-pointer"
              >
                Reject Non-Essential
              </button>
            </div>
          </div>
          <button
            onClick={() => setVisible(false)}
            className="text-slate-400 hover:text-white p-1 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

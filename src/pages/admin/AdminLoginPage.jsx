import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { 
  Shield, 
  Lock, 
  Mail, 
  Key, 
  ArrowRight, 
  UserCheck, 
  Sparkles,
  ArrowLeft,
  Mountain 
} from 'lucide-react';

export default function AdminLoginPage({ setActivePage }) {
  const { login, demoSwitch } = useAuth();
  const { showToast } = useSite();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Please enter both email and password', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await login(email, password);
      showToast('Logged in successfully!', 'success');
      setActivePage('admin');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickLogin = async (role) => {
    setSubmitting(true);
    try {
      await demoSwitch(role);
      showToast(`Authenticated as ${role}!`, 'success');
      setActivePage('admin');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-8 animate-fade-in">
        <div>
          <button
            onClick={() => setActivePage('home')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Public Website</span>
          </button>

          <div className="text-center">
            <div className="w-14 h-14 rounded-2xl bg-white p-1.5 shadow-glow mx-auto mb-4 border border-slate-200/50 flex items-center justify-center overflow-hidden">
              <img src="/anaya-craft-icon.png" alt="Anaya Craft" className="w-full h-full object-contain" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">Staff Administration Portal</h1>
            <p className="text-xs text-orange-300 mt-1 font-medium">Anaya Craft Enterprise Console &bull; Kathmandu</p>
          </div>
        </div>

        {/* Standard Login Form */}
        <div className="glass-panel p-8 rounded-3xl border border-slate-700/80 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Staff Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="admin@anayacraft.com.np"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="glass-input w-full pl-10 pr-3.5 py-2.5 rounded-xl text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
              <div className="relative">
                <Key className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="glass-input w-full pl-10 pr-3.5 py-2.5 rounded-xl text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-gradient-to-r from-crimson-600 to-brand-600 hover:from-crimson-500 hover:to-brand-500 text-white font-bold text-xs rounded-xl shadow-glow transition flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              <Lock className="w-4 h-4" />
              <span>{submitting ? 'Verifying Credentials...' : 'Authenticate & Enter'}</span>
            </button>
          </form>

          {/* Quick Demo Role Switcher for Reviewers */}
          <div className="mt-8 pt-6 border-t border-slate-800">
            <div className="flex items-center gap-1.5 text-xs font-bold text-brand-300 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-brand-400" />
              <span>Quick Reviewer One-Click Logins:</span>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('Administrator')}
                className="w-full p-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-brand-500/50 text-left flex items-center justify-between text-xs transition cursor-pointer"
              >
                <div>
                  <span className="font-bold text-white block">Aarav Sharma &bull; Administrator</span>
                  <span className="text-[10px] text-slate-400">Full access: Users, Catalog, CRM, Exports & Audits</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-brand-400" />
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('Marketing Editor')}
                className="w-full p-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-brand-500/50 text-left flex items-center justify-between text-xs transition cursor-pointer"
              >
                <div>
                  <span className="font-bold text-white block">Pooja Shrestha &bull; Marketing Editor</span>
                  <span className="text-[10px] text-slate-400">Manage products, promotions, CMS & announcements</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-brand-400" />
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('Sales User')}
                className="w-full p-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-brand-500/50 text-left flex items-center justify-between text-xs transition cursor-pointer"
              >
                <div>
                  <span className="font-bold text-white block">Bikash Adhikari &bull; Sales User</span>
                  <span className="text-[10px] text-slate-400">Leads CRM, demo schedules, notes & lead exports</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-brand-400" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

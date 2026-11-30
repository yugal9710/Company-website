import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSite } from '../context/SiteContext';
import { 
  Shield, 
  Menu, 
  X, 
  Sparkles, 
  UserCheck, 
  ChevronRight, 
  ArrowRight,
  Globe,
  Sliders,
  LogOut,
  Calendar,
  Mountain
} from 'lucide-react';

export default function Navbar({ activePage, setActivePage }) {
  const { user } = useAuth();
  const { currency, changeCurrency, currencies, siteBundle, announcementDismissed, setAnnouncementDismissed } = useSite();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const announcement = siteBundle?.announcement;

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'products', label: 'Solutions & Products' },
    { id: 'promotions', label: 'Grants & Promos', badge: 'Active' },
    { id: 'stories', label: 'Nepal Case Studies' },
    { id: 'about', label: 'About Us' },
    { id: 'contact', label: 'Contact' },
  ];

  const handleNavClick = (pageId) => {
    setActivePage(pageId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-2xl bg-slate-950/85 border-b border-slate-800/80 transition-all">
      {/* Top Announcement Bar */}
      {announcement?.active && !announcementDismissed && (
        <div className="bg-gradient-to-r from-crimson-950/70 via-himalaya-950/80 to-slate-950 border-b border-crimson-500/20 py-2 px-4 text-xs font-medium text-slate-200 flex items-center justify-between">
          <div className="max-w-7xl mx-auto flex items-center gap-2 text-center w-full justify-center">
            <span className="px-2 py-0.5 rounded-full bg-crimson-600/30 text-crimson-300 font-semibold border border-crimson-500/40 text-[10px] uppercase hidden sm:inline-block">
              {announcement.badge || 'Nepal 2026 Initiative'}
            </span>
            <span>{announcement.text}</span>
            <button
              onClick={() => handleNavClick('promotions')}
              className="underline text-himalaya-400 hover:text-white font-semibold ml-2 inline-flex items-center gap-1 cursor-pointer"
            >
              View Grants <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <button
            onClick={() => setAnnouncementDismissed(true)}
            className="text-slate-400 hover:text-white p-1 rounded transition"
            aria-label="Dismiss announcement"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo: Official Anaya Craft Logo */}
        <div 
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div className="relative">
            <div className="w-11 h-11 rounded-xl bg-white p-1 shadow-glow group-hover:scale-105 transition-transform duration-300 border border-slate-200/50 flex items-center justify-center overflow-hidden">
              <img
                src="/anaya-craft-icon.png"
                alt="Anaya Craft"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-slate-950" title="Kathmandu IT Hub Online" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-extrabold tracking-tight text-white font-display">ANAYA <span className="text-[#38bdf8]">CRAFT</span></span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30">IT सोलुसन्स</span>
            </div>
            <p className="text-[10px] font-medium text-slate-300 tracking-wide font-sans">
              अनाया क्राफ्ट &bull; Human-Centered IT Solutions
            </p>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map(item => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? 'text-white bg-slate-850 shadow-inner border border-slate-700'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="px-1.5 py-0.5 text-[9px] uppercase font-bold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-pulse">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Action Cluster */}
        <div className="hidden md:flex items-center gap-3">
          {/* Currency Switcher */}
          <div className="flex items-center bg-slate-900/90 border border-slate-800 rounded-xl p-1 text-xs">
            {['NPR', 'USD', 'INR'].map(code => (
              <button
                key={code}
                onClick={() => changeCurrency(code)}
                className={`px-2.5 py-1 rounded-lg transition font-bold text-[11px] ${
                  currency === code
                    ? 'bg-himalaya-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {code === 'NPR' ? 'रू NPR' : code === 'USD' ? '$ USD' : '₹ INR'}
              </button>
            ))}
          </div>

          {/* Admin Staff Indicator or Login */}
          {user ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleNavClick('admin')}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-himalaya-500/30 text-xs text-himalaya-300 hover:bg-slate-850 transition"
              >
                <img
                  src={user.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100'}
                  alt={user.name}
                  className="w-5 h-5 rounded-full object-cover"
                />
                <span className="font-semibold text-white">{user.name.split(' ')[0]}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-himalaya-500/20 text-himalaya-300 font-mono">
                  {user.role.split(' ')[0]}
                </span>
              </button>
            </div>
          ) : (
            <button
              onClick={() => handleNavClick('admin-login')}
              className="text-xs font-semibold text-slate-400 hover:text-white px-2.5 py-2 transition cursor-pointer"
            >
              Staff Portal
            </button>
          )}

          {/* Book Demo CTA */}
          <button
            onClick={() => handleNavClick('demo-booking')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-himalaya-600 via-himalaya-500 to-crimson-600 hover:from-himalaya-500 hover:to-crimson-500 text-white text-xs font-bold shadow-glow hover:shadow-glow-lg transition-all duration-200 transform hover:-translate-y-0.5 cursor-pointer border border-white/10"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Book Live Demo</span>
          </button>
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            onClick={() => handleNavClick('demo-booking')}
            className="px-3 py-1.5 bg-himalaya-600 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-sm"
          >
            <Calendar className="w-3.5 h-3.5" />
            Demo
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden glass-panel border-b border-slate-800 px-4 pt-3 pb-6 space-y-3 animate-fade-in">
          <nav className="flex flex-col gap-1">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`flex items-center justify-between p-3 rounded-xl text-xs font-semibold text-left ${
                  activePage === item.id
                    ? 'bg-himalaya-600/20 text-himalaya-300 border border-himalaya-500/30'
                    : 'text-slate-200 hover:bg-slate-900'
                }`}
              >
                <span>{item.label}</span>
                {item.badge ? (
                  <span className="px-2 py-0.5 text-[10px] rounded-full bg-emerald-500/20 text-emerald-400 font-bold">
                    {item.badge}
                  </span>
                ) : (
                  <ChevronRight className="w-4 h-4 text-slate-500" />
                )}
              </button>
            ))}
          </nav>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Currency:</span>
            <div className="flex gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800 text-xs">
              {['NPR', 'USD', 'INR'].map(code => (
                <button
                  key={code}
                  onClick={() => changeCurrency(code)}
                  className={`px-2.5 py-1 rounded font-bold text-[11px] ${
                    currency === code ? 'bg-himalaya-600 text-white' : 'text-slate-400'
                  }`}
                >
                  {code === 'NPR' ? 'रू NPR' : code === 'USD' ? '$ USD' : '₹ INR'}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <button
              onClick={() => handleNavClick('demo-booking')}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-himalaya-600 to-crimson-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-glow"
            >
              <Calendar className="w-4 h-4" />
              Schedule Live Product Demo (NPT)
            </button>
            {user ? (
              <button
                onClick={() => handleNavClick('admin')}
                className="w-full py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 font-medium text-xs flex items-center justify-center gap-2"
              >
                <UserCheck className="w-4 h-4 text-himalaya-400" />
                Enter Staff Console ({user.role})
              </button>
            ) : (
              <button
                onClick={() => handleNavClick('admin-login')}
                className="w-full py-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-400 font-medium text-xs text-center"
              >
                Staff Admin Login
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

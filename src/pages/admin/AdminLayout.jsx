import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { 
  Shield, 
  LayoutDashboard, 
  Package, 
  Tag, 
  Users, 
  Calendar, 
  FileText, 
  Mail, 
  ShieldAlert, 
  Webhook, 
  LogOut, 
  ExternalLink,
  ChevronRight,
  UserCheck,
  Sparkles,
  Menu,
  X,
  Mountain
} from 'lucide-react';

import AdminDashboard from './AdminDashboard';
import AdminProducts from './AdminProducts';
import AdminPromotions from './AdminPromotions';
import AdminLeads from './AdminLeads';
import AdminDemos from './AdminDemos';
import AdminCMS from './AdminCMS';
import AdminOutbox from './AdminOutbox';
import AdminAuditLogs from './AdminAuditLogs';
import AdminIntegrations from './AdminIntegrations';

export default function AdminLayout({ setActivePage, setSelectedProductSlug, selectedProductSlug, initialTab = 'dashboard', setAdminTabExternal }) {
  const { user, logout, demoSwitch, hasRole } = useAuth();
  const { showToast } = useSite();
  const [adminTab, setAdminTabState] = useState(initialTab || 'dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const setAdminTab = (tab) => {
    setAdminTabState(tab);
    if (setAdminTabExternal) setAdminTabExternal(tab);
  };

  React.useEffect(() => {
    if (initialTab) {
      setAdminTabState(initialTab);
    }
  }, [initialTab]);

  // If user is not logged in, redirect to login
  if (!user) {
    return (
      <div className="py-24 text-center">
        <p className="text-slate-400 mb-4">Please log in to access the Staff Admin Portal.</p>
        <button
          onClick={() => setActivePage('admin-login')}
          className="px-5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-semibold"
        >
          Go to Staff Login
        </button>
      </div>
    );
  }

  const handleRoleSwitch = async (newRole) => {
    try {
      await demoSwitch(newRole);
      showToast(`Switched active session to ${newRole}!`, 'info');
      setAdminTab('dashboard');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['Administrator', 'Marketing Editor', 'Sales User'] },
    { id: 'products', label: 'Products & Services', icon: Package, roles: ['Administrator', 'Marketing Editor'] },
    { id: 'promotions', label: 'Promotions', icon: Tag, roles: ['Administrator', 'Marketing Editor'] },
    { id: 'leads', label: 'Leads & Inquiries CRM', icon: Users, roles: ['Administrator', 'Sales User'] },
    { id: 'demos', label: 'Demo Bookings', icon: Calendar, roles: ['Administrator', 'Sales User'] },
    { id: 'cms', label: 'Website CMS & Texts', icon: FileText, roles: ['Administrator', 'Marketing Editor'] },
    { id: 'outbox', label: 'Notification Outbox', icon: Mail, roles: ['Administrator', 'Marketing Editor', 'Sales User'] },
    { id: 'audit', label: 'Audit Logs & Security', icon: ShieldAlert, roles: ['Administrator'] },
    { id: 'integrations', label: 'Integrations Hub', icon: Webhook, roles: ['Administrator'] },
  ];

  const filteredNavItems = navItems.filter(item => item.roles.includes(user.role));

  const renderContent = () => {
    switch (adminTab) {
      case 'dashboard':
        return (
          <AdminDashboard 
            setAdminTab={setAdminTab} 
            setActivePage={setActivePage} 
            setSelectedProductSlug={setSelectedProductSlug} 
          />
        );
      case 'products':
        return (
          <AdminProducts 
            setActivePage={setActivePage} 
            setSelectedProductSlug={setSelectedProductSlug} 
            selectedProductSlug={selectedProductSlug}
          />
        );
      case 'promotions':
        return <AdminPromotions />;
      case 'leads':
        return <AdminLeads />;
      case 'demos':
        return <AdminDemos />;
      case 'cms':
        return <AdminCMS setAdminTab={setAdminTab} />;
      case 'outbox':
        return <AdminOutbox />;
      case 'audit':
        return <AdminAuditLogs />;
      case 'integrations':
        return <AdminIntegrations />;
      default:
        return <AdminDashboard setAdminTab={setAdminTab} setActivePage={setActivePage} setSelectedProductSlug={setSelectedProductSlug} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Admin Header Bar */}
      <header className="sticky top-0 z-30 bg-slate-900 border-b border-slate-800 px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="md:hidden p-2 rounded-lg bg-slate-800 text-slate-300"
          >
            {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white p-0.5 flex items-center justify-center shadow-glow border border-slate-200/40 overflow-hidden">
              <img src="/anaya-craft-icon.png" alt="Anaya Craft" className="w-full h-full object-contain" />
            </div>
            <div>
              <span className="font-bold text-white text-sm tracking-tight font-mono">ANAYA <span className="text-[#38bdf8]">CRAFT</span></span>
              <span className="text-[11px] text-orange-400 font-semibold ml-1.5 uppercase tracking-wider">Console</span>
            </div>
          </div>
        </div>

        {/* Quick Reviewer Role Switcher & User Profile */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs">
            <span className="text-[11px] text-slate-400 font-semibold px-2 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-brand-400" /> Switch Role:
            </span>
            {['Administrator', 'Marketing Editor', 'Sales User'].map(r => (
              <button
                key={r}
                onClick={() => handleRoleSwitch(r)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer text-[11px] ${
                  user.role === r
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                {r.split(' ')[0]}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              setActivePage('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
          >
            <span>Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
            <img
              src={user.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100'}
              alt={user.name}
              className="w-8 h-8 rounded-full object-cover border border-slate-700"
            />
            <div className="hidden md:block text-left">
              <span className="block text-xs font-bold text-white leading-tight">{user.name}</span>
              <span className="text-[10px] text-brand-300 font-medium">{user.role}</span>
            </div>

            <button
              onClick={() => {
                logout();
                showToast('Signed out of staff console.', 'info');
                setActivePage('home');
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer ml-1"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className={`
          fixed md:static inset-y-0 left-0 z-20 w-64 bg-slate-900/95 md:bg-slate-900 border-r border-slate-800 flex flex-col justify-between p-4 transition-transform duration-300
          ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}>
          <div className="space-y-1">
            <div className="px-3 py-2 text-[10px] uppercase font-bold tracking-wider text-slate-400">
              Navigation Menu
            </div>
            {filteredNavItems.map(item => {
              const Icon = item.icon;
              const isActive = adminTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setAdminTab(item.id);
                    setMobileSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition text-left cursor-pointer ${
                    isActive
                      ? 'bg-brand-600 text-white shadow-glow'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Role Access Badge */}
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
            <div className="flex items-center gap-2 text-brand-400 font-bold">
              <UserCheck className="w-4 h-4" />
              <span>{user.role}</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {user.role === 'Administrator' ? 'Full system control, lead exports, GDPR erasure & audit logs.' :
               user.role === 'Marketing Editor' ? 'Catalog editing, draft previews, CMS text & campaigns.' :
               'Lead pipeline, demo calendars, sales notes & CSV exports.'}
            </p>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-950">
          <div className="max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
}

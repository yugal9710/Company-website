import React, { useState, useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { SiteProvider } from './context/SiteContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';
import CookieConsentModal from './components/CookieConsentModal';
import LiveChatWidget from './components/LiveChatWidget';

import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import PromotionsPage from './pages/PromotionsPage';
import AboutPage from './pages/AboutPage';
import CustomerStoriesPage from './pages/CustomerStoriesPage';
import ContactPage from './pages/ContactPage';
import DemoBookingPage from './pages/DemoBookingPage';
import DemoManagePage from './pages/DemoManagePage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsPage from './pages/TermsPage';

import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminLayout from './pages/admin/AdminLayout';

function MainApp() {
  const [activePage, setActivePage] = useState('home');
  const [selectedProductSlug, setSelectedProductSlug] = useState('himalayashield-zero-trust');
  const [selectedPromotionId, setSelectedPromotionId] = useState('');
  const [adminInitialTab, setAdminInitialTab] = useState('dashboard');

  // Handle URL hash navigation e.g. #/products or token params
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace('#/', '').replace('#', '');
      if (hash.startsWith('token=')) {
        setActivePage('demo-manage');
      } else if (hash) {
        const clean = hash.split('?')[0];
        if (clean && [
          'home', 'products', 'product-detail', 'promotions', 'about', 
          'stories', 'contact', 'demo-booking', 'demo-manage', 'privacy', 
          'terms', 'admin-login', 'admin'
        ].includes(clean)) {
          setActivePage(clean);
        }
      }
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return (
          <HomePage 
            setActivePage={setActivePage} 
            setSelectedProductSlug={setSelectedProductSlug} 
            setSelectedPromotionId={setSelectedPromotionId} 
            setAdminInitialTab={setAdminInitialTab}
          />
        );
      case 'products':
        return (
          <ProductsPage 
            setActivePage={setActivePage} 
            setSelectedProductSlug={setSelectedProductSlug} 
          />
        );
      case 'product-detail':
        return (
          <ProductDetailPage 
            slug={selectedProductSlug} 
            setActivePage={setActivePage} 
            setSelectedProductSlug={setSelectedProductSlug} 
          />
        );
      case 'promotions':
        return (
          <PromotionsPage 
            setActivePage={setActivePage} 
            setSelectedPromotionId={setSelectedPromotionId} 
            setSelectedProductSlug={setSelectedProductSlug} 
          />
        );
      case 'about':
        return <AboutPage setActivePage={setActivePage} />;
      case 'stories':
        return <CustomerStoriesPage setActivePage={setActivePage} />;
      case 'contact':
        return <ContactPage setActivePage={setActivePage} />;
      case 'demo-booking':
        return (
          <DemoBookingPage 
            setActivePage={setActivePage} 
            selectedProductSlug={selectedProductSlug} 
            selectedPromotionId={selectedPromotionId}
            setSelectedProductSlug={setSelectedProductSlug} 
          />
        );
      case 'demo-manage':
        return <DemoManagePage setActivePage={setActivePage} />;
      case 'privacy':
        return <PrivacyPolicyPage setActivePage={setActivePage} />;
      case 'terms':
        return <TermsPage setActivePage={setActivePage} />;
      case 'admin-login':
        return <AdminLoginPage setActivePage={setActivePage} />;
      case 'admin':
        return (
          <AdminLayout 
            setActivePage={setActivePage} 
            setSelectedProductSlug={setSelectedProductSlug} 
            selectedProductSlug={selectedProductSlug}
            initialTab={adminInitialTab}
            setAdminTabExternal={setAdminInitialTab}
          />
        );
      default:
        return (
          <HomePage 
            setActivePage={setActivePage} 
            setSelectedProductSlug={setSelectedProductSlug} 
            setSelectedPromotionId={setSelectedPromotionId} 
            setAdminInitialTab={setAdminInitialTab}
          />
        );
    }
  };

  const isAdminView = activePage === 'admin';

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-brand-500 selection:text-white">
      {!isAdminView && (
        <Navbar activePage={activePage} setActivePage={setActivePage} />
      )}

      <main className="flex-1">
        {renderPage()}
      </main>

      {!isAdminView && (
        <Footer setActivePage={setActivePage} />
      )}

      <Toast />
      <CookieConsentModal />
      {!isAdminView && <LiveChatWidget setActivePage={setActivePage} />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SiteProvider>
        <MainApp />
      </SiteProvider>
    </AuthProvider>
  );
}

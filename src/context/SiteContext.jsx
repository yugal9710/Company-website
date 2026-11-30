import React, { createContext, useContext, useState, useEffect } from 'react';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [currency, setCurrency] = useState(() => localStorage.getItem('himalaya_currency') || 'NPR');
  const [toasts, setToasts] = useState([]);
  const [siteBundle, setSiteBundle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);

  // Currency rates relative to NPR (Base = NPR)
  // 1 USD approx 135 NPR, 1 INR approx 1.6 NPR
  const currencyRates = {
    NPR: { symbol: 'रू', code: 'NPR', rate: 1.0, label: 'रू NPR' },
    USD: { symbol: '$', code: 'USD', rate: 1 / 135, label: '$ USD' },
    INR: { symbol: '₹', code: 'INR', rate: 1 / 1.6, label: '₹ INR' },
    EUR: { symbol: '€', code: 'EUR', rate: 1 / 146, label: '€ EUR' },
    GBP: { symbol: '£', code: 'GBP', rate: 1 / 172, label: '£ GBP' }
  };

  const changeCurrency = (code) => {
    if (currencyRates[code]) {
      setCurrency(code);
      localStorage.setItem('himalaya_currency', code);
    }
  };

  // Intelligent price formatter for NPR and other currencies
  const formatPrice = (amount) => {
    if (!amount) return 'Contact Sales';
    if (typeof amount === 'string' && (amount.toLowerCase().includes('custom') || amount.toLowerCase().includes('free') || amount.toLowerCase().includes('grant'))) {
      return amount;
    }

    // Extract numerical value from string e.g. "Rs. 45,000" or "$340"
    let nprValue = 0;
    if (typeof amount === 'number') {
      nprValue = amount;
    } else {
      const isUsd = amount.includes('$');
      const num = parseFloat(amount.replace(/[^0-9.]/g, ''));
      if (isNaN(num)) return amount;
      nprValue = isUsd ? num * 135 : num;
    }

    const target = currencyRates[currency] || currencyRates.NPR;
    const converted = Math.round(nprValue * target.rate);

    // Format with commas according to South Asian format for NPR/INR or standard
    if (currency === 'NPR') {
      return `रू ${converted.toLocaleString('en-IN')}`;
    } else if (currency === 'INR') {
      return `₹ ${converted.toLocaleString('en-IN')}`;
    } else {
      return `${target.symbol}${converted.toLocaleString('en-US')}`;
    }
  };

  const showToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Fetch site content bundle
  useEffect(() => {
    fetch('/api/content/bundle')
      .then(res => res.json())
      .then(data => {
        setSiteBundle(data.content);
      })
      .catch(err => {
        console.error('Failed to load site content bundle:', err);
      })
      .finally(() => setLoading(false));
  }, []);

  const refreshBundle = async () => {
    try {
      const res = await fetch('/api/content/bundle');
      const data = await res.json();
      setSiteBundle(data.content);
      return data.content;
    } catch (err) {
      console.error('Failed to reload bundle:', err);
    }
  };

  return (
    <SiteContext.Provider value={{
      currency,
      currencies: Object.keys(currencyRates),
      currencyInfo: currencyRates[currency] || currencyRates.NPR,
      changeCurrency,
      formatPrice,
      toasts,
      showToast,
      removeToast,
      siteBundle,
      refreshBundle,
      loading,
      announcementDismissed,
      setAnnouncementDismissed
    }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const context = useContext(SiteContext);
  if (!context) {
    throw new Error('useSite must be used within a SiteProvider');
  }
  return context;
}

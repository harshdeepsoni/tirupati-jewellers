import React, { createContext, useContext, useState, useEffect } from 'react';
import { API_BASE } from '../config/api';

const ShopCMSContext = createContext();

export const ShopCMSProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tj_cms_theme') || 'null'); } catch { return null; }
  });
  const [homepageConfig, setHomepageConfig] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tj_cms_homepage') || 'null'); } catch { return null; }
  });
  const [liveRates, setLiveRates] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tj_cms_rates') || 'null'); } catch { return null; }
  });
  const [loadingCMS, setLoadingCMS] = useState(true);

  // Generate or retrieve privacy-respecting anonymous visitor ID
  const getVisitorId = () => {
    let vid = localStorage.getItem('tj_visitor_id');
    if (!vid) {
      vid = 'v_' + Math.random().toString(36).substring(2, 12) + Date.now().toString(36);
      localStorage.setItem('tj_visitor_id', vid);
    }
    return vid;
  };

  // Fetch initial theme, rates, and homepage config IN PARALLEL for instant load
  const fetchCMSData = async () => {
    try {
      const [themeRes, ratesRes, homeRes] = await Promise.all([
        fetch(`${API_BASE}/theme`).catch(() => null),
        fetch(`${API_BASE}/rates`).catch(() => null),
        fetch(`${API_BASE}/homepage`).catch(() => null),
      ]);

      if (themeRes && themeRes.ok) {
        const themeData = await themeRes.json();
        if (themeData.theme) {
          setTheme(themeData.theme);
          applyCSSVariables(themeData.theme.colors);
          try { localStorage.setItem('tj_cms_theme', JSON.stringify(themeData.theme)); } catch {}
        }
      }

      if (ratesRes && ratesRes.ok) {
        const ratesData = await ratesRes.json();
        if (ratesData.rates) {
          setLiveRates(ratesData.rates);
          try { localStorage.setItem('tj_cms_rates', JSON.stringify(ratesData.rates)); } catch {}
        }
      }

      if (homeRes && homeRes.ok) {
        const homeData = await homeRes.json();
        if (homeData.config) {
          setHomepageConfig(homeData.config);
          try { localStorage.setItem('tj_cms_homepage', JSON.stringify(homeData.config)); } catch {}
        }
      }
    } catch (err) {
      console.warn('[CMS Error] Using local defaults:', err.message);
    } finally {
      setLoadingCMS(false);
    }
  };

  // Apply CSS variables to root
  const applyCSSVariables = (colors) => {
    if (!colors) return;
    const root = document.documentElement;
    if (colors.mainBg) root.style.setProperty('--color-main-bg', colors.mainBg);
    if (colors.secondaryBg) root.style.setProperty('--color-secondary-bg', colors.secondaryBg);
    if (colors.headerBg) root.style.setProperty('--color-header-bg', colors.headerBg);
    if (colors.footerBg) root.style.setProperty('--color-footer-bg', colors.footerBg);
    if (colors.accentGold) root.style.setProperty('--color-accent-gold', colors.accentGold);
    if (colors.textPrimary) root.style.setProperty('--color-text-primary', colors.textPrimary);
    if (colors.textSecondary) root.style.setProperty('--color-text-secondary', colors.textSecondary);
  };

  // Public Analytics Tracking Helpers
  const trackPageView = (path) => {
    try {
      const currentPath = path || window.location.pathname;
      // Do not count admin dashboard browsing as public store visitors
      if (currentPath && currentPath.startsWith('/admin')) return;

      fetch(`${API_BASE}/analytics/track`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'page_view',
          path: currentPath,
          visitorId: getVisitorId(),
          deviceType: window.innerWidth < 768 ? 'mobile' : window.innerWidth < 1024 ? 'tablet' : 'desktop',
        }),
      }).catch(() => {});
    } catch (e) {}
  };

  const trackProductView = (productId, productName, categorySlug) => {
    try {
      fetch(`${API_BASE}/analytics/track`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'product_view',
          productId,
          productName,
          categorySlug,
          visitorId: getVisitorId(),
          deviceType: window.innerWidth < 768 ? 'mobile' : 'desktop',
        }),
      }).catch(() => {});
    } catch (e) {}
  };

  const trackWhatsAppClick = (productName = '') => {
    try {
      fetch(`${API_BASE}/analytics/track`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'whatsapp_click',
          productName,
          visitorId: getVisitorId(),
          deviceType: window.innerWidth < 768 ? 'mobile' : 'desktop',
        }),
      }).catch(() => {});
    } catch (e) {}
  };

  const trackSearchQuery = (query, resultsCount = 0) => {
    try {
      if (!query || query.trim().length < 2) return;
      fetch(`${API_BASE}/analytics/search-log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: query.trim(),
          resultsCount,
          visitorId: getVisitorId(),
        }),
      }).catch(() => {});
    } catch (e) {}
  };

  useEffect(() => {
    fetchCMSData();
    trackPageView(window.location.pathname);
  }, []);

  return (
    <ShopCMSContext.Provider
      value={{
        theme,
        homepageConfig,
        liveRates,
        loadingCMS,
        refetchCMS: fetchCMSData,
        trackPageView,
        trackProductView,
        trackWhatsAppClick,
        trackSearchQuery,
      }}
    >
      {children}
    </ShopCMSContext.Provider>
  );
};

export const useShopCMS = () => {
  const context = useContext(ShopCMSContext);
  if (!context) {
    throw new Error('useShopCMS must be used within a ShopCMSProvider');
  }
  return context;
};

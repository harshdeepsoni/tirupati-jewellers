import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  MessageSquare, 
  TrendingUp, 
  LogOut, 
  Menu, 
  X, 
  ExternalLink,
  Users,
  ShoppingBag
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Auth from './Auth';
import LogoutConfirmModal from '../components/LogoutConfirmModal';

import DashboardTab from '../components/admin/DashboardTab';
import ProductsTab from '../components/admin/ProductsTab';
import OrdersTab from '../components/admin/OrdersTab';
import EnquiriesTab from '../components/admin/EnquiriesTab';
import RatesTab from '../components/admin/RatesTab';
import SubscribersTab from '../components/admin/SubscribersTab';

// Simplified Navigation: Core modules + Orders + Subscribers Alert List
const NAV_ITEMS = [
  { 
    id: 'dashboard', 
    label: 'Overview & Visitors', 
    subtitle: 'Visitor Traffic & Product Views',
    badge: 'Live',
    icon: LayoutDashboard 
  },
  { 
    id: 'orders', 
    label: 'Customer Orders', 
    subtitle: 'COD Orders, Verification & Delivery',
    icon: ShoppingBag 
  },
  { 
    id: 'products', 
    label: 'Gold & Silver Items', 
    subtitle: 'Manage Catalogue & Add Items',
    icon: Package 
  },
  { 
    id: 'enquiries', 
    label: 'Customer Enquiries', 
    subtitle: 'Customer Messages & WhatsApp Quotes',
    icon: MessageSquare 
  },
  { 
    id: 'rates', 
    label: 'Daily Bullion Rates', 
    subtitle: 'Gold & Silver Benchmark Rates',
    icon: TrendingUp 
  },
  { 
    id: 'subscribers', 
    label: 'Customer Alerts & Subscribers', 
    subtitle: 'Daily Rates & Design Broadcast List',
    icon: Users 
  },
];

const Admin = () => {
  const { token: ctxToken, user: ctxUser, isAdmin, logout: authLogout } = useAuth();
  const [localAdminToken, setLocalAdminToken] = useState(localStorage.getItem('tj_admin_token') || '');
  const [localAdminUser, setLocalAdminUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('tj_admin_user') || 'null');
    } catch {
      return null;
    }
  });

  const token = (isAdmin && ctxToken) ? ctxToken : localAdminToken;
  const adminUser = (isAdmin && ctxUser) ? ctxUser : localAdminUser;

  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogoutClick = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    setShowLogoutModal(false);
    setLocalAdminToken('');
    setLocalAdminUser(null);
    localStorage.removeItem('tj_admin_token');
    localStorage.removeItem('tj_admin_user');
    if (authLogout) {
      authLogout();
    }
  };

  // IF NOT AUTHENTICATED AS ADMIN -> RENDER SAME CLEAN WHITE/CREAM LUXURY LOGIN PORTAL
  if (!token) {
    return <Auth />;
  }

  // AUTHENTICATED -> CLEAN 4-TAB ADMIN DASHBOARD
  return (
    <div className="min-h-screen bg-[#FAF7F0] flex text-left">
      
      {/* 1. DARK CHARCOAL SIDEBAR */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#1C1614] text-[#E8DFC8] border-r border-[#2C1E19] flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 ${
        mobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
      }`}>
        
        {/* Brand Header */}
        <div>
          <div className="p-6 border-b border-[#2C1E19] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src="/tirupati-gold-logo.png"
                alt="Tirupati Jewellers"
                className="h-10 w-auto object-contain"
              />
              <div>
                <h1 className="font-serif text-sm font-semibold tracking-wide text-[#FAF7F0] leading-tight">
                  TIRUPATI JEWELLERS
                </h1>
                <span className="text-[10px] text-[#C49338] tracking-widest uppercase block font-semibold">
                  Admin Panel
                </span>
              </div>
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden text-[#8C7E72] hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Simple Navigation Links */}
          <nav className="p-4 space-y-2 text-xs">
            <span className="text-[10px] font-semibold text-[#8C7E72] uppercase tracking-wider px-3 block mb-2">
              Main Dashboard
            </span>

            {NAV_ITEMS.map((item) => {
              const IconComp = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-start gap-3 p-3 rounded-2xl transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#C49338] text-[#1C1614] shadow-sm'
                      : 'text-[#D0C4BA] hover:bg-[#2C1E19] hover:text-white'
                  }`}
                >
                  <IconComp className={`w-5 h-5 flex-shrink-0 mt-0.5 ${isActive ? 'text-[#1C1614]' : 'text-[#C49338]'}`} />
                  <div className="text-left flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm leading-tight block">{item.label}</span>
                      {item.badge && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded-full font-bold uppercase bg-emerald-500 text-white">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <span className={`text-[10px] block mt-0.5 ${isActive ? 'text-[#3E2D26]' : 'text-[#8C7E72]'}`}>
                      {item.subtitle}
                    </span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Bar */}
        <div className="p-4 border-t border-[#2C1E19] flex items-center justify-between bg-[#161110]">
          <div className="flex items-center gap-2.5 truncate">
            <div className="w-8 h-8 rounded-full bg-[#C49338] text-[#1C1614] flex items-center justify-center font-bold text-xs">
              {adminUser?.username?.[0]?.toUpperCase() || 'A'}
            </div>
            <div className="truncate">
              <span className="text-xs font-semibold text-[#FAF7F0] block truncate">
                {adminUser?.name || 'Tirupati Jewellers'}
              </span>
              <span className="text-[10px] text-[#C49338] uppercase block">
                Store Admin
              </span>
            </div>
          </div>
          <button
            onClick={handleLogoutClick}
            className="p-2 hover:bg-[#2C1E19] rounded-lg text-[#8C7E72] hover:text-white cursor-pointer"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

      </aside>

      {/* 2. MAIN CONTENT AREA */}
      <div className="flex-1 lg:ml-72 flex flex-col min-h-screen">
        
        {/* Top Header Bar */}
        <header className="sticky top-0 z-40 bg-white border-b border-[#DDD4C0] px-6 py-4 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 bg-[#FAF7F0] border border-[#DDD4C0] rounded-lg text-[#2D211C] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <span className="text-[10px] text-[#8C7E72] font-semibold uppercase tracking-wider block">
                Tirupati Jewellers · Main Sarafa Bazar, Behror
              </span>
              <h2 className="font-serif text-lg font-semibold text-[#2D211C]">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 bg-[#FAF7F0] hover:bg-[#F0E7D6] text-[#2D211C] border border-[#DDD4C0] rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span className="hidden sm:inline">View Public Website</span>
              <span className="sm:hidden">Website</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#C49338]" />
            </a>
            <button
              type="button"
              onClick={handleLogoutClick}
              className="px-3.5 py-1.5 bg-[#193C32] hover:bg-[#142F27] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-[#C49338]" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        {/* Tab Body */}
        <main className="p-6 sm:p-8 flex-1 max-w-[1400px] w-full mx-auto">
          {activeTab === 'dashboard' && <DashboardTab token={token} onNavigateTab={setActiveTab} />}
          {activeTab === 'orders' && <OrdersTab token={token} />}
          {activeTab === 'products' && <ProductsTab token={token} />}
          {activeTab === 'enquiries' && <EnquiriesTab token={token} />}
          {activeTab === 'rates' && <RatesTab token={token} />}
          {activeTab === 'subscribers' && <SubscribersTab token={token} />}
        </main>

      </div>

      <LogoutConfirmModal
        isOpen={showLogoutModal}
        onCancel={() => setShowLogoutModal(false)}
        onConfirm={confirmLogout}
        title="Confirm Admin Sign Out"
        message="Are you sure you want to log out from the Tirupati Jewellers Admin Panel?"
      />
    </div>
  );
};

export default Admin;

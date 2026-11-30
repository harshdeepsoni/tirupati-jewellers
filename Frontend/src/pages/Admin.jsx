import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  MessageSquare, 
  TrendingUp, 
  LogOut, 
  Menu, 
  X, 
  Sparkles, 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  RefreshCw, 
  ExternalLink,
  Flame,
  Users,
  ArrowLeft,
  UserPlus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

import DashboardTab from '../components/admin/DashboardTab';
import ProductsTab from '../components/admin/ProductsTab';
import EnquiriesTab from '../components/admin/EnquiriesTab';
import RatesTab from '../components/admin/RatesTab';
import SubscribersTab from '../components/admin/SubscribersTab';
import { API_BASE } from '../config/api';

// Simplified Navigation: Core modules + Subscribers Alert List
const NAV_ITEMS = [
  { 
    id: 'dashboard', 
    label: 'Overview & Visitors', 
    subtitle: 'Visitor Traffic & Product Views',
    badge: 'Live',
    icon: LayoutDashboard 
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
  const { logout: authLogout } = useAuth();
  const [token, setToken] = useState(localStorage.getItem('tj_admin_token') || '');
  const [adminUser, setAdminUser] = useState(
    JSON.parse(localStorage.getItem('tj_admin_user') || 'null')
  );

  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Login state - clean empty fields by default, no prefilled credentials
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loadingLogin, setLoadingLogin] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoadingLogin(true);
    setLoginError('');

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm),
      });
      const data = await res.json();

      if (data.success && data.token) {
        setToken(data.token);
        setAdminUser(data.admin);
        localStorage.setItem('tj_admin_token', data.token);
        localStorage.setItem('tj_admin_user', JSON.stringify(data.admin));
      } else {
        setLoginError(data.message || 'Invalid username or password.');
      }
    } catch (err) {
      setLoginError('Cannot reach backend server. Please verify backend is running on port 5000.');
    } finally {
      setLoadingLogin(false);
    }
  };

  const handleLogout = () => {
    setToken('');
    setAdminUser(null);
    setLoginForm({ username: '', password: '' });
    localStorage.removeItem('tj_admin_token');
    localStorage.removeItem('tj_admin_user');
    if (authLogout) {
      authLogout();
    }
  };

  // IF NOT AUTHENTICATED -> RENDER CLEAN DUAL LOGIN/SIGNUP PORTAL
  if (!token) {
    return (
      <div className="min-h-screen bg-[#1C1614] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#241B18] rounded-3xl border border-[#3E2D26] shadow-2xl p-8 sm:p-10 text-left space-y-6">
          
          {/* Quick Switcher: Store Owner Admin vs Customer Portal */}
          <div className="grid grid-cols-2 p-1 bg-[#1C1614] rounded-2xl border border-[#3E2D26] text-xs font-semibold">
            <button
              type="button"
              className="py-2.5 rounded-xl bg-[#C49338] text-[#1C1614] font-medium tracking-wide shadow-sm"
            >
              Store Owner Admin
            </button>
            <Link
              to="/login"
              className="py-2.5 rounded-xl text-[#A6978C] hover:text-[#FAF7F0] text-center tracking-wide transition-colors flex items-center justify-center gap-1.5"
            >
              <User className="w-3.5 h-3.5" />
              <span>Customer Login</span>
            </Link>
          </div>

          <div className="text-center space-y-2">
            <img
              src="/tirupati-gold-logo.png"
              alt="Tirupati Jewellers"
              className="h-14 mx-auto object-contain"
            />
            <div className="inline-flex items-center gap-1.5 text-[11px] font-sans tracking-widest text-[#C49338] uppercase font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Tirupati Jewellers Super Admin</span>
            </div>
            <h1 className="font-serif text-2xl text-[#FAF7F0] font-normal">
              Store Owner Sign In
            </h1>
            <p className="text-xs text-[#A6978C]">
              Sign in to manage catalogue, daily bullion bhav, and customer alerts
            </p>
          </div>

          {loginError && (
            <div className="p-3 bg-red-950/70 border border-red-800 text-red-200 text-xs rounded-xl">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} autoComplete="off" className="space-y-4">
            <div>
              <label className="block text-[11px] font-medium tracking-wide uppercase text-[#D0C4BA] mb-1.5">
                Admin Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#8C7E72] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  autoComplete="off"
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                  placeholder="Enter admin username"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#1C1614] border border-[#3E2D26] rounded-xl text-sm text-[#FAF7F0] placeholder:text-[#5A473E] focus:outline-none focus:border-[#C49338]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium tracking-wide uppercase text-[#D0C4BA] mb-1.5">
                Admin Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8C7E72] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="Enter admin password"
                  className="w-full pl-10 pr-10 py-2.5 bg-[#1C1614] border border-[#3E2D26] rounded-xl text-sm text-[#FAF7F0] placeholder:text-[#5A473E] focus:outline-none focus:border-[#C49338]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8C7E72] hover:text-[#FAF7F0] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loadingLogin}
              className="w-full py-3 bg-[#C49338] hover:bg-[#B3832B] text-[#1C1614] font-sans text-xs tracking-wider uppercase font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loadingLogin ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
              <span>Sign In to Admin Panel</span>
            </button>
          </form>

          {/* Customer Portal & Store Navigation Options */}
          <div className="pt-4 border-t border-[#3E2D26] space-y-2.5 text-center">
            <p className="text-[11px] text-[#A6978C]">Looking for customer account options?</p>
            <div className="flex items-center justify-center gap-3 text-xs">
              <Link
                to="/login"
                className="text-[#C49338] hover:underline inline-flex items-center gap-1 font-medium"
              >
                <User className="w-3.5 h-3.5" />
                <span>Customer Sign In</span>
              </Link>
              <span className="text-[#5A473E]">•</span>
              <Link
                to="/signup"
                className="text-[#C49338] hover:underline inline-flex items-center gap-1 font-medium"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Sign Up (Register)</span>
              </Link>
            </div>

            <div className="pt-2">
              <Link
                to="/"
                className="text-[11px] text-[#8C7E72] hover:text-[#FAF7F0] transition-colors inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>Return to Public Website</span>
              </Link>
            </div>
          </div>

        </div>
      </div>
    );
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
            onClick={handleLogout}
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

          <div className="flex items-center gap-3">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 bg-[#FAF7F0] hover:bg-[#F0E7D6] text-[#2D211C] border border-[#DDD4C0] rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>View Public Website</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#C49338]" />
            </a>
          </div>
        </header>

        {/* Tab Body */}
        <main className="p-6 sm:p-8 flex-1 max-w-[1400px] w-full mx-auto">
          {activeTab === 'dashboard' && <DashboardTab token={token} onNavigateTab={setActiveTab} />}
          {activeTab === 'products' && <ProductsTab token={token} />}
          {activeTab === 'enquiries' && <EnquiriesTab token={token} />}
          {activeTab === 'rates' && <RatesTab token={token} />}
          {activeTab === 'subscribers' && <SubscribersTab token={token} />}
        </main>

      </div>

    </div>
  );
};

export default Admin;

import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { 
  User, 
  Lock, 
  Mail, 
  Phone, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight, 
  ArrowLeft,
  Eye, 
  EyeOff, 
  RefreshCw,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Auth = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register, isAuthenticated, isAdmin, loading } = useAuth();

  // Mode & Redirect params
  const searchParams = new URLSearchParams(location.search);
  const queryMode = searchParams.get('mode');
  const redirectTarget = searchParams.get('redirect');
  const [activeTab, setActiveTab] = useState(queryMode === 'signup' ? 'signup' : 'login');

  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form states
  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' });
  const [signupForm, setSignupForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    city: 'Behror',
    pincode: '301701',
  });

  // Redirect if already authenticated (allow /admin route to show Sign In if non-admin visits /admin)
  useEffect(() => {
    if (isAuthenticated) {
      if (isAdmin && location.pathname !== '/admin') {
        navigate('/admin');
      } else if (!isAdmin && location.pathname !== '/admin') {
        navigate('/account');
      }
    }
  }, [isAuthenticated, isAdmin, location.pathname, navigate]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!loginForm.identifier.trim() || !loginForm.password) {
      setErrorMsg('Please enter both your email/phone and password.');
      return;
    }

    const res = await login(loginForm.identifier.trim(), loginForm.password);
    if (res.success) {
      if (res.userType === 'admin') {
        navigate('/admin');
      } else if (redirectTarget) {
        navigate(redirectTarget);
      } else {
        navigate('/account');
      }
    } else {
      setErrorMsg(res.message);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!signupForm.name.trim() || !signupForm.email.trim() || !signupForm.phone.trim() || !signupForm.password) {
      setErrorMsg('Please fill in all required fields.');
      return;
    }

    if (signupForm.password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    const res = await register({
      name: signupForm.name.trim(),
      email: signupForm.email.trim(),
      phone: signupForm.phone.trim(),
      password: signupForm.password,
      address: {
        city: signupForm.city.trim(),
        pincode: signupForm.pincode.trim(),
        state: 'Rajasthan',
      },
    });

    if (res.success) {
      if (redirectTarget) {
        navigate(redirectTarget);
      } else {
        navigate('/account');
      }
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F0] py-10 px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center text-left">
      
      {/* Return to Showroom Link */}
      <div className="max-w-md w-full mb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs text-[#74685F] hover:text-[#C49338] transition-colors font-medium font-sans"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Showroom / Homepage</span>
        </Link>
      </div>

      {/* Brand Header & Official Logo */}
      <div className="text-center max-w-md w-full mb-8">
        <Link to="/" className="inline-block transition-transform hover:scale-105 duration-300">
          <img
            src="/tirupati-gold-logo.png"
            alt="Tirupati Jewellers"
            className="h-16 w-auto mx-auto object-contain drop-shadow-xs"
          />
        </Link>
        <span className="text-[10px] tracking-[0.25em] text-[#C49338] font-bold uppercase mt-2.5 block font-sans">
          BIS 916 HALLMARK LUXURY
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl text-[#2D211C] font-normal mt-1">
          {activeTab === 'signup' ? 'Create Your Account' : 'Sign In to Your Account'}
        </h1>
        <p className="text-xs text-[#74685F] mt-1 font-sans">
          {activeTab === 'signup'
            ? 'Track your jewellery orders, deliveries, and bespoke design requests'
            : 'Access your order history, delivery details, and saved pieces'}
        </p>
      </div>

      {/* Main Card Container */}
      <div className="w-full max-w-md bg-white border border-[#DDD4C0] rounded-2xl shadow-xl overflow-hidden">
        
        {/* Clean 2-Tab Header: Sign In vs Sign Up */}
        <div className="grid grid-cols-2 border-b border-[#EEE2C9] bg-[#F5EFE0] text-xs font-sans font-medium text-center">
          <button
            type="button"
            onClick={() => { setActiveTab('login'); setErrorMsg(''); }}
            className={`py-3.5 transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'login'
                ? 'bg-white text-[#193C32] font-bold border-b-2 border-[#193C32] shadow-2xs'
                : 'text-[#74685F] hover:text-[#2D211C]'
            }`}
          >
            <User className="w-3.5 h-3.5 text-[#C49338]" />
            <span>Sign In</span>
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('signup'); setErrorMsg(''); }}
            className={`py-3.5 transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'signup'
                ? 'bg-white text-[#193C32] font-bold border-b-2 border-[#193C32] shadow-2xs'
                : 'text-[#74685F] hover:text-[#2D211C]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C49338]" />
            <span>Create Account</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-6 sm:p-8">
          
          {errorMsg && (
            <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* 1. SIGN IN (Universal: Customers & Admin automatically handled) */}
          {activeTab === 'login' && (
            <form onSubmit={handleLoginSubmit} autoComplete="off" className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold tracking-wider uppercase text-[#74685F] mb-1.5">
                  Email, Phone or Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#8C7E72] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    autoComplete="off"
                    placeholder="Enter email, phone or admin username"
                    value={loginForm.identifier}
                    onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold tracking-wider uppercase text-[#74685F] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8C7E72] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    placeholder="Enter your password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    className="w-full pl-10 pr-10 py-2.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8C7E72] hover:text-[#2D211C] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#193C32] hover:bg-[#142F27] text-white font-sans text-xs tracking-wider uppercase font-semibold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin text-[#C49338]" /> : <ArrowRight className="w-4 h-4 text-[#C49338]" />}
                <span>Sign In</span>
              </button>

              <div className="pt-3 text-center text-xs text-[#74685F]">
                <span>Don't have an account? </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('signup')}
                  className="font-semibold text-[#193C32] hover:text-[#C49338] underline cursor-pointer"
                >
                  Create one now
                </button>
              </div>
            </form>
          )}

          {/* 2. SIGN UP */}
          {activeTab === 'signup' && (
            <form onSubmit={handleSignupSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-semibold tracking-wider uppercase text-[#74685F] mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#8C7E72] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Enter your full name"
                    value={signupForm.name}
                    onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold tracking-wider uppercase text-[#74685F] mb-1">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8C7E72] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="e.g. name@example.com"
                    value={signupForm.email}
                    onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold tracking-wider uppercase text-[#74685F] mb-1">
                  Mobile Number (WhatsApp) *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#8C7E72] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    placeholder="10-digit mobile number"
                    value={signupForm.phone}
                    onChange={(e) => setSignupForm({ ...signupForm, phone: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold tracking-wider uppercase text-[#74685F] mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={signupForm.city}
                    onChange={(e) => setSignupForm({ ...signupForm, city: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold tracking-wider uppercase text-[#74685F] mb-1">
                    Pincode
                  </label>
                  <input
                    type="text"
                    value={signupForm.pincode}
                    onChange={(e) => setSignupForm({ ...signupForm, pincode: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold tracking-wider uppercase text-[#74685F] mb-1">
                  Create Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8C7E72] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="At least 6 characters"
                    value={signupForm.password}
                    onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                    className="w-full pl-10 pr-10 py-2.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8C7E72] hover:text-[#2D211C] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#193C32] hover:bg-[#142F27] text-white font-sans text-xs tracking-wider uppercase font-semibold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-2"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin text-[#C49338]" /> : <Sparkles className="w-4 h-4 text-[#C49338]" />}
                <span>Create Customer Account</span>
              </button>

              <div className="pt-2 text-center text-xs text-[#74685F]">
                <span>Already have an account? </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('login')}
                  className="font-semibold text-[#193C32] hover:text-[#C49338] underline cursor-pointer"
                >
                  Sign in here
                </button>
              </div>
            </form>
          )}

        </div>

      </div>

      {/* Trust Badges */}
      <div className="mt-8 flex items-center justify-center gap-6 text-[11px] text-[#74685F] font-sans">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#C49338]" />
          <span>256-Bit Encrypted Security</span>
        </span>
        <span className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-[#C49338]" />
          <span>BIS Hallmark Certified</span>
        </span>
      </div>

    </div>
  );
};

export default Auth;

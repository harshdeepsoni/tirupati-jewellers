import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  User, 
  Package, 
  MapPin, 
  Phone, 
  Mail, 
  LogOut, 
  ShoppingBag, 
  Clock, 
  CheckCircle2, 
  Truck, 
  ShieldCheck, 
  MessageCircle, 
  ChevronRight, 
  Sparkles,
  ExternalLink,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatINR, STORE_CONTACT, resolveImageUrl } from '../utils/priceCalculator';
import LogoutConfirmModal from '../components/LogoutConfirmModal';

const Account = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, logout, updateProfile, fetchMyOrders } = useAuth();

  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'profile'
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    street: '',
    city: 'Behror',
    state: 'Rajasthan',
    pincode: '301701',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState({ type: '', text: '' });
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        street: user.address?.street || '',
        city: user.address?.city || 'Behror',
        state: user.address?.state || 'Rajasthan',
        pincode: user.address?.pincode || '301701',
      });
    }

    loadOrders();
  }, [isAuthenticated, user, navigate]);

  const loadOrders = async () => {
    setLoadingOrders(true);
    const data = await fetchMyOrders();
    setOrders(data || []);
    setLoadingOrders(false);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileFeedback({ type: '', text: '' });

    const res = await updateProfile({
      name: profileForm.name,
      phone: profileForm.phone,
      address: {
        street: profileForm.street,
        city: profileForm.city,
        state: profileForm.state,
        pincode: profileForm.pincode,
      },
    });

    if (res.success) {
      setProfileFeedback({ type: 'success', text: 'Profile & delivery address updated successfully!' });
      setTimeout(() => setProfileFeedback({ type: '', text: '' }), 4000);
    } else {
      setProfileFeedback({ type: 'error', text: res.message || 'Failed to update profile.' });
    }
    setSavingProfile(false);
  };

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    setShowLogoutModal(false);
    logout();
    navigate('/login');
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Delivered':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Delivered</span>
          </span>
        );
      case 'Insured Transit':
      case 'Dispatched':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-300">
            <Truck className="w-3.5 h-3.5" />
            <span>Dispatched / Insured Transit</span>
          </span>
        );
      case 'Order Confirmed':
      case 'In Crafting / Showroom Processing':
      case 'Confirmed':
      case 'Processing':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{status}</span>
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-300">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Cancelled</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300">
            <Clock className="w-3.5 h-3.5" />
            <span>{status || 'Order Placed (COD)'}</span>
          </span>
        );
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#FAF7F0] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 text-left">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* 1. Header Card */}
        <div className="bg-[#193C32] text-[#FAF7F0] rounded-2xl p-6 sm:p-8 shadow-lg border border-[#234F42] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#C49338] text-[#1C1614] flex items-center justify-center font-serif text-2xl font-bold shadow-md">
              {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] tracking-widest uppercase font-bold text-[#C49338] font-sans">
                  {isAdmin ? 'Store Superadmin' : 'Verified Customer'}
                </span>
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl text-white font-normal mt-0.5">
                {user.name || 'Valued Customer'}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#E8DFC8]/80 mt-1">
                {user.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-[#C49338]" />
                    <span>{user.phone}</span>
                  </span>
                )}
                {user.email && (
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-[#C49338]" />
                    <span>{user.email}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            {isAdmin && (
              <Link
                to="/admin"
                className="px-4 py-2 bg-[#C49338] hover:bg-[#B3832B] text-[#1C1614] text-xs font-bold uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center gap-1.5"
              >
                <span>Admin Panel</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            )}

            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-[#142F27] hover:bg-[#0E221C] text-[#E8DFC8] border border-[#2B5448] text-xs font-medium uppercase tracking-wider rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-[#C49338]" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* 2. Main Tabs Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Sidebar Menu (3 cols) */}
          <div className="lg:col-span-3 space-y-2">
            <div className="bg-white border border-[#DDD4C0] rounded-2xl p-2.5 shadow-2xs">
              <button
                onClick={() => setActiveTab('orders')}
                className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                  activeTab === 'orders'
                    ? 'bg-[#193C32] text-white shadow-xs'
                    : 'text-[#2D211C] hover:bg-[#FAF7F0]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Package className="w-4 h-4 text-[#C49338]" />
                  <span>My Orders ({orders.length})</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </button>

              <button
                onClick={() => setActiveTab('profile')}
                className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer mt-1 ${
                  activeTab === 'profile'
                    ? 'bg-[#193C32] text-white shadow-xs'
                    : 'text-[#2D211C] hover:bg-[#FAF7F0]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <User className="w-4 h-4 text-[#C49338]" />
                  <span>Delivery Profile</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </button>
            </div>

            {/* Need Help Box */}
            <div className="bg-[#FAF7F0] border border-[#DDD4C0] rounded-2xl p-4 text-xs space-y-2">
              <span className="font-semibold text-[#193C32] block flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#C49338]" />
                Showroom Assistance
              </span>
              <p className="text-[11px] text-[#74685F]">
                {STORE_CONTACT.address}. Contact our karigars directly for order adjustments.
              </p>
              <a
                href={`https://wa.me/${STORE_CONTACT.phoneRaw}?text=${encodeURIComponent('Hello Tirupati Jewellers, I need help with my account.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#193C32] hover:text-[#C49338] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>WhatsApp Support (+91 99283 21236)</span>
              </a>
            </div>
          </div>

          {/* Content Area (9 cols) */}
          <div className="lg:col-span-9 space-y-4">
            
            {/* TAB 1: MY ORDERS */}
            {activeTab === 'orders' && (
              <div className="bg-white border border-[#DDD4C0] rounded-2xl p-6 shadow-2xs space-y-6">
                <div className="flex items-center justify-between border-b border-[#EEE2C9] pb-4">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-[#2D211C]">My Jewellery Orders</h2>
                    <p className="text-xs text-[#74685F] mt-0.5">
                      Track the making, dispatch, and delivery status of your handcrafted orders.
                    </p>
                  </div>
                  <button
                    onClick={loadOrders}
                    disabled={loadingOrders}
                    className="p-2 hover:bg-[#FAF7F0] rounded-lg text-[#74685F] hover:text-[#2D211C] transition-colors cursor-pointer"
                    title="Refresh orders"
                  >
                    <RefreshCw className={`w-4 h-4 ${loadingOrders ? 'animate-spin text-[#C49338]' : ''}`} />
                  </button>
                </div>

                {loadingOrders ? (
                  <div className="py-16 text-center text-xs text-[#74685F] flex items-center justify-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-[#C49338]" />
                    <span>Loading your orders...</span>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="py-16 text-center text-xs text-[#74685F] border border-dashed border-[#DDD4C0] rounded-2xl p-8">
                    <ShoppingBag className="w-10 h-10 text-[#DDD4C0] mx-auto mb-3" />
                    <h3 className="font-serif text-lg font-bold text-[#2D211C]">No Orders Placed Yet</h3>
                    <p className="text-xs text-[#74685F] max-w-sm mx-auto mt-1 mb-6">
                      Explore our hallmarked 22K Gold and 925 Sterling Silver jewellery collections.
                    </p>
                    <Link
                      to="/gold"
                      className="px-6 py-2.5 bg-[#193C32] hover:bg-[#142F27] text-white text-xs font-semibold uppercase tracking-wider rounded-xl transition-all inline-flex items-center gap-2 shadow-xs"
                    >
                      <span>Explore 22K Gold Collection</span>
                      <ChevronRight className="w-3.5 h-3.5 text-[#C49338]" />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {orders.map((ord) => (
                      <div
                        key={ord._id || ord.orderNumber}
                        className="border border-[#DDD4C0] rounded-2xl p-5 hover:border-[#C49338] transition-all bg-[#FAF7F0]/40 space-y-4 shadow-2xs"
                      >
                        {/* Order Header */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#EEE2C9] pb-3">
                          <div>
                            <span className="text-[10px] uppercase font-bold tracking-wider text-[#C49338] block font-sans">
                              ORDER NUMBER
                            </span>
                            <span className="font-mono text-sm font-bold text-[#2D211C]">
                              {ord.orderNumber}
                            </span>
                            <span className="text-xs text-[#74685F] block mt-0.5">
                              Placed on {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>

                          <div className="flex items-center gap-3">
                            {getStatusBadge(ord.orderStatus)}
                            <span className="font-serif text-base font-bold text-[#193C32]">
                              {formatINR(ord.totalAmount)}
                            </span>
                          </div>
                        </div>

                        {/* Order Items */}
                        <div className="space-y-3">
                          {ord.items?.map((it, idx) => (
                            <div key={idx} className="flex items-center gap-3.5 text-xs bg-white p-3 rounded-xl border border-[#EEE2C9]">
                              {it.image ? (
                                <img
                                  src={resolveImageUrl(it.image)}
                                  alt={it.name}
                                  className="w-12 h-12 object-cover rounded-lg border border-[#EEE2C9]"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                  }}
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-lg bg-[#FAF7F0] border border-[#EEE2C9] flex items-center justify-center text-[#C49338]">
                                  <Sparkles className="w-5 h-5" />
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <h4 className="font-serif text-sm text-[#2D211C] font-semibold truncate">
                                  {it.name}
                                </h4>
                                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#74685F] mt-0.5">
                                  <span>{it.metal} ({it.purity})</span>
                                  <span>•</span>
                                  <span>{it.weight}g</span>
                                  <span>•</span>
                                  <span>Qty: {it.quantity}</span>
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="font-semibold text-xs text-[#2D211C]">
                                  {formatINR(it.totalPrice || it.unitPrice)}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Order Footer & Delivery Info */}
                        <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs text-[#74685F] gap-3 border-t border-[#EEE2C9]">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#C49338]" />
                            <span>
                              Deliver to: {ord.customer?.fullName}, {ord.customer?.city} ({ord.customer?.pincode})
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded text-[11px] font-medium text-[#2D211C]">
                              COD Payment
                            </span>
                            <a
                              href={`https://wa.me/919414000000?text=${encodeURIComponent(
                                `Hello Tirupati Jewellers, I would like to check status for Order ${ord.orderNumber}`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#193C32] hover:text-[#C49338]"
                            >
                              <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                              <span>WhatsApp Query</span>
                            </a>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: PROFILE & DELIVERY ADDRESS */}
            {activeTab === 'profile' && (
              <div className="bg-white border border-[#DDD4C0] rounded-2xl p-6 shadow-2xs space-y-6">
                <div>
                  <h2 className="font-serif text-xl font-bold text-[#2D211C]">Personal Details & Delivery Address</h2>
                  <p className="text-xs text-[#74685F] mt-0.5">
                    Keep your contact information updated for smooth delivery and order confirmations.
                  </p>
                </div>

                {profileFeedback.text && (
                  <div
                    className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                      profileFeedback.type === 'success'
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                        : 'bg-red-50 border border-red-200 text-red-800'
                    }`}
                  >
                    {profileFeedback.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-600" />
                    )}
                    <span>{profileFeedback.text}</span>
                  </div>
                )}

                <form onSubmit={handleProfileSave} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-semibold tracking-wider uppercase text-[#74685F] mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.name}
                        onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold tracking-wider uppercase text-[#74685F] mb-1">
                        Mobile Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold tracking-wider uppercase text-[#74685F] mb-1">
                      Street / House / Colony Address
                    </label>
                    <textarea
                      rows={2}
                      placeholder="e.g. House No. 24, Near Jain Temple, Main Market"
                      value={profileForm.street}
                      onChange={(e) => setProfileForm({ ...profileForm, street: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold tracking-wider uppercase text-[#74685F] mb-1">
                        City
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.city}
                        onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold tracking-wider uppercase text-[#74685F] mb-1">
                        State
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.state}
                        onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold tracking-wider uppercase text-[#74685F] mb-1">
                        Pincode
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.pincode}
                        onChange={(e) => setProfileForm({ ...profileForm, pincode: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-6 py-2.5 bg-[#193C32] hover:bg-[#142F27] text-white text-xs font-semibold uppercase tracking-wider rounded-xl transition-all inline-flex items-center gap-2 cursor-pointer disabled:opacity-60 shadow-md"
                  >
                    {savingProfile ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5 text-[#C49338]" />}
                    <span>Save Changes</span>
                  </button>
                </form>
              </div>
            )}

          </div>

        </div>

      </div>

      <LogoutConfirmModal
        isOpen={showLogoutModal}
        onCancel={() => setShowLogoutModal(false)}
        onConfirm={confirmLogout}
        title="Confirm Sign Out"
        message="Are you sure you want to log out of your Tirupati Jewellers customer account?"
      />
    </div>
  );
};

export default Account;

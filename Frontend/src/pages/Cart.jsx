import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Truck,
  Award,
  MessageCircle,
  ArrowLeft,
  CheckCircle2,
  PackageCheck,
  Clock,
  Sparkles,
  X,
  RefreshCw,
  User
} from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useShopCMS } from '../context/ShopCMSContext';
import { useAuth } from '../context/AuthContext';
import { formatINR, STORE_CONTACT } from '../utils/priceCalculator';
import { API_BASE } from '../config/api';

const Cart = () => {
  const navigate = useNavigate();
  const { trackWhatsAppClick } = useShopCMS();
  const { user, token, isAuthenticated } = useAuth();
  const {
    cart,
    removeFromCart,
    updateCartQty,
    cartCount,
    cartTotal,
    clearCart
  } = useWishlist();

  // Checkout modal & state
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [checkoutError, setCheckoutError] = useState('');

  const [checkoutForm, setCheckoutForm] = useState({
    fullName: '',
    phone: '',
    alternatePhone: '',
    address: '',
    city: 'Behror',
    state: 'Rajasthan',
    pincode: '301701',
    notes: '',
  });

  // Pre-fill if customer is logged in
  useEffect(() => {
    if (user) {
      setCheckoutForm((prev) => ({
        ...prev,
        fullName: user.name || prev.fullName,
        phone: user.phone || prev.phone,
        address: user.address?.street || prev.address,
        city: user.address?.city || prev.city,
        state: user.address?.state || prev.state,
        pincode: user.address?.pincode || prev.pincode,
      }));
    }
  }, [user]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setCheckoutLoading(true);
    setCheckoutError('');

    try {
      const orderPayload = {
        customer: {
          fullName: checkoutForm.fullName.trim(),
          phone: checkoutForm.phone.trim(),
          alternatePhone: checkoutForm.alternatePhone.trim(),
          email: user?.email || '',
          address: checkoutForm.address.trim(),
          city: checkoutForm.city.trim(),
          state: checkoutForm.state.trim(),
          pincode: checkoutForm.pincode.trim(),
          notes: checkoutForm.notes.trim(),
        },
        items: cart.map((item) => ({
          id: item.id,
          name: item.name,
          metal: item.metal || 'Gold',
          purity: item.purity || '22K',
          weight: item.weight || 10,
          quantity: item.quantity,
          fixedPrice: item.price,
          image: item.image || item.images?.[0] || item.thumbnailImage || '',
        })),
        paymentMethod: 'COD',
      };

      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers,
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();

      if (data.success && data.order) {
        setOrderSuccess(data.order);
        clearCart();
      } else {
        setCheckoutError(data.message || 'Unable to place order. Please check delivery details.');
      }
    } catch (err) {
      setCheckoutError('Connection failed. Please verify your network.');
    } finally {
      setCheckoutLoading(false);
    }
  };

  const generateWhatsAppUrl = () => {
    const itemsText = cart
      .map(
        (item, idx) =>
          `• ${idx + 1}. ${item.name} | Qty: ${item.quantity} | Purity: ${item.purity || '22K'} | Price: ${formatINR(
            item.price * item.quantity
          )}`
      )
      .join('\n');

    const message = encodeURIComponent(
      `Hello TIRUPATI JEWELLERS,

I am interested in placing an order/enquiry for the following items from my shopping bag:

${itemsText}

─────────────────────
Estimated Total: ${formatINR(cartTotal)}
─────────────────────

Please confirm piece availability, making details, and doorstep delivery schedule.`
    );

    return `https://wa.me/${STORE_CONTACT.phoneRaw}?text=${message}`;
  };

  return (
    <div className="bg-[#FAF7F0] text-[#2D211C] min-h-screen py-10 sm:py-14">
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-14">

        {/* Breadcrumb & Navigation */}
        <div className="flex items-center gap-2 text-xs font-sans text-[#74685F] mb-6">
          <Link to="/" className="hover:text-[#C49338] transition-colors flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Continue Shopping</span>
          </Link>
          <span>/</span>
          <span className="text-[#2D211C] font-medium">Shopping Bag</span>
        </div>

        {/* Page Title */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-[#EEE2C9] pb-5 mb-8">
          <div>
            <span className="text-[11px] font-sans tracking-[0.25em] text-[#C49338] uppercase font-semibold block mb-1">
              REVIEW YOUR SELECTION
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#2D211C] font-normal">
              Shopping Bag
            </h1>
          </div>
          <span className="text-sm font-sans text-[#74685F] mt-2 sm:mt-0">
            {cartCount} {cartCount === 1 ? 'item' : 'items'} in your bag
          </span>
        </div>

        {cart.length === 0 ? (
          /* Empty Bag State */
          <div className="bg-[#F0E7D6] rounded-2xl border border-[#DDD4C0] p-12 sm:p-16 text-center max-w-2xl mx-auto shadow-sm my-8">
            <div className="w-16 h-16 rounded-full bg-[#FAF7F0] border border-[#DDD4C0] flex items-center justify-center mx-auto mb-5 text-[#C49338]">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#2D211C] mb-3">
              Your bag is currently empty
            </h2>
            <p className="text-xs sm:text-sm text-[#74685F] font-sans font-light max-w-md mx-auto mb-8 leading-relaxed">
              Explore our handcrafted collections of BIS 916 Hallmarked 22K Gold and 925 Sterling Silver jewellery, sculpted by master karigars.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/gold"
                className="px-8 py-3.5 bg-[#193C32] hover:bg-[#142F26] text-white font-sans text-xs tracking-wider uppercase font-medium transition-colors shadow-sm"
              >
                Shop Gold Collection
              </Link>
              <Link
                to="/silver"
                className="px-8 py-3.5 bg-transparent hover:bg-white text-[#2D211C] border border-[#2D211C] font-sans text-xs tracking-wider uppercase font-medium transition-colors"
              >
                Shop Silver Collection
              </Link>
            </div>
          </div>
        ) : (
          /* Cart Content Layout */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

            {/* Left: Cart Items List (8 cols) */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-[#F0E7D6] rounded-2xl border border-[#DDD4C0] overflow-hidden shadow-sm">

                {/* Table Header */}
                <div className="hidden sm:grid grid-cols-12 px-6 py-3.5 border-b border-[#E2D5BE] text-[11px] font-sans uppercase tracking-wider text-[#74685F] font-semibold">
                  <div className="col-span-6">Jewellery Piece</div>
                  <div className="col-span-3 text-center">Quantity</div>
                  <div className="col-span-3 text-right">Total</div>
                </div>

                {/* Items */}
                <div className="divide-y divide-[#E2D5BE]/70">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="p-5 sm:p-6 bg-white/70 hover:bg-white transition-colors grid grid-cols-1 sm:grid-cols-12 gap-4 items-center"
                    >
                      {/* Product details (6 cols) */}
                      <div className="sm:col-span-6 flex items-center gap-4">
                        <Link
                          to={`/product/${item.id}`}
                          className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-[#F0E7D6] border border-[#DDD4C0] flex-shrink-0 group block"
                        >
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#C49338]">
                              <ShoppingBag className="w-8 h-8" />
                            </div>
                          )}
                        </Link>

                        <div className="min-w-0">
                          <Link
                            to={`/product/${item.id}`}
                            className="font-serif text-base sm:text-lg font-medium text-[#2D211C] hover:text-[#C49338] transition-colors block truncate"
                          >
                            {item.name}
                          </Link>

                          <div className="flex flex-wrap gap-2 items-center mt-1">
                            <span className="text-[10px] font-sans uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F0E7D6] text-[#74685F] border border-[#DDD4C0]">
                              {item.purity || '22K Gold'}
                            </span>
                            {item.metal && (
                              <span className="text-[10px] font-sans uppercase tracking-wider text-[#74685F]">
                                {item.metal}
                              </span>
                            )}
                          </div>

                          <div className="text-xs font-serif text-[#C49338] font-semibold mt-2 sm:hidden">
                            {formatINR(item.price)} each
                          </div>
                        </div>
                      </div>

                      {/* Quantity Controls (3 cols) */}
                      <div className="sm:col-span-3 flex sm:justify-center items-center gap-3">
                        <div className="inline-flex items-center rounded-lg border border-[#DDD4C0] bg-[#FAF7F0] overflow-hidden">
                          <button
                            onClick={() => updateCartQty(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="p-2 hover:bg-[#EEE2C9] transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5 text-[#2D211C]" />
                          </button>
                          <span className="px-3.5 text-xs font-sans font-semibold text-[#2D211C]">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQty(item.id, item.quantity + 1)}
                            className="p-2 hover:bg-[#EEE2C9] transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5 text-[#2D211C]" />
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="p-1.5 text-[#74685F] hover:text-red-600 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Total Price (3 cols) */}
                      <div className="sm:col-span-3 text-left sm:text-right">
                        <div className="font-serif text-base sm:text-lg font-normal text-[#2D211C]">
                          {formatINR(item.price * item.quantity)}
                        </div>
                        <span className="text-[11px] font-sans text-[#74685F] hidden sm:block">
                          {formatINR(item.price)} each
                        </span>
                      </div>

                    </div>
                  ))}
                </div>

                {/* Bag Footer Actions */}
                <div className="p-4 sm:p-5 bg-[#FAF7F0] border-t border-[#E2D5BE] flex items-center justify-between">
                  <Link
                    to="/gold"
                    className="inline-flex items-center gap-2 text-xs font-sans text-[#74685F] hover:text-[#C49338] transition-colors font-medium"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Add More Jewellery</span>
                  </Link>

                  <button
                    onClick={clearCart}
                    className="text-xs font-sans text-[#74685F] hover:text-red-600 transition-colors"
                  >
                    Clear Shopping Bag
                  </button>
                </div>

              </div>

              {/* Guarantees Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="bg-[#F0E7D6] rounded-xl p-4 border border-[#DDD4C0] flex items-center gap-3">
                  <Award className="w-5 h-5 text-[#C49338] flex-shrink-0" />
                  <div className="text-left">
                    <h4 className="text-xs font-serif font-medium text-[#2D211C]">BIS 916 Hallmarked</h4>
                    <p className="text-[11px] text-[#74685F] font-sans">100% Certified purity</p>
                  </div>
                </div>

                <div className="bg-[#F0E7D6] rounded-xl p-4 border border-[#DDD4C0] flex items-center gap-3">
                  <Truck className="w-5 h-5 text-[#C49338] flex-shrink-0" />
                  <div className="text-left">
                    <h4 className="text-xs font-serif font-medium text-[#2D211C]">Insured Transit</h4>
                    <p className="text-[11px] text-[#74685F] font-sans">All-India doorstep delivery</p>
                  </div>
                </div>

                <div className="bg-[#F0E7D6] rounded-xl p-4 border border-[#DDD4C0] flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#C49338] flex-shrink-0" />
                  <div className="text-left">
                    <h4 className="text-xs font-serif font-medium text-[#2D211C]">15-Day Exchange</h4>
                    <p className="text-[11px] text-[#74685F] font-sans">Complete peace of mind</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Order Summary Card (4 cols) */}
            <div className="lg:col-span-4 sticky top-24">
              <div className="bg-[#F0E7D6] rounded-2xl border border-[#DDD4C0] p-6 sm:p-7 shadow-sm text-left space-y-5">

                <h3 className="font-serif text-xl sm:text-2xl text-[#2D211C] font-normal border-b border-[#E2D5BE] pb-3">
                  Order Summary
                </h3>

                <div className="space-y-3 text-xs sm:text-sm font-sans text-[#74685F]">
                  <div className="flex justify-between">
                    <span>Selected Pieces Subtotal</span>
                    <span className="text-[#2D211C] font-medium">{formatINR(cartTotal)}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Insured Express Delivery</span>
                    <span className="text-[#193C32] font-semibold uppercase text-[11px] tracking-wider">INCLUDED</span>
                  </div>

                  <div className="flex justify-between">
                    <span>BIS Hallmark Certification</span>
                    <span className="text-[#193C32] font-semibold uppercase text-[11px] tracking-wider">INCLUDED</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Luxury Velvet Presentation Box</span>
                    <span className="text-[#193C32] font-semibold uppercase text-[11px] tracking-wider">INCLUDED</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E2D5BE] flex items-baseline justify-between">
                  <div>
                    <span className="text-xs font-sans uppercase tracking-wider text-[#74685F] block">
                      Estimated Total
                    </span>
                    <span className="text-[10px] text-[#74685F] font-sans font-light">
                      (Includes all taxes & hallmarking)
                    </span>
                  </div>
                  <span className="font-serif text-2xl sm:text-3xl text-[#2D211C] font-medium">
                    {formatINR(cartTotal)}
                  </span>
                </div>

                {/* Primary Action: Place Online COD Order */}
                <div className="pt-2 space-y-2.5">
                  <button
                    onClick={() => setShowCheckoutModal(true)}
                    className="w-full py-4 px-6 bg-[#193C32] hover:bg-[#142F26] text-white font-sans text-xs tracking-widest uppercase font-semibold flex items-center justify-center gap-2.5 rounded-xl transition-all shadow-md group cursor-pointer"
                  >
                    <PackageCheck className="w-4 h-4 text-[#C49338] group-hover:scale-110 transition-transform" />
                    <span>Place Doorstep COD Order</span>
                  </button>

                  {/* Secondary WhatsApp Checkout Button */}
                  <a
                    href={generateWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      if (trackWhatsAppClick) {
                        trackWhatsAppClick(`Shopping Bag (${cartCount} items, ${formatINR(cartTotal)})`);
                      }
                    }}
                    className="w-full py-3 px-6 bg-white hover:bg-[#FAF7F0] text-[#193C32] border border-[#DDD4C0] font-sans text-xs tracking-wider uppercase font-medium flex items-center justify-center gap-2 rounded-xl transition-all cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-600" />
                    <span>Order / Inquire via WhatsApp</span>
                  </a>
                </div>

                <p className="text-[11px] text-center text-[#74685F] font-sans leading-relaxed pt-1">
                  100% Insured express delivery across India with Cash on Delivery (COD).
                </p>

              </div>
            </div>

          </div>
        )}

      </div>

      {/* ─────────────────────────────────────────────────────────────
          CHECKOUT MODAL: Delivery Details & Confirm COD Order
      ───────────────────────────────────────────────────────────── */}
      {showCheckoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white border border-[#DDD4C0] rounded-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 shadow-2xl text-left relative animate-fade-in">
            
            <button
              onClick={() => { setShowCheckoutModal(false); setCheckoutError(''); }}
              className="absolute top-5 right-5 p-1.5 text-[#74685F] hover:text-[#2D211C] rounded-full hover:bg-[#FAF7F0]"
            >
              <X className="w-5 h-5" />
            </button>

            {!isAuthenticated ? (
              /* Require Login Gate before order */
              <div className="text-center py-3 space-y-4 font-sans">
                <div className="w-14 h-14 rounded-full bg-[#193C32]/10 border border-[#C49338]/30 text-[#193C32] flex items-center justify-center mx-auto shadow-inner">
                  <User className="w-7 h-7 text-[#C49338]" />
                </div>

                <div>
                  <span className="text-[10px] tracking-widest uppercase font-bold text-[#C49338]">
                    SECURE ORDER VERIFICATION
                  </span>
                  <h3 className="font-serif text-2xl text-[#2D211C] font-semibold mt-1">
                    Sign In to Place Order
                  </h3>
                  <p className="text-xs text-[#74685F] mt-2 max-w-sm mx-auto leading-relaxed">
                    To track your insured jewellery shipment and confirm doorstep Cash on Delivery, please sign in or create an account.
                  </p>
                </div>

                <div className="bg-[#FAF7F0] p-3 rounded-xl border border-[#EEE2C9] text-xs max-w-sm mx-auto flex items-center justify-between text-[#74685F]">
                  <span>Items in Bag: <strong className="text-[#2D211C]">{cartCount}</strong></span>
                  <span>Total: <strong className="text-[#193C32] font-serif">{formatINR(cartTotal)}</strong></span>
                </div>

                <div className="pt-2 space-y-2.5 max-w-xs mx-auto">
                  <Link
                    to="/login?redirect=/cart"
                    className="w-full py-3.5 bg-[#193C32] hover:bg-[#142F26] text-white font-semibold text-xs uppercase tracking-wider rounded-xl shadow-md flex items-center justify-center gap-2 transition-all"
                  >
                    <span>Sign In to Continue</span>
                    <ArrowRight className="w-4 h-4 text-[#C49338]" />
                  </Link>

                  <Link
                    to="/signup?redirect=/cart"
                    className="w-full py-3 bg-[#FAF7F0] hover:bg-[#EEE2C9] text-[#193C32] border border-[#DDD4C0] font-semibold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 transition-all"
                  >
                    <span>Create New Account</span>
                  </Link>
                </div>

                <p className="text-[11px] text-[#74685F]/80 pt-1">
                  🔒 Your cart items are saved safely during sign-in.
                </p>
              </div>
            ) : (
              /* Authenticated Customer Delivery Form */
              <>
                <div className="mb-6">
                  <span className="text-[10px] tracking-widest uppercase font-bold text-[#C49338] font-sans">
                    DOORSTEP CASH ON DELIVERY
                  </span>
                  <h3 className="font-serif text-2xl text-[#2D211C] font-semibold mt-0.5">
                    Delivery Address & Details
                  </h3>
                  <p className="text-xs text-[#74685F] mt-1 font-sans">
                    Ordering as <strong className="text-[#193C32]">{user?.name || user?.email}</strong>. Order will be linked to your account.
                  </p>
                </div>

                {checkoutError && (
                  <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs">
                    {checkoutError}
                  </div>
                )}

                <form onSubmit={handlePlaceOrder} className="space-y-4 text-xs font-sans">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#74685F] mb-1">
                      Recipient Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rahul Sharma"
                      value={checkoutForm.fullName}
                      onChange={(e) => setCheckoutForm({ ...checkoutForm, fullName: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#74685F] mb-1">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="10-digit mobile number"
                        value={checkoutForm.phone}
                        onChange={(e) => setCheckoutForm({ ...checkoutForm, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#74685F] mb-1">
                        Alternate Phone (Optional)
                      </label>
                      <input
                        type="tel"
                        placeholder="Optional alternate"
                        value={checkoutForm.alternatePhone}
                        onChange={(e) => setCheckoutForm({ ...checkoutForm, alternatePhone: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#74685F] mb-1">
                      Complete Delivery Address *
                    </label>
                    <textarea
                      rows={2}
                      required
                      placeholder="House/Flat No., Landmark, Colony/Area"
                      value={checkoutForm.address}
                      onChange={(e) => setCheckoutForm({ ...checkoutForm, address: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#74685F] mb-1">
                        City *
                      </label>
                      <input
                        type="text"
                        required
                        value={checkoutForm.city}
                        onChange={(e) => setCheckoutForm({ ...checkoutForm, city: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#74685F] mb-1">
                        State *
                      </label>
                      <input
                        type="text"
                        required
                        value={checkoutForm.state}
                        onChange={(e) => setCheckoutForm({ ...checkoutForm, state: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#74685F] mb-1">
                        Pincode *
                      </label>
                      <input
                        type="text"
                        required
                        value={checkoutForm.pincode}
                        onChange={(e) => setCheckoutForm({ ...checkoutForm, pincode: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#74685F] mb-1">
                      Delivery Notes / Ring Size (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Ring Size 14, Call before delivery"
                      value={checkoutForm.notes}
                      onChange={(e) => setCheckoutForm({ ...checkoutForm, notes: e.target.value })}
                      className="w-full px-3.5 py-2 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                    />
                  </div>

                  {/* Order Breakdown in Modal */}
                  <div className="bg-[#FAF7F0] p-3 rounded-xl border border-[#EEE2C9] text-xs space-y-1.5">
                    <div className="flex justify-between text-[#74685F]">
                      <span>Total Amount (Pay on Delivery):</span>
                      <span className="font-serif font-bold text-[#193C32] text-sm">{formatINR(cartTotal)}</span>
                    </div>
                    <div className="text-[10px] text-[#74685F]">
                      ✓ Free Insured Delivery • BIS Hallmark Guarantee • Cash on Delivery
                    </div>
                  </div>

                  <div className="pt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowCheckoutModal(false)}
                      className="w-1/3 py-3 border border-[#DDD4C0] text-[#74685F] font-semibold rounded-xl text-xs hover:bg-[#FAF7F0]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={checkoutLoading}
                      className="w-2/3 py-3 bg-[#193C32] hover:bg-[#142F26] text-white font-semibold uppercase tracking-wider rounded-xl text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {checkoutLoading ? <RefreshCw className="w-4 h-4 animate-spin text-[#C49338]" /> : <CheckCircle2 className="w-4 h-4 text-[#C49338]" />}
                      <span>Confirm COD Order</span>
                    </button>
                  </div>
                </form>
              </>
            )}

          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          ORDER SUCCESS MODAL: Confirmation & Account Link
      ───────────────────────────────────────────────────────────── */}
      {orderSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white border border-[#DDD4C0] rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-2xl text-center space-y-5 animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <span className="text-[10px] tracking-widest uppercase font-bold text-[#C49338] font-sans">
                ORDER PLACED SUCCESSFULLY
              </span>
              <h3 className="font-serif text-2xl font-bold text-[#2D211C] mt-1">
                Thank You for Your Order!
              </h3>
              <p className="text-xs text-[#74685F] mt-1">
                Our showroom team in Azad Chowk, Main Market, Behror will verify your jewellery order and initiate karigari & packing.
              </p>
            </div>

            <div className="bg-[#FAF7F0] p-4 rounded-xl border border-[#EEE2C9] text-left text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[#74685F]">Order Number:</span>
                <span className="font-mono font-bold text-[#2D211C]">{orderSuccess.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#74685F]">Total Payable (COD):</span>
                <span className="font-serif font-bold text-[#193C32]">{formatINR(orderSuccess.totalAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#74685F]">Delivery To:</span>
                <span className="font-medium text-[#2D211C] truncate max-w-[180px]">{orderSuccess.customer?.fullName}</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <Link
                to="/account"
                onClick={() => setOrderSuccess(null)}
                className="w-full py-3 bg-[#193C32] hover:bg-[#142F26] text-white font-semibold uppercase tracking-wider rounded-xl text-xs shadow-md flex items-center justify-center gap-2"
              >
                <span>View Order in My Account</span>
                <ArrowRight className="w-4 h-4 text-[#C49338]" />
              </Link>

              <button
                onClick={() => { setOrderSuccess(null); navigate('/gold'); }}
                className="w-full py-2.5 text-xs text-[#74685F] hover:text-[#2D211C] font-medium"
              >
                Continue Browsing Jewellery
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;

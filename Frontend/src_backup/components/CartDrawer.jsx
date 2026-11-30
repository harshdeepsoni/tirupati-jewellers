import React from 'react';
import { Link } from 'react-router-dom';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShieldCheck, 
  Truck, 
  RefreshCcw, 
  MessageCircle, 
  Gift, 
  ArrowRight,
  ShoppingBag
} from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { formatINR, STORE_CONTACT } from '../utils/priceCalculator';

const CartDrawer = () => {
  const { 
    cart, 
    isCartOpen, 
    closeCart, 
    removeFromCart, 
    updateCartQty, 
    cartCount, 
    cartTotal,
    clearCart
  } = useWishlist();

  if (!isCartOpen) return null;

  const generateCartWhatsAppUrl = () => {
    const itemsText = cart
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.name} (${item.id}) - Qty: ${item.quantity} - Est: ${formatINR(
            item.price * item.quantity
          )}`
      )
      .join('\n');

    const message = encodeURIComponent(
`Hello Tirupati Jewellers,

I would like to place an order / booking enquiry for my selected pieces:
${itemsText}

• Total Estimated Value: ${formatINR(cartTotal)}

Kindly confirm current showroom availability and schedule my viewing appointment.`
    );

    return `https://wa.me/${STORE_CONTACT.phoneRaw}?text=${message}`;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fade-in">
      {/* Backdrop */}
      <div 
        onClick={closeCart}
        className="absolute inset-0 bg-black/75 backdrop-blur-sm transition-opacity" 
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#0F0F0F] text-[#F5F0E6] border-l border-[#D4AF6E]/30 shadow-2xl flex flex-col justify-between">
          {/* 1. Header */}
          <div className="p-5 sm:p-6 border-b border-white/[0.08] flex items-center justify-between bg-[#141414]">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-[#D4AF6E]" />
              <h3 className="font-serif text-xl sm:text-2xl text-[#F5F0E6] font-medium">
                Your Vault & Cart <span className="text-sm font-sans text-[#D4AF6E]">({cartCount})</span>
              </h3>
            </div>
            <button
              onClick={closeCart}
              className="p-1.5 rounded-full text-[#9E9E9E] hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close Cart Drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 2. Items List */}
          <div className="p-5 sm:p-6 flex-grow overflow-y-auto space-y-4">
            {cart.length > 0 ? (
              <>
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3.5 p-3.5 rounded-xl bg-[#171717] border border-white/[0.06] hover:border-[#D4AF6E]/40 transition-colors"
                  >
                    {/* Item Thumbnail */}
                    <img
                      src={item.images?.[0] || item.image}
                      alt={item.name}
                      className="w-20 h-20 sm:w-22 sm:h-22 object-cover rounded-lg bg-[#080808] flex-shrink-0"
                    />

                    {/* Item Details */}
                    <div className="flex-grow min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-1">
                          <h4 className="font-serif text-sm font-medium text-[#F5F0E6] truncate">
                            {item.name}
                          </h4>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-[#9E9E9E] hover:text-rose-400 p-0.5"
                            title="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-[10px] text-[#D4AF6E] font-sans block mt-0.5">
                          {item.purity} • {item.metal} (~{item.weight}g)
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <span className="font-serif text-base font-bold text-gold-luxury">
                          {formatINR(item.price)}
                        </span>

                        {/* Qty Controls */}
                        <div className="flex items-center gap-2 bg-[#080808] px-2 py-1 rounded border border-white/10 text-xs font-mono">
                          <button
                            onClick={() => updateCartQty(item.id, -1)}
                            className="text-[#9E9E9E] hover:text-white p-0.5"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-1 text-[#F5F0E6] font-semibold">{item.quantity}</span>
                          <button
                            onClick={() => updateCartQty(item.id, 1)}
                            className="text-[#9E9E9E] hover:text-white p-0.5"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Special Gift Awaits Banner (Like the uploaded design!) */}
                <div className="p-4 rounded-xl bg-gradient-to-r from-[#1C180E] to-[#141414] border border-[#D4AF6E]/40 flex items-center gap-3.5 mt-4">
                  <div className="w-12 h-12 rounded-lg bg-[#D4AF6E]/15 border border-[#D4AF6E]/30 flex items-center justify-center text-[#D4AF6E] flex-shrink-0">
                    <Gift className="w-6 h-6" />
                  </div>
                  <div>
                    <h5 className="font-serif text-sm font-semibold text-[#F5F0E6]">A Royal Gift Awaits</h5>
                    <p className="text-[11px] text-[#9E9E9E]">Complimentary velvet heirloom jewellery box included with your booking.</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-16">
                <div className="w-16 h-16 rounded-full bg-[#141414] border border-white/10 flex items-center justify-center text-[#D4AF6E] mx-auto mb-4">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h4 className="font-serif text-xl text-[#F5F0E6] mb-2">Your Vault is Empty</h4>
                <p className="text-xs text-[#9E9E9E] max-w-xs mx-auto mb-6">
                  Select your desired gold and silver jewellery designs to view pricing estimates and book appointments.
                </p>
                <Link
                  to="/gold"
                  onClick={closeCart}
                  className="px-6 py-2.5 bg-[#D4AF6E] text-[#080808] font-sans font-semibold text-xs tracking-luxury uppercase inline-flex items-center gap-1.5"
                >
                  <span>Explore Gold</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>

          {/* 3. Footer Summary & WhatsApp Order CTA */}
          {cart.length > 0 && (
            <div className="p-5 sm:p-6 bg-[#141414] border-t border-white/[0.08] space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider text-[#9E9E9E]">Estimated Subtotal</span>
                <span className="font-serif text-2xl font-bold text-gold-luxury">
                  {formatINR(cartTotal)}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <a
                  href={generateCartWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-4 bg-[#D4AF6E] hover:bg-[#C5A05A] text-[#080808] font-sans font-bold text-xs tracking-luxury uppercase flex items-center justify-center gap-2 shadow-gold-subtle hover:shadow-gold-hover transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send Enquiry on WhatsApp</span>
                </a>

                <div className="flex gap-2">
                  <Link
                    to="/calculator"
                    onClick={closeCart}
                    className="flex-1 py-2.5 text-center bg-[#1E1E1E] hover:bg-[#252525] text-xs font-sans text-[#F5F0E6] border border-white/10 tracking-wide uppercase transition-colors"
                  >
                    Price Calculator
                  </Link>
                  <button
                    onClick={clearCart}
                    className="px-3 py-2.5 text-xs text-[#9E9E9E] hover:text-rose-400 bg-[#1E1E1E] border border-white/10 transition-colors"
                    title="Clear Cart"
                  >
                    Clear
                  </button>
                </div>
              </div>

              {/* Trust Badges Strip (Exact from uploaded design!) */}
              <div className="pt-2 border-t border-white/[0.06] grid grid-cols-3 gap-2 text-center text-[10px] text-[#9E9E9E]">
                <div className="flex flex-col items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF6E]" />
                  <span>100% Certified</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-[#D4AF6E]" />
                  <span>Insured Shipping</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <RefreshCcw className="w-3.5 h-3.5 text-[#D4AF6E]" />
                  <span>Easy Exchange</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartDrawer;

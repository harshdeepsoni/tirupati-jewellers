import React from 'react';
import { Link } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, ExternalLink } from 'lucide-react';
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
          `${idx + 1}. ${item.name} (${item.id || 'Demo'}) - Qty: ${item.quantity} - Est: ${formatINR(
            item.price * item.quantity
          )}`
      )
      .join('\n');

    const message = encodeURIComponent(
`Hello TIRUPATI JEWELLERS,

I would like to enquire about my cart selection:
${itemsText}

• Estimated Total: ${formatINR(cartTotal)}

Kindly confirm piece availability and consultation booking.`
    );

    return `https://wa.me/${STORE_CONTACT.phoneRaw}?text=${message}`;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fade-in">
      {/* Backdrop */}
      <div 
        onClick={closeCart}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" 
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
        <div className="w-screen max-w-lg bg-[#FAF7F0] text-[#2D211C] border-l border-[#EEE2C9] shadow-2xl flex flex-col justify-between">
          
          {/* Header */}
          <div className="p-5 sm:p-6 border-b border-[#EEE2C9] flex items-center justify-between bg-[#F0E7D6]">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-white/80 border border-[#DDD4C0] flex items-center justify-center text-[#C49338]">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif text-xl sm:text-2xl text-[#2D211C] font-normal leading-tight">
                  Your Cart
                </h3>
                <span className="text-[11px] font-sans text-[#74685F]">
                  {cartCount} {cartCount === 1 ? 'handcrafted piece' : 'handcrafted pieces'}
                </span>
              </div>
            </div>
            <button
              onClick={closeCart}
              className="p-2 text-[#74685F] hover:text-[#2D211C] hover:bg-white/60 rounded-full transition-colors"
              aria-label="Close Cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Items List */}
          <div className="p-5 sm:p-6 flex-grow overflow-y-auto space-y-3.5">
            {cart.length > 0 ? (
              <>
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-4 p-4 bg-white rounded-xl border border-[#EEE2C9] shadow-sm hover:border-[#DDD4C0] transition-colors"
                  >
                    <div className="w-20 h-20 bg-[#F0E7D6] rounded-lg overflow-hidden flex items-center justify-center flex-shrink-0 border border-[#E8DFC8]">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <ShoppingBag className="w-6 h-6 text-[#C49338]" />
                      )}
                    </div>

                    <div className="flex-grow min-w-0 flex flex-col justify-between text-left">
                      <div>
                        <div className="flex items-start justify-between gap-1">
                          <h4 className="font-serif text-sm font-medium text-[#2D211C] truncate">
                            {item.name}
                          </h4>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-[#74685F] hover:text-red-600 p-1 transition-colors"
                            title="Remove"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] text-[#74685F] font-sans px-2 py-0.5 rounded-full bg-[#FAF7F0] border border-[#EEE2C9]">
                            {item.purity || '22K Gold'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#F5EFE3] mt-2">
                        <div className="flex items-center rounded-lg border border-[#EEE2C9] bg-[#FAF7F0] overflow-hidden">
                          <button
                            onClick={() => updateCartQty(item.id, item.quantity - 1)}
                            className="p-1.5 hover:bg-[#EEE2C9] transition-colors disabled:opacity-30"
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="w-3 h-3 text-[#2D211C]" />
                          </button>
                          <span className="px-3 text-xs font-semibold text-[#2D211C]">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQty(item.id, item.quantity + 1)}
                            className="p-1.5 hover:bg-[#EEE2C9] transition-colors"
                          >
                            <Plus className="w-3 h-3 text-[#2D211C]" />
                          </button>
                        </div>
                        <span className="font-serif font-medium text-sm text-[#2D211C]">
                          {formatINR(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  onClick={clearCart}
                  className="w-full text-center text-xs text-[#74685F] hover:text-red-600 py-2 border border-dashed border-[#DDD4C0] rounded-lg transition-colors"
                >
                  Clear Bag
                </button>
              </>
            ) : (
              <div className="text-center py-16 space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#F0E7D6] flex items-center justify-center mx-auto text-[#C49338]">
                  <ShoppingBag className="w-7 h-7" />
                </div>
                <h4 className="font-serif text-xl text-[#2D211C]">Your cart is empty</h4>
                <p className="text-xs text-[#74685F] max-w-xs mx-auto leading-relaxed">
                  Discover exquisite hallmarked gold and 925 silver creations crafted for eternity.
                </p>
                <button
                  onClick={closeCart}
                  className="px-6 py-2.5 bg-[#193C32] hover:bg-[#142F26] text-white text-xs uppercase tracking-wider font-medium rounded-lg shadow-sm transition-colors"
                >
                  Explore Collection
                </button>
              </div>
            )}
          </div>

          {/* Footer Checkout Summary */}
          {cart.length > 0 && (
            <div className="p-5 sm:p-6 border-t border-[#EEE2C9] bg-[#F0E7D6] space-y-3.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#74685F] text-xs uppercase tracking-wider">Estimated Subtotal</span>
                <span className="font-serif font-medium text-xl text-[#2D211C]">
                  {formatINR(cartTotal)}
                </span>
              </div>
              <p className="text-[10px] text-[#74685F] leading-tight">
                * Includes 100% BIS Hallmarking, insured shipping & gift packaging.
              </p>
              
              <div className="space-y-2">
                <Link
                  to="/cart"
                  onClick={closeCart}
                  className="w-full py-3 bg-white hover:bg-[#FAF7F0] text-[#2D211C] border border-[#DDD4C0] text-xs font-sans uppercase tracking-wider font-medium transition-colors flex items-center justify-center gap-2 rounded-xl shadow-sm"
                >
                  <span>View Full Bag Page</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>

                <a
                  href={generateCartWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 bg-[#193C32] hover:bg-[#142F26] text-white text-xs font-sans uppercase tracking-wider font-medium transition-colors flex items-center justify-center gap-2 rounded-xl shadow-md"
                >
                  <span>Checkout on WhatsApp</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default CartDrawer;

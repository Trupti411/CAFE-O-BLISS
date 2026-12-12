import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  Coffee,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import { CartItem } from '../types/cafe';
import { useCafeData } from '../context/CafeDataContext';
import { useAuth } from '../context/AuthContext';

interface TrayDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onClearCart: () => void;
}

export const TrayDrawer: React.FC<TrayDrawerProps> = ({
  open,
  onClose,
  cart,
  onUpdateQuantity,
  onClearCart,
}) => {
  const navigate = useNavigate();
  const { settings, removeFromCart } = useCafeData();
  const { user } = useAuth();

  const subtotal = cart.reduce(
    (sum, entry) => sum + entry.item.price * entry.quantity,
    0
  );
  const taxRate = settings.tax_rate_percent ?? 5;
  const taxes = Math.round(subtotal * (taxRate / 100));
  const grandTotal = subtotal + taxes;

  const hasStockConflict = cart.some(
    ({ item, quantity }) =>
      item.availability !== 'In Stock' || quantity > item.stock_quantity
  );

  const handleCheckout = () => {
    onClose();
    if (!user) {
      navigate('/login', { state: { from: '/checkout' } });
    } else {
      navigate('/checkout');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#302019]/65 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            aria-label="Your Bliss Tray"
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#FFF7EB] border-l border-[#EADCC8] shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#EADCC8] flex items-center justify-between bg-white/70">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-full bg-[#302019] text-[#FFF7EB] flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-bold text-[#302019]">
                    Your Bliss Tray
                  </h2>
                  <p className="text-xs text-[#5C3A2E]/75">
                    Freshly prepared at CAFE O’BLISS
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Bliss Tray"
                className="w-9 h-9 rounded-full bg-white border border-[#EADCC8] text-[#302019] flex items-center justify-center hover:bg-[#EADCC8] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-[#EADCC8]/60 text-[#5C3A2E] flex items-center justify-center mb-4">
                    <Coffee className="w-7 h-7" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#302019]">
                    Your tray is empty
                  </h3>
                  <p className="mt-2 text-sm text-[#5C3A2E]/80 max-w-xs">
                    Explore our signature coffees, creamy shakes, and Belgian waffles
                    to craft your perfect café order.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      document
                        .getElementById('menu')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="mt-6 px-6 py-2.5 rounded-full bg-[#5C3A2E] text-[#FFF7EB] text-sm font-medium hover:bg-[#302019] transition-colors cursor-pointer"
                  >
                    Browse Menu
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map(({ item, quantity }) => {
                    const unavailable =
                      item.availability !== 'In Stock' || item.stock_quantity <= 0;
                    const exceeds = quantity > item.stock_quantity;
                    const maxReached = quantity >= item.stock_quantity;

                    return (
                      <div
                        key={item.id}
                        className={`p-3 rounded-2xl bg-white border ${
                          unavailable || exceeds
                            ? 'border-red-300 bg-red-50/30'
                            : 'border-[#EADCC8]'
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-16 h-16 rounded-xl object-cover shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-display text-sm font-bold text-[#302019] truncate">
                              {item.name}
                            </h4>
                            <p className="text-xs text-[#B77945] font-semibold mt-0.5">
                              ₹{item.price} each
                            </p>
                            <div className="mt-2 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.id, -1)}
                                aria-label={`Remove one ${item.name}`}
                                className="w-6 h-6 rounded-full bg-[#FFF7EB] border border-[#EADCC8] flex items-center justify-center text-[#302019] cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-semibold text-[#302019] w-5 text-center">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                disabled={unavailable || maxReached}
                                onClick={() => onUpdateQuantity(item.id, 1)}
                                aria-label={`Add one ${item.name}`}
                                className="w-6 h-6 rounded-full bg-[#5C3A2E] text-white disabled:opacity-40 flex items-center justify-center cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.id)}
                                className="ml-2 text-[11px] text-[#5C3A2E]/70 hover:text-red-700 cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                          <span className="font-display font-bold text-sm text-[#302019]">
                            ₹{item.price * quantity}
                          </span>
                        </div>

                        {(unavailable || exceeds) && (
                          <p className="mt-2 text-[11px] text-red-700 flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {unavailable
                                ? `Currently ${item.availability}. Please remove to continue.`
                                : `Only ${item.stock_quantity} left in stock.`}
                            </span>
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer Totals */}
            {cart.length > 0 && (
              <div className="p-6 border-t border-[#EADCC8] bg-white space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#5C3A2E]">
                    <span>Subtotal</span>
                    <span>₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-[#5C3A2E]">
                    <span>Café GST ({taxRate}%)</span>
                    <span>₹{taxes}</span>
                  </div>
                  <div className="flex justify-between font-display text-lg font-bold text-[#302019] pt-2 border-t border-[#EADCC8]">
                    <span>Estimated Total</span>
                    <span>₹{grandTotal}</span>
                  </div>
                </div>

                {!user && (
                  <p className="text-[11px] text-[#5C3A2E]/80 text-center">
                    You’ll be asked to sign in before placing your order.
                  </p>
                )}

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onClearCart}
                    aria-label="Clear tray"
                    className="p-3 rounded-full border border-[#EADCC8] text-[#5C3A2E] hover:bg-[#FFF7EB] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-3 rounded-full border border-[#EADCC8] text-[#302019] text-xs font-medium hover:border-[#B77945] transition-colors cursor-pointer"
                  >
                    Continue
                  </button>
                  <button
                    type="button"
                    disabled={hasStockConflict}
                    onClick={handleCheckout}
                    className="flex-1 py-3 px-4 rounded-full bg-[#5C3A2E] hover:bg-[#302019] disabled:opacity-50 text-[#FFF7EB] text-sm font-medium transition-colors shadow-md inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

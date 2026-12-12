import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ShoppingBag,
  MapPin,
  Store,
  Truck,
  Coffee,
  AlertCircle,
  Lock,
  Plus,
  Minus,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useCafeData } from '../context/CafeDataContext';
import { OrderType, PaymentMethod } from '../types/cafe';

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { profile, user } = useAuth();
  const {
    cart,
    settings,
    updateQuantity,
    removeFromCart,
    clearCart,
    refreshMenuAndSettings,
  } = useCafeData();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [orderType, setOrderType] = useState<OrderType>('Dine-in');
  const [deliveryZone, setDeliveryZone] = useState(
    settings.delivery_zones[0] ?? 'New Nandanvan'
  );
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [instructions, setInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>('Cash at Cafe');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [clientRequestId] = useState(() => crypto.randomUUID());

  useEffect(() => {
    refreshMenuAndSettings();
  }, [refreshMenuAndSettings]);

  useEffect(() => {
    if (profile) {
      setCustomerName((prev) => prev || profile.full_name || '');
      setCustomerPhone((prev) => prev || profile.phone || '');
    }
  }, [profile]);

  useEffect(() => {
    if (orderType === 'Delivery') {
      setPaymentMethod('Cash on Delivery');
    } else if (paymentMethod === 'Cash on Delivery') {
      setPaymentMethod('Cash at Cafe');
    }
  }, [orderType, paymentMethod]);

  const subtotal = useMemo(
    () => cart.reduce((sum, c) => sum + c.item.price * c.quantity, 0),
    [cart]
  );
  const taxAmount = useMemo(
    () => Math.round(subtotal * (settings.tax_rate_percent / 100) * 100) / 100,
    [subtotal, settings.tax_rate_percent]
  );
  const deliveryCharge =
    orderType === 'Delivery' ? Number(settings.delivery_charge ?? 0) : 0;
  const totalAmount = Math.round((subtotal + taxAmount + deliveryCharge) * 100) / 100;

  const hasUnavailable = cart.some(
    ({ item, quantity }) =>
      item.availability !== 'In Stock' || quantity > item.stock_quantity
  );

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || submitting) return;
    setErrorMsg(null);

    if (cart.length === 0) {
      setErrorMsg('Your Bliss Tray is empty.');
      return;
    }

    if (paymentMethod === 'Online Payment') {
      setErrorMsg(
        'Online payment gateway integration is coming soon. Please choose Cash at Café or Cash on Delivery.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await refreshMenuAndSettings();

      const itemsPayload = cart.map(({ item, quantity }) => ({
        menu_item_id: item.id,
        quantity,
      }));

      const { data, error } = await supabase.rpc('place_order', {
        p_items: itemsPayload,
        p_order_type: orderType,
        p_customer_name: customerName.trim(),
        p_customer_phone: customerPhone.trim(),
        p_delivery_address:
          orderType === 'Delivery' ? deliveryAddress.trim() : null,
        p_delivery_zone: orderType === 'Delivery' ? deliveryZone : null,
        p_special_instructions: instructions.trim(),
        p_payment_method: paymentMethod,
        p_client_request_id: clientRequestId,
      });

      if (error || !data) {
        setErrorMsg(
          error?.message ?? 'Could not place order. Please review your tray.'
        );
        return;
      }

      clearCart();
      navigate(`/order-confirmation/${data.id}`, { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF7EB] py-10 px-4 sm:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#5C3A2E] hover:text-[#302019]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Menu</span>
          </Link>
          <span className="font-display text-xl font-bold text-[#302019]">
            CAFE O’BLISS · Checkout
          </span>
        </div>

        {cart.length === 0 ? (
          <div className="bg-white rounded-[2rem] border border-[#EADCC8] p-12 text-center shadow-lg">
            <Coffee className="w-10 h-10 text-[#B77945] mx-auto mb-3" />
            <h1 className="font-display text-2xl font-bold text-[#302019]">
              Your Bliss Tray is Empty
            </h1>
            <p className="mt-2 text-sm text-[#5C3A2E]">
              Add handcrafted coffees, shakes, or Belgian waffles before checking out.
            </p>
            <Link
              to="/"
              className="mt-6 inline-block px-7 py-3 rounded-full bg-[#5C3A2E] text-[#FFF7EB] text-sm font-medium hover:bg-[#302019]"
            >
              Browse Menu
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handlePlaceOrder}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Left Form */}
            <div className="lg:col-span-7 bg-white rounded-[2rem] border border-[#EADCC8] p-6 sm:p-8 shadow-sm space-y-6">
              <div>
                <span className="font-accent italic text-lg text-[#B77945]">
                  Order Details
                </span>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#302019]">
                  Complete Your Order
                </h1>
              </div>

              {errorMsg && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                  />
                </div>
              </div>

              {/* Order Type */}
              <div>
                <label className="block text-xs font-medium text-[#5C3A2E] mb-2">
                  Order Type *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { type: 'Dine-in' as const, icon: Coffee, desc: 'Eat at café' },
                    { type: 'Takeaway' as const, icon: Store, desc: 'Counter pickup' },
                    ...(settings.delivery_enabled
                      ? [
                          {
                            type: 'Delivery' as const,
                            icon: Truck,
                            desc: 'Local Nagpur zone',
                          },
                        ]
                      : []),
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const active = orderType === opt.type;
                    return (
                      <button
                        key={opt.type}
                        type="button"
                        onClick={() => setOrderType(opt.type)}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[#302019] text-[#FFF7EB] border-[#302019]'
                            : 'bg-[#FFF7EB]/50 text-[#302019] border-[#EADCC8] hover:border-[#B77945]'
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 mb-1.5 ${
                            active ? 'text-[#B77945]' : 'text-[#5C3A2E]'
                          }`}
                        />
                        <p className="text-sm font-semibold">{opt.type}</p>
                        <p
                          className={`text-[11px] ${
                            active ? 'text-[#EADCC8]' : 'text-[#5C3A2E]/75'
                          }`}
                        >
                          {opt.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Delivery Fields */}
              {orderType === 'Delivery' && (
                <div className="p-4 rounded-2xl bg-[#FFF7EB] border border-[#EADCC8] space-y-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#5C3A2E]">
                    <MapPin className="w-4 h-4 text-[#B77945]" />
                    <span>Delivery Zone & Address (Nagpur Service Area Only)</span>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                      Delivery Area / Zone *
                    </label>
                    <select
                      value={deliveryZone}
                      onChange={(e) => setDeliveryZone(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                    >
                      {settings.delivery_zones.map((zone) => (
                        <option key={zone} value={zone}>
                          {zone}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                      Complete Street Address & Landmark *
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Flat / House No., Building, Landmark in Nagpur..."
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                    />
                  </div>
                </div>
              )}

              {/* Additional Instructions */}
              <div>
                <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                  Additional Instructions (Optional)
                </label>
                <textarea
                  rows={2}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Less ice, extra hot foam, table number, allergy note..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                />
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-xs font-medium text-[#5C3A2E] mb-2">
                  Payment Method
                </label>
                <div className="space-y-2.5">
                  {orderType !== 'Delivery' && (
                    <label className="flex items-center justify-between p-3.5 rounded-2xl border border-[#EADCC8] bg-[#FFF7EB]/50 cursor-pointer">
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === 'Cash at Cafe'}
                          onChange={() => setPaymentMethod('Cash at Cafe')}
                          className="accent-[#5C3A2E]"
                        />
                        <div>
                          <p className="text-sm font-semibold text-[#302019]">
                            Cash / Pay at Café Counter
                          </p>
                          <p className="text-xs text-[#5C3A2E]/75">
                            Pay upon arrival or pickup at New Nandanvan
                          </p>
                        </div>
                      </div>
                    </label>
                  )}

                  {orderType === 'Delivery' && (
                    <label className="flex items-center justify-between p-3.5 rounded-2xl border border-[#EADCC8] bg-[#FFF7EB]/50 cursor-pointer">
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === 'Cash on Delivery'}
                          onChange={() => setPaymentMethod('Cash on Delivery')}
                          className="accent-[#5C3A2E]"
                        />
                        <div>
                          <p className="text-sm font-semibold text-[#302019]">
                            Cash on Delivery
                          </p>
                          <p className="text-xs text-[#5C3A2E]/75">
                            Pay when your café order arrives
                          </p>
                        </div>
                      </div>
                    </label>
                  )}

                  <div className="flex items-center justify-between p-3.5 rounded-2xl border border-dashed border-[#EADCC8] bg-gray-50/70 opacity-75">
                    <div className="flex items-center gap-3">
                      <Lock className="w-4 h-4 text-[#5C3A2E]/60" />
                      <div>
                        <p className="text-sm font-medium text-[#302019]">
                          Online Payment (UPI / Cards)
                        </p>
                        <p className="text-xs text-[#5C3A2E]/75">
                          Gateway integration coming soon — unverified online payments are disabled
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#EADCC8] text-[#302019] font-semibold">
                      Soon
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Summary */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-[2rem] border border-[#EADCC8] p-6 sm:p-7 shadow-sm sticky top-8 space-y-5">
                <div className="flex items-center gap-2.5 pb-4 border-b border-[#EADCC8]">
                  <ShoppingBag className="w-5 h-5 text-[#B77945]" />
                  <h2 className="font-display text-xl font-bold text-[#302019]">
                    Order Summary
                  </h2>
                </div>

                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {cart.map(({ item, quantity }) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-[#302019] truncate">
                          {item.name}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-5 h-5 rounded-full bg-[#FFF7EB] border border-[#EADCC8] flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-semibold">{quantity}</span>
                          <button
                            type="button"
                            disabled={quantity >= item.stock_quantity}
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-5 h-5 rounded-full bg-[#5C3A2E] text-white disabled:opacity-40 flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.id)}
                            className="text-[11px] text-[#5C3A2E]/70 hover:text-red-700 ml-1 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      <span className="font-semibold text-[#302019]">
                        ₹{(item.price * quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-[#EADCC8] space-y-2 text-sm">
                  <div className="flex justify-between text-[#5C3A2E]">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[#5C3A2E]">
                    <span>Café GST ({settings.tax_rate_percent}%)</span>
                    <span>₹{taxAmount.toFixed(2)}</span>
                  </div>
                  {orderType === 'Delivery' && (
                    <div className="flex justify-between text-[#5C3A2E]">
                      <span>Delivery Charge</span>
                      <span>
                        {deliveryCharge === 0
                          ? 'Free'
                          : `₹${deliveryCharge.toFixed(2)}`}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between font-display text-xl font-bold text-[#302019] pt-3 border-t border-[#EADCC8]">
                    <span>Final Total</span>
                    <span>₹{totalAmount.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || hasUnavailable}
                  className="w-full py-3.5 rounded-full bg-[#5C3A2E] hover:bg-[#302019] disabled:opacity-50 text-[#FFF7EB] font-medium text-sm tracking-wide shadow-md transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'Validating Stock & Placing Order…'
                    : `Place ${orderType} Order · ₹${totalAmount.toFixed(2)}`}
                </button>

                <p className="text-[11px] text-[#5C3A2E]/75 text-center">
                  Prices & stock are re-verified securely on the server before confirmation.
                </p>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

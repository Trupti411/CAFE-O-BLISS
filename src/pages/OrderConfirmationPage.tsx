import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, Coffee, ArrowRight, Home } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { OrderRecord } from '../types/cafe';

export const OrderConfirmationPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);

  const loadOrder = useCallback(async () => {
    if (!orderId) return;
    const { data } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('id', orderId)
      .maybeSingle();
    setOrder((data as OrderRecord | null) ?? null);
    setLoading(false);
  }, [orderId]);

  useEffect(() => {
    loadOrder();
    if (!orderId) return;

    const channel = supabase
      .channel(`order-confirm-${orderId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${orderId}`,
        },
        () => {
          loadOrder();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [orderId, loadOrder]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF7EB] flex items-center justify-center">
        <Coffee className="w-8 h-8 text-[#5C3A2E] animate-pulse" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#FFF7EB] flex items-center justify-center p-6">
        <div className="bg-white rounded-[2rem] border border-[#EADCC8] p-8 max-w-md w-full text-center">
          <h1 className="font-display text-2xl font-bold text-[#302019]">
            Order Not Found
          </h1>
          <Link
            to="/customer/dashboard"
            className="mt-5 inline-block px-6 py-2.5 rounded-full bg-[#5C3A2E] text-white text-sm"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF7EB] py-12 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto bg-white rounded-[2.25rem] border border-[#EADCC8] shadow-xl p-7 sm:p-10">
        <div className="text-center pb-6 border-b border-[#EADCC8]">
          <div className="w-16 h-16 rounded-full bg-[#78866B]/15 text-[#78866B] flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <span className="font-accent italic text-xl text-[#B77945]">
            Order Confirmed
          </span>
          <h1 className="font-display text-3xl font-bold text-[#302019] mt-1">
            Thank You, {order.customer_name}!
          </h1>
          <p className="mt-2 text-sm text-[#5C3A2E]">
            Order <strong className="text-[#302019]">{order.order_number}</strong> has
            been sent to our New Nandanvan café kitchen.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFF7EB] border border-[#EADCC8] text-xs font-semibold text-[#302019]">
            <Clock className="w-4 h-4 text-[#B77945]" />
            <span>Live Status: {order.order_status}</span>
          </div>
        </div>

        {/* Meta grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-b border-[#EADCC8] text-xs">
          <div>
            <p className="text-[#5C3A2E]/70">Order Type</p>
            <p className="font-semibold text-[#302019] mt-0.5">{order.order_type}</p>
          </div>
          <div>
            <p className="text-[#5C3A2E]/70">Payment Method</p>
            <p className="font-semibold text-[#302019] mt-0.5">
              {order.payment_method}
            </p>
          </div>
          <div>
            <p className="text-[#5C3A2E]/70">Payment Status</p>
            <p className="font-semibold text-[#302019] mt-0.5">
              {order.payment_status}
            </p>
          </div>
          <div>
            <p className="text-[#5C3A2E]/70">Total Paid / Due</p>
            <p className="font-display font-bold text-base text-[#302019]">
              ₹{Number(order.total_amount).toFixed(2)}
            </p>
          </div>
        </div>

        {/* Ordered Items */}
        <div className="py-5 space-y-3 border-b border-[#EADCC8]">
          <h2 className="font-display text-lg font-bold text-[#302019]">
            Ordered Items
          </h2>
          {order.order_items?.map((oi) => (
            <div
              key={oi.id}
              className="flex items-center justify-between text-sm text-[#302019]"
            >
              <span>
                {oi.quantity} × {oi.item_name}
              </span>
              <span className="font-semibold">₹{Number(oi.subtotal).toFixed(2)}</span>
            </div>
          ))}
        </div>

        <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/customer/dashboard"
            className="px-7 py-3 rounded-full bg-[#5C3A2E] hover:bg-[#302019] text-[#FFF7EB] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
          >
            <span>Track in Customer Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/"
            className="px-7 py-3 rounded-full border border-[#EADCC8] text-[#302019] text-sm font-medium inline-flex items-center justify-center gap-2 hover:border-[#B77945]"
          >
            <Home className="w-4 h-4" />
            <span>Return Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

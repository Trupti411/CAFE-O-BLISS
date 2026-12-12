import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  ShoppingBag,
  Calendar,
  Settings,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Camera,
  XCircle,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useCafeData } from '../context/CafeDataContext';
import { DashboardShell, DashboardNavItem } from '../components/DashboardShell';
import { StatusBadge } from '../components/StatusBadge';
import { OrderRecord, ReservationRecord } from '../types/cafe';

export const CustomerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, profile, refreshAuth, updatePassword, signOut } = useAuth();
  const { orderAgainFromItems, showToast } = useCafeData();

  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Profile / Settings form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setPhone(profile.phone || '');
    }
  }, [profile]);

  const fetchCustomerData = useCallback(async () => {
    if (!user) return;
    const [ordRes, resRes] = await Promise.all([
      supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('customer_id', user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('reservations')
        .select('*')
        .eq('customer_id', user.id)
        .order('reservation_date', { ascending: false })
        .order('reservation_time', { ascending: false }),
    ]);

    if (ordRes.data) setOrders(ordRes.data as OrderRecord[]);
    if (resRes.data) setReservations(resRes.data as ReservationRecord[]);
    setLoadingData(false);
  }, [user]);

  useEffect(() => {
    fetchCustomerData();
    if (!user) return;

    const channel = supabase
      .channel(`customer-dash-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `customer_id=eq.${user.id}`,
        },
        () => fetchCustomerData()
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'reservations',
          filter: `customer_id=eq.${user.id}`,
        },
        () => fetchCustomerData()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchCustomerData]);

  const handleOrderAgain = (order: OrderRecord) => {
    if (!order.order_items || order.order_items.length === 0) return;
    const { addedCount, skippedNames } = orderAgainFromItems(order.order_items);
    if (addedCount === 0) {
      setFeedback({
        type: 'err',
        text: 'None of the items in this past order are currently in stock.',
      });
      return;
    }
    if (skippedNames.length > 0) {
      showToast(
        `Added ${addedCount} available items. Unavailable skipped: ${skippedNames.join(', ')}`
      );
    } else {
      showToast('Items added to your Bliss Tray with current prices & stock!');
    }
    navigate('/checkout');
  };

  const handleCancelReservation = async (resId: string) => {
    setFeedback(null);
    const { error } = await supabase.rpc('cancel_my_reservation', {
      p_reservation_id: resId,
    });
    if (error) {
      setFeedback({ type: 'err', text: error.message });
      return;
    }
    setFeedback({ type: 'ok', text: 'Reservation cancelled successfully.' });
    fetchCustomerData();
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    setFeedback(null);
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName.trim(), phone: phone.trim() })
      .eq('id', user.id);
    setSavingProfile(false);
    if (error) {
      setFeedback({ type: 'err', text: error.message });
      return;
    }
    await refreshAuth();
    setFeedback({ type: 'ok', text: 'Profile updated successfully.' });
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploadingAvatar(true);
    setFeedback(null);

    const ext = file.name.split('.').pop() || 'jpg';
    const filePath = `${user.id}/avatar-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true });

    if (upErr) {
      setUploadingAvatar(false);
      setFeedback({ type: 'err', text: upErr.message });
      return;
    }

    const { data: pub } = supabase.storage.from('avatars').getPublicUrl(filePath);
    await supabase
      .from('profiles')
      .update({ avatar_url: pub.publicUrl })
      .eq('id', user.id);

    await refreshAuth();
    setUploadingAvatar(false);
    setFeedback({ type: 'ok', text: 'Profile photo updated!' });
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setFeedback({
        type: 'err',
        text: 'New password must be at least 6 characters.',
      });
      return;
    }
    setSavingPass(true);
    setFeedback(null);
    const { error } = await updatePassword(newPassword);
    setSavingPass(false);
    if (error) {
      setFeedback({ type: 'err', text: error });
      return;
    }
    setNewPassword('');
    setFeedback({ type: 'ok', text: 'Password updated securely.' });
  };

  const navItems: DashboardNavItem[] = [
    { id: 'orders', label: 'My Orders', icon: ShoppingBag, badge: orders.length },
    {
      id: 'reservations',
      label: 'My Reservations',
      icon: Calendar,
      badge: reservations.length,
    },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'settings', label: 'Account Settings', icon: Settings },
  ];

  return (
    <DashboardShell
      title="Customer Dashboard"
      roleLabel="Guest Member"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {feedback && (
        <div
          className={`mb-6 p-4 rounded-2xl border text-xs sm:text-sm flex items-center gap-2.5 ${
            feedback.type === 'ok'
              ? 'bg-[#78866B]/15 border-[#78866B]/40 text-[#302019]'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 text-[#78866B] shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Profile Header Strip */}
      <div className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-5 sm:p-6 mb-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#302019] text-[#FFF7EB] overflow-hidden flex items-center justify-center font-display text-xl font-bold shrink-0">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.full_name}
                className="w-full h-full object-cover"
              />
            ) : (
              (profile?.full_name?.[0] || 'C').toUpperCase()
            )}
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-[#302019]">
              Hello, {profile?.full_name || 'Coffee Lover'}
            </h2>
            <p className="text-xs text-[#5C3A2E]/80">
              {profile?.email} {profile?.phone ? `· ${profile.phone}` : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-4 py-2 rounded-full bg-[#5C3A2E] text-[#FFF7EB] text-xs font-medium hover:bg-[#302019] cursor-pointer"
          >
            Order Food / Book Table
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="px-4 py-2 rounded-full border border-[#EADCC8] text-xs font-medium text-[#302019] hover:border-[#B77945] cursor-pointer"
          >
            Edit Profile
          </button>
        </div>
      </div>

      {/* Tab: My Orders */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <h3 className="font-display text-2xl font-bold text-[#302019]">
            My Orders ({orders.length})
          </h3>
          {loadingData ? (
            <p className="text-sm text-[#5C3A2E]">Loading your orders…</p>
          ) : orders.length === 0 ? (
            <div className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-10 text-center">
              <ShoppingBag className="w-9 h-9 text-[#B77945] mx-auto mb-3" />
              <p className="font-display text-lg font-bold text-[#302019]">
                No orders yet
              </p>
              <p className="text-xs text-[#5C3A2E] mt-1">
                Explore our handcrafted coffees, shakes, and waffles to place your
                first order.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-5 sm:p-6 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EADCC8]/70">
                    <div>
                      <p className="font-display text-lg font-bold text-[#302019]">
                        {ord.order_number}
                      </p>
                      <p className="text-xs text-[#5C3A2E]/75">
                        {new Date(ord.created_at).toLocaleString()} ·{' '}
                        <strong>{ord.order_type}</strong>
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={ord.payment_status} />
                      <StatusBadge status={ord.order_status} />
                    </div>
                  </div>

                  <div className="py-4 space-y-2">
                    {ord.order_items?.map((oi) => (
                      <div
                        key={oi.id}
                        className="flex justify-between text-sm text-[#302019]"
                      >
                        <span>
                          {oi.quantity} × {oi.item_name}
                        </span>
                        <span className="font-medium">
                          ₹{Number(oi.subtotal).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[#EADCC8]/70 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-xs text-[#5C3A2E]/75">Total Amount: </span>
                      <span className="font-display text-lg font-bold text-[#302019]">
                        ₹{Number(ord.total_amount).toFixed(2)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOrderAgain(ord)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFF7EB] border border-[#EADCC8] hover:border-[#B77945] text-xs font-semibold text-[#302019] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-[#B77945]" />
                      <span>Order Again</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: My Table Reservations */}
      {activeTab === 'reservations' && (
        <div className="space-y-4">
          <h3 className="font-display text-2xl font-bold text-[#302019]">
            My Table Reservations ({reservations.length})
          </h3>
          {reservations.length === 0 ? (
            <div className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-10 text-center">
              <Calendar className="w-9 h-9 text-[#B77945] mx-auto mb-3" />
              <p className="font-display text-lg font-bold text-[#302019]">
                No table reservations yet
              </p>
              <p className="text-xs text-[#5C3A2E] mt-1">
                Book a cozy corner in New Nandanvan anytime from our home page.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {reservations.map((res) => {
                const canCancel = ['Pending', 'Confirmed'].includes(
                  res.reservation_status
                );
                return (
                  <div
                    key={res.id}
                    className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-6 shadow-xs flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="font-display text-base font-bold text-[#302019]">
                          {res.reservation_number}
                        </span>
                        <StatusBadge status={res.reservation_status} />
                      </div>
                      <p className="text-sm font-medium text-[#302019]">
                        {res.reservation_date} at {res.reservation_time.slice(0, 5)}
                      </p>
                      <p className="text-xs text-[#5C3A2E] mt-1">
                        {res.number_of_guests} Guests · {res.occasion}
                      </p>
                      {res.special_requests && (
                        <p className="mt-2 text-xs text-[#5C3A2E]/80 bg-[#FFF7EB] p-2.5 rounded-xl">
                          “{res.special_requests}”
                        </p>
                      )}
                      {res.rejection_reason && (
                        <p className="mt-2 text-xs text-red-700">
                          Note: {res.rejection_reason}
                        </p>
                      )}
                    </div>

                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => handleCancelReservation(res.id)}
                        className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-red-200 text-red-700 hover:bg-red-50 text-xs font-medium cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancel Reservation</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab: My Profile */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-6 sm:p-8 max-w-xl">
          <h3 className="font-display text-2xl font-bold text-[#302019] mb-5">
            Customer Profile
          </h3>
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-[#EADCC8]">
            <div className="w-16 h-16 rounded-full bg-[#302019] text-[#FFF7EB] overflow-hidden flex items-center justify-center font-display text-2xl font-bold">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                (profile?.full_name?.[0] || 'C').toUpperCase()
              )}
            </div>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFF7EB] border border-[#EADCC8] hover:border-[#B77945] text-xs font-medium text-[#302019] cursor-pointer">
              <Camera className="w-3.5 h-3.5 text-[#B77945]" />
              <span>{uploadingAvatar ? 'Uploading…' : 'Upload Photo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </label>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={profile?.email ?? ''}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-100 border border-[#EADCC8] text-sm text-[#5C3A2E]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="px-6 py-2.5 rounded-full bg-[#5C3A2E] hover:bg-[#302019] text-[#FFF7EB] text-sm font-medium cursor-pointer"
            >
              {savingProfile ? 'Saving…' : 'Save Profile'}
            </button>
          </form>
        </div>
      )}

      {/* Tab: Account Settings */}
      {activeTab === 'settings' && (
        <div className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-6 sm:p-8 max-w-xl space-y-6">
          <div>
            <h3 className="font-display text-2xl font-bold text-[#302019]">
              Account Settings
            </h3>
            <p className="text-xs text-[#5C3A2E] mt-1">
              Update your password or sign out of your CAFE O’BLISS session.
            </p>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={savingPass}
              className="px-6 py-2.5 rounded-full bg-[#5C3A2E] hover:bg-[#302019] text-[#FFF7EB] text-sm font-medium cursor-pointer"
            >
              {savingPass ? 'Updating…' : 'Change Password'}
            </button>
          </form>

          <div className="pt-5 border-t border-[#EADCC8]">
            <button
              type="button"
              onClick={() => signOut()}
              className="px-6 py-2.5 rounded-full border border-red-200 text-red-700 hover:bg-red-50 text-sm font-medium cursor-pointer"
            >
              Log Out
            </button>
          </div>
        </div>
      )}
    </DashboardShell>
  );
};

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  Calendar,
  UtensilsCrossed,
  Boxes,
  MessageSquare,
  UserCheck,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  Search,
  RefreshCw,
  Plus,
  Trash2,
  Edit3,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useCafeData } from '../context/CafeDataContext';
import { DashboardShell, DashboardNavItem } from '../components/DashboardShell';
import { StatusBadge } from '../components/StatusBadge';
import { InventoryEditModal } from '../components/InventoryEditModal';
import {
  AvailabilityStatus,
  CustomerEnquiryRecord,
  FoodType,
  InventoryLogRecord,
  MenuItem,
  OrderRecord,
  OrderStatus,
  ReservationRecord,
  ReservationStatus,
  UNIT_TYPE_OPTIONS,
  UnitType,
  formatInventoryQuantity,
} from '../types/cafe';

function getTodayIST() {
  const now = new Date();
  return new Date(now.getTime() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export const EmployeeDashboard: React.FC = () => {
  const { user, profile, employeeRecord, refreshAuth, updatePassword } = useAuth();
  const { menuItems, categories, refreshMenuAndSettings } = useCafeData();

  const [activeTab, setActiveTab] = useState('overview');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [inventoryLogs, setInventoryLogs] = useState<InventoryLogRecord[]>([]);
  const [enquiries, setEnquiries] = useState<CustomerEnquiryRecord[]>([]);

  // Filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [resDateFilter, setResDateFilter] = useState('');
  const [resStatusFilter, setResStatusFilter] = useState('All');

  // Interactive modals / inline inputs
  const [reasonPrompt, setReasonPrompt] = useState<{
    kind: 'order' | 'reservation';
    id: string;
    nextStatus: string;
    label: string;
  } | null>(null);
  const [reasonText, setReasonText] = useState('');
  const [stockDrafts, setStockDrafts] = useState<Record<string, number>>({});
  const [enquiryDrafts, setEnquiryDrafts] = useState<Record<string, string>>({});

  // Inventory add / edit product state
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingInventoryItem, setEditingInventoryItem] = useState<MenuItem | null>(null);
  const [newProdName, setNewProdName] = useState('');
  const [newProdCatId, setNewProdCatId] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdStock, setNewProdStock] = useState('');
  const [newProdUnitType, setNewProdUnitType] = useState<UnitType | ''>('Piece');
  const [newProdThreshold, setNewProdThreshold] = useState('5');
  const [newProdFoodType, setNewProdFoodType] = useState<FoodType>('Veg');
  const [newProdImage, setNewProdImage] = useState('/images/caramel-hazelnut-latte.jpg');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [addFormError, setAddFormError] = useState<string | null>(null);
  const [addingProduct, setAddingProduct] = useState(false);

  // Profile fields
  const [empName, setEmpName] = useState('');
  const [empPhone, setEmpPhone] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  useEffect(() => {
    setEmpName(employeeRecord?.full_name || profile?.full_name || '');
    setEmpPhone(employeeRecord?.phone || profile?.phone || '');
  }, [employeeRecord, profile]);

  useEffect(() => {
    if (!newProdCatId && categories.length > 0) {
      setNewProdCatId(categories[0].id);
    }
  }, [categories, newProdCatId]);

  const loadOperationalData = useCallback(async () => {
    const [ordRes, resRes, invRes, enqRes] = await Promise.all([
      supabase
        .from('orders')
        .select('*, order_items(*)')
        .order('created_at', { ascending: false })
        .limit(150),
      supabase
        .from('reservations')
        .select('*')
        .order('reservation_date', { ascending: true })
        .order('reservation_time', { ascending: true })
        .limit(150),
      supabase
        .from('inventory_logs')
        .select('*, menu_items(name)')
        .order('created_at', { ascending: false })
        .limit(40),
      supabase
        .from('customer_enquiries')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(60),
    ]);

    if (ordRes.data) setOrders(ordRes.data as OrderRecord[]);
    if (resRes.data) setReservations(resRes.data as ReservationRecord[]);
    if (invRes.data) setInventoryLogs(invRes.data as InventoryLogRecord[]);
    if (enqRes.data) setEnquiries(enqRes.data as CustomerEnquiryRecord[]);
  }, []);

  useEffect(() => {
    loadOperationalData();

    const channel = supabase
      .channel('employee-operations-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setFeedback({
              type: 'ok',
              text: 'New customer order received! Check Orders tab.',
            });
          }
          loadOperationalData();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'order_items' },
        () => loadOperationalData()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reservations' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setFeedback({
              type: 'ok',
              text: 'New customer table booking received! Check Table Bookings.',
            });
          }
          loadOperationalData();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'inventory_logs' },
        () => loadOperationalData()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'customer_enquiries' },
        () => loadOperationalData()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadOperationalData]);

  const today = getTodayIST();

  const stats = useMemo(() => {
    const todaysOrders = orders.filter((o) => o.created_at.slice(0, 10) === today);
    const pendingOrders = orders.filter((o) => o.order_status === 'Pending');
    const preparingOrders = orders.filter((o) => o.order_status === 'Preparing');
    const completedOrders = orders.filter((o) => o.order_status === 'Completed');
    const todaysReservations = reservations.filter(
      (r) => r.reservation_date === today
    );
    const pendingReservations = reservations.filter(
      (r) => r.reservation_status === 'Pending'
    );
    const availableMenu = menuItems.filter(
      (m) => m.availability === 'In Stock' && m.stock_quantity > 0
    );
    const outOfStockMenu = menuItems.filter(
      (m) => m.availability !== 'In Stock' || m.stock_quantity === 0
    );
    const lowStockItems = menuItems.filter(
      (m) => m.stock_quantity > 0 && m.stock_quantity <= m.low_stock_threshold
    );

    return {
      todaysOrders: todaysOrders.length,
      pendingOrders: pendingOrders.length,
      preparingOrders: preparingOrders.length,
      completedOrders: completedOrders.length,
      todaysReservations: todaysReservations.length,
      pendingReservations: pendingReservations.length,
      availableMenu: availableMenu.length,
      outOfStockMenu: outOfStockMenu.length,
      lowStockItems,
    };
  }, [orders, reservations, menuItems, today]);

  const handleOrderAction = async (
    orderId: string,
    nextStatus: OrderStatus,
    reason?: string,
    markPaid = false
  ) => {
    setFeedback(null);
    const { error } = await supabase.rpc('update_order_status', {
      p_order_id: orderId,
      p_new_status: nextStatus,
      p_reason: reason ?? null,
      p_mark_paid: markPaid,
    });
    if (error) {
      setFeedback({ type: 'err', text: error.message });
      return;
    }
    setFeedback({
      type: 'ok',
      text: `Order updated to ${nextStatus}${markPaid ? ' & Cash Paid' : ''}.`,
    });
    loadOperationalData();
    refreshMenuAndSettings();
  };

  const handleReservationAction = async (
    resId: string,
    nextStatus: ReservationStatus,
    reason?: string
  ) => {
    setFeedback(null);
    const { error } = await supabase.rpc('update_reservation_status', {
      p_reservation_id: resId,
      p_new_status: nextStatus,
      p_reason: reason ?? null,
    });
    if (error) {
      setFeedback({ type: 'err', text: error.message });
      return;
    }
    setFeedback({ type: 'ok', text: `Reservation updated to ${nextStatus}.` });
    loadOperationalData();
  };

  const handleUpdateMenuAvailability = async (
    item: MenuItem,
    availability: AvailabilityStatus
  ) => {
    setFeedback(null);
    const { error } = await supabase.rpc('adjust_menu_stock', {
      p_menu_item_id: item.id,
      p_new_quantity: item.stock_quantity,
      p_availability: availability,
      p_reason: `Staff availability change to ${availability}`,
    });
    if (error) {
      setFeedback({ type: 'err', text: error.message });
      return;
    }
    setFeedback({
      type: 'ok',
      text: `${item.name} marked ${availability}.`,
    });
    refreshMenuAndSettings();
    loadOperationalData();
  };

  const handleUpdateStock = async (item: MenuItem) => {
    const qty = stockDrafts[item.id] ?? item.stock_quantity;
    setFeedback(null);
    const { error } = await supabase.rpc('adjust_menu_stock', {
      p_menu_item_id: item.id,
      p_new_quantity: qty,
      p_availability: qty > 0 && item.availability === 'Out of Stock' ? 'In Stock' : null,
      p_reason: 'Staff stock replenishment / count update',
    });
    if (error) {
      setFeedback({ type: 'err', text: error.message });
      return;
    }
    setFeedback({
      type: 'ok',
      text: `Updated ${item.name} stock to ${qty}.`,
    });
    refreshMenuAndSettings();
    loadOperationalData();
  };

  const handleAddInventoryProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddFormError(null);
    setFeedback(null);

    const trimmedName = newProdName.trim();
    const numericPrice = Number(newProdPrice);
    const numericQty = Number(newProdStock);
    const numericThreshold = Number(newProdThreshold || '5');

    if (!trimmedName) {
      setAddFormError('Please enter a product name.');
      return;
    }
    if (!newProdCatId) {
      setAddFormError('Please select a product category.');
      return;
    }
    if (newProdPrice === '' || Number.isNaN(numericPrice) || numericPrice < 0) {
      setAddFormError('Please enter a valid price (0 or greater).');
      return;
    }
    if (
      newProdStock === '' ||
      Number.isNaN(numericQty) ||
      !Number.isInteger(numericQty) ||
      numericQty < 0
    ) {
      setAddFormError('Please enter a valid available quantity (0 or greater).');
      return;
    }
    if (!newProdUnitType) {
      setAddFormError('Please select a unit or packaging type.');
      return;
    }

    setAddingProduct(true);
    try {
      const { error } = await supabase.rpc('add_inventory_product', {
        p_name: trimmedName,
        p_category_id: newProdCatId,
        p_description: newProdDesc.trim(),
        p_price: numericPrice,
        p_food_type: newProdFoodType,
        p_stock_quantity: numericQty,
        p_low_stock_threshold: Math.max(0, numericThreshold),
        p_image_url: newProdImage.trim() || '/images/coffee-latte.jpg',
        p_prep_time: '10 mins',
        p_unit_type: newProdUnitType,
      });
      if (error) {
        setAddFormError(error.message);
        setFeedback({ type: 'err', text: error.message });
        return;
      }
      setFeedback({
        type: 'ok',
        text: `Added "${trimmedName}" (${formatInventoryQuantity(numericQty, newProdUnitType)}) to inventory & live menu!`,
      });
      setNewProdName('');
      setNewProdPrice('');
      setNewProdStock('');
      setNewProdDesc('');
      setNewProdUnitType('Piece');
      setShowAddProduct(false);
      await refreshMenuAndSettings();
      await loadOperationalData();
    } finally {
      setAddingProduct(false);
    }
  };

  const handleRemoveInventoryProduct = async (item: MenuItem) => {
    setFeedback(null);
    const { error } = await supabase.rpc('remove_inventory_product', {
      p_menu_item_id: item.id,
      p_reason: 'Removed from inventory by staff',
    });
    if (error) {
      setFeedback({ type: 'err', text: error.message });
      return;
    }
    setFeedback({
      type: 'ok',
      text: `Removed "${item.name}" from active inventory & menu.`,
    });
    await refreshMenuAndSettings();
    await loadOperationalData();
  };

  const handleUpdateEnquiry = async (
    enq: CustomerEnquiryRecord,
    status: 'In Progress' | 'Resolved'
  ) => {
    setFeedback(null);
    const responseText = enquiryDrafts[enq.id] ?? enq.staff_response ?? '';
    const { error } = await supabase
      .from('customer_enquiries')
      .update({
        status,
        staff_response: responseText,
        handled_by: user?.id ?? null,
        resolved_at: status === 'Resolved' ? new Date().toISOString() : null,
      })
      .eq('id', enq.id);
    if (error) {
      setFeedback({ type: 'err', text: error.message });
      return;
    }
    setFeedback({ type: 'ok', text: `Enquiry marked ${status}.` });
    loadOperationalData();
  };

  const handleSaveEmployeeProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);
    const [pRes, eRes] = await Promise.all([
      supabase
        .from('profiles')
        .update({ full_name: empName.trim(), phone: empPhone.trim() })
        .eq('id', user.id),
      employeeRecord
        ? supabase
            .from('employees')
            .update({ full_name: empName.trim(), phone: empPhone.trim() })
            .eq('user_id', user.id)
        : Promise.resolve({ error: null }),
    ]);

    if (pRes.error || eRes.error) {
      setFeedback({
        type: 'err',
        text: pRes.error?.message || eRes.error?.message || 'Update failed',
      });
      return;
    }
    await refreshAuth();
    setFeedback({ type: 'ok', text: 'Staff profile updated.' });
  };

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      const matchStatus =
        orderStatusFilter === 'All' || o.order_status === orderStatusFilter;
      const matchSearch =
        !q ||
        o.order_number.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_phone.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [orders, orderStatusFilter, orderSearch]);

  const filteredReservations = useMemo(() => {
    return reservations.filter((r) => {
      const matchDate = !resDateFilter || r.reservation_date === resDateFilter;
      const matchStatus =
        resStatusFilter === 'All' || r.reservation_status === resStatusFilter;
      return matchDate && matchStatus;
    });
  }, [reservations, resDateFilter, resStatusFilter]);

  const navItems: DashboardNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    {
      id: 'orders',
      label: 'Orders',
      icon: ShoppingBag,
      badge: stats.pendingOrders,
    },
    {
      id: 'reservations',
      label: 'Table Bookings',
      icon: Calendar,
      badge: stats.pendingReservations,
    },
    { id: 'menu', label: 'Menu Availability', icon: UtensilsCrossed },
    {
      id: 'inventory',
      label: 'Inventory',
      icon: Boxes,
      badge: stats.lowStockItems.length + stats.outOfStockMenu,
    },
    {
      id: 'enquiries',
      label: 'Enquiries',
      icon: MessageSquare,
      badge: enquiries.filter((e) => e.status === 'Open').length,
    },
    { id: 'profile', label: 'Employee Profile', icon: UserCheck },
  ];

  return (
    <DashboardShell
      title="Employee Operations Dashboard"
      roleLabel="Staff Operations"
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

      {/* Low Stock Notification Banner */}
      {(stats.lowStockItems.length > 0 || stats.outOfStockMenu > 0) && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Inventory Alert:</strong> {stats.outOfStockMenu} out-of-stock
              and {stats.lowStockItems.length} low-stock item(s) need attention.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('inventory')}
            className="text-xs font-semibold text-amber-900 underline cursor-pointer"
          >
            Manage Inventory →
          </button>
        </div>
      )}

      {/* A. OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Today's Orders", value: stats.todaysOrders },
              { label: 'Pending Orders', value: stats.pendingOrders },
              { label: 'Preparing Orders', value: stats.preparingOrders },
              { label: 'Completed Orders', value: stats.completedOrders },
              { label: "Today's Reservations", value: stats.todaysReservations },
              { label: 'Pending Reservations', value: stats.pendingReservations },
              { label: 'Available Menu Items', value: stats.availableMenu },
              { label: 'Out-of-Stock Items', value: stats.outOfStockMenu },
            ].map((card) => (
              <div
                key={card.label}
                className="bg-white rounded-3xl border border-[#EADCC8] p-5 shadow-xs"
              >
                <p className="text-xs text-[#5C3A2E]/80 font-medium">
                  {card.label}
                </p>
                <p className="font-display text-3xl font-bold text-[#302019] mt-2">
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold text-[#302019]">
                  Recent Active Orders
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-semibold text-[#B77945] cursor-pointer"
                >
                  View All →
                </button>
              </div>
              <div className="space-y-3">
                {orders.slice(0, 5).map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between p-3 rounded-2xl bg-[#FFF7EB]/70 border border-[#EADCC8]/70 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#302019]">
                        {o.order_number} · {o.customer_name}
                      </p>
                      <p className="text-[#5C3A2E]/80">
                        {o.order_type} · ₹{Number(o.total_amount).toFixed(2)}
                      </p>
                    </div>
                    <StatusBadge status={o.order_status} />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold text-[#302019]">
                  Upcoming & Pending Table Bookings
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('reservations')}
                  className="text-xs font-semibold text-[#B77945] cursor-pointer"
                >
                  View All →
                </button>
              </div>
              <div className="space-y-3">
                {reservations
                  .filter(
                    (r) =>
                      r.reservation_status === 'Pending' ||
                      r.reservation_date >= today
                  )
                  .slice(0, 6)
                  .map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between p-3 rounded-2xl bg-[#FFF7EB]/70 border border-[#EADCC8]/70 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#302019]">
                          {r.reservation_date === today
                            ? 'TODAY'
                            : r.reservation_date}{' '}
                          · {r.reservation_time.slice(0, 5)} · {r.customer_name} (
                          {r.number_of_guests} guests)
                        </p>
                        <p className="text-[#5C3A2E]/80">
                          {r.reservation_number} · {r.phone}
                        </p>
                      </div>
                      <StatusBadge status={r.reservation_status} />
                    </div>
                  ))}
                {reservations.filter(
                  (r) =>
                    r.reservation_status === 'Pending' ||
                    r.reservation_date >= today
                ).length === 0 && (
                  <p className="text-xs text-[#5C3A2E]/75 py-4">
                    No upcoming or pending table bookings yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* B. ORDER MANAGEMENT */}
      {activeTab === 'orders' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#5C3A2E]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search order ID, name, phone..."
                className="pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#EADCC8] text-xs sm:text-sm w-full sm:w-72"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                'All',
                'Pending',
                'Accepted',
                'Preparing',
                'Ready for Pickup',
                'Out for Delivery',
                'Completed',
                'Cancelled',
              ].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setOrderStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                    orderStatusFilter === st
                      ? 'bg-[#302019] text-[#FFF7EB]'
                      : 'bg-white border border-[#EADCC8] text-[#5C3A2E]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredOrders.map((ord) => {
              const totalQty =
                ord.order_items?.reduce((s, i) => s + i.quantity, 0) ?? 0;
              const isTerminal = ['Completed', 'Cancelled'].includes(
                ord.order_status
              );

              return (
                <div
                  key={ord.id}
                  className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-5 sm:p-6 shadow-xs space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h3 className="font-display text-lg font-bold text-[#302019]">
                          {ord.order_number}
                        </h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FFF7EB] border border-[#EADCC8] text-[11px] font-semibold text-[#5C3A2E]">
                          {ord.order_type}
                        </span>
                      </div>
                      <p className="text-xs text-[#5C3A2E] mt-1">
                        <strong>{ord.customer_name}</strong> · {ord.customer_phone} ·{' '}
                        {new Date(ord.created_at).toLocaleString()}
                      </p>
                      {ord.delivery_address && (
                        <p className="text-xs text-[#5C3A2E]/85 mt-1">
                          Delivery ({ord.delivery_zone}): {ord.delivery_address}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <StatusBadge status={ord.payment_status} />
                      <StatusBadge status={ord.order_status} />
                    </div>
                  </div>

                  {/* Items */}
                  <div className="bg-[#FFF7EB]/70 rounded-2xl p-3.5 text-xs space-y-1.5">
                    {ord.order_items?.map((oi) => (
                      <div key={oi.id} className="flex justify-between">
                        <span>
                          {oi.quantity} × {oi.item_name}
                        </span>
                        <span className="font-semibold">
                          ₹{Number(oi.subtotal).toFixed(2)}
                        </span>
                      </div>
                    ))}
                    <div className="pt-2 border-t border-[#EADCC8] flex justify-between font-bold text-[#302019]">
                      <span>{totalQty} item(s) · {ord.payment_method}</span>
                      <span>Total: ₹{Number(ord.total_amount).toFixed(2)}</span>
                    </div>
                  </div>

                  {ord.special_instructions && (
                    <p className="text-xs text-[#5C3A2E] bg-amber-50/70 border border-amber-200/70 rounded-xl px-3.5 py-2">
                      <strong>Instructions:</strong> {ord.special_instructions}
                    </p>
                  )}

                  {/* Actions */}
                  {!isTerminal && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {ord.order_status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => handleOrderAction(ord.id, 'Accepted')}
                          className="px-3.5 py-1.5 rounded-full bg-[#302019] text-[#FFF7EB] text-xs font-medium cursor-pointer"
                        >
                          Accept Order
                        </button>
                      )}
                      {['Pending', 'Accepted'].includes(ord.order_status) && (
                        <button
                          type="button"
                          onClick={() => handleOrderAction(ord.id, 'Preparing')}
                          className="px-3.5 py-1.5 rounded-full bg-[#B77945] text-white text-xs font-medium cursor-pointer"
                        >
                          Mark Preparing
                        </button>
                      )}
                      {ord.order_type !== 'Delivery' &&
                        ['Accepted', 'Preparing'].includes(ord.order_status) && (
                          <button
                            type="button"
                            onClick={() =>
                              handleOrderAction(ord.id, 'Ready for Pickup')
                            }
                            className="px-3.5 py-1.5 rounded-full bg-indigo-700 text-white text-xs font-medium cursor-pointer"
                          >
                            Ready for Pickup
                          </button>
                        )}
                      {ord.order_type === 'Delivery' &&
                        ['Accepted', 'Preparing'].includes(ord.order_status) && (
                          <button
                            type="button"
                            onClick={() =>
                              handleOrderAction(ord.id, 'Out for Delivery')
                            }
                            className="px-3.5 py-1.5 rounded-full bg-purple-700 text-white text-xs font-medium cursor-pointer"
                          >
                            Out for Delivery
                          </button>
                        )}
                      <button
                        type="button"
                        onClick={() => handleOrderAction(ord.id, 'Completed')}
                        className="px-3.5 py-1.5 rounded-full bg-[#78866B] text-white text-xs font-medium cursor-pointer"
                      >
                        Mark Completed
                      </button>
                      {ord.payment_status === 'Pending' &&
                        ord.payment_method !== 'Online Payment' && (
                          <button
                            type="button"
                            onClick={() =>
                              handleOrderAction(
                                ord.id,
                                ord.order_status,
                                undefined,
                                true
                              )
                            }
                            className="px-3.5 py-1.5 rounded-full border border-emerald-300 text-emerald-800 text-xs font-medium cursor-pointer"
                          >
                            Mark Cash Paid
                          </button>
                        )}
                      <button
                        type="button"
                        onClick={() => {
                          setReasonPrompt({
                            kind: 'order',
                            id: ord.id,
                            nextStatus: 'Cancelled',
                            label: `Reject / Cancel ${ord.order_number}`,
                          });
                          setReasonText('');
                        }}
                        className="px-3.5 py-1.5 rounded-full border border-red-200 text-red-700 text-xs font-medium cursor-pointer"
                      >
                        Reject / Cancel
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* C. TABLE BOOKING MANAGEMENT */}
      {activeTab === 'reservations' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                value={resDateFilter}
                onChange={(e) => setResDateFilter(e.target.value)}
                className="px-3.5 py-2 rounded-full bg-white border border-[#EADCC8] text-xs"
              />
              <button
                type="button"
                onClick={() => setResDateFilter(today)}
                className="px-3.5 py-2 rounded-full bg-[#FFF7EB] border border-[#EADCC8] text-xs font-medium cursor-pointer"
              >
                Today ({today})
              </button>
              {resDateFilter && (
                <button
                  type="button"
                  onClick={() => setResDateFilter('')}
                  className="text-xs text-[#B77945] underline cursor-pointer"
                >
                  Clear Date
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                'All',
                'Pending',
                'Confirmed',
                'Arrived',
                'Completed',
                'Rejected',
                'Cancelled',
              ].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setResStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                    resStatusFilter === st
                      ? 'bg-[#302019] text-[#FFF7EB]'
                      : 'bg-white border border-[#EADCC8] text-[#5C3A2E]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredReservations.map((res) => (
              <div
                key={res.id}
                className={`bg-white rounded-[1.75rem] border p-5 sm:p-6 shadow-xs space-y-3 ${
                  res.reservation_date === today
                    ? 'border-[#B77945]/60'
                    : 'border-[#EADCC8]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-display font-bold text-base text-[#302019]">
                      {res.reservation_number}
                    </span>
                    {res.reservation_date === today && (
                      <span className="ml-2 px-2 py-0.5 rounded-full bg-[#B77945] text-white text-[10px] font-semibold">
                        TODAY
                      </span>
                    )}
                  </div>
                  <StatusBadge status={res.reservation_status} />
                </div>

                <div className="text-xs space-y-1 text-[#5C3A2E]">
                  <p className="text-sm font-semibold text-[#302019]">
                    {res.customer_name} · {res.phone}
                  </p>
                  <p>
                    <strong>{res.reservation_date}</strong> at{' '}
                    <strong>{res.reservation_time.slice(0, 5)}</strong> ·{' '}
                    {res.number_of_guests} Guests ({res.occasion})
                  </p>
                  {res.special_requests && (
                    <p className="bg-[#FFF7EB] p-2.5 rounded-xl mt-2">
                      Note: {res.special_requests}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  {res.reservation_status === 'Pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          handleReservationAction(res.id, 'Confirmed')
                        }
                        className="px-3.5 py-1.5 rounded-full bg-[#78866B] text-white text-xs font-medium cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReasonPrompt({
                            kind: 'reservation',
                            id: res.id,
                            nextStatus: 'Rejected',
                            label: `Reject ${res.reservation_number}`,
                          });
                          setReasonText('');
                        }}
                        className="px-3.5 py-1.5 rounded-full border border-red-200 text-red-700 text-xs font-medium cursor-pointer"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {res.reservation_status === 'Confirmed' && (
                    <button
                      type="button"
                      onClick={() => handleReservationAction(res.id, 'Arrived')}
                      className="px-3.5 py-1.5 rounded-full bg-[#302019] text-white text-xs font-medium cursor-pointer"
                    >
                      Mark Arrived
                    </button>
                  )}
                  {['Confirmed', 'Arrived'].includes(res.reservation_status) && (
                    <button
                      type="button"
                      onClick={() => handleReservationAction(res.id, 'Completed')}
                      className="px-3.5 py-1.5 rounded-full bg-[#5C3A2E] text-white text-xs font-medium cursor-pointer"
                    >
                      Mark Completed
                    </button>
                  )}
                  {['Pending', 'Confirmed'].includes(res.reservation_status) && (
                    <button
                      type="button"
                      onClick={() => {
                        setReasonPrompt({
                          kind: 'reservation',
                          id: res.id,
                          nextStatus: 'Cancelled',
                          label: `Cancel ${res.reservation_number}`,
                        });
                        setReasonText('');
                      }}
                      className="px-3.5 py-1.5 rounded-full border border-red-200 text-red-700 text-xs font-medium cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* D. MENU AVAILABILITY MANAGEMENT */}
      {activeTab === 'menu' && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-[#EADCC8] p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#5C3A2E]">
              Categories: {categories.map((c) => c.name).join(' · ')}
            </p>
            <span className="text-[11px] text-[#78866B] font-medium">
              Staff permission: availability & stock status only (prices managed by Admin)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {menuItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 rounded-2xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] uppercase tracking-wider text-[#78866B] font-semibold">
                      {item.category}
                    </span>
                    <h3 className="font-display text-base font-bold text-[#302019] truncate">
                      {item.name}
                    </h3>
                    <p className="text-xs text-[#5C3A2E] mt-0.5">
                      ₹{item.price} · Stock:{' '}
                      <strong>
                        {formatInventoryQuantity(item.stock_quantity, item.unit_type)}
                      </strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#EADCC8]/70">
                  <StatusBadge status={item.availability} />
                  <select
                    value={item.availability}
                    onChange={(e) =>
                      handleUpdateMenuAvailability(
                        item,
                        e.target.value as AvailabilityStatus
                      )
                    }
                    className="px-3 py-1.5 rounded-full bg-[#FFF7EB] border border-[#EADCC8] text-xs font-medium text-[#302019]"
                  >
                    <option value="In Stock">In Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                    <option value="Temporarily Unavailable">
                      Temporarily Unavailable
                    </option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* E. INVENTORY MANAGEMENT */}
      {activeTab === 'inventory' && (
        <div className="space-y-7">
          {/* Add Product Header & Collapsible Form */}
          <div className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[#302019]">
                  Café Inventory & Products ({menuItems.length})
                </h2>
                <p className="text-xs text-[#5C3A2E]/80 mt-0.5">
                  Add new products, update stock counts, or remove discontinued items.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddProduct((v) => !v)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#302019] hover:bg-[#5C3A2E] text-[#FFF7EB] text-xs font-medium cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{showAddProduct ? 'Close Form' : 'Add Product'}</span>
              </button>
            </div>

            {showAddProduct && (
              <form
                onSubmit={handleAddInventoryProduct}
                noValidate
                className="mt-5 pt-5 border-t border-[#EADCC8] space-y-4"
              >
                {addFormError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{addFormError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                      Product Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={newProdName}
                      onChange={(e) => setNewProdName(e.target.value)}
                      placeholder="Enter product name"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs sm:text-sm focus:outline-none focus:border-[#B77945]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                      Product Category <span className="text-red-600">*</span>
                    </label>
                    <select
                      required
                      value={newProdCatId}
                      onChange={(e) => setNewProdCatId(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs sm:text-sm focus:outline-none focus:border-[#B77945]"
                    >
                      <option value="" disabled>
                        Select product category
                      </option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                      Price (₹) <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      step="0.01"
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(e.target.value)}
                      placeholder="Enter product price (₹)"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs sm:text-sm focus:outline-none focus:border-[#B77945]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                      Available Quantity <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      step="1"
                      value={newProdStock}
                      onChange={(e) => setNewProdStock(e.target.value)}
                      placeholder="Enter available quantity"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs sm:text-sm focus:outline-none focus:border-[#B77945]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                      Unit / Packaging Type <span className="text-red-600">*</span>
                    </label>
                    <select
                      required
                      value={newProdUnitType}
                      onChange={(e) => setNewProdUnitType(e.target.value as UnitType)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs sm:text-sm focus:outline-none focus:border-[#B77945]"
                    >
                      <option value="" disabled>
                        Select unit (kg, g, litre, ml, packet, piece, etc.)
                      </option>
                      {UNIT_TYPE_OPTIONS.map((u) => (
                        <option key={u.value} value={u.value}>
                          {u.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                      Food Type
                    </label>
                    <select
                      value={newProdFoodType}
                      onChange={(e) => setNewProdFoodType(e.target.value as FoodType)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs sm:text-sm focus:outline-none focus:border-[#B77945]"
                    >
                      <option value="Veg">Veg</option>
                      <option value="Eggless">Eggless</option>
                      <option value="Non-Veg">Non-Veg</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                      Low-Stock Threshold
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={newProdThreshold}
                      onChange={(e) => setNewProdThreshold(e.target.value)}
                      placeholder="e.g., 5"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs sm:text-sm focus:outline-none focus:border-[#B77945]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                      Product Photo
                    </label>
                    <select
                      value={newProdImage}
                      onChange={(e) => setNewProdImage(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs sm:text-sm focus:outline-none focus:border-[#B77945]"
                    >
                      <option value="/images/caramel-hazelnut-latte.jpg">Caramel Hazelnut Latte Photo</option>
                      <option value="/images/iced-mocha.jpg">Iced Mocha Photo</option>
                      <option value="/images/coffee-latte.jpg">Cappuccino / Coffee Photo</option>
                      <option value="/images/oreo-shake.jpg">Belgian Oreo Shake Photo</option>
                      <option value="/images/peach-mint-cooler.jpg">Peach Mint Cooler Photo</option>
                      <option value="/images/biscoff-frappe.jpg">Biscoff Frappe Photo</option>
                      <option value="/images/cafe-bites.jpg">Pesto Panini Photo</option>
                      <option value="/images/peri-peri-fries.jpg">Peri-Peri Fries Photo</option>
                      <option value="/images/truffle-mushroom-croissant.jpg">Truffle Mushroom Croissant Photo</option>
                      <option value="/images/desserts-waffle.jpg">Belgian Waffle Photo</option>
                      <option value="/images/biscoff-brownie.jpg">Biscoff Brownie Photo</option>
                      <option value="/images/almond-croissant.jpg">Almond Croissant Photo</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                      Description (optional)
                    </label>
                    <input
                      type="text"
                      value={newProdDesc}
                      onChange={(e) => setNewProdDesc(e.target.value)}
                      placeholder="Enter product description (optional)"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs sm:text-sm focus:outline-none focus:border-[#B77945]"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddProduct(false);
                      setAddFormError(null);
                    }}
                    className="px-5 py-2.5 rounded-full border border-[#EADCC8] text-[#5C3A2E] text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={addingProduct}
                    className="px-6 py-2.5 rounded-full bg-[#5C3A2E] hover:bg-[#302019] disabled:opacity-60 text-[#FFF7EB] text-xs font-medium cursor-pointer"
                  >
                    {addingProduct ? 'Adding Product…' : 'Save New Product'}
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="bg-white rounded-[1.75rem] border border-[#EADCC8] overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#FFF7EB] border-b border-[#EADCC8] text-[#5C3A2E]">
                <tr>
                  <th className="p-4 font-semibold">Product & Packaging</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold">Quick Qty</th>
                  <th className="p-4 font-semibold">Last Updated</th>
                  <th className="p-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EADCC8]/60">
                {menuItems.map((item) => {
                  const isLow = item.stock_quantity <= item.low_stock_threshold;
                  return (
                    <tr key={item.id}>
                      <td className="p-4">
                        <p className="font-semibold text-[#302019]">
                          {item.name} –{' '}
                          <span className="text-[#B77945]">
                            {formatInventoryQuantity(
                              item.stock_quantity,
                              item.unit_type
                            )}
                          </span>
                        </p>
                        <p className="text-xs text-[#5C3A2E]">
                          ₹{item.price} · {item.category}
                        </p>
                        {isLow && (
                          <span className="text-[11px] text-amber-700 font-medium">
                            Low-stock warning (threshold {item.low_stock_threshold})
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <StatusBadge status={item.availability} />
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min={0}
                            value={stockDrafts[item.id] ?? item.stock_quantity}
                            onChange={(e) =>
                              setStockDrafts((prev) => ({
                                ...prev,
                                [item.id]: Math.max(0, Number(e.target.value)),
                              }))
                            }
                            className="w-20 px-3 py-1.5 rounded-xl bg-[#FFF7EB] border border-[#EADCC8] text-xs font-semibold"
                          />
                          <span className="text-xs text-[#5C3A2E]/80">
                            {item.unit_type || 'Piece'}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 text-xs text-[#5C3A2E]/80">
                        {item.updated_at
                          ? new Date(item.updated_at).toLocaleString()
                          : '—'}
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleUpdateStock(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#5C3A2E] text-white text-xs font-medium hover:bg-[#302019] cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>Save</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingInventoryItem(item)}
                            aria-label={`Edit ${item.name}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#EADCC8] bg-white text-[#302019] hover:border-[#B77945] text-xs font-medium cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3 text-[#B77945]" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveInventoryProduct(item)}
                            aria-label={`Remove ${item.name} from inventory`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-red-200 text-red-700 hover:bg-red-50 text-xs font-medium cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-6">
            <h3 className="font-display text-lg font-bold text-[#302019] mb-4">
              Recent Inventory Logs
            </h3>
            <div className="space-y-2.5 text-xs">
              {inventoryLogs.slice(0, 12).map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#FFF7EB]/60"
                >
                  <span>
                    <strong>{log.menu_items?.name ?? 'Menu Item'}</strong>:{' '}
                    {log.previous_quantity} → <strong>{log.updated_quantity}</strong>{' '}
                    ({log.change_reason})
                  </span>
                  <span className="text-[#5C3A2E]/70">
                    {new Date(log.created_at).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* F. CUSTOMER ENQUIRIES */}
      {activeTab === 'enquiries' && (
        <div className="space-y-4">
          {enquiries.length === 0 ? (
            <div className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-10 text-center text-sm text-[#5C3A2E]">
              No customer enquiries yet.
            </div>
          ) : (
            enquiries.map((enq) => (
              <div
                key={enq.id}
                className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#302019]">
                      {enq.subject}
                    </h3>
                    <p className="text-xs text-[#5C3A2E]">
                      {enq.customer_name} · {enq.phone}{' '}
                      {enq.email ? `· ${enq.email}` : ''}
                    </p>
                  </div>
                  <StatusBadge status={enq.status} />
                </div>
                <p className="text-sm text-[#302019] bg-[#FFF7EB]/70 p-3.5 rounded-2xl">
                  {enq.message}
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={enquiryDrafts[enq.id] ?? enq.staff_response ?? ''}
                    onChange={(e) =>
                      setEnquiryDrafts((p) => ({ ...p, [enq.id]: e.target.value }))
                    }
                    placeholder="Record staff response / contact note..."
                    className="flex-1 px-4 py-2 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleUpdateEnquiry(enq, 'In Progress')}
                    className="px-4 py-2 rounded-full border border-[#EADCC8] text-xs font-medium cursor-pointer"
                  >
                    In Progress
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateEnquiry(enq, 'Resolved')}
                    className="px-4 py-2 rounded-full bg-[#78866B] text-white text-xs font-medium cursor-pointer"
                  >
                    Mark Resolved
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* G. EMPLOYEE PROFILE */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleSaveEmployeeProfile}
            className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-6 space-y-4"
          >
            <h3 className="font-display text-xl font-bold text-[#302019]">
              Staff Identity & Details
            </h3>
            <div className="text-xs bg-[#FFF7EB] p-4 rounded-2xl border border-[#EADCC8] space-y-1">
              <p>
                <strong>Employee ID:</strong>{' '}
                {employeeRecord?.employee_code ?? 'Assigned Staff'}
              </p>
              <p>
                <strong>Designation:</strong>{' '}
                {employeeRecord?.designation ?? 'Café Staff'}
              </p>
              <p>
                <strong>Email:</strong> {profile?.email}
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={empName}
                onChange={(e) => setEmpName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={empPhone}
                onChange={(e) => setEmpPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-[#5C3A2E] text-white text-xs font-medium cursor-pointer"
            >
              Update Details
            </button>
          </form>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (newPassword.length < 6) return;
              const { error } = await updatePassword(newPassword);
              if (error) setFeedback({ type: 'err', text: error });
              else {
                setNewPassword('');
                setFeedback({ type: 'ok', text: 'Password updated!' });
              }
            }}
            className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-6 space-y-4 self-start"
          >
            <h3 className="font-display text-xl font-bold text-[#302019]">
              Password Security
            </h3>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 6 chars)"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
            />
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-[#302019] text-white text-xs font-medium cursor-pointer"
            >
              Change Password
            </button>
          </form>
        </div>
      )}

      {/* Edit Inventory Product Modal */}
      <InventoryEditModal
        item={editingInventoryItem}
        categories={categories}
        onClose={() => setEditingInventoryItem(null)}
        onSaved={async (updatedName) => {
          setFeedback({
            type: 'ok',
            text: `Updated "${updatedName}" successfully.`,
          });
          await refreshMenuAndSettings();
          await loadOperationalData();
        }}
      />

      {/* Reason Dialog */}
      {reasonPrompt && (
        <div
          className="fixed inset-0 z-50 bg-[#302019]/70 flex items-center justify-center p-4"
          onClick={() => setReasonPrompt(null)}
        >
          <div
            className="bg-[#FFF7EB] border border-[#EADCC8] rounded-3xl max-w-md w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-xl font-bold text-[#302019]">
              {reasonPrompt.label}
            </h3>
            <textarea
              rows={3}
              required
              value={reasonText}
              onChange={(e) => setReasonText(e.target.value)}
              placeholder="Enter reason for customer / audit log..."
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReasonPrompt(null)}
                className="px-4 py-2 rounded-full border border-[#EADCC8] text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (reasonPrompt.kind === 'order') {
                    await handleOrderAction(
                      reasonPrompt.id,
                      reasonPrompt.nextStatus as OrderStatus,
                      reasonText
                    );
                  } else {
                    await handleReservationAction(
                      reasonPrompt.id,
                      reasonPrompt.nextStatus as ReservationStatus,
                      reasonText
                    );
                  }
                  setReasonPrompt(null);
                }}
                className="px-5 py-2 rounded-full bg-red-700 text-white text-xs font-medium cursor-pointer"
              >
                Confirm {reasonPrompt.nextStatus}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
};

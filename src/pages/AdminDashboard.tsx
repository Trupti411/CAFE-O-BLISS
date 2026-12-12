import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  UtensilsCrossed,
  ShoppingBag,
  Calendar,
  Boxes,
  BarChart3,
  Plus,
  CheckCircle2,
  AlertCircle,
  Upload,
  Trash2,
  Edit3,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useCafeData } from '../context/CafeDataContext';
import { DashboardShell, DashboardNavItem } from '../components/DashboardShell';
import { StatusBadge } from '../components/StatusBadge';
import { InventoryEditModal } from '../components/InventoryEditModal';
import {
  AvailabilityStatus,
  EmployeeRecord,
  FoodType,
  InventoryLogRecord,
  MenuCategoryRecord,
  MenuItem,
  OrderRecord,
  ReservationRecord,
  UNIT_TYPE_OPTIONS,
  UnitType,
  formatInventoryQuantity,
} from '../types/cafe';

function getTodayIST() {
  const now = new Date();
  return new Date(now.getTime() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export const AdminDashboard: React.FC = () => {
  const { menuItems, categories, settings, refreshMenuAndSettings } =
    useCafeData();

  const [activeTab, setActiveTab] = useState('overview');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [employeeRoles, setEmployeeRoles] = useState<Record<string, string>>({});
  const [customerCount, setCustomerCount] = useState(0);
  const [inventoryLogs, setInventoryLogs] = useState<InventoryLogRecord[]>([]);
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  // Employee creation form
  const [empEmail, setEmpEmail] = useState('');
  const [empPassword, setEmpPassword] = useState('');
  const [empName, setEmpName] = useState('');
  const [empPhone, setEmpPhone] = useState('');
  const [empDesignation, setEmpDesignation] = useState('Barista & Floor Staff');
  const [empInviteMode, setEmpInviteMode] = useState(false);
  const [creatingEmp, setCreatingEmp] = useState(false);

  // Category creation
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  // Menu item creation / editing
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingInventoryItem, setEditingInventoryItem] = useState<MenuItem | null>(null);
  const [itemName, setItemName] = useState('');
  const [itemCategoryId, setItemCategoryId] = useState('');
  const [itemDesc, setItemDesc] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemImage, setItemImage] = useState('/images/caramel-hazelnut-latte.jpg');
  const [itemFoodType, setItemFoodType] = useState<FoodType>('Veg');
  const [itemStock, setItemStock] = useState('');
  const [itemUnitType, setItemUnitType] = useState<UnitType>('Piece');
  const [itemThreshold, setItemThreshold] = useState('5');
  const [itemAvailability, setItemAvailability] =
    useState<AvailabilityStatus>('In Stock');
  const [itemPrepTime, setItemPrepTime] = useState('8 mins');
  const [uploadingImg, setUploadingImg] = useState(false);

  // Filters
  const [orderDateFilter, setOrderDateFilter] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');

  // Cafe settings form
  const [openTime, setOpenTime] = useState(settings.opening_time.slice(0, 5));
  const [closeTime, setCloseTime] = useState(settings.closing_time.slice(0, 5));
  const [capacity, setCapacity] = useState(String(settings.table_capacity));
  const [slotsText, setSlotsText] = useState(
    settings.reservation_slots.join(', ')
  );
  const [autoConfirm, setAutoConfirm] = useState(
    settings.auto_confirm_reservations
  );
  const [deliveryEnabled, setDeliveryEnabled] = useState(
    settings.delivery_enabled
  );
  const [zonesText, setZonesText] = useState(settings.delivery_zones.join(', '));
  const [deliveryCharge, setDeliveryCharge] = useState(
    String(settings.delivery_charge)
  );
  const [taxRate, setTaxRate] = useState(String(settings.tax_rate_percent));

  useEffect(() => {
    setOpenTime(settings.opening_time.slice(0, 5));
    setCloseTime(settings.closing_time.slice(0, 5));
    setCapacity(String(settings.table_capacity));
    setSlotsText(settings.reservation_slots.join(', '));
    setAutoConfirm(settings.auto_confirm_reservations);
    setDeliveryEnabled(settings.delivery_enabled);
    setZonesText(settings.delivery_zones.join(', '));
    setDeliveryCharge(String(settings.delivery_charge));
    setTaxRate(String(settings.tax_rate_percent));
  }, [settings]);

  useEffect(() => {
    if (!itemCategoryId && categories.length > 0) {
      setItemCategoryId(categories[0].id);
    }
  }, [categories, itemCategoryId]);

  const loadAdminData = useCallback(async () => {
    const [ordRes, resRes, empRes, roleRes, invRes] = await Promise.all([
      supabase
        .from('orders')
        .select('*, order_items(*)')
        .order('created_at', { ascending: false })
        .limit(300),
      supabase
        .from('reservations')
        .select('*')
        .order('reservation_date', { ascending: false })
        .order('reservation_time', { ascending: false })
        .limit(300),
      supabase
        .from('employees')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase.from('user_roles').select('user_id, role, is_active'),
      supabase
        .from('inventory_logs')
        .select('*, menu_items(name)')
        .order('created_at', { ascending: false })
        .limit(60),
    ]);

    if (ordRes.data) setOrders(ordRes.data as OrderRecord[]);
    if (resRes.data) setReservations(resRes.data as ReservationRecord[]);
    if (empRes.data) setEmployees(empRes.data as EmployeeRecord[]);
    if (invRes.data) setInventoryLogs(invRes.data as InventoryLogRecord[]);

    if (roleRes.data) {
      const custs = roleRes.data.filter((r) => r.role === 'customer');
      setCustomerCount(custs.length);
      const roleMap: Record<string, string> = {};
      roleRes.data.forEach((r) => {
        roleMap[r.user_id] = r.role;
      });
      setEmployeeRoles(roleMap);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
    const channel = supabase
      .channel('admin-live-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => loadAdminData()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reservations' },
        () => loadAdminData()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'employees' },
        () => loadAdminData()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'inventory_logs' },
        () => loadAdminData()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadAdminData]);

  const today = getTodayIST();

  const metrics = useMemo(() => {
    const todaysOrders = orders.filter((o) => o.created_at.slice(0, 10) === today);
    const pendingRes = reservations.filter(
      (r) => r.reservation_status === 'Pending'
    );

    // Strictly verified revenue: paid & not cancelled
    const verifiedOrders = orders.filter(
      (o) => o.payment_status === 'Paid' && o.order_status !== 'Cancelled'
    );
    const verifiedRevenue = verifiedOrders.reduce(
      (sum, o) => sum + Number(o.total_amount),
      0
    );

    // Best-selling items from non-cancelled orders
    const itemSales: Record<string, { name: string; qty: number; rev: number }> =
      {};
    orders
      .filter((o) => o.order_status !== 'Cancelled')
      .forEach((o) => {
        o.order_items?.forEach((oi) => {
          if (!itemSales[oi.item_name]) {
            itemSales[oi.item_name] = { name: oi.item_name, qty: 0, rev: 0 };
          }
          itemSales[oi.item_name].qty += oi.quantity;
          itemSales[oi.item_name].rev += Number(oi.subtotal);
        });
      });

    const bestSellers = Object.values(itemSales)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 6);

    const lowStock = menuItems.filter(
      (m) => m.stock_quantity <= m.low_stock_threshold
    );

    const nowMs = Date.now();
    const weekAgo = nowMs - 7 * 24 * 60 * 60 * 1000;
    const monthAgo = nowMs - 30 * 24 * 60 * 60 * 1000;

    const weeklyOrders = orders.filter(
      (o) => new Date(o.created_at).getTime() >= weekAgo
    );
    const monthlyOrders = orders.filter(
      (o) => new Date(o.created_at).getTime() >= monthAgo
    );

    return {
      totalOrders: orders.length,
      todaysOrders: todaysOrders.length,
      totalReservations: reservations.length,
      pendingReservations: pendingRes.length,
      totalCustomers: customerCount,
      totalEmployees: employees.length,
      verifiedRevenue,
      verifiedCount: verifiedOrders.length,
      bestSellers,
      lowStock,
      weeklyOrdersCount: weeklyOrders.length,
      monthlyOrdersCount: monthlyOrders.length,
    };
  }, [orders, reservations, customerCount, employees, menuItems, today]);

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setCreatingEmp(true);
    try {
      const { data, error } = await supabase.functions.invoke(
        'admin-manage-users',
        {
          body: {
            action: 'create_employee',
            email: empEmail.trim(),
            password: empInviteMode ? undefined : empPassword,
            invite: empInviteMode,
            full_name: empName.trim(),
            phone: empPhone.trim(),
            designation: empDesignation.trim(),
          },
        }
      );

      if (error || data?.error) {
        setFeedback({
          type: 'err',
          text: data?.error || error?.message || 'Failed to create employee',
        });
        return;
      }

      setFeedback({
        type: 'ok',
        text: empInviteMode
          ? `Invitation sent to ${empEmail}`
          : `Employee account created for ${empName}`,
      });
      setEmpEmail('');
      setEmpPassword('');
      setEmpName('');
      setEmpPhone('');
      loadAdminData();
    } finally {
      setCreatingEmp(false);
    }
  };

  const handleToggleEmployee = async (emp: EmployeeRecord) => {
    setFeedback(null);
    const { data, error } = await supabase.functions.invoke(
      'admin-manage-users',
      {
        body: {
          action: 'update_employee',
          employee_id: emp.id,
          is_active: !emp.is_active,
        },
      }
    );
    if (error || data?.error) {
      setFeedback({
        type: 'err',
        text: data?.error || error?.message || 'Could not update employee',
      });
      return;
    }
    setFeedback({
      type: 'ok',
      text: `${emp.full_name} access ${!emp.is_active ? 'activated' : 'revoked'}.`,
    });
    loadAdminData();
  };

  const handlePromoteRole = async (
    emp: EmployeeRecord,
    nextRole: 'employee' | 'admin'
  ) => {
    setFeedback(null);
    const { data, error } = await supabase.functions.invoke(
      'admin-manage-users',
      {
        body: {
          action: 'update_employee',
          employee_id: emp.id,
          role: nextRole,
        },
      }
    );
    if (error || data?.error) {
      setFeedback({
        type: 'err',
        text: data?.error || error?.message || 'Role update failed',
      });
      return;
    }
    setFeedback({
      type: 'ok',
      text: `${emp.full_name} role updated to ${nextRole}.`,
    });
    loadAdminData();
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setFeedback(null);
    const { error } = await supabase.from('menu_categories').insert({
      name: newCatName.trim(),
      description: newCatDesc.trim(),
      display_order: categories.length + 1,
      is_active: true,
    });
    if (error) {
      setFeedback({ type: 'err', text: error.message });
      return;
    }
    setNewCatName('');
    setNewCatDesc('');
    setFeedback({ type: 'ok', text: 'Category created!' });
    refreshMenuAndSettings();
  };

  const handleMenuImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `items/item-${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from('menu-images')
      .upload(path, file, { upsert: true });
    if (error) {
      setUploadingImg(false);
      setFeedback({ type: 'err', text: error.message });
      return;
    }
    const { data } = supabase.storage.from('menu-images').getPublicUrl(path);
    setItemImage(data.publicUrl);
    setUploadingImg(false);
  };

  const resetMenuForm = () => {
    setEditingItemId(null);
    setItemName('');
    setItemDesc('');
    setItemPrice('');
    setItemImage('/images/caramel-hazelnut-latte.jpg');
    setItemFoodType('Veg');
    setItemStock('');
    setItemUnitType('Piece');
    setItemThreshold('5');
    setItemAvailability('In Stock');
    setItemPrepTime('8 mins');
  };

  const handleSaveMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!itemName.trim()) {
      setFeedback({ type: 'err', text: 'Product name is required.' });
      return;
    }
    const payload = {
      name: itemName.trim(),
      category_id: itemCategoryId,
      description: itemDesc.trim(),
      price: Math.max(0, Number(itemPrice || 0)),
      image_url: itemImage.trim() || '/images/coffee-latte.jpg',
      food_type: itemFoodType,
      stock_quantity: Math.max(0, Number(itemStock || 0)),
      unit_type: itemUnitType,
      low_stock_threshold: Math.max(0, Number(itemThreshold || 5)),
      availability: itemAvailability,
      prep_time: itemPrepTime.trim() || '10 mins',
      is_active: true,
    };

    const { error } = editingItemId
      ? await supabase.from('menu_items').update(payload).eq('id', editingItemId)
      : await supabase.from('menu_items').insert(payload);

    if (error) {
      setFeedback({ type: 'err', text: error.message });
      return;
    }
    setFeedback({
      type: 'ok',
      text: editingItemId ? 'Menu item updated!' : 'New menu item added!',
    });
    resetMenuForm();
    refreshMenuAndSettings();
  };

  const handleDeleteMenuItem = async (item: MenuItem) => {
    setFeedback(null);
    const { error } = await supabase
      .from('menu_items')
      .update({ is_active: false, availability: 'Temporarily Unavailable' })
      .eq('id', item.id);
    if (error) {
      setFeedback({ type: 'err', text: error.message });
      return;
    }
    setFeedback({ type: 'ok', text: `${item.name} deactivated from menu.` });
    refreshMenuAndSettings();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const parsedSlots = slotsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedZones = zonesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const { error } = await supabase
      .from('cafe_settings')
      .update({
        opening_time: openTime.length === 5 ? `${openTime}:00` : openTime,
        closing_time: closeTime.length === 5 ? `${closeTime}:00` : closeTime,
        table_capacity: Math.max(1, Number(capacity)),
        reservation_slots: parsedSlots,
        auto_confirm_reservations: autoConfirm,
        delivery_enabled: deliveryEnabled,
        delivery_zones: parsedZones,
        delivery_charge: Math.max(0, Number(deliveryCharge)),
        tax_rate_percent: Math.max(0, Number(taxRate)),
      })
      .eq('id', 1);

    if (error) {
      setFeedback({ type: 'err', text: error.message });
      return;
    }
    setFeedback({ type: 'ok', text: 'Café settings updated!' });
    refreshMenuAndSettings();
  };

  const navItems: DashboardNavItem[] = [
    { id: 'overview', label: 'Business Overview', icon: LayoutDashboard },
    {
      id: 'employees',
      label: 'Employees',
      icon: Users,
      badge: employees.length,
    },
    { id: 'menu', label: 'Menu & Categories', icon: UtensilsCrossed },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: orders.length },
    {
      id: 'reservations',
      label: 'Reservations & Hours',
      icon: Calendar,
      badge: metrics.pendingReservations,
    },
    {
      id: 'inventory',
      label: 'Inventory',
      icon: Boxes,
      badge: metrics.lowStock.length,
    },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ];

  const filteredOrders = orders.filter((o) => {
    const matchDate =
      !orderDateFilter || o.created_at.slice(0, 10) === orderDateFilter;
    const matchStatus =
      orderStatusFilter === 'All' || o.order_status === orderStatusFilter;
    return matchDate && matchStatus;
  });

  return (
    <DashboardShell
      title="Admin & Owner Console"
      roleLabel="Owner · Full Control"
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

      {/* A. BUSINESS OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Orders', value: metrics.totalOrders },
              { label: "Today's Orders", value: metrics.todaysOrders },
              { label: 'Total Reservations', value: metrics.totalReservations },
              {
                label: 'Pending Reservations',
                value: metrics.pendingReservations,
              },
              { label: 'Total Customers', value: metrics.totalCustomers },
              { label: 'Total Employees', value: metrics.totalEmployees },
              {
                label: 'Verified Revenue',
                value: `₹${metrics.verifiedRevenue.toFixed(0)}`,
              },
              { label: 'Low-Stock Products', value: metrics.lowStock.length },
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
              <h2 className="font-display text-xl font-bold text-[#302019] mb-4">
                Best-Selling Menu Items
              </h2>
              {metrics.bestSellers.length === 0 ? (
                <p className="text-xs text-[#5C3A2E]/75">
                  No completed or active item sales recorded yet.
                </p>
              ) : (
                <div className="space-y-2.5 text-xs">
                  {metrics.bestSellers.map((bs) => (
                    <div
                      key={bs.name}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#FFF7EB]/70"
                    >
                      <span className="font-semibold text-[#302019]">
                        {bs.name}
                      </span>
                      <span>
                        {bs.qty} sold · ₹{bs.rev.toFixed(0)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-6">
              <h2 className="font-display text-xl font-bold text-[#302019] mb-4">
                Low-Stock Attention Needed
              </h2>
              {metrics.lowStock.length === 0 ? (
                <p className="text-xs text-[#78866B] font-medium">
                  All menu items are comfortably stocked.
                </p>
              ) : (
                <div className="space-y-2.5 text-xs">
                  {metrics.lowStock.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-amber-50 border border-amber-200/70"
                    >
                      <span className="font-semibold text-[#302019]">
                        {item.name}
                      </span>
                      <span className="font-bold text-amber-800">
                        {item.stock_quantity} left (min {item.low_stock_threshold})
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* B. EMPLOYEE MANAGEMENT */}
      {activeTab === 'employees' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          <form
            onSubmit={handleCreateEmployee}
            className="lg:col-span-5 bg-white rounded-[1.75rem] border border-[#EADCC8] p-6 space-y-4 self-start"
          >
            <h2 className="font-display text-xl font-bold text-[#302019]">
              Create / Invite Employee
            </h2>
            <p className="text-xs text-[#5C3A2E]/80">
              Creates a verified staff account via the secure{' '}
              <code>admin-manage-users</code> Edge Function.
            </p>
            <input
              type="text"
              required
              value={empName}
              onChange={(e) => setEmpName(e.target.value)}
              placeholder="Employee Full Name *"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
            />
            <input
              type="email"
              required
              value={empEmail}
              onChange={(e) => setEmpEmail(e.target.value)}
              placeholder="Employee Email *"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
            />
            <input
              type="tel"
              value={empPhone}
              onChange={(e) => setEmpPhone(e.target.value)}
              placeholder="Phone Number"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
            />
            <input
              type="text"
              value={empDesignation}
              onChange={(e) => setEmpDesignation(e.target.value)}
              placeholder="Designation (e.g., Head Barista)"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
            />

            <label className="flex items-center gap-2 text-xs text-[#5C3A2E] cursor-pointer">
              <input
                type="checkbox"
                checked={empInviteMode}
                onChange={(e) => setEmpInviteMode(e.target.checked)}
                className="accent-[#5C3A2E]"
              />
              <span>Send email invitation instead of setting initial password</span>
            </label>

            {!empInviteMode && (
              <input
                type="password"
                required
                minLength={6}
                value={empPassword}
                onChange={(e) => setEmpPassword(e.target.value)}
                placeholder="Initial Password (min 6 chars) *"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
              />
            )}

            <button
              type="submit"
              disabled={creatingEmp}
              className="w-full py-3 rounded-full bg-[#5C3A2E] hover:bg-[#302019] text-[#FFF7EB] text-sm font-medium cursor-pointer"
            >
              {creatingEmp ? 'Provisioning…' : 'Create Employee Account'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#302019]">
              Staff Roster & Activity ({employees.length})
            </h2>
            {employees.map((emp) => {
              const handledOrders = orders.filter(
                (o) => o.handled_by === emp.user_id
              ).length;
              const handledRes = reservations.filter(
                (r) => r.handled_by === emp.user_id
              ).length;
              const currentRole = employeeRoles[emp.user_id] ?? 'employee';

              return (
                <div
                  key={emp.id}
                  className="bg-white rounded-[1.5rem] border border-[#EADCC8] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display font-bold text-base text-[#302019]">
                        {emp.full_name}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-[#FFF7EB] border border-[#EADCC8] text-[10px] font-semibold">
                        {emp.employee_code}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          emp.is_active
                            ? 'bg-emerald-50 text-emerald-800'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {emp.is_active ? 'Active' : 'Revoked'}
                      </span>
                    </div>
                    <p className="text-xs text-[#5C3A2E] mt-1">
                      {emp.designation} · {emp.email}
                    </p>
                    <p className="text-[11px] text-[#78866B] mt-1">
                      Activity: {handledOrders} orders handled · {handledRes}{' '}
                      reservations handled · Role: <strong>{currentRole}</strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={currentRole}
                      onChange={(e) =>
                        handlePromoteRole(
                          emp,
                          e.target.value as 'employee' | 'admin'
                        )
                      }
                      className="px-3 py-1.5 rounded-full bg-[#FFF7EB] border border-[#EADCC8] text-xs font-medium"
                    >
                      <option value="employee">Employee</option>
                      <option value="admin">Admin</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleToggleEmployee(emp)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                        emp.is_active
                          ? 'border border-red-200 text-red-700 hover:bg-red-50'
                          : 'bg-[#78866B] text-white'
                      }`}
                    >
                      {emp.is_active ? 'Revoke' : 'Activate'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* C. MENU & CATEGORY MANAGEMENT */}
      {activeTab === 'menu' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
            {/* Add / Edit Item Form */}
            <form
              onSubmit={handleSaveMenuItem}
              className="lg:col-span-5 bg-white rounded-[1.75rem] border border-[#EADCC8] p-6 space-y-3.5 self-start"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#302019]">
                  {editingItemId ? 'Edit Menu Item' : 'Add Menu Item'}
                </h2>
                {editingItemId && (
                  <button
                    type="button"
                    onClick={resetMenuForm}
                    className="text-xs text-[#B77945] underline cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <input
                type="text"
                required
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="Enter product name *"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
              />

              <select
                value={itemCategoryId}
                onChange={(e) => setItemCategoryId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
              >
                <option value="" disabled>
                  Select product category
                </option>
                {categories.map((c: MenuCategoryRecord) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <textarea
                rows={2}
                value={itemDesc}
                onChange={(e) => setItemDesc(e.target.value)}
                placeholder="Enter product description (optional)"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
              />

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  required
                  min={0}
                  value={itemPrice}
                  onChange={(e) => setItemPrice(e.target.value)}
                  placeholder="Enter product price (₹) *"
                  className="px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
                />
                <select
                  value={itemFoodType}
                  onChange={(e) => setItemFoodType(e.target.value as FoodType)}
                  className="px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
                >
                  <option value="Veg">Veg</option>
                  <option value="Eggless">Eggless</option>
                  <option value="Non-Veg">Non-Veg</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="number"
                  min={0}
                  required
                  value={itemStock}
                  onChange={(e) => setItemStock(e.target.value)}
                  placeholder="Enter available quantity *"
                  className="px-3 py-2 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs"
                />
                <select
                  value={itemUnitType}
                  onChange={(e) => setItemUnitType(e.target.value as UnitType)}
                  className="px-3 py-2 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs"
                >
                  {UNIT_TYPE_OPTIONS.map((u) => (
                    <option key={u.value} value={u.value}>
                      {u.label}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={0}
                  value={itemThreshold}
                  onChange={(e) => setItemThreshold(e.target.value)}
                  placeholder="Low Threshold"
                  className="px-3 py-2 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs"
                />
                <input
                  type="text"
                  value={itemPrepTime}
                  onChange={(e) => setItemPrepTime(e.target.value)}
                  placeholder="Prep Time"
                  className="px-3 py-2 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs"
                />
              </div>

              <select
                value={itemAvailability}
                onChange={(e) =>
                  setItemAvailability(e.target.value as AvailabilityStatus)
                }
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
              >
                <option value="In Stock">In Stock</option>
                <option value="Out of Stock">Out of Stock</option>
                <option value="Temporarily Unavailable">
                  Temporarily Unavailable
                </option>
              </select>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={itemImage}
                  onChange={(e) => setItemImage(e.target.value)}
                  placeholder="Image URL"
                  className="flex-1 px-3 py-2 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EADCC8]/70 text-xs font-medium cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingImg ? 'Uploading…' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleMenuImageUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#5C3A2E] hover:bg-[#302019] text-[#FFF7EB] text-sm font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{editingItemId ? 'Save Changes' : 'Add Menu Item'}</span>
              </button>
            </form>

            {/* Category Creator + Items List */}
            <div className="lg:col-span-7 space-y-6">
              <form
                onSubmit={handleCreateCategory}
                className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-5 flex flex-wrap gap-3 items-center"
              >
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="New Category Name"
                  className="flex-1 min-w-[160px] px-4 py-2 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs"
                />
                <input
                  type="text"
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Short description"
                  className="flex-1 min-w-[160px] px-4 py-2 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-full bg-[#302019] text-[#FFF7EB] text-xs font-medium cursor-pointer"
                >
                  Add Category
                </button>
              </form>

              <div className="space-y-3">
                {menuItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-[#EADCC8] p-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-12 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-display font-bold text-sm text-[#302019] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#5C3A2E]">
                          {item.category} · <strong>₹{item.price}</strong> · Stock:{' '}
                          {formatInventoryQuantity(item.stock_quantity, item.unit_type)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge status={item.availability} />
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItemId(item.id);
                          setItemName(item.name);
                          if (item.category_id) setItemCategoryId(item.category_id);
                          setItemDesc(item.description);
                          setItemPrice(String(item.price));
                          setItemImage(item.image);
                          setItemFoodType(item.food_type);
                          setItemStock(String(item.stock_quantity));
                          setItemUnitType(item.unit_type ?? 'Piece');
                          setItemThreshold(String(item.low_stock_threshold));
                          setItemAvailability(item.availability);
                          setItemPrepTime(item.prepTime);
                        }}
                        aria-label={`Edit ${item.name}`}
                        className="p-2 rounded-full border border-[#EADCC8] hover:border-[#B77945] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMenuItem(item)}
                        aria-label={`Deactivate ${item.name}`}
                        className="p-2 rounded-full border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* D. ORDER MANAGEMENT */}
      {activeTab === 'orders' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="date"
              value={orderDateFilter}
              onChange={(e) => setOrderDateFilter(e.target.value)}
              className="px-4 py-2 rounded-full bg-white border border-[#EADCC8] text-xs"
            />
            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value)}
              className="px-4 py-2 rounded-full bg-white border border-[#EADCC8] text-xs"
            >
              <option value="All">All Statuses</option>
              {[
                'Pending',
                'Accepted',
                'Preparing',
                'Ready for Pickup',
                'Out for Delivery',
                'Completed',
                'Cancelled',
              ].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white rounded-[1.75rem] border border-[#EADCC8] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FFF7EB] border-b border-[#EADCC8]">
                <tr>
                  <th className="p-4">Order</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Admin Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EADCC8]/60">
                {filteredOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="p-4 font-bold text-[#302019]">
                      {o.order_number}
                      <p className="font-normal text-[11px] text-[#5C3A2E]/75">
                        {new Date(o.created_at).toLocaleString()}
                      </p>
                    </td>
                    <td className="p-4">
                      {o.customer_name}
                      <p className="text-[11px] text-[#5C3A2E]/75">
                        {o.customer_phone}
                      </p>
                    </td>
                    <td className="p-4">{o.order_type}</td>
                    <td className="p-4 font-semibold">
                      ₹{Number(o.total_amount).toFixed(2)}
                    </td>
                    <td className="p-4">
                      <StatusBadge status={o.payment_status} />
                    </td>
                    <td className="p-4">
                      <StatusBadge status={o.order_status} />
                    </td>
                    <td className="p-4">
                      {!['Completed', 'Cancelled'].includes(o.order_status) && (
                        <button
                          type="button"
                          onClick={async () => {
                            await supabase.rpc('update_order_status', {
                              p_order_id: o.id,
                              p_new_status: 'Cancelled',
                              p_reason: 'Cancelled by Administrator',
                            });
                            loadAdminData();
                            refreshMenuAndSettings();
                          }}
                          className="px-3 py-1 rounded-full border border-red-200 text-red-700 text-[11px] cursor-pointer"
                        >
                          Cancel Order
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* E. RESERVATIONS & OPERATING CONFIGURATION */}
      {activeTab === 'reservations' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          <form
            onSubmit={handleSaveSettings}
            className="lg:col-span-5 bg-white rounded-[1.75rem] border border-[#EADCC8] p-6 space-y-4 self-start"
          >
            <h2 className="font-display text-xl font-bold text-[#302019]">
              Café Hours, Capacity & Delivery Config
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#5C3A2E] mb-1">
                  Opening Time
                </label>
                <input
                  type="time"
                  value={openTime}
                  onChange={(e) => setOpenTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5C3A2E] mb-1">
                  Closing Time
                </label>
                <input
                  type="time"
                  value={closeTime}
                  onChange={(e) => setCloseTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#5C3A2E] mb-1">
                  Table Capacity (seats)
                </label>
                <input
                  type="number"
                  min={1}
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5C3A2E] mb-1">
                  GST Tax Rate (%)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  value={taxRate}
                  onChange={(e) => setTaxRate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#5C3A2E] mb-1">
                Reservation Time Slots (comma-separated HH:MM)
              </label>
              <input
                type="text"
                value={slotsText}
                onChange={(e) => setSlotsText(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs"
              />
            </div>

            <div>
              <label className="block text-xs text-[#5C3A2E] mb-1">
                Nagpur Delivery Zones (comma-separated)
              </label>
              <textarea
                rows={2}
                value={zonesText}
                onChange={(e) => setZonesText(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 items-center">
              <label className="flex items-center gap-2 text-xs text-[#302019]">
                <input
                  type="checkbox"
                  checked={autoConfirm}
                  onChange={(e) => setAutoConfirm(e.target.checked)}
                  className="accent-[#5C3A2E]"
                />
                <span>Auto-confirm bookings</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-[#302019]">
                <input
                  type="checkbox"
                  checked={deliveryEnabled}
                  onChange={(e) => setDeliveryEnabled(e.target.checked)}
                  className="accent-[#5C3A2E]"
                />
                <span>Enable delivery</span>
              </label>
            </div>

            <div>
              <label className="block text-xs text-[#5C3A2E] mb-1">
                Delivery Charge (₹)
              </label>
              <input
                type="number"
                min={0}
                value={deliveryCharge}
                onChange={(e) => setDeliveryCharge(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-xs"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#5C3A2E] hover:bg-[#302019] text-white text-xs font-medium cursor-pointer"
            >
              Save Café Configuration
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-display text-xl font-bold text-[#302019]">
              All Reservations ({reservations.length})
            </h2>
            {reservations.map((r) => (
              <div
                key={r.id}
                className="bg-white rounded-2xl border border-[#EADCC8] p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <p className="font-bold text-[#302019]">
                    {r.reservation_number} · {r.customer_name} ({r.number_of_guests}{' '}
                    guests)
                  </p>
                  <p className="text-[#5C3A2E]">
                    {r.reservation_date} at {r.reservation_time.slice(0, 5)} ·{' '}
                    {r.phone}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={r.reservation_status} />
                  {r.reservation_status === 'Pending' && (
                    <button
                      type="button"
                      onClick={async () => {
                        await supabase.rpc('update_reservation_status', {
                          p_reservation_id: r.id,
                          p_new_status: 'Confirmed',
                        });
                        loadAdminData();
                      }}
                      className="px-3 py-1 rounded-full bg-[#78866B] text-white cursor-pointer"
                    >
                      Confirm
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* F. INVENTORY */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="bg-white rounded-[1.75rem] border border-[#EADCC8] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FFF7EB] border-b border-[#EADCC8]">
                <tr>
                  <th className="p-4">Item</th>
                  <th className="p-4">Available Qty</th>
                  <th className="p-4">Low Threshold</th>
                  <th className="p-4">Availability</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EADCC8]/60">
                {menuItems.map((item) => (
                  <tr key={item.id}>
                    <td className="p-4 font-semibold text-[#302019]">
                      {item.name}
                      <p className="text-[11px] font-normal text-[#5C3A2E]">
                        ₹{item.price} · {item.category}
                      </p>
                    </td>
                    <td className="p-4 font-medium text-[#B77945]">
                      {formatInventoryQuantity(item.stock_quantity, item.unit_type)}
                    </td>
                    <td className="p-4">{item.low_stock_threshold}</td>
                    <td className="p-4">
                      <StatusBadge status={item.availability} />
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingInventoryItem(item)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[#EADCC8] bg-white text-[#302019] hover:border-[#B77945] cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3 text-[#B77945]" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await supabase.rpc('adjust_menu_stock', {
                              p_menu_item_id: item.id,
                              p_new_quantity: item.stock_quantity + 10,
                              p_availability: 'In Stock',
                              p_reason: 'Admin quick +10 restock',
                            });
                            refreshMenuAndSettings();
                            loadAdminData();
                          }}
                          className="px-3 py-1 rounded-full bg-[#5C3A2E] text-white cursor-pointer"
                        >
                          +10 Restock
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-6">
            <h3 className="font-display text-lg font-bold text-[#302019] mb-3">
              Inventory Audit Trail
            </h3>
            <div className="space-y-2 text-xs">
              {inventoryLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex justify-between p-2.5 rounded-xl bg-[#FFF7EB]/70"
                >
                  <span>
                    <strong>{log.menu_items?.name ?? 'Item'}</strong>:{' '}
                    {log.previous_quantity} → {log.updated_quantity} ·{' '}
                    {log.change_reason}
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

      {/* G. REPORTS */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white rounded-3xl border border-[#EADCC8] p-6">
              <p className="text-xs text-[#5C3A2E]/80">Daily Orders (Today)</p>
              <p className="font-display text-3xl font-bold text-[#302019] mt-2">
                {metrics.todaysOrders}
              </p>
            </div>
            <div className="bg-white rounded-3xl border border-[#EADCC8] p-6">
              <p className="text-xs text-[#5C3A2E]/80">Weekly Orders (7 Days)</p>
              <p className="font-display text-3xl font-bold text-[#302019] mt-2">
                {metrics.weeklyOrdersCount}
              </p>
            </div>
            <div className="bg-white rounded-3xl border border-[#EADCC8] p-6">
              <p className="text-xs text-[#5C3A2E]/80">Monthly Orders (30 Days)</p>
              <p className="font-display text-3xl font-bold text-[#302019] mt-2">
                {metrics.monthlyOrdersCount}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-6 space-y-3">
            <h3 className="font-display text-xl font-bold text-[#302019]">
              Verified Revenue & Reservations Summary
            </h3>
            <p className="text-sm text-[#5C3A2E]">
              <strong>Verified Paid Revenue:</strong> ₹
              {metrics.verifiedRevenue.toFixed(2)} across {metrics.verifiedCount}{' '}
              paid, non-cancelled order(s). Cancelled and pending/unverified orders
              are excluded.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
              {(['Pending', 'Confirmed', 'Completed', 'Cancelled'] as const).map(
                (st) => (
                  <div
                    key={st}
                    className="p-3.5 rounded-2xl bg-[#FFF7EB] border border-[#EADCC8]"
                  >
                    <p className="text-[#5C3A2E]/80">{st} Reservations</p>
                    <p className="font-display text-2xl font-bold text-[#302019] mt-1">
                      {
                        reservations.filter((r) => r.reservation_status === st)
                          .length
                      }
                    </p>
                  </div>
                )
              )}
            </div>
          </div>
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
          await loadAdminData();
        }}
      />
    </DashboardShell>
  );
};

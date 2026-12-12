import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { supabase } from '../lib/supabase';
import { MENU_ITEMS as FALLBACK_MENU_ITEMS } from '../data/cafeData';
import {
  CafeSettings,
  CartItem,
  MenuCategoryRecord,
  MenuItem,
  OrderItemRecord,
} from '../types/cafe';

const CART_STORAGE_KEY = 'cafe_obliss_cart_v1';

const DEFAULT_SETTINGS: CafeSettings = {
  id: 1,
  cafe_name: "CAFE O'BLISS",
  opening_time: '10:30:00',
  closing_time: '23:00:00',
  table_capacity: 32,
  reservation_slots: ['11:00', '12:30', '14:00', '16:30', '18:30', '20:00', '21:30'],
  auto_confirm_reservations: false,
  delivery_enabled: true,
  delivery_zones: [
    'New Nandanvan',
    'Nandanvan',
    'Sakkardara',
    'Reshimbagh',
    'Mahal',
    'Medical Square',
    'Dhantoli',
    'Ramdaspeth',
  ],
  delivery_charge: 0,
  tax_rate_percent: 5,
  low_stock_threshold: 5,
};

interface RawStoredCart {
  id: string;
  quantity: number;
}

interface CafeDataContextValue {
  menuItems: MenuItem[];
  categories: MenuCategoryRecord[];
  settings: CafeSettings;
  loadingMenu: boolean;
  cart: CartItem[];
  trayOpen: boolean;
  setTrayOpen: (open: boolean) => void;
  toastText: string | null;
  showToast: (msg: string) => void;
  addToCart: (item: MenuItem, qty?: number) => { ok: boolean; message?: string };
  updateQuantity: (id: string, delta: number) => { ok: boolean; message?: string };
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  orderAgainFromItems: (
    orderItems: OrderItemRecord[]
  ) => { addedCount: number; skippedNames: string[] };
  refreshMenuAndSettings: () => Promise<void>;
}

const CafeDataContext = createContext<CafeDataContextValue | undefined>(undefined);

export const CafeDataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>(FALLBACK_MENU_ITEMS);
  const [categories, setCategories] = useState<MenuCategoryRecord[]>([]);
  const [settings, setSettings] = useState<CafeSettings>(DEFAULT_SETTINGS);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [rawCart, setRawCart] = useState<RawStoredCart[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as RawStoredCart[]) : [];
    } catch {
      return [];
    }
  });
  const [trayOpen, setTrayOpen] = useState(false);
  const [toastText, setToastText] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastText(msg);
  }, []);

  useEffect(() => {
    if (!toastText) return;
    const t = setTimeout(() => setToastText(null), 3000);
    return () => clearTimeout(t);
  }, [toastText]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(rawCart));
    } catch {
      // Ignore storage quota issues
    }
  }, [rawCart]);

  const refreshMenuAndSettings = useCallback(async () => {
    const [catRes, itemRes, settingsRes] = await Promise.all([
      supabase
        .from('menu_categories')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true }),
      supabase
        .from('menu_items')
        .select('*, menu_categories(id, name)')
        .eq('is_active', true)
        .order('created_at', { ascending: true }),
      supabase.from('cafe_settings').select('*').eq('id', 1).maybeSingle(),
    ]);

    if (catRes.data) {
      setCategories(catRes.data as MenuCategoryRecord[]);
    }

    if (itemRes.data && itemRes.data.length > 0) {
      const mapped: MenuItem[] = itemRes.data.map((row: Record<string, unknown>) => {
        const catObj = row.menu_categories as { id: string; name: string } | null;
        return {
          id: String(row.id),
          slug: (row.slug as string | null) ?? undefined,
          category_id: String(row.category_id),
          name: String(row.name),
          category: catObj?.name ?? 'Signature Coffee',
          description: String(row.description ?? ''),
          price: Number(row.price),
          image: String(row.image_url ?? '/images/coffee-latte.jpg'),
          food_type: (row.food_type as MenuItem['food_type']) ?? 'Veg',
          availability:
            (row.availability as MenuItem['availability']) ?? 'In Stock',
          stock_quantity: Number(row.stock_quantity ?? 0),
          unit_type: (row.unit_type as MenuItem['unit_type']) ?? 'Piece',
          low_stock_threshold: Number(row.low_stock_threshold ?? 5),
          badge: (row.badge as MenuItem['badge']) ?? null,
          tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
          prepTime: String(row.prep_time ?? '10 mins'),
          is_active: Boolean(row.is_active),
          created_at: String(row.created_at ?? ''),
          updated_at: String(row.updated_at ?? ''),
        };
      });
      setMenuItems(mapped);
    }

    if (settingsRes.data) {
      const s = settingsRes.data as Record<string, unknown>;
      setSettings({
        id: 1,
        cafe_name: String(s.cafe_name ?? "CAFE O'BLISS"),
        opening_time: String(s.opening_time ?? '10:30:00'),
        closing_time: String(s.closing_time ?? '23:00:00'),
        table_capacity: Number(s.table_capacity ?? 32),
        reservation_slots: Array.isArray(s.reservation_slots)
          ? (s.reservation_slots as string[])
          : DEFAULT_SETTINGS.reservation_slots,
        auto_confirm_reservations: Boolean(s.auto_confirm_reservations),
        delivery_enabled: Boolean(s.delivery_enabled ?? true),
        delivery_zones: Array.isArray(s.delivery_zones)
          ? (s.delivery_zones as string[])
          : DEFAULT_SETTINGS.delivery_zones,
        delivery_charge: Number(s.delivery_charge ?? 0),
        tax_rate_percent: Number(s.tax_rate_percent ?? 5),
        low_stock_threshold: Number(s.low_stock_threshold ?? 5),
        updated_at: String(s.updated_at ?? ''),
      });
    }

    setLoadingMenu(false);
  }, []);

  useEffect(() => {
    refreshMenuAndSettings();

    const channel = supabase
      .channel('public-menu-and-settings')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'menu_items' },
        () => {
          refreshMenuAndSettings();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'menu_categories' },
        () => {
          refreshMenuAndSettings();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'cafe_settings' },
        () => {
          refreshMenuAndSettings();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refreshMenuAndSettings]);

  // Hydrate cart strictly from live menuItems so prices/stock are always fresh
  const cart: CartItem[] = useMemo(() => {
    const resolved: CartItem[] = [];
    for (const entry of rawCart) {
      const liveItem = menuItems.find(
        (m) => m.id === entry.id || m.slug === entry.id
      );
      if (liveItem && entry.quantity > 0) {
        resolved.push({ item: liveItem, quantity: entry.quantity });
      }
    }
    return resolved;
  }, [rawCart, menuItems]);

  const addToCart = useCallback(
    (item: MenuItem, qty = 1) => {
      if (item.availability !== 'In Stock' || item.stock_quantity <= 0) {
        showToast(`${item.name} is currently ${item.availability}`);
        return { ok: false, message: `${item.name} is unavailable` };
      }

      const existing = rawCart.find(
        (c) => c.id === item.id || c.id === item.slug
      );
      const currentQty = existing ? existing.quantity : 0;
      const nextQty = currentQty + qty;

      if (nextQty > item.stock_quantity) {
        showToast(`Only ${item.stock_quantity} left for ${item.name}`);
        return {
          ok: false,
          message: `Only ${item.stock_quantity} left in stock`,
        };
      }

      setRawCart((prev) => {
        const idx = prev.findIndex(
          (c) => c.id === item.id || c.id === item.slug
        );
        if (idx >= 0) {
          return prev.map((c, i) =>
            i === idx ? { id: item.id, quantity: c.quantity + qty } : c
          );
        }
        return [...prev, { id: item.id, quantity: qty }];
      });
      showToast(`Added ${item.name} to your Bliss Tray`);
      return { ok: true };
    },
    [rawCart, showToast]
  );

  const updateQuantity = useCallback(
    (id: string, delta: number) => {
      const liveItem = menuItems.find((m) => m.id === id || m.slug === id);
      const existing = rawCart.find((c) => c.id === id || c.id === liveItem?.slug);
      if (!existing) return { ok: false };

      const nextQty = existing.quantity + delta;
      if (delta > 0 && liveItem) {
        if (liveItem.availability !== 'In Stock') {
          showToast(`${liveItem.name} is currently ${liveItem.availability}`);
          return { ok: false, message: 'Item unavailable' };
        }
        if (nextQty > liveItem.stock_quantity) {
          showToast(`Maximum available stock (${liveItem.stock_quantity}) reached`);
          return { ok: false, message: 'Stock limit reached' };
        }
      }

      setRawCart((prev) =>
        prev
          .map((c) =>
            c.id === id || c.id === liveItem?.slug
              ? { id: liveItem?.id ?? c.id, quantity: c.quantity + delta }
              : c
          )
          .filter((c) => c.quantity > 0)
      );
      return { ok: true };
    },
    [menuItems, rawCart, showToast]
  );

  const removeFromCart = useCallback((id: string) => {
    setRawCart((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setRawCart([]);
  }, []);

  const orderAgainFromItems = useCallback(
    (orderItems: OrderItemRecord[]) => {
      let addedCount = 0;
      const skippedNames: string[] = [];
      const nextEntries: RawStoredCart[] = [];

      for (const oi of orderItems) {
        const liveItem = menuItems.find((m) => m.id === oi.menu_item_id);
        if (
          !liveItem ||
          liveItem.availability !== 'In Stock' ||
          liveItem.stock_quantity <= 0
        ) {
          skippedNames.push(oi.item_name);
          continue;
        }
        const safeQty = Math.min(oi.quantity, liveItem.stock_quantity);
        if (safeQty > 0) {
          nextEntries.push({ id: liveItem.id, quantity: safeQty });
          addedCount += safeQty;
        }
      }

      if (nextEntries.length > 0) {
        setRawCart(nextEntries);
        setTrayOpen(true);
      }

      return { addedCount, skippedNames };
    },
    [menuItems]
  );

  return (
    <CafeDataContext.Provider
      value={{
        menuItems,
        categories,
        settings,
        loadingMenu,
        cart,
        trayOpen,
        setTrayOpen,
        toastText,
        showToast,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        orderAgainFromItems,
        refreshMenuAndSettings,
      }}
    >
      {children}
    </CafeDataContext.Provider>
  );
};

export function useCafeData() {
  const ctx = useContext(CafeDataContext);
  if (!ctx) {
    throw new Error('useCafeData must be used inside CafeDataProvider');
  }
  return ctx;
}

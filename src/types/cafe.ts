export type MenuCategory =
  | 'All'
  | 'Signature Coffee'
  | 'Shakes & Coolers'
  | 'Café Bites'
  | 'Desserts & Waffles'
  | string;

export type AppRole = 'customer' | 'employee' | 'admin';

export type AvailabilityStatus =
  | 'In Stock'
  | 'Out of Stock'
  | 'Temporarily Unavailable';

export type FoodType = 'Veg' | 'Non-Veg' | 'Eggless';

export type UnitType =
  | 'Piece'
  | 'Packet'
  | 'Box'
  | 'Bottle'
  | 'kg'
  | 'g'
  | 'Litre'
  | 'ml';

export const UNIT_TYPE_OPTIONS: { value: UnitType; label: string }[] = [
  { value: 'Piece', label: 'Piece (pcs)' },
  { value: 'Packet', label: 'Packet' },
  { value: 'Box', label: 'Box' },
  { value: 'Bottle', label: 'Bottle' },
  { value: 'kg', label: 'Kilogram (kg)' },
  { value: 'g', label: 'Gram (g)' },
  { value: 'Litre', label: 'Litre (L)' },
  { value: 'ml', label: 'Millilitre (ml)' },
];

export function formatInventoryQuantity(qty: number, unit?: string): string {
  const u = unit || 'Piece';
  if (u === 'kg' || u === 'g' || u === 'ml') {
    return `${qty} ${u}`;
  }
  if (qty === 1) {
    return `1 ${u}`;
  }
  if (u === 'Box') {
    return `${qty} Boxes`;
  }
  return `${qty} ${u}s`;
}

export type OrderType = 'Dine-in' | 'Takeaway' | 'Delivery';

export type OrderStatus =
  | 'Pending'
  | 'Accepted'
  | 'Preparing'
  | 'Ready for Pickup'
  | 'Out for Delivery'
  | 'Completed'
  | 'Cancelled';

export type PaymentMethod =
  | 'Cash at Cafe'
  | 'Cash on Delivery'
  | 'Online Payment';

export type PaymentStatus = 'Pending' | 'Paid' | 'Failed' | 'Refunded';

export type ReservationStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Rejected'
  | 'Arrived'
  | 'Completed'
  | 'Cancelled';

export interface MenuItem {
  id: string;
  slug?: string;
  category_id?: string;
  name: string;
  category: string;
  description: string;
  price: number;
  image: string;
  food_type: FoodType;
  availability: AvailabilityStatus;
  stock_quantity: number;
  unit_type?: UnitType;
  low_stock_threshold: number;
  badge?: 'Bestseller' | "Chef's Special" | 'New' | 'Signature' | null;
  tags: string[];
  prepTime: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface MenuCategoryRecord {
  id: string;
  name: string;
  description: string;
  display_order: number;
  is_active: boolean;
  created_at?: string;
}

export interface CafeSettings {
  id: number;
  cafe_name: string;
  opening_time: string;
  closing_time: string;
  table_capacity: number;
  reservation_slots: string[];
  auto_confirm_reservations: boolean;
  delivery_enabled: boolean;
  delivery_zones: string[];
  delivery_charge: number;
  tax_rate_percent: number;
  low_stock_threshold: number;
  updated_at?: string;
}

export interface ProfileRecord {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  avatar_url: string;
  created_at: string;
  updated_at: string;
}

export interface UserRoleRecord {
  id: string;
  user_id: string;
  role: AppRole;
  is_active: boolean;
  created_at: string;
}

export interface EmployeeRecord {
  id: string;
  user_id: string;
  employee_code: string;
  full_name: string;
  email: string;
  phone: string;
  designation: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrderItemRecord {
  id: string;
  order_id: string;
  menu_item_id: string;
  item_name: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
}

export interface OrderStatusHistoryRecord {
  id: string;
  order_id: string;
  old_status: string | null;
  new_status: string;
  reason: string | null;
  changed_by: string | null;
  changed_at: string;
}

export interface OrderRecord {
  id: string;
  order_number: string;
  client_request_id: string | null;
  customer_id: string;
  customer_name: string;
  customer_phone: string;
  order_type: OrderType;
  delivery_address: string | null;
  delivery_zone: string | null;
  subtotal: number;
  tax_amount: number;
  delivery_charge: number;
  total_amount: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  payment_reference: string | null;
  order_status: OrderStatus;
  special_instructions: string;
  cancellation_reason: string | null;
  stock_deducted: boolean;
  stock_restored: boolean;
  handled_by: string | null;
  created_at: string;
  updated_at: string;
  order_items?: OrderItemRecord[];
  order_status_history?: OrderStatusHistoryRecord[];
}

export interface ReservationRecord {
  id: string;
  reservation_number: string;
  customer_id: string;
  customer_name: string;
  phone: string;
  reservation_date: string;
  reservation_time: string;
  number_of_guests: number;
  occasion: string;
  special_requests: string;
  reservation_status: ReservationStatus;
  rejection_reason: string | null;
  handled_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface SlotAvailability {
  slot_time: string;
  total_capacity: number;
  booked_seats: number;
  remaining_seats: number;
}

export interface InventoryLogRecord {
  id: string;
  menu_item_id: string;
  previous_quantity: number;
  updated_quantity: number;
  change_reason: string;
  changed_by: string | null;
  created_at: string;
  menu_items?: { name: string } | null;
}

export interface CustomerEnquiryRecord {
  id: string;
  customer_id: string | null;
  customer_name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  staff_response: string;
  handled_by: string | null;
  resolved_at: string | null;
  created_at: string;
}

export type GalleryCategory = 'All' | 'Ambience' | 'Brews' | 'Bites & Desserts';

export interface GalleryPhoto {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<GalleryCategory, 'All'>;
  image: string;
  span: 'tall' | 'wide' | 'square';
}

export interface ReviewItem {
  id: string;
  author: string;
  role: string;
  rating: number;
  date: string;
  comment: string;
  favoriteOrder: string;
  avatarInitials: string;
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

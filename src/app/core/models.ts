export type UserRole = 'customer' | 'admin';
export type InventoryMode = 'made_to_order' | 'stock_tracked';
export type OrderStatus =
  | 'pending_payment'
  | 'paid'
  | 'in_production'
  | 'shipped'
  | 'completed'
  | 'cancelled';
export type PaymentStatus = 'succeeded' | 'declined' | 'failed' | 'voided';

export interface User {
  id: number;
  email: string;
  display_name: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface AuthResponse { access_token: string; token_type: string; user: User; }
export interface Category { id: number; name: string; slug: string; is_active: boolean; }
export interface ProductImage { id: number; url: string; alt_text: string; sort_order: number; }
export interface OptionValue {
  id: number;
  label: string;
  price_delta_cents: number;
  is_active: boolean;
  sort_order: number;
}
export interface OptionGroup {
  id: number;
  name: string;
  is_required: boolean;
  is_active: boolean;
  sort_order: number;
  values: OptionValue[];
}
export interface Product {
  id: number;
  sku: string;
  name: string;
  slug: string;
  description: string;
  base_price_cents: number;
  inventory_mode: InventoryMode;
  stock_quantity: number | null;
  is_active: boolean;
  category: Category;
  images: ProductImage[];
  option_groups: OptionGroup[];
  created_at: string;
  updated_at: string;
}
export interface Page<T> {
  items: T[];
  page: number;
  page_size: number;
  total: number;
  pages: number;
}
export interface SelectedOption {
  group_name: string;
  value_label: string;
  price_delta_cents: number;
}
export interface OrderItem {
  id: number;
  product_id: number;
  product_name: string;
  product_sku: string;
  product_image_url: string | null;
  base_price_cents: number;
  unit_price_cents: number;
  quantity: number;
  customization_note: string;
  selected_options: SelectedOption[];
}
export interface Address {
  name: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  postal_code: string;
  country_code: string;
}
export interface PaymentAttempt {
  id: number;
  status: PaymentStatus;
  amount_cents: number;
  card_last_four: string;
  failure_code: string | null;
  created_at: string;
}
export interface Order {
  id: number;
  order_number: string;
  user_id: number;
  status: OrderStatus;
  subtotal_cents: number;
  shipping_cents: number;
  total_cents: number;
  shipping_address: Address;
  items: OrderItem[];
  payment_attempts: PaymentAttempt[];
  created_at: string;
  updated_at: string;
  paid_at: string | null;
}
export interface CartSelection { groupId: number; groupName: string; value: OptionValue; }
export interface CartItem {
  key: string;
  product: Product;
  quantity: number;
  selections: CartSelection[];
  customizationNote: string;
}

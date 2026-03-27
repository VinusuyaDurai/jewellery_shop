export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  original_price?: number;
  images: string[];
  category: string;
  metal_type: 'gold' | 'diamond' | 'silver' | 'platinum' | 'rose-gold';
  occasion: string[];
  weight?: string;
  purity?: string;
  in_stock: boolean;
  stock_count: number;
  rating: number;
  review_count: number;
  is_new?: boolean;
  is_featured?: boolean;
}

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
}

export interface WishlistItem {
  id: string;
  product: Product;
}

export interface Review {
  id: string;
  user_name: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
}

export interface Appointment {
  id: string;
  type: 'store-visit' | 'video-call';
  date: string;
  time_slot: string;
  name: string;
  phone: string;
  email: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  videoCallLink?: string;
  notes?: string;
}

export interface Coupon {
  id: string;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order?: number;
  valid_until: string;
  is_active: boolean;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'confirmed' | 'processing' | 'out-for-delivery' | 'delivered' | 'cancelled';
  payment_status: 'pending' | 'cod';
  created_at: string;
  tracking_id?: string;
  address: string;
}

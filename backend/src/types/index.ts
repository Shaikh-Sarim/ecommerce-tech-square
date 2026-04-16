export interface User {
  id: number;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  phone: string;
  role: 'customer' | 'admin';
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  old_price?: number;
  sku: string;
  category: string;
  brand: string;
  quantity_in_stock: number;
  rating: number;
  review_count: number;
  image_url: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Category {
  id: number;
  name: string;
  emoji: string;
  item_count: number;
  created_at: Date;
}

export interface Cart {
  id: number;
  user_id: number;
  created_at: Date;
  updated_at: Date;
}

export interface CartItem {
  id: number;
  cart_id: number;
  product_id: number;
  quantity: number;
  added_at: Date;
}

export interface Order {
  id: number;
  user_id: number;
  total_amount: number;
  currency: string;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  payment_method: string;
  shipping_address: string;
  tracking_number?: string;
  created_at: Date;
  updated_at: Date;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
}

export interface Review {
  id: number;
  product_id: number;
  user_id: number;
  rating: number;
  title: string;
  comment: string;
  helpful_count: number;
  created_at: Date;
  updated_at: Date;
}

export interface Wishlist {
  id: number;
  user_id: number;
  product_id: number;
  added_at: Date;
}

export interface Payment {
  id: number;
  order_id: number;
  amount: number;
  currency: string;
  payment_method: string;
  stripe_payment_id?: string;
  status: 'pending' | 'succeeded' | 'failed';
  created_at: Date;
  updated_at: Date;
}

export type Category = 'cookies' | 'cakes';

export type ProductTag = 'bestseller' | 'new' | 'eggless' | 'vegan';

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number; // in INR
  image: string;
  description: string;
  rating: number; // 0–5
  tags: ProductTag[];
  sizes?: { label: string; priceDelta: number }[]; // cakes: 0.5kg / 1kg / 2kg
  flavours?: string[];
  inStock: boolean;
}

export interface CartItem {
  id: string; // productId + size + flavour
  product: Product;
  quantity: number;
  size?: string;
  flavour?: string;
  message?: string; // "Happy Birthday Riya" (cakes only)
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  /** "Continue as guest" (Supabase anonymous sign-in). */
  isGuest?: boolean;
}

export interface Address {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}

export type OrderStatus = 'placed' | 'baking' | 'out_for_delivery' | 'delivered';

export type PaymentMethod = 'card' | 'upi' | 'cod';

export interface Order {
  id: string; // e.g. CC-2026-4821
  items: CartItem[];
  address: Address;
  deliveryDate: string;
  deliverySlot: string;
  paymentMethod: PaymentMethod;
  subtotal: number;
  deliveryFee: number;
  tax: number;
  discount: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

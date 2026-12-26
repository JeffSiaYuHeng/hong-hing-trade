export interface Category {
  id: string;
  nameZh: string;
  nameEn: string;
  emoji: string;
  color: string;
  description: string;
}

export interface Product {
  id: string;
  sku: string;
  nameZh: string;
  nameEn: string;
  categoryId: string;
  price: number;
  originalPrice?: number;
  unit: string;
  stock: number;
  origin: string;
  image: string;
  badge?: string;
  badgeColor?: string;
  halal: boolean;
  featured: boolean;
  description: string;
  variants?: string[];
  soldCount: number;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  phone: string;
  address: string;
  role: 'customer' | 'admin';
  stamps: number;
  avatarSticker: string;
  createdAt: string;
}

export type SafeUser = Omit<User, 'passwordHash'>;

export interface OrderItem {
  productId: string;
  nameZh: string;
  nameEn: string;
  price: number;
  quantity: number;
  variant?: string;
  image: string;
}

export interface Order {
  id: string;
  receiptNo: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  deliveryMethod: 'pickup' | 'express' | 'postage';
  deliveryAddress: string;
  paymentMethod: 'duitnow' | 'tng' | 'fpx' | 'cod';
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  promoCode?: string;
  stampsEarned: number;
  status: 'pending' | 'packing' | 'delivering' | 'completed';
  note?: string;
  createdAt: string;
}

export interface StoreData {
  categories: Category[];
  products: Product[];
  users: User[];
  orders: Order[];
  sessions: Record<string, string>; // token -> userId
}

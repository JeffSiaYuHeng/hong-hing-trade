export interface Category {
  id: string;
  nameZh: string;
  nameEn: string;
  emoji: string;
  color: string;
  description: string;
  count?: number;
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
  phone: string;
  address: string;
  role: 'customer' | 'admin';
  stamps: number;
  avatarSticker: string;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  variant: string;
}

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

export const PRESET_STICKER_IMAGES = [
  { label: '炭烤咖啡罐 Kopi-O', url: '/images/kopi-tin.jpg' },
  { label: '海南班兰加央 Kaya', url: '/images/kaya-jar.jpg' },
  { label: '复古乒乓饼桶 Biscuit', url: '/images/biscuit-tin.jpg' },
  { label: '古法辣椒叁巴 Sambal', url: '/images/sambal-bottle.jpg' },
  { label: '槟城白咖喱面 Kari Mee', url: '/images/curry-mee.jpg' },
  { label: '国民麦芽铁罐 Malt Tin', url: '/images/malt-tin.jpg' },
  { label: '娘惹手作糕点 Kuih', url: '/images/nyonya-kuih.jpg' },
  { label: '古法晒制甜酱油 Kicap', url: '/images/kicap-bottle.jpg' },
];

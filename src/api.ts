import type { Category, Order, Product, User } from './types';

const TOKEN_KEY = 'honghing_auth_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `请求失败 (${res.status})`);
  }
  return data as T;
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    address?: string;
    role?: 'customer' | 'admin';
  }) =>
    request<{ token: string; user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () => request<{ user: User }>('/api/auth/me'),
  updateProfile: (payload: Partial<Pick<User, 'name' | 'phone' | 'address' | 'avatarSticker'>>) =>
    request<{ user: User }>('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  // Categories
  getCategories: () => request<{ categories: Category[] }>('/api/categories'),
  createCategory: (payload: Omit<Category, 'id' | 'count'>) =>
    request<{ category: Category }>('/api/categories', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteCategory: (id: string) =>
    request<{ ok: boolean }>(`/api/categories/${id}`, { method: 'DELETE' }),

  // Products
  getProducts: (params?: { category?: string; search?: string; filter?: string; sort?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category && params.category !== 'all') qs.set('category', params.category);
    if (params?.search) qs.set('search', params.search);
    if (params?.filter) qs.set('filter', params.filter);
    if (params?.sort) qs.set('sort', params.sort);
    const query = qs.toString();
    return request<{ products: Product[] }>(`/api/products${query ? `?${query}` : ''}`);
  },
  createProduct: (payload: Partial<Product>) =>
    request<{ product: Product }>('/api/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateProduct: (id: string, payload: Partial<Product>) =>
    request<{ product: Product }>(`/api/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteProduct: (id: string) =>
    request<{ ok: boolean }>(`/api/products/${id}`, { method: 'DELETE' }),

  // Orders
  getOrders: () => request<{ orders: Order[] }>('/api/orders'),
  createOrder: (payload: {
    items: Array<{ productId: string; quantity: number; variant?: string }>;
    deliveryMethod: 'pickup' | 'express' | 'postage';
    deliveryAddress: string;
    paymentMethod: 'duitnow' | 'tng' | 'fpx' | 'cod';
    promoCode?: string;
    note?: string;
    customerName?: string;
    customerPhone?: string;
  }) =>
    request<{ order: Order; user: User }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateOrderStatus: (id: string, status: Order['status']) =>
    request<{ order: Order }>(`/api/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};

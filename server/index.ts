import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadStore, saveStore, hashPassword, verifyPassword, UPLOADS_DIR } from './db.js';
import type { SafeUser, User, Product, Category, Order } from './types.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json({ limit: '12mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

function toSafeUser(u: User): SafeUser {
  const { passwordHash: _, ...safe } = u;
  return safe;
}

function getAuthUser(req: express.Request): User | null {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  const store = loadStore();
  const userId = store.sessions[token];
  if (!userId) return null;
  return store.users.find((u) => u.id === userId) ?? null;
}

function saveBase64ImageIfNeeded(image: string): string {
  if (!image || !image.startsWith('data:image/')) return image;
  // On Vercel serverless, return the data URL directly so images render without persistent disk
  if (process.env.VERCEL) return image;
  const match = image.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,(.+)$/);
  if (!match) return image;
  const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
  const filename = `prod-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), Buffer.from(match[2], 'base64'));
  return `/uploads/${filename}`;
}

// Health
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, shop: 'Hong Hing Trade · 鸿兴杂货' });
});

// ==================== AUTH ====================
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, phone = '', address = '', role } = req.body ?? {};
  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    res.status(400).json({ error: '请填写完整姓名、邮箱，且密码至少 6 位' });
    return;
  }
  const store = loadStore();
  const normalizedEmail = email.trim().toLowerCase();
  if (store.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    res.status(409).json({ error: '该邮箱已被注册，请直接登录' });
    return;
  }

  const newUser: User = {
    id: `user-${crypto.randomBytes(6).toString('hex')}`,
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(password),
    phone: phone.trim() || '+60 12-000 0000',
    address: address.trim() || 'Kuala Lumpur, Malaysia',
    role: role === 'admin' ? 'admin' : 'customer',
    stamps: 1, // Welcome stamp!
    avatarSticker: role === 'admin' ? '🏮' : '🧋',
    createdAt: new Date().toISOString(),
  };

  const token = crypto.randomBytes(24).toString('hex');
  store.users.push(newUser);
  store.sessions[token] = newUser.id;
  saveStore(store);

  res.status(201).json({ token, user: toSafeUser(newUser) });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email?.trim() || !password) {
    res.status(400).json({ error: '请输入邮箱和密码' });
    return;
  }
  const store = loadStore();
  const user = store.users.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase()
  );
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ error: '邮箱或密码错误，请重试' });
    return;
  }
  const token = crypto.randomBytes(24).toString('hex');
  store.sessions[token] = user.id;
  saveStore(store);
  res.json({ token, user: toSafeUser(user) });
});

app.get('/api/auth/me', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({ error: '未登录或登录已过期' });
    return;
  }
  res.json({ user: toSafeUser(user) });
});

app.put('/api/auth/profile', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({ error: '请先登录' });
    return;
  }
  const { name, phone, address, avatarSticker } = req.body ?? {};
  const store = loadStore();
  const target = store.users.find((u) => u.id === user.id);
  if (!target) {
    res.status(404).json({ error: '用户不存在' });
    return;
  }
  if (name?.trim()) target.name = name.trim();
  if (typeof phone === 'string') target.phone = phone.trim();
  if (typeof address === 'string') target.address = address.trim();
  if (typeof avatarSticker === 'string' && avatarSticker.trim()) {
    target.avatarSticker = avatarSticker.trim();
  }
  saveStore(store);
  res.json({ user: toSafeUser(target) });
});

app.post('/api/auth/logout', (req, res) => {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    const token = header.slice(7).trim();
    const store = loadStore();
    delete store.sessions[token];
    saveStore(store);
  }
  res.json({ ok: true });
});

// ==================== CATEGORIES ====================
app.get('/api/categories', (_req, res) => {
  const store = loadStore();
  const categories = store.categories.map((cat) => ({
    ...cat,
    count: store.products.filter((p) => p.categoryId === cat.id).length,
  }));
  res.json({ categories });
});

app.post('/api/categories', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== 'admin') {
    res.status(403).json({ error: '需要老板/管理员权限才能新增分类' });
    return;
  }
  const { nameZh, nameEn, emoji = '🏷️', color = '#15614B', description = '' } = req.body ?? {};
  if (!nameZh?.trim() || !nameEn?.trim()) {
    res.status(400).json({ error: '请填写分类的中英文名称' });
    return;
  }
  const store = loadStore();
  const id =
    nameEn
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') +
    '-' +
    crypto.randomBytes(2).toString('hex');
  const newCat: Category = {
    id,
    nameZh: nameZh.trim(),
    nameEn: nameEn.trim(),
    emoji: emoji.trim() || '🏷️',
    color: color.trim() || '#15614B',
    description: description.trim(),
  };
  store.categories.push(newCat);
  saveStore(store);
  res.status(201).json({ category: { ...newCat, count: 0 } });
});

app.delete('/api/categories/:id', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== 'admin') {
    res.status(403).json({ error: '需要老板/管理员权限' });
    return;
  }
  const store = loadStore();
  const { id } = req.params;
  const hasProducts = store.products.some((p) => p.categoryId === id);
  if (hasProducts) {
    res.status(400).json({ error: '该分类下还有商品，请先移除或更改商品分类' });
    return;
  }
  store.categories = store.categories.filter((c) => c.id !== id);
  saveStore(store);
  res.json({ ok: true });
});

// ==================== PRODUCTS ====================
app.get('/api/products', (req, res) => {
  const store = loadStore();
  let list = [...store.products];

  const category = typeof req.query.category === 'string' ? req.query.category : '';
  const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
  const filter = typeof req.query.filter === 'string' ? req.query.filter : '';
  const sort = typeof req.query.sort === 'string' ? req.query.sort : 'featured';

  if (category && category !== 'all') {
    list = list.filter((p) => p.categoryId === category);
  }
  if (search) {
    list = list.filter(
      (p) =>
        p.nameZh.toLowerCase().includes(search) ||
        p.nameEn.toLowerCase().includes(search) ||
        p.origin.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search) ||
        p.sku.toLowerCase().includes(search)
    );
  }
  if (filter === 'promo') {
    list = list.filter((p) => p.originalPrice && p.originalPrice > p.price);
  } else if (filter === 'featured') {
    list = list.filter((p) => p.featured);
  } else if (filter === 'halal') {
    list = list.filter((p) => p.halal);
  }

  if (sort === 'price-asc') {
    list.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-desc') {
    list.sort((a, b) => b.price - a.price);
  } else if (sort === 'newest') {
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } else if (sort === 'bestselling') {
    list.sort((a, b) => b.soldCount - a.soldCount);
  } else {
    list.sort((a, b) => Number(b.featured) - Number(a.featured) || b.soldCount - a.soldCount);
  }

  res.json({ products: list });
});

app.post('/api/products', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== 'admin') {
    res.status(403).json({ error: '需要老板/管理员权限才能上架商品' });
    return;
  }
  const body = req.body ?? {};
  const price = Number(body.price);
  const originalPrice = body.originalPrice ? Number(body.originalPrice) : undefined;
  const stock = Number(body.stock ?? 20);

  if (!body.nameZh?.trim() || !body.categoryId || Number.isNaN(price) || price <= 0) {
    res.status(400).json({ error: '请填写商品名称、分类及有效售价 (RM)' });
    return;
  }

  const store = loadStore();
  const savedImage = saveBase64ImageIfNeeded(
    body.image?.trim() || '/images/kopi-tin.jpg'
  );

  const newProduct: Product = {
    id: `prod-${crypto.randomBytes(5).toString('hex')}`,
    sku: body.sku?.trim() || `HH-${Math.floor(1000 + Math.random() * 9000)}`,
    nameZh: body.nameZh.trim(),
    nameEn: body.nameEn?.trim() || body.nameZh.trim(),
    categoryId: body.categoryId,
    price: Math.round(price * 100) / 100,
    originalPrice:
      originalPrice && originalPrice > price
        ? Math.round(originalPrice * 100) / 100
        : undefined,
    unit: body.unit?.trim() || '1 件',
    stock: Number.isNaN(stock) ? 20 : Math.max(0, Math.floor(stock)),
    origin: body.origin?.trim() || '马来西亚 Malaysia',
    image: savedImage,
    badge: body.badge?.trim() || undefined,
    badgeColor: body.badgeColor?.trim() || '#D93829',
    halal: body.halal !== false,
    featured: Boolean(body.featured),
    description: body.description?.trim() || '鸿兴杂货精选南洋地道好物，品质保证。',
    variants: Array.isArray(body.variants) && body.variants.length > 0
      ? body.variants.map((v: string) => v.trim()).filter(Boolean)
      : [body.unit?.trim() || '标准装'],
    soldCount: 0,
    createdAt: new Date().toISOString(),
  };

  store.products.unshift(newProduct);
  saveStore(store);
  res.status(201).json({ product: newProduct });
});

app.put('/api/products/:id', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== 'admin') {
    res.status(403).json({ error: '需要老板/管理员权限才能编辑商品' });
    return;
  }
  const store = loadStore();
  const idx = store.products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: '找不到该商品' });
    return;
  }
  const existing = store.products[idx];
  const body = req.body ?? {};
  const nextPrice = body.price !== undefined ? Number(body.price) : existing.price;
  const nextOrig =
    body.originalPrice !== undefined
      ? body.originalPrice
        ? Number(body.originalPrice)
        : undefined
      : existing.originalPrice;

  const savedImage =
    typeof body.image === 'string' && body.image.trim()
      ? saveBase64ImageIfNeeded(body.image.trim())
      : existing.image;

  const updated: Product = {
    ...existing,
    nameZh: body.nameZh?.trim() ?? existing.nameZh,
    nameEn: body.nameEn?.trim() ?? existing.nameEn,
    categoryId: body.categoryId ?? existing.categoryId,
    price: Number.isNaN(nextPrice) ? existing.price : Math.round(nextPrice * 100) / 100,
    originalPrice:
      nextOrig && nextOrig > nextPrice ? Math.round(nextOrig * 100) / 100 : undefined,
    unit: body.unit?.trim() ?? existing.unit,
    stock:
      body.stock !== undefined
        ? Math.max(0, Math.floor(Number(body.stock)))
        : existing.stock,
    origin: body.origin?.trim() ?? existing.origin,
    image: savedImage,
    badge: body.badge !== undefined ? body.badge?.trim() || undefined : existing.badge,
    badgeColor: body.badgeColor ?? existing.badgeColor,
    halal: body.halal !== undefined ? Boolean(body.halal) : existing.halal,
    featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
    description: body.description?.trim() ?? existing.description,
    variants: Array.isArray(body.variants) ? body.variants : existing.variants,
  };

  store.products[idx] = updated;
  saveStore(store);
  res.json({ product: updated });
});

app.delete('/api/products/:id', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== 'admin') {
    res.status(403).json({ error: '需要老板/管理员权限' });
    return;
  }
  const store = loadStore();
  const before = store.products.length;
  store.products = store.products.filter((p) => p.id !== req.params.id);
  if (store.products.length === before) {
    res.status(404).json({ error: '找不到该商品' });
    return;
  }
  saveStore(store);
  res.json({ ok: true });
});

// ==================== ORDERS ====================
app.get('/api/orders', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({ error: '请先登录查看订单' });
    return;
  }
  const store = loadStore();
  const orders =
    user.role === 'admin'
      ? store.orders
      : store.orders.filter((o) => o.userId === user.id);
  res.json({ orders });
});

app.post('/api/orders', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({ error: '请先登录后再下单结算' });
    return;
  }
  const {
    items,
    deliveryMethod = 'express',
    deliveryAddress,
    paymentMethod = 'duitnow',
    promoCode = '',
    note = '',
    customerName,
    customerPhone,
  } = req.body ?? {};

  if (!Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: '购物袋是空的' });
    return;
  }

  const store = loadStore();
  const verifiedItems: Order['items'] = [];
  let subtotal = 0;

  for (const reqItem of items) {
    const prod = store.products.find((p) => p.id === reqItem.productId);
    if (!prod) {
      res.status(400).json({ error: `商品不存在: ${reqItem.productId}` });
      return;
    }
    const qty = Math.max(1, Math.floor(Number(reqItem.quantity) || 1));
    if (prod.stock < qty) {
      res.status(400).json({ error: `「${prod.nameZh}」库存不足（剩余 ${prod.stock}）` });
      return;
    }
    verifiedItems.push({
      productId: prod.id,
      nameZh: prod.nameZh,
      nameEn: prod.nameEn,
      price: prod.price,
      quantity: qty,
      variant: reqItem.variant || prod.variants?.[0],
      image: prod.image,
    });
    subtotal += prod.price * qty;
  }

  subtotal = Math.round(subtotal * 100) / 100;

  let discount = 0;
  const code = String(promoCode).trim().toUpperCase();
  if (code === 'HONGHING10') {
    discount = Math.round(subtotal * 0.1 * 100) / 100;
  } else if (code === 'LEPAK5' && subtotal >= 30) {
    discount = 5;
  } else if (code === 'MERDEKA') {
    discount = Math.round(subtotal * 0.15 * 100) / 100;
  }

  const deliveryFee =
    deliveryMethod === 'pickup'
      ? 0
      : subtotal >= 80
        ? 0
        : deliveryMethod === 'express'
          ? 6
          : 8;

  const total = Math.max(0, Math.round((subtotal - discount + deliveryFee) * 100) / 100);
  const stampsEarned = Math.max(1, Math.floor(total / 30));

  // Deduct stock & update soldCount
  for (const item of verifiedItems) {
    const prod = store.products.find((p) => p.id === item.productId);
    if (prod) {
      prod.stock = Math.max(0, prod.stock - item.quantity);
      prod.soldCount += item.quantity;
    }
  }

  // Award stamps
  const targetUser = store.users.find((u) => u.id === user.id);
  if (targetUser) {
    targetUser.stamps += stampsEarned;
  }

  const receiptNo = `HH-${new Date().getFullYear()}-${String(
    Math.floor(1000 + Math.random() * 9000)
  )}`;

  const order: Order = {
    id: `ord-${crypto.randomBytes(5).toString('hex')}`,
    receiptNo,
    userId: user.id,
    customerName: customerName?.trim() || user.name,
    customerPhone: customerPhone?.trim() || user.phone,
    deliveryMethod,
    deliveryAddress:
      deliveryMethod === 'pickup'
        ? '鸿兴杂货老店自取 (No. 88, Lebuh Kimberly, Penang)'
        : deliveryAddress?.trim() || user.address,
    paymentMethod,
    items: verifiedItems,
    subtotal,
    discount,
    deliveryFee,
    total,
    promoCode: discount > 0 ? code : undefined,
    stampsEarned,
    status: 'pending',
    note: note?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };

  store.orders.unshift(order);
  saveStore(store);

  res.status(201).json({
    order,
    user: targetUser ? toSafeUser(targetUser) : toSafeUser(user),
  });
});

app.patch('/api/orders/:id/status', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== 'admin') {
    res.status(403).json({ error: '需要老板/管理员权限' });
    return;
  }
  const { status } = req.body ?? {};
  if (!['pending', 'packing', 'delivering', 'completed'].includes(status)) {
    res.status(400).json({ error: '无效的订单状态' });
    return;
  }
  const store = loadStore();
  const order = store.orders.find((o) => o.id === req.params.id);
  if (!order) {
    res.status(404).json({ error: '订单不存在' });
    return;
  }
  order.status = status;
  saveStore(store);
  res.json({ order });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    loadStore();
    console.log(`🏮 Hong Hing Trade API running on http://localhost:${PORT}`);
  });
}

export default app;

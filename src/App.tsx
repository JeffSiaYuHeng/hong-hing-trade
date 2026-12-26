import React, { useCallback, useEffect, useRef, useState } from 'react';
import { SlidersHorizontal, Sparkles, PlusCircle, Store, Clock, MapPin, Phone } from 'lucide-react';
import { api, getStoredToken, setStoredToken } from './api';
import type { CartItem, Category, Order, Product, User } from './types';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { AuthModal } from './components/AuthModal';
import { AccountModal } from './components/AccountModal';
import { CartDrawer, ReceiptModal } from './components/CartDrawer';
import { AdminModal } from './components/AdminModal';

const CART_STORAGE_KEY = 'honghing_cart_v1';

export default function App() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [filterTag, setFilterTag] = useState<'all' | 'promo' | 'featured' | 'halal'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'bestselling' | 'price-asc' | 'price-desc' | 'newest'>('featured');

  // User & Modals
  const [user, setUser] = useState<User | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountTab, setAccountTab] = useState<'stamps' | 'orders' | 'profile'>('stamps');
  const [cartOpen, setCartOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);

  // Cart & Promo
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [promoCode, setPromoCode] = useState('');

  // Toast
  const [toast, setToast] = useState<string | null>(null);
  const catalogRef = useRef<HTMLElement>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2800);
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  // Restore auth session
  useEffect(() => {
    if (getStoredToken()) {
      api
        .me()
        .then((res) => setUser(res.user))
        .catch(() => setStoredToken(null));
    }
  }, []);

  const fetchCatalog = useCallback(async () => {
    try {
      const [catRes, prodRes] = await Promise.all([
        api.getCategories(),
        api.getProducts({
          category: selectedCategory,
          search,
          filter: filterTag === 'all' ? '' : filterTag,
          sort: sortBy,
        }),
      ]);
      setCategories(catRes.categories);
      setProducts(prodRes.products);
    } catch {
      showToast('无法连接杂货铺后台，请确认服务已启动');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, search, filterTag, sortBy, showToast]);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  const handleAddToCart = (product: Product, variant?: string, quantity = 1) => {
    const v = variant || product.variants?.[0] || product.unit;
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id && i.variant === v);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [...prev, { product, quantity, variant: v }];
    });
    showToast(`🛍️ 已将「${product.nameZh}」放进红白袋`);
  };

  const handleUpdateQty = (productId: string, variant: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.product.id === productId && i.variant === variant
            ? { ...i, quantity: i.quantity + delta }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, variant: string) => {
    setCart((prev) => prev.filter((i) => !(i.product.id === productId && i.variant === variant)));
  };

  const scrollToCatalog = () => {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const totalProductCount = categories.reduce((s, c) => s + (c.count ?? 0), 0);

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        user={user}
        cartCount={cartCount}
        search={search}
        onSearchChange={setSearch}
        onOpenCart={() => setCartOpen(true)}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenAccount={() => {
          setAccountTab('stamps');
          setAccountOpen(true);
        }}
        onOpenAdmin={() => setAdminOpen(true)}
        onLogoClick={() => {
          setSelectedCategory('all');
          setSearch('');
          setFilterTag('all');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <HeroSection
        onShopNow={scrollToCatalog}
        onOpenAdmin={() => setAdminOpen(true)}
        onOpenStampCard={() => {
          if (user) {
            setAccountTab('stamps');
            setAccountOpen(true);
          } else {
            setAuthOpen(true);
          }
        }}
        onCopyPromo={(code) => {
          navigator.clipboard?.writeText(code).catch(() => {});
          setPromoCode(code);
          showToast(`🎟️ 优惠码 ${code} 已自动填入红白袋，结账立享 9 折！`);
        }}
      />

      {/* Main Storefront Shelves */}
      <main ref={catalogRef} className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Category Sticker Shelf */}
        <section className="space-y-3.5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-mono-price font-bold text-[#15614B] uppercase tracking-widest">
                RAK BARANG · BROWSE BY CATEGORY
              </span>
              <h2 className="font-serif-zh text-2xl sm:text-3xl font-black text-[#1E1814]">
                挑一挑南洋杂货分类
              </h2>
            </div>
            <button
              onClick={() => setAdminOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#15614B] hover:text-[#D93829] cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>新增商品 / 管理分类</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`sticker-pill flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#1E1814] text-[#FFFDF8] -rotate-1'
                  : 'bg-[#FFFDF8] text-[#1E1814]'
              }`}
            >
              <span>🏪</span>
              <span>全部好物</span>
              <span className="font-mono-price text-[11px] opacity-80">({totalProductCount})</span>
            </button>

            {categories.map((cat, idx) => {
              const active = selectedCategory === cat.id;
              const tilt = idx % 2 === 0 ? 'rotate-[0.8deg]' : '-rotate-[0.8deg]';
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  style={active ? { backgroundColor: cat.color, color: '#FFFDF8' } : undefined}
                  className={`sticker-pill flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold cursor-pointer ${
                    active ? `${tilt} scale-[1.03]` : 'bg-[#FFFDF8] text-[#1E1814]'
                  }`}
                >
                  <span>{cat.emoji}</span>
                  <span>{cat.nameZh}</span>
                  <span className="font-mono-price text-[11px] opacity-80">({cat.count ?? 0})</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Filter & Sort Toolbar */}
        <section className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F4EBDA] border-2 border-[#1E1814] shadow-[3px_3px_0px_#1E1814]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold text-[#5C4E42] flex items-center gap-1 mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5" /> 筛选:
            </span>
            {[
              { id: 'all' as const, label: '全部' },
              { id: 'featured' as const, label: '⭐ 镇店招牌' },
              { id: 'promo' as const, label: '🏷️ 特价优惠' },
              { id: 'halal' as const, label: '✓ HALAL 清真' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilterTag(f.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 border-[#1E1814] cursor-pointer transition-all ${
                  filterTag === f.id
                    ? 'bg-[#F2B705] text-[#1E1814] shadow-[2px_2px_0px_#1E1814]'
                    : 'bg-[#FFFDF8] text-[#4A3F35] hover:bg-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#5C4E42]">排序:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="px-3 py-1.5 rounded-xl text-xs font-extrabold bg-[#FFFDF8] border-2 border-[#1E1814] cursor-pointer"
            >
              <option value="featured">老板推荐</option>
              <option value="bestselling">街坊最热销</option>
              <option value="newest">最新上架</option>
              <option value="price-asc">价格从低到高</option>
              <option value="price-desc">价格从高到低</option>
            </select>
          </div>
        </section>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-80 rounded-2xl bg-[#F4EBDA] border-2 border-[#1E1814]/20 animate-pulse"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="sticker-panel rounded-3xl p-12 text-center space-y-3">
            <div className="text-5xl">🔍</div>
            <h3 className="font-serif-zh text-xl font-black">货架上暂时找不到这款杂货</h3>
            <p className="text-sm text-[#6D5E50]">
              试试换个关键词，或者直接进老板后台把它上架吧！
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setSearch('');
                  setFilterTag('all');
                }}
                className="sticker-btn px-4 py-2 rounded-xl bg-[#FFFDF8] text-xs font-extrabold cursor-pointer"
              >
                查看全部商品
              </button>
              <button
                onClick={() => setAdminOpen(true)}
                className="sticker-btn px-4 py-2 rounded-xl bg-[#F2B705] text-xs font-extrabold cursor-pointer"
              >
                + 自己上架这款商品
              </button>
            </div>
          </div>
        ) : (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                category={categoryMap.get(product.categoryId)}
                onAddToCart={(p, v) => handleAddToCart(p, v, 1)}
                onSelect={(p) => setSelectedProduct(p)}
              />
            ))}
          </section>
        )}

        {/* Interactive Merchant Callout Banner */}
        <section className="sticker-panel rounded-3xl p-6 sm:p-8 bg-[#15614B] text-[#FFFDF8] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2B705] text-[#1E1814] text-xs font-extrabold border-2 border-[#1E1814] -rotate-1">
              <Sparkles className="w-3.5 h-3.5" /> 互动老板工作台
            </div>
            <h3 className="font-serif-zh text-2xl sm:text-3xl font-black">
              想卖自家私房叁巴、手工年饼或老家土产？
            </h3>
            <p className="text-sm text-[#D9EFE6] max-w-xl">
              打开「鸿兴老板后台」，上传照片或选用复古贴纸插画，自定义价格、分类和角标贴纸，一秒就能贴上货架！
            </p>
          </div>
          <button
            onClick={() => setAdminOpen(true)}
            className="sticker-btn shrink-0 inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#F2B705] hover:bg-[#f8c72a] text-[#1E1814] font-black text-sm cursor-pointer"
          >
            <PlusCircle className="w-5 h-5" />
            <span>立即打开老板后台</span>
          </button>
        </section>
      </main>

      {/* Vintage Malaysian Sundry Shop Footer */}
      <footer className="mt-10 border-t-[3px] border-[#1E1814] bg-[#F4EBDA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid md:grid-cols-3 gap-8">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <Store className="w-6 h-6 text-[#D93829]" />
              <span className="font-serif-zh text-xl font-black">鸿兴杂货 · HONG HING TRADE</span>
            </div>
            <p className="text-xs text-[#5C4E42] leading-relaxed">
              始于 1978 年的槟城老街杂货铺，现已搬上云端！保留传统人情味与地道南洋选品，支持全马邮寄与同城闪送。
            </p>
          </div>

          <div className="space-y-2 text-xs text-[#4A3F35]">
            <div className="font-extrabold text-sm text-[#1E1814]">老店联络 · KEDAI INFO</div>
            <p className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#D93829]" /> No. 88, Lebuh Kimberly, 10100 George Town, Penang
            </p>
            <p className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-[#15614B]" /> 每日营业 08:30 AM – 09:30 PM (全年无休)
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#2A7B88]" /> +60 4-261 1978 / WhatsApp 订货
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="font-extrabold text-sm text-[#1E1814]">支持付款方式 &amp; 演示提示</div>
            <div className="flex flex-wrap gap-1.5 font-mono-price font-bold">
              {['DuitNow QR', "Touch 'n Go", 'FPX', 'COD 货到付款'].map((p) => (
                <span
                  key={p}
                  className="px-2.5 py-1 rounded-lg bg-[#FFFDF8] border border-[#1E1814]"
                >
                  {p}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-[#6D5E50]">
              体验老板账号: <code className="font-mono-price">boss@honghing.my</code> /{' '}
              <code className="font-mono-price">123456</code>
            </p>
          </div>
        </div>
        <div className="h-2.5 w-full kopitiam-tiles border-t border-[#1E1814]/25" />
      </footer>

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={selectedProduct}
        category={selectedProduct ? categoryMap.get(selectedProduct.categoryId) : undefined}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={(u) => {
          setUser(u);
          showToast(`🎉 欢迎回来，${u.name}！`);
        }}
      />

      <AccountModal
        open={accountOpen}
        initialTab={accountTab}
        user={user}
        onClose={() => setAccountOpen(false)}
        onUserUpdate={(u) => setUser(u)}
        onLogout={() => {
          setUser(null);
          showToast('已安全退出登录');
        }}
        onViewReceipt={(ord) => {
          setAccountOpen(false);
          setReceiptOrder(ord);
        }}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        user={user}
        promoCode={promoCode}
        onPromoCodeChange={setPromoCode}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveItem}
        onClearCart={() => setCart([])}
        onRequireAuth={() => {
          setCartOpen(false);
          setAuthOpen(true);
          showToast('请先登录或一键体验账号后再结算');
        }}
        onOrderComplete={(order, updatedUser) => {
          setUser(updatedUser);
          setReceiptOrder(order);
          fetchCatalog();
        }}
      />

      <ReceiptModal order={receiptOrder} onClose={() => setReceiptOrder(null)} />

      <AdminModal
        open={adminOpen}
        user={user}
        categories={categories}
        products={products}
        onClose={() => setAdminOpen(false)}
        onAuthChange={(u) => setUser(u)}
        onDataChanged={fetchCatalog}
        onNotify={showToast}
      />

      {/* Retro Sticker Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] animate-pop">
          <div className="px-4 py-2.5 rounded-2xl bg-[#1E1814] text-[#FFFDF8] border-2 border-[#F2B705] shadow-[4px_4px_0px_#F2B705] text-xs sm:text-sm font-bold whitespace-nowrap">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}
